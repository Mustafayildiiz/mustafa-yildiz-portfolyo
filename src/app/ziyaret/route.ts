import { recordVisit } from '@/lib/visits'

export const dynamic = 'force-dynamic'

/** Always answers 204: a visitor should never notice that logging failed. */
export async function POST(request: Request) {
  try {
    const body = await request.text()
    if (body.length <= 4000) await recordVisit(request, JSON.parse(body))
  } catch (error) {
    if (!(error instanceof SyntaxError)) console.error('visit POST failed', error)
  }
  return new Response(null, { status: 204 })
}
