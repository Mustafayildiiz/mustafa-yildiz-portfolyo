import { fromOwnSite, readJson } from '@/lib/request'
import { recordVisit } from '@/lib/visits'

export const dynamic = 'force-dynamic'

/** Always answers 204: a visitor should never notice that logging failed. */
export async function POST(request: Request) {
  try {
    if (fromOwnSite(request)) await recordVisit(request, await readJson(request, 4000))
  } catch (error) {
    console.error('visit POST failed', error)
  }
  return new Response(null, { status: 204 })
}
