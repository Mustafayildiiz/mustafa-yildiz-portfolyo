import { GuestbookUnavailable, allowSubmission, clientAddress, createNote, listNotes, validateNote } from '@/lib/guestbook'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const notes = (await listNotes('approved')).map(({ id, name, message, createdAt }) => ({ id, name, message, createdAt }))
    return Response.json({ notes }, { headers: { 'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=300' } })
  } catch (error) {
    if (!(error instanceof GuestbookUnavailable)) console.error('guestbook GET failed', error)
    return Response.json({ error: 'unavailable' }, { status: 503 })
  }
}

export async function POST(request: Request) {
  const note = validateNote(await request.json().catch(() => null))
  if (!note) return Response.json({ error: 'invalid_note' }, { status: 400 })
  try {
    if (!await allowSubmission(clientAddress(request))) return Response.json({ error: 'rate_limited' }, { status: 429 })
    const saved = await createNote(note.name, note.message)
    return Response.json({ id: saved.id, createdAt: saved.createdAt }, { status: 201 })
  } catch (error) {
    if (!(error instanceof GuestbookUnavailable)) console.error('guestbook POST failed', error)
    return Response.json({ error: 'unavailable' }, { status: 503 })
  }
}
