import { createHmac } from 'node:crypto'
import { pages, projectPath, projects } from '@/portfolio'
import type { Visit, VisitSummary } from '@/visitTypes'
import { GuestbookUnavailable, clientAddress, redis } from './guestbook'

const LOG = 'visits:log'
const KEEP_DAYS = 30
const KEEP_SECONDS = KEEP_DAYS * 86_400
const MAX_ENTRIES = 500
const REPEAT_SECONDS = 30 * 60

const bots = /bot|crawl|spider|slurp|preview|headless|lighthouse|facebookexternalhit|whatsapp|monitor|curl|wget|python|node|axios/i
const routes = new Set<string>([...pages.map(page => page.id), ...projects.map(projectPath)])

/** Day in Türkiye, e.g. 2026-01-31. */
const day = (time = Date.now()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul' }).format(time)

function decode(value: string | null) {
  if (!value) return undefined
  try { return decodeURIComponent(value).slice(0, 80) } catch { return undefined }
}

function browserName(agent: string) {
  if (/Edg(A|iOS)?\//.test(agent)) return 'Edge'
  if (/OPR\//.test(agent)) return 'Opera'
  if (/SamsungBrowser\//.test(agent)) return 'Samsung Internet'
  if (/Firefox\/|FxiOS\//.test(agent)) return 'Firefox'
  if (/Chrome\/|CriOS\//.test(agent)) return 'Chrome'
  if (/Safari\//.test(agent)) return 'Safari'
  return undefined
}

function systemName(agent: string) {
  if (/iPhone|iPod/.test(agent)) return 'iPhone'
  if (/iPad/.test(agent)) return 'iPad'
  if (/Android/.test(agent)) return 'Android'
  if (/Windows/.test(agent)) return 'Windows'
  if (/Macintosh/.test(agent)) return 'macOS'
  if (/CrOS/.test(agent)) return 'ChromeOS'
  if (/Linux/.test(agent)) return 'Linux'
  return undefined
}

/** Host of the page that linked here; the site's own host is not a source. */
function sourceHost(value: unknown, ownHost: string | null) {
  if (typeof value !== 'string' || !value || value.length > 2000) return undefined
  try {
    const url = new URL(value)
    if (!/^https?:$/.test(url.protocol) || url.host === ownHost) return undefined
    return url.hostname.replace(/^www\./, '').slice(0, 100)
  } catch { return undefined }
}

/** Stores one visit. The address itself is never stored, only a keyed hash used to recognise repeats. */
export async function recordVisit(request: Request, body: unknown) {
  const db = redis()
  const secret = process.env.ADMIN_TOKEN
  const agent = request.headers.get('user-agent') ?? ''
  if (!db || !secret || !agent || bots.test(agent)) return
  const { route, referrer } = (body && typeof body === 'object' ? body : {}) as Record<string, unknown>
  if (typeof route !== 'string' || !routes.has(route)) return

  const hash = (value: string) => createHmac('sha256', secret).update(value).digest('hex').slice(0, 24)
  const address = clientAddress(request)
  const visitor = hash(`${address}|${agent}`)
  if (!await db.set(`visits:seen:${visitor}`, 1, { nx: true, ex: REPEAT_SECONDS })) return
  // A changing user agent must not be enough to flood the list.
  const rateKey = `visits:rate:${hash(address)}`
  const count = await db.incr(rateKey)
  if (count === 1) await db.expire(rateKey, 600)
  if (count > 20) return

  const now = Date.now()
  const visit: Visit = {
    id: crypto.randomUUID(),
    at: new Date(now).toISOString(),
    route,
    city: decode(request.headers.get('x-vercel-ip-city')),
    country: decode(request.headers.get('x-vercel-ip-country')),
    system: systemName(agent),
    browser: browserName(agent),
    source: sourceHost(referrer, request.headers.get('host')),
  }
  const total = `visits:total:${day(now)}`
  const unique = `visits:unique:${day(now)}`
  const tx = db.multi()
  tx.zadd(LOG, { score: now, member: JSON.stringify(visit) })
  tx.zremrangebyscore(LOG, 0, now - KEEP_SECONDS * 1000)
  tx.zremrangebyrank(LOG, 0, -MAX_ENTRIES - 1)
  tx.expire(LOG, KEEP_SECONDS)
  tx.incr(total)
  tx.expire(total, KEEP_SECONDS)
  tx.pfadd(unique, visitor)
  tx.expire(unique, KEEP_SECONDS)
  await tx.exec()
}

export async function visitSummary(limit = 50): Promise<VisitSummary> {
  const db = redis()
  if (!db) throw new GuestbookUnavailable('Visit storage is not configured')
  const now = Date.now()
  const week = Array.from({ length: 7 }, (_, index) => day(now - index * 86_400_000))
  const [entries, totals, today] = await Promise.all([
    db.zrange<(Visit | string)[]>(LOG, 0, limit - 1, { rev: true }),
    db.mget<(number | null)[]>(...week.map(date => `visits:total:${date}`)),
    db.pfcount(`visits:unique:${week[0]}`),
  ])
  return {
    todayVisits: Number(totals[0] ?? 0),
    todayVisitors: today,
    weekVisits: totals.reduce<number>((sum, value) => sum + Number(value ?? 0), 0),
    recent: entries.map(entry => typeof entry === 'string' ? JSON.parse(entry) as Visit : entry)
      .filter(visit => Date.parse(visit.at) > now - KEEP_SECONDS * 1000),
  }
}
