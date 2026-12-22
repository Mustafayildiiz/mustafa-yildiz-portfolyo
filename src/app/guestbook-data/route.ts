import { GuestbookUnavailable, allowSubmission, createNote, publicNotes, validateNote } from '@/lib/guestbook'
import { fromOwnSite, readJson } from '@/lib/request'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const notes = await publicNotes()
    return Response.json({ notes }, { headers: { 'Cache-Control': 'public, s-maxage=10, stale-while-revalidate=30' } })
  } catch (error) {
    if (!(error instanceof GuestbookUnavailable)) console.error('guestbook GET failed', error)
    return Response.json({ error: 'unavailable' }, { status: 503 })
  }
}

export async function POST(request: Request) {
  if (!fromOwnSite(request)) return Response.json({ error: 'forbidden' }, { status: 403 })
  const note = validateNote(await readJson(request))
  if (!note) return Response.json({ error: 'invalid_note' }, { status: 400 })
  try {
    if (!await allowSubmission(request)) return Response.json({ error: 'rate_limited' }, { status: 429 })
    const saved = await createNote(note)
    return Response.json({ id: saved.id, createdAt: saved.createdAt }, { status: 201 })
  } catch (error) {
    if (!(error instanceof GuestbookUnavailable)) console.error('guestbook POST failed', error)
    return Response.json({ error: 'unavailable' }, { status: 503 })
  }
}
