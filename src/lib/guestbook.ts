import { Redis } from '@upstash/redis'
import { timingSafeEqual } from 'node:crypto'
import { cleanLinks, publicLinks, type NoteLinks } from '@/noteLinks'

export type NoteStatus = 'pending' | 'approved'
export type StoredNote = { id: string; name: string; message: string; createdAt: string; status: NoteStatus; links?: NoteLinks; editedAt?: string }
export type PublicNote = Pick<StoredNote, 'id' | 'name' | 'message' | 'createdAt' | 'links'>
export type NoteInput = { name: string; message: string; links: NoteLinks }

export const toPublic = ({ id, name, message, createdAt, links }: StoredNote): PublicNote => {
  const shown = publicLinks(links)
  return shown ? { id, name, message, createdAt, links: shown } : { id, name, message, createdAt }
}

const NOTES = 'guestbook:notes'
const queue = (status: NoteStatus) => `guestbook:${status}`

let client: Redis | null | undefined
/** Vercel's Upstash integration sets KV_REST_API_*; a direct Upstash setup uses UPSTASH_REDIS_REST_*. */
export function redis() {
  if (client !== undefined) return client
  const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL
  const token = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN
  client = url && token ? new Redis({ url, token }) : null
  return client
}

export class GuestbookUnavailable extends Error {}
function db() {
  const instance = redis()
  if (!instance) throw new GuestbookUnavailable('Guestbook storage is not configured')
  return instance
}

const parse = (value: unknown): StoredNote | null => {
  const note = typeof value === 'string' ? JSON.parse(value) : value
  return note && typeof note === 'object' && 'id' in note ? note as StoredNote : null
}

export async function listNotes(status: NoteStatus, limit = 100): Promise<StoredNote[]> {
  const ids = await db().zrange<string[]>(queue(status), 0, limit - 1, { rev: true })
  if (!ids.length) return []
  const values = await db().hmget<Record<string, unknown>>(NOTES, ...ids)
  return ids.flatMap(id => {
    const note = parse(values?.[id])
    return note ? [note] : []
  })
}

export function validateNote(body: unknown): NoteInput | null {
  if (!body || typeof body !== 'object') return null
  const { name, message, links } = body as Record<string, unknown>
  if (typeof name !== 'string' || typeof message !== 'string') return null
  const cleanName = name.trim().replace(/\s+/g, ' ')
  const cleanMessage = message.trim()
  if (!cleanName || cleanName.length > 50 || !cleanMessage || cleanMessage.length > 350) return null
  const cleaned = cleanLinks(links)
  if (!cleaned) return null
  return { name: cleanName, message: cleanMessage, links: cleaned }
}

/** At most 5 notes per address every 10 minutes. */
export async function allowSubmission(address: string) {
  const key = `guestbook:rate:${address}`
  const count = await db().incr(key)
  if (count === 1) await db().expire(key, 600)
  return count <= 5
}

const withLinks = (links: NoteLinks) => Object.keys(links).length ? { links } : {}

export async function createNote({ name, message, links }: NoteInput): Promise<StoredNote> {
  const note: StoredNote = { id: crypto.randomUUID(), name, message, createdAt: new Date().toISOString(), status: 'pending', ...withLinks(links) }
  const tx = db().multi()
  tx.hset(NOTES, { [note.id]: JSON.stringify(note) })
  tx.zadd(queue('pending'), { score: Date.parse(note.createdAt), member: note.id })
  await tx.exec()
  return note
}

export async function moderate(id: string, action: 'approve' | 'reject'): Promise<boolean> {
  const note = parse(await db().hget(NOTES, id))
  if (!note) return false
  const tx = db().multi()
  tx.zrem(queue('pending'), id)
  tx.zrem(queue('approved'), id)
  if (action === 'approve') {
    tx.hset(NOTES, { [id]: JSON.stringify({ ...note, status: 'approved' }) })
    tx.zadd(queue('approved'), { score: Date.parse(note.createdAt), member: id })
  } else tx.hdel(NOTES, id)
  await tx.exec()
  return true
}

/** Rewrites a note's text and links; keeps id, date and status. */
export async function updateNote(id: string, input: NoteInput): Promise<boolean> {
  const note = parse(await db().hget(NOTES, id))
  if (!note) return false
  const { links: _old, ...rest } = note
  const next: StoredNote = { ...rest, name: input.name, message: input.message, editedAt: new Date().toISOString(), ...withLinks(input.links) }
  await db().hset(NOTES, { [id]: JSON.stringify(next) })
  return true
}

function isAdmin(request: Request) {
  const expected = process.env.ADMIN_TOKEN
  const header = request.headers.get('authorization') ?? ''
  const given = header.startsWith('Bearer ') ? header.slice(7) : ''
  if (!expected || expected.length < 24 || !given) return false
  const a = Buffer.from(given)
  const b = Buffer.from(expected)
  return a.length === b.length && timingSafeEqual(a, b)
}

const ADMIN_FAILURES = 10
const ADMIN_WINDOW = 600
const adminKey = (address: string) => `guestbook:admin-fail:${address}`

/**
 * Admin check with a limit of 10 wrong keys per address every 10 minutes. Once blocked, even the right key is refused until the window ends.
 * Storage errors don't block sign-in: the key is still checked.
 */
export async function checkAdmin(request: Request): Promise<'ok' | 'denied' | 'limited'> {
  if (!request.headers.get('authorization')) return 'denied'
  const store = redis()
  const key = adminKey(clientAddress(request))
  try {
    if (store && Number(await store.get(key) ?? 0) >= ADMIN_FAILURES) return 'limited'
  } catch (error) { console.error('admin limit read failed', error) }
  if (isAdmin(request)) return 'ok'
  try {
    if (store) {
      const tx = store.multi()
      tx.set(key, 0, { nx: true, ex: ADMIN_WINDOW })
      tx.incr(key)
      await tx.exec()
    }
  } catch (error) { console.error('admin limit write failed', error) }
  return 'denied'
}

/** Every admin route must start with this. Returns the refusal to send, or null when the request carries the right key. */
export async function refuseAdmin(request: Request) {
  const access = await checkAdmin(request)
  if (access === 'ok') return null
  return access === 'limited'
    ? Response.json({ error: 'rate_limited' }, { status: 429 })
    : Response.json({ error: 'unauthorized' }, { status: 401 })
}

export function clientAddress(request: Request) {
  return request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || request.headers.get('x-real-ip') || 'unknown'
}
