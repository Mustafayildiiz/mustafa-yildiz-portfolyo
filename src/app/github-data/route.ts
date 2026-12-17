import { GithubUnavailable, fetchGithubActivity } from '@/lib/github'

export const dynamic = 'force-dynamic'

/** The CDN keeps the answer for an hour, so GitHub is asked at most about once an hour. */
export async function GET() {
  try {
    const activity = await fetchGithubActivity()
    return Response.json(activity, { headers: { 'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400' } })
  } catch (error) {
    if (!(error instanceof GithubUnavailable)) console.error('github activity failed', error)
    return Response.json({ error: 'unavailable' }, { status: 503, headers: { 'Cache-Control': 'public, s-maxage=60' } })
  }
}
