/** Optional contact links a visitor can attach to a guestbook note. Shared by the client forms and the server validator. */
export type NoteLinks = { email?: string; linkedin?: string; github?: string; website?: string }
export type LinkKey = keyof NoteLinks
/** An approved note as the public API returns it. */
export type VisitorNote = { id: string; name: string; message: string; createdAt: string; messageEn?: string | null; links?: NoteLinks }

export const LINK_MAX = 200
export const EMAIL_MAX = 254

export const linkFields: readonly { key: LinkKey; icon: string; label: readonly [string, string]; placeholder: string; type: 'email' | 'url'; autoComplete: string; public: boolean }[] = [
  { key: 'email', icon: 'mail', label: ['E-posta', 'Email'], placeholder: 'ad@ornek.com', type: 'email', autoComplete: 'email', public: false },
  { key: 'linkedin', icon: 'linkedin', label: ['LinkedIn', 'LinkedIn'], placeholder: 'linkedin.com/in/…', type: 'url', autoComplete: 'url', public: true },
  { key: 'github', icon: 'github', label: ['GitHub', 'GitHub'], placeholder: 'github.com/…', type: 'url', autoComplete: 'url', public: true },
  { key: 'website', icon: 'globe', label: ['Web sitesi', 'Website'], placeholder: 'ornek.com', type: 'url', autoComplete: 'url', public: true },
]

/** Reads the `link_<key>` inputs of a form; empty values are dropped. */
export function linksFromForm(data: FormData): NoteLinks {
  const links: NoteLinks = {}
  for (const field of linkFields) {
    const value = String(data.get(`link_${field.key}`) ?? '').trim()
    if (value) links[field.key] = value
  }
  return links
}

/** Public-safe copy: the email is only for the site owner. */
export function publicLinks(links?: NoteLinks): NoteLinks | undefined {
  if (!links) return undefined
  const { email: _email, ...rest } = links
  return Object.keys(rest).length ? rest : undefined
}

const hostRules: Partial<Record<LinkKey, (host: string) => boolean>> = {
  linkedin: host => host === 'linkedin.com' || host.endsWith('.linkedin.com'),
  github: host => host === 'github.com' || host === 'www.github.com',
}

/** Encoded, so an address can't smuggle extra recipients or a body into the mail draft. */
export const mailtoHref = (address: string) => `mailto:${encodeURIComponent(address).replace(/%40/g, '@')}`

/** Normalizes one link. Returns undefined when empty, null when invalid. */
export function cleanLink(key: LinkKey, raw: unknown): string | undefined | null {
  if (raw === undefined || raw === null) return undefined
  if (typeof raw !== 'string') return null
  const value = raw.trim()
  if (!value) return undefined
  if (key === 'email') return value.length <= EMAIL_MAX && /^[^\s@<>"'?&#%,;:\\/()]+@[\p{L}\p{N}.-]+\.[\p{L}\p{N}-]{2,}$/u.test(value) ? value : null
  if (value.length > LINK_MAX || /\s/.test(value)) return null
  const withScheme = /^[a-z][a-z0-9+.-]*:/i.test(value) ? value : `https://${value.replace(/^\/+/, '')}`
  let url: URL
  try { url = new URL(withScheme) } catch { return null }
  if (url.protocol === 'http:') url.protocol = 'https:'
  if (url.protocol !== 'https:' || url.username || url.password || !url.hostname.includes('.')) return null
  const rule = hostRules[key]
  if (rule && !rule(url.hostname.toLowerCase())) return null
  const result = url.toString()
  return result.length <= LINK_MAX ? result : null
}

/** Validates every provided link; null if any is invalid. */
export function cleanLinks(raw: unknown): NoteLinks | null {
  if (raw === undefined || raw === null) return {}
  if (typeof raw !== 'object' || Array.isArray(raw)) return null
  const input = raw as Record<string, unknown>
  const links: NoteLinks = {}
  for (const field of linkFields) {
    const value = cleanLink(field.key, input[field.key])
    if (value === null) return null
    if (value) links[field.key] = value
  }
  return links
}
