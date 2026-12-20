import { GuestbookUnavailable, refuseAdmin } from '@/lib/guestbook'
import { visitSummary } from '@/lib/visits'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  const refusal = await refuseAdmin(request)
  if (refusal) return refusal
  try {
    return Response.json(await visitSummary(), { headers: { 'Cache-Control': 'no-store' } })
  } catch (error) {
    if (!(error instanceof GuestbookUnavailable)) console.error('visits GET failed', error)
    return Response.json({ error: 'unavailable' }, { status: 503 })
  }
}
