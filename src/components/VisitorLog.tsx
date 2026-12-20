import { useEffect, useState } from 'react'
import { pages, projectPath, projects } from '@/portfolio'
import type { Visit, VisitSummary } from '@/visitTypes'

const REFRESH_MS = 30_000
const time = new Intl.DateTimeFormat('tr-TR', { dateStyle: 'medium', timeStyle: 'short' })
const regions = new Intl.DisplayNames('tr', { type: 'region' })

function country(code?: string) {
  if (!code) return undefined
  try { return regions.of(code) } catch { return code }
}
function pageName(route: string) {
  if (route === 'sohbet') return 'Ana sayfa'
  return projects.find(project => projectPath(project) === route)?.name ?? pages.find(page => page.id === route)?.label[0] ?? route
}
const place = (visit: Visit) => [visit.city, country(visit.country)].filter(Boolean).join(', ') || 'Konum bilinmiyor'
const details = (visit: Visit) => [
  [visit.system, visit.browser].filter(Boolean).join(' · '),
  `Giriş: ${pageName(visit.route)}`,
  visit.source ? `Kaynak: ${visit.source}` : 'Doğrudan',
].filter(Boolean).join(' · ')

/** Recent visits for the admin; refreshes itself while the tab is visible. */
export default function VisitorLog({ token, inChat }: { token: string; inChat: boolean }) {
  const [data, setData] = useState<VisitSummary | null>(null)
  const [failed, setFailed] = useState(false)
  const [all, setAll] = useState(false)

  useEffect(() => {
    const abort = new AbortController()
    async function load() {
      if (document.hidden) return
      try {
        const response = await fetch('/api/yonetim/ziyaretler', { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store', signal: abort.signal })
        if (!response.ok) throw new Error('Visits unavailable')
        const next: VisitSummary = await response.json()
        if (!abort.signal.aborted) { setData(next); setFailed(false) }
      } catch { if (!abort.signal.aborted) setFailed(true) }
    }
    void load()
    const timer = window.setInterval(() => void load(), REFRESH_MS)
    const onVisible = () => void load()
    document.addEventListener('visibilitychange', onVisible)
    return () => { abort.abort(); window.clearInterval(timer); document.removeEventListener('visibilitychange', onVisible) }
  }, [token])

  const shown = all ? data?.recent : data?.recent.slice(0, inChat ? 5 : 10)
  return <section className={inChat ? 'mt-4' : 'mt-8'}>
    <h2 className={`mb-3 font-semibold ${inChat ? 'text-base' : 'text-lg'}`}>Ziyaretçiler</h2>
    {failed && <p role="alert" className="mb-3 text-sm text-sub">Ziyaretler yüklenemedi. Otomatik olarak yeniden denenecek.</p>}
    {!data && !failed && <p className="text-sm text-sub">Yükleniyor…</p>}
    {data && shown && <>
      <p className="mb-3 text-sm text-sub">Bugün <strong className="font-semibold text-ink">{data.todayVisitors} kişi, {data.todayVisits} ziyaret</strong> · Son 7 günde {data.weekVisits} ziyaret</p>
      {shown.length === 0 ? <p className="text-sm text-sub">Henüz ziyaret yok.</p> : <ul className="glass divide-y divide-line rounded-2xl px-4">{shown.map(visit => <li key={visit.id} className="py-3">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1"><span className="text-sm font-semibold wrap-anywhere">{place(visit)}</span><time dateTime={visit.at} className="text-sm text-quiet">{time.format(new Date(visit.at))}</time></div>
        <p className="mt-1 text-sm wrap-anywhere text-sub">{details(visit)}</p>
      </li>)}</ul>}
      {!all && data.recent.length > shown.length && <button className="tactile mt-3 inline-flex min-h-10 items-center rounded-xl border border-line bg-tint px-3.5 text-sm font-semibold hover:bg-hover" onClick={() => setAll(true)}>Son {data.recent.length} ziyareti göster</button>}
    </>}
  </section>
}
