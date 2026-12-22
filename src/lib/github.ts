import { unstable_cache } from 'next/cache'
import type { GithubActivity, RepoActivity } from '@/githubTypes'
import { projects } from '@/portfolio'

const LOGIN = 'Mustafayildiiz'
const LEVELS = { NONE: 0, FIRST_QUARTILE: 1, SECOND_QUARTILE: 2, THIRD_QUARTILE: 3, FOURTH_QUARTILE: 4 } as const

const QUERY = `query($login: String!, $from: DateTime!, $to: DateTime!) {
  user(login: $login) {
    year: contributionsCollection {
      contributionCalendar { totalContributions weeks { contributionDays { date contributionCount contributionLevel } } }
    }
    month: contributionsCollection(from: $from, to: $to) {
      restrictedContributionsCount
      commitContributionsByRepository(maxRepositories: 8) {
        repository { nameWithOwner url isPrivate }
        contributions { totalCount }
      }
      repositoryContributions(first: 6, orderBy: { direction: DESC }) {
        totalCount
        nodes { occurredAt repository { nameWithOwner url isPrivate primaryLanguage { name color } } }
      }
    }
  }
}`

type Level = keyof typeof LEVELS
type Response = {
  data?: { user: {
    year: { contributionCalendar: { totalContributions: number; weeks: { contributionDays: { date: string; contributionCount: number; contributionLevel: Level }[] }[] } }
    month: {
      restrictedContributionsCount: number
      commitContributionsByRepository: { repository: { nameWithOwner: string; url: string; isPrivate: boolean }; contributions: { totalCount: number } }[]
      repositoryContributions: { totalCount: number; nodes: { occurredAt: string; repository: { nameWithOwner: string; url: string; isPrivate: boolean; primaryLanguage: { name: string; color: string | null } | null } }[] }
    }
  } | null }
  errors?: { message: string }[]
}

export class GithubUnavailable extends Error {}

/**
 * Server-side cache behind the CDN: the CDN keys on the full URL, so a changing query string would otherwise reach GitHub every time
 * and use up the token's hourly quota. After a failure this server doesn't ask again for a minute.
 */
function hourly<Args extends string[], Result>(name: string, load: (...args: Args) => Promise<Result>) {
  const failures = new Map<string, number>()
  // The pause sits inside the cached function, so background refreshes of an old answer respect it too.
  const cached = unstable_cache(async (...args: Args) => {
    const key = args.join('/')
    if (Date.now() < (failures.get(key) ?? 0)) throw new GithubUnavailable('GitHub failed less than a minute ago')
    try { return await load(...args) } catch (error) {
      failures.set(key, Date.now() + 60_000)
      throw error
    }
  }, [name], { revalidate: 3600 })
  return async (...args: Args) => {
    if (!process.env.GITHUB_TOKEN) throw new GithubUnavailable('GITHUB_TOKEN is not set')
    return cached(...args)
  }
}

/** Contribution calendar for the last year plus this month's activity, as shown on the GitHub profile. */
async function loadGithubActivity(): Promise<GithubActivity> {
  const now = new Date()
  const token = process.env.GITHUB_TOKEN
  if (!token) throw new GithubUnavailable('GITHUB_TOKEN is not set')
  const from = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1))
  const response = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', 'User-Agent': 'portfolio-site' },
    body: JSON.stringify({ query: QUERY, variables: { login: LOGIN, from: from.toISOString(), to: now.toISOString() } }),
    cache: 'no-store',
  })
  if (!response.ok) throw new Error(`GitHub responded ${response.status}`)
  const body = await response.json() as Response
  const user = body.data?.user
  if (!user) throw new Error(body.errors?.map(error => error.message).join('; ') || 'GitHub user not found')

  const { year, month } = user
  const commits = month.commitContributionsByRepository.filter(item => !item.repository.isPrivate)
  return {
    login: LOGIN,
    total: year.contributionCalendar.totalContributions,
    weeks: year.contributionCalendar.weeks.map(week => week.contributionDays.map(day => ({ date: day.date, count: day.contributionCount, level: LEVELS[day.contributionLevel] ?? 0 }))),
    month: {
      start: from.toISOString().slice(0, 10),
      commits: commits.reduce((sum, item) => sum + item.contributions.totalCount, 0),
      // Contributions to private repositories GitHub reports only as a number, without repository names.
      privateContributions: month.restrictedContributionsCount,
      repositories: commits.map(item => ({ name: item.repository.nameWithOwner, url: item.repository.url, count: item.contributions.totalCount })),
      created: month.repositoryContributions.nodes.filter(node => !node.repository.isPrivate).map(node => ({
        name: node.repository.nameWithOwner,
        url: node.repository.url,
        date: node.occurredAt.slice(0, 10),
        language: node.repository.primaryLanguage?.name ?? null,
        color: node.repository.primaryLanguage?.color ?? null,
      })),
    },
    fetchedAt: now.toISOString(),
  }
}

const REPO_QUERY = `query($owner: String!, $name: String!) {
  repository(owner: $owner, name: $name) {
    isPrivate url pushedAt nameWithOwner
    defaultBranchRef { target { ... on Commit { history(first: 3) { totalCount nodes { messageHeadline committedDate url abbreviatedOid } } } } }
  }
}`
type RepoResponse = {
  data?: { repository: {
    isPrivate: boolean; url: string; pushedAt: string; nameWithOwner: string
    defaultBranchRef: { target: { history?: { totalCount: number; nodes: { messageHeadline: string; committedDate: string; url: string; abbreviatedOid: string }[] } } } | null
  } | null }
  errors?: { message: string }[]
}

/** Only the public repositories linked from the projects can be asked for, so the route cannot be used as a general GitHub proxy. */
export const projectRepos = new Map(projects.flatMap(item => {
  const match = item.repo?.match(/^https:\/\/github\.com\/([\w.-]+)\/([\w.-]+)$/)
  return match ? [[match[2].toLowerCase(), { owner: match[1], name: match[2] }] as const] : []
}))

/** The last few commits on a project's default branch. Returns null for an empty or private repository. */
async function loadRepoActivity(key: string): Promise<RepoActivity | null> {
  const token = process.env.GITHUB_TOKEN
  if (!token) throw new GithubUnavailable('GITHUB_TOKEN is not set')
  const repo = projectRepos.get(key.toLowerCase())
  if (!repo) return null
  const response = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', 'User-Agent': 'portfolio-site' },
    body: JSON.stringify({ query: REPO_QUERY, variables: repo }),
    cache: 'no-store',
  })
  if (!response.ok) throw new Error(`GitHub responded ${response.status}`)
  const body = await response.json() as RepoResponse
  const data = body.data?.repository
  const history = data?.defaultBranchRef?.target.history
  if (!data || data.isPrivate || !history?.totalCount) return null
  return {
    name: data.nameWithOwner,
    url: data.url,
    commits: history.totalCount,
    pushedAt: data.pushedAt,
    recent: history.nodes.map(node => ({ message: node.messageHeadline.slice(0, 140), date: node.committedDate, url: node.url, sha: node.abbreviatedOid })),
  }
}

export const fetchGithubActivity = hourly('github-activity', loadGithubActivity)
export const fetchRepoActivity = hourly('github-repo', loadRepoActivity)
