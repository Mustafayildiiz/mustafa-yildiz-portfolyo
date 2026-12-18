export type GithubDay = { date: string; count: number; level: 0 | 1 | 2 | 3 | 4 }

export type GithubActivity = {
  login: string
  /** Contributions in the last year, private ones included as GitHub counts them on the profile. */
  total: number
  /** Weeks from oldest to newest; each week starts on Sunday. */
  weeks: GithubDay[][]
  month: {
    /** First day of the month, YYYY-MM-DD. */
    start: string
    /** Commits to public repositories this month. */
    commits: number
    /** Contributions of any kind to private repositories this month. */
    privateContributions: number
    repositories: { name: string; url: string; count: number }[]
    created: { name: string; url: string; date: string; language: string | null; color: string | null }[]
  }
  fetchedAt: string
}

/** Latest activity of one public project repository. */
export type RepoActivity = {
  name: string
  url: string
  /** Commits on the default branch. */
  commits: number
  pushedAt: string
  recent: { message: string; date: string; url: string; sha: string }[]
}
