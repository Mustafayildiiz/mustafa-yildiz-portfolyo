import { GithubUnavailable, fetchRepoActivity, projectRepos } from '@/lib/github'

export const dynamic = 'force-dynamic'

/** Latest commits of one project repository; cached for an hour like the profile activity. */
export async function GET(request: Request) {
  const name = new URL(request.url).searchParams.get('name')?.toLowerCase() ?? ''
  if (!projectRepos.has(name)) return Response.json({ error: 'not_found' }, { status: 404 })
  try {
    const activity = await fetchRepoActivity(name)
    if (!activity) return Response.json({ error: 'empty' }, { status: 404, headers: { 'Cache-Control': 'public, s-maxage=3600' } })
    return Response.json(activity, { headers: { 'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400' } })
  } catch (error) {
    if (!(error instanceof GithubUnavailable)) console.error('github repo activity failed', error)
    return Response.json({ error: 'unavailable' }, { status: 503, headers: { 'Cache-Control': 'public, s-maxage=60' } })
  }
}
