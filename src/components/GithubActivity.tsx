'use client'

import { useEffect, useRef, useState } from 'react'
import type { GithubActivity as Activity, RepoActivity as Repo } from '../githubTypes'
import type { Language } from '../portfolio'

type State = { status: 'loading' } | { status: 'ready'; data: Activity } | { status: 'error' }

let request: Promise<Activity> | null = null
function loadActivity() {
  request ??= fetch('/github-data').then(response => {
    if (!response.ok) throw new Error(`github-data ${response.status}`)
    return response.json() as Promise<Activity>
  }).catch(error => { request = null; throw error })
  return request
}

/** Shared by the About page and the GitHub preview, so the data is fetched once per visit. */
export function useGithubActivity(): State {
  const [state, setState] = useState<State>({ status: 'loading' })
  useEffect(() => {
    let live = true
    loadActivity().then(data => { if (live) setState({ status: 'ready', data }) }, () => { if (live) setState({ status: 'error' }) })
    return () => { live = false }
  }, [])
  return state
}

const locale = (language: Language) => language === 'tr' ? 'tr-TR' : 'en-US'
const utc = (date: string) => new Date(`${date}T00:00:00Z`)
const number = (language: Language, value: number) => new Intl.NumberFormat(locale(language)).format(value)

export function ContributionCalendar({ data, language }: { data: Activity; language: Language }) {
  const t = (tr: string, en: string) => language === 'tr' ? tr : en
  const scroller = useRef<HTMLDivElement>(null)
  // Show the most recent weeks first when the calendar is wider than its box.
  useEffect(() => { const node = scroller.current; if (node) node.scrollLeft = node.scrollWidth }, [data])

  const dayFormat = new Intl.DateTimeFormat(locale(language), { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
  const monthFormat = new Intl.DateTimeFormat(locale(language), { month: 'short', timeZone: 'UTC' })
  // A month label sits above the week that holds the 1st; the first column gets one only if there is room before the next.
  const starts = data.weeks.flatMap((week, column) => {
    const first = week.find(day => utc(day.date).getUTCDate() === 1)
    return first ? [{ column, label: monthFormat.format(utc(first.date)) }] : []
  })
  const months = (starts[0]?.column ?? 0) > 2 ? [{ column: 0, label: monthFormat.format(utc(data.weeks[0][0].date)) }, ...starts] : starts
  const weekdays = language === 'tr' ? ['', 'Pzt', '', 'Çar', '', 'Cum', ''] : ['', 'Mon', '', 'Wed', '', 'Fri', '']
  const columns = { gridTemplateColumns: `repeat(${data.weeks.length}, minmax(0, 1fr))` }

  return <div>
    <div className="flex gap-2">
      <div aria-hidden="true" className="grid shrink-0 grid-rows-[auto_repeat(7,1fr)] gap-[3px] pt-px text-[10px] leading-none text-quiet">
        <span className="h-3"/>{weekdays.map((label, i) => <span key={i} className="flex items-center">{label}</span>)}
      </div>
      <div ref={scroller} className="min-w-0 flex-1 overflow-x-auto overscroll-x-contain [scrollbar-width:thin]">
        <div className="w-full min-w-[640px]">
          <div aria-hidden="true" className="grid h-3 gap-[3px] text-[10px] leading-none text-quiet" style={columns}>
            {months.map(month => <span key={month.column} className="whitespace-nowrap" style={{ gridColumn: month.column + 1 }}>{month.label}</span>)}
          </div>
          <div role="img" aria-label={t(`Son bir yılda ${data.total} katkı`, `${data.total} contributions in the last year`)} className="mt-[3px] grid grid-rows-7 gap-[3px]" style={columns}>
            {data.weeks.flatMap((week, column) => week.map(day => <span key={day.date}
              title={`${dayFormat.format(utc(day.date))}: ${day.count} ${t('katkı', day.count === 1 ? 'contribution' : 'contributions')}`}
              className="aspect-square rounded-[3px] outline outline-1 -outline-offset-1 outline-black/5"
              style={{ gridColumn: column + 1, gridRow: utc(day.date).getUTCDay() + 1, background: `var(--gh-${day.level})` }}/>))}
          </div>
        </div>
      </div>
    </div>
    <div className="mt-3 flex items-center justify-end gap-1 text-[11px] text-quiet">
      {t('Az', 'Less')}{[0, 1, 2, 3, 4].map(level => <span key={level} aria-hidden="true" className="size-2.5 rounded-[3px]" style={{ background: `var(--gh-${level})` }}/>)}{t('Çok', 'More')}
    </div>
  </div>
}

export function MonthActivity({ data, language, compact = false }: { data: Activity; language: Language; compact?: boolean }) {
  const t = (tr: string, en: string) => language === 'tr' ? tr : en
  const { month } = data
  const title = new Intl.DateTimeFormat(locale(language), { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(utc(month.start))
  const short = new Intl.DateTimeFormat(locale(language), { day: 'numeric', month: 'short', timeZone: 'UTC' })
  const top = Math.max(1, ...month.repositories.map(repo => repo.count))
  const repoName = (name: string) => name.startsWith(`${data.login}/`) ? name.slice(data.login.length + 1) : name
  const created = compact ? [] : month.created

  if (!month.repositories.length && !month.privateContributions && !created.length) return null
  return <div className="space-y-5">
    <h3 className="text-sm font-semibold capitalize">{title}</h3>
    {(month.repositories.length > 0 || month.privateContributions > 0) && <div>
      <p className="text-sm text-sub">{month.repositories.length > 0
        ? t(`Herkese açık ${month.repositories.length} depoda ${number(language, month.commits)} commit`, `${number(language, month.commits)} commits in ${month.repositories.length} public ${month.repositories.length === 1 ? 'repository' : 'repositories'}`)
        : t('Bu ay herkese açık depolarda commit yok', 'No public commits this month')}</p>
      <ul className="mt-2 space-y-1.5">
        {month.repositories.map(repo => <li key={repo.name} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 @min-[560px]:grid-cols-[minmax(0,14rem)_auto_minmax(0,1fr)]">
          <a href={repo.url} target="_blank" rel="noreferrer" className="truncate text-sm font-medium underline-offset-2 hover:underline">{repoName(repo.name)}</a>
          <span className="font-mono text-xs text-quiet tabular-nums">{number(language, repo.count)}</span>
          <span aria-hidden="true" className="col-span-2 h-1.5 overflow-hidden rounded-full bg-(--gh-0) @min-[560px]:col-span-1"><span className="block h-full rounded-full bg-(--gh-3)" style={{ width: `${Math.max(3, repo.count / top * 100)}%` }}/></span>
        </li>)}
      </ul>
      {month.privateContributions > 0 && <p className="mt-2 text-xs text-quiet">{t(`Ayrıca gizli depolarda ${number(language, month.privateContributions)} katkı`, `Plus ${number(language, month.privateContributions)} contributions to private repositories`)}</p>}
    </div>}
    {created.length > 0 && <div>
      <p className="text-sm text-sub">{t(`${created.length} yeni depo`, `${created.length} new ${created.length === 1 ? 'repository' : 'repositories'}`)}</p>
      <ul className="mt-2 divide-y divide-(--line)">
        {created.map(repo => <li key={repo.name} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2">
          <a href={repo.url} target="_blank" rel="noreferrer" className="min-w-0 flex-1 truncate text-sm font-medium underline-offset-2 hover:underline">{repoName(repo.name)}</a>
          {repo.language && <span className="flex items-center gap-1.5 text-xs text-sub"><span aria-hidden="true" className="size-2.5 rounded-full" style={{ background: repo.color ?? 'var(--quiet)' }}/>{repo.language}</span>}
          <time dateTime={repo.date} className="font-mono text-xs text-quiet">{short.format(utc(repo.date))}</time>
        </li>)}
      </ul>
    </div>}
  </div>
}

export function GithubSummary({ data, language }: { data: Activity; language: Language }) {
  const t = (tr: string, en: string) => language === 'tr' ? tr : en
  return <p className="text-sm text-sub"><span className="font-semibold text-ink tabular-nums">{number(language, data.total)}</span> {t('katkı, son bir yılda', 'contributions in the last year')}</p>
}

const repoRequests = new Map<string, Promise<Repo | null>>()
function loadRepo(name: string) {
  let request = repoRequests.get(name)
  if (!request) {
    request = fetch(`/github-data/repo?name=${encodeURIComponent(name)}`).then(response => response.ok ? response.json() as Promise<Repo> : null).catch(() => { repoRequests.delete(name); return null })
    repoRequests.set(name, request)
  }
  return request
}

function ago(language: Language, iso: string) {
  const seconds = (new Date(iso).getTime() - Date.now()) / 1000
  const format = new Intl.RelativeTimeFormat(locale(language), { numeric: 'auto' })
  for (const [unit, size] of [['year', 31536000], ['month', 2592000], ['week', 604800], ['day', 86400], ['hour', 3600], ['minute', 60]] as const) {
    if (Math.abs(seconds) >= size) return format.format(Math.round(seconds / size), unit)
  }
  return format.format(0, 'minute')
}

/** Latest commits of a project's public repository. Renders nothing while loading or if GitHub is unavailable. */
export function RepoCommits({ repo, language }: { repo: string; language: Language }) {
  const name = repo.split('/').pop() ?? ''
  const [data, setData] = useState<Repo | null>(null)
  useEffect(() => {
    let live = true
    loadRepo(name).then(result => { if (live) setData(result) })
    return () => { live = false }
  }, [name])
  if (!data) return null
  const t = (tr: string, en: string) => language === 'tr' ? tr : en
  return <div className="relative rounded-xl border border-line bg-tint p-3">
    <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
      <h4 className="text-sm font-semibold">{t('Son commit’ler', 'Latest commits')}</h4>
      <p className="text-xs text-quiet"><span className="tabular-nums">{number(language, data.commits)}</span> {t('commit', data.commits === 1 ? 'commit' : 'commits')} · {t('son güncelleme', 'updated')} {ago(language, data.pushedAt)}</p>
    </div>
    <ul className="mt-2 divide-y divide-(--line)">
      {data.recent.map(commit => <li key={commit.sha} className="flex min-w-0 items-baseline gap-3 py-1.5">
        <a href={commit.url} target="_blank" rel="noreferrer" className="min-w-0 flex-1 truncate text-sm underline-offset-2 hover:underline">{commit.message}</a>
        <time dateTime={commit.date} className="shrink-0 font-mono text-xs text-quiet">{ago(language, commit.date)}</time>
      </li>)}
    </ul>
  </div>
}

/** Contribution calendar and this month's commits, for chat answers about GitHub. */
export function GithubChatCard({ language }: { language: Language }) {
  const github = useGithubActivity()
  if (github.status !== 'ready') return null
  const t = (tr: string, en: string) => language === 'tr' ? tr : en
  return <div className="glass grid min-w-0 grid-cols-[minmax(0,1fr)] gap-4 rounded-2xl p-3.5">
    <div className="flex flex-wrap items-center justify-between gap-2"><h4 className="text-sm font-semibold">{t('GitHub etkinliği', 'GitHub activity')}</h4><GithubSummary data={github.data} language={language}/></div>
    <ContributionCalendar data={github.data} language={language}/>
    <MonthActivity data={github.data} language={language} compact/>
  </div>
}
