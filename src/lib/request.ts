import { isIPv6 } from 'node:net'

export function clientAddress(request: Request) {
  return request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || request.headers.get('x-real-ip') || 'unknown'
}

/** Address for rate limits. One IPv6 user usually owns a whole /64, so those addresses count as one. */
export function rateAddress(request: Request) {
  const address = clientAddress(request).replace(/^::ffff:(?=\d+\.)/i, '')
  if (!isIPv6(address)) return address
  try {
    const [head, tail] = new URL(`http://[${address}]`).hostname.slice(1, -1).split('::')
    const start = head ? head.split(':') : []
    const end = tail ? tail.split(':') : []
    const groups = [...start, ...Array<string>(8 - start.length - end.length).fill('0'), ...end]
    return `${groups.slice(0, 4).join(':')}::/64`
  } catch { return address }
}

/** False when a browser says the request comes from another site. Requests without browser headers pass; they carry no visitor's identity. */
export function fromOwnSite(request: Request) {
  const site = request.headers.get('sec-fetch-site')
  if (site) return site === 'same-origin' || site === 'none'
  const origin = request.headers.get('origin')
  if (!origin) return true
  try { return new URL(origin).host === request.headers.get('host') } catch { return false }
}

/** Parses a JSON body and stops reading past the limit. Returns null when it is too large or malformed. */
export async function readJson(request: Request, maxBytes = 16_384): Promise<unknown> {
  if (Number(request.headers.get('content-length') ?? 0) > maxBytes || !request.body) return null
  const reader = request.body.getReader()
  const chunks: Uint8Array[] = []
  let size = 0
  try {
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      size += value.byteLength
      if (size > maxBytes) { await reader.cancel(); return null }
      chunks.push(value)
    }
    return JSON.parse(Buffer.concat(chunks).toString('utf8'))
  } catch { return null }
}
