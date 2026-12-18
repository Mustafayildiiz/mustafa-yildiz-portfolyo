import { GuestbookUnavailable, isAdmin, listNotes, moderate, updateNote, validateNote } from '@/lib/guestbook'

export const dynamic = 'force-dynamic'

const unauthorized = () => Response.json({ error: 'unauthorized' }, { status: 401 })

export async function GET(request: Request) {
  if (!isAdmin(request)) return unauthorized()
  try {
    const [pending, approved] = await Promise.all([listNotes('pending', 200), listNotes('approved', 200)])
    return Response.json({ pending, approved }, { headers: { 'Cache-Control': 'no-store' } })
  } catch (error) {
    if (!(error instanceof GuestbookUnavailable)) console.error('admin GET failed', error)
    return Response.json({ error: 'unavailable' }, { status: 503 })
  }
}

export async function POST(request: Request) {
  if (!isAdmin(request)) return unauthorized()
  const body: unknown = await request.json().catch(() => null)
  const { id, action, note } = (body ?? {}) as Record<string, unknown>
  if (typeof id !== 'string' || (action !== 'approve' && action !== 'reject' && action !== 'edit')) return Response.json({ error: 'invalid' }, { status: 400 })
  const edit = action === 'edit' ? validateNote(note) : null
  if (action === 'edit' && !edit) return Response.json({ error: 'invalid_note' }, { status: 400 })
  try {
    const found = edit ? await updateNote(id, edit) : await moderate(id, action as 'approve' | 'reject')
    return found ? Response.json({ ok: true }) : Response.json({ error: 'not_found' }, { status: 404 })
  } catch (error) {
    if (!(error instanceof GuestbookUnavailable)) console.error('admin POST failed', error)
    return Response.json({ error: 'unavailable' }, { status: 503 })
  }
}
