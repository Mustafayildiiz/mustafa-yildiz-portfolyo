import { bio, jobs, projects, social, techStack, text } from './portfolio'
import type { Language, Project, SlashCommand, Social } from './portfolio'

export type GuestDraft = { name?: string; message?: string }
export type MailDraft = { name: string; email: string; subject: string; message: string }
export const mailTopics = [
  { label: ['İş Teklifi', 'Job opportunity'], starter: ['Merhaba Mustafa,\n\nEkibimizdeki bir yazılım mühendisliği rolü hakkında seninle görüşmek isterim.', 'Hi Mustafa,\n\nI’d like to talk with you about a software engineering role on our team.'] },
  { label: ['Proje İş Birliği', 'Project collaboration'], starter: ['Merhaba Mustafa,\n\nBir proje fikrim var ve birlikte çalışma olasılığını konuşmak isterim. Uygunsan kısa bir görüşme planlayabiliriz.', 'Hi Mustafa,\n\nI have a project idea and would like to explore working together. If you’re interested, we could set up a short call.'] },
  { label: ['Tanışma', 'Introduction'], starter: ['Merhaba Mustafa,\n\nÇalışmalarını ilgiyle inceledim. Kendimi tanıtmak ve merhaba demek istedim.', 'Hi Mustafa,\n\nI enjoyed looking through your work and wanted to introduce myself.'] },
  { label: ['Diğer', 'Other'], starter: ['', ''] },
] as const

type Intent =
  | { kind: 'project_detail'; items: Project[] }
  | { kind: 'projects'; filter: 'all' | 'active' | 'archive' }
  | { kind: 'experience'; resume: boolean }
  | { kind: 'about_stack'; stackOnly: boolean }
  | { kind: 'guestbook'; draft: GuestDraft }
  | { kind: 'mail'; topic: number | null; starter?: string }
  | { kind: 'contact_social'; items: Social[]; addressOnly: boolean }

export type ChatMatch = Intent & { score: number; terms: string[] }
export type ChatResult = { language: Language; matches: ChatMatch[] }
type Kind = Intent['kind']

export function normalizePrompt(value: string) {
  return value.normalize('NFC').toLocaleLowerCase('tr-TR').normalize('NFD').replace(/\p{Diacritic}/gu, '').replaceAll('ı', 'i').replace(/[’‘]/g, "'").trim()
}

export function parseGuest(value: string, followUp = false): GuestDraft {
  const named = value.match(/(?:^|[\s:])(?:ad[ıi]m|ismim|takma ad[ıi]m|my name is)\s*[:=]?\s*([^,;.!?\n]+)(?:[,;.!?\n]+\s*([\s\S]+))?/iu)
    ?? value.match(/(?:^|[\s:])(?:[Ii]['’]m|[Ii] am)\s+(\p{Lu}[\p{L}'’-]*(?:\s+\p{Lu}[\p{L}'’-]*){0,2})\s*[,;.!:\n]+\s*([\s\S]+)/u)
  const body = value.match(/(?:^|\s)(?:mesaj[ıi]m|yorumum|notum|message|note)\s*:\s*([\s\S]+)/iu)
  const name = named?.[1]?.trim()
  let message = body?.[1]?.trim() ?? named?.[2]?.replace(/^(?:mesaj[ıi]m|yorumum|notum|message|note)\s*:\s*/iu, '').trim()
  if (!message && !name && followUp && !value.includes('?')) message = value.trim()
  return { ...(name ? { name: name.slice(0, 50) } : {}), ...(message ? { message: message.slice(0, 350) } : {}) }
}

const words = (list: string) => list.split('|')
const stopTr = new Set('bir ve ile ne nedir neler mi mı mu mü icin bu su bana goster ben sen da de nasil miymis'.split(' '))
const stopEn = new Set('the a an is are what tell me show his can you please to of and he does i would like'.split(' '))
const stop = new Set([...stopTr, ...stopEn, 'about'])
const lexicon = {
  project_detail: ['detay|ozellik|mimari|teknoloji', 'detail|details|about|stack|spec|specs|architecture|features'],
  projects: ['proje|urun|uygulama|gelistir|aktif|arsiv|planlan|kod|repo|portfolyo', 'project|projects|app|apps|product|products|built|build|builds|building|shipped|active|archive|archived|planned|portfolio|work'],
  experience: ['deneyim|tecrube|kariyer|calis|sirket|staj|is gecmisi|ozgecmis|cv|rol|pozisyon|neden ben|neden birlikte calismaliyiz', 'experience|career|history|timeline|company|worked|intern|internship|role|roles|hire|hiring|why hire|why work together|resume'],
  about_stack: ['hakkin|kimdir|kim|biyografi|hikaye|egitim|okul|prensip|odak|teknoloji|yigin|dil|arac|yetenek', 'who|bio|biography|background|principles|focus|stack|tech|technology|skills|languages|tools|education|framework|frameworks'],
  guestbook: ['yorum|not|ziyaretci|defter|degerlendirme|geri bildirim|yorum birak|not birak|adim|ismim', 'guestbook|comment|comments|note|notes|feedback|review|sign|leave note|leave comment|my name'],
  mail: ['mail|eposta|e posta|ileti|mesaj gonder|teklif|is birligi|isbirligi|calisalim|mail at|is teklifi|proje is birligi|tanisma', 'mail|email|send email|send mail|write email|compose|proposal|collaborate|collaboration|collab|job offer|job opportunity|freelance|introduction'],
  contact_social: ['iletisim|ulas|hesap|sosyal|profil|link|baglanti|eposta adresi|e posta adresi|mail adresi', 'contact|reach|social|profile|link|links|email address|get in touch'],
} as const satisfies Record<Kind, readonly [string, string]>
const neutral = new Set(['mail', 'cv', 'link', 'repo', 'freelance'])
const englishKeywords = new Set(Object.values(lexicon).flatMap(([, english]) => words(english)))
const stackTr = words('teknoloji|yigin|dil|arac|yetenek')
const stackEn = words('stack|tech|technology|skills|languages|tools|framework|frameworks')
const stackNames = new Set(techStack.flatMap(group => group.items.map(item => normalizePrompt(item))))
const shortSuffix = /^(?:u|i|a|e|un|in|im|um|lar|ler)(?:um|im|i|u|in|un|iniz|imiz|den|dan|de|da|e|a|le|la)?$/
const matchesStem = (token: string, root: string) => token === root || (token.startsWith(root) &&
  (root.length >= 4 || (root.length === 3 && shortSuffix.test(token.slice(3)))))
const minimumScore = 3
const termPattern = /[\p{L}\p{N}]+/gu

export function parseChat(prompt: string, fallback: Language, command?: Exclude<SlashCommand['id'], 'clear'>): ChatResult {
  const slashExample = {
    projects: 'projects', experience: 'experience', stack: 'stack', about: 'bio',
    contact: 'contact', guestbook: 'guestbook', mail: 'mail',
  }
  const source = command ? slashExample[command] : prompt
  const guest = parseGuest(command ? '' : prompt)
  // Do not score the body of a supplied note as a second request.
  const query = guest.name && guest.message ? source.slice(0, source.lastIndexOf(guest.name)) : source
  const raw = query.normalize('NFC').match(termPattern) ?? []
  const tokens = raw.map(normalizePrompt)
  const kept = tokens.flatMap((token, index) => stop.has(token) ? [] : [{ token, raw: raw[index] }])
  const phrases = new Map<string, string>()
  for (const list of [tokens.map((token, i) => ({ token, raw: raw[i] })), kept]) {
    for (let i = 0; i < list.length; i++) for (const n of [2, 3]) {
      const group = list.slice(i, i + n)
      if (group.length !== n || group.every(word => stop.has(word.token))) continue
      phrases.set(group.map(word => word.token).join(' '), group.map(word => word.raw).join(' '))
    }
  }
  const evidence = { tr: new Set<string>(), en: new Set<string>() }
  for (const token of tokens) {
    if (stopTr.has(token)) evidence.tr.add(token)
    if (stopEn.has(token)) evidence.en.add(token)
  }
  if (/[çğıİöşü]/iu.test(query || source)) evidence.tr.add('diacritics')
  if (guest.name) (/ad[ıi]m|ismim/iu.test(source) ? evidence.tr : evidence.en).add('name phrase')

  type Signal = { term: string; root: string; weight: number }
  const scored = {} as Record<Kind, Map<string, Signal>>
  for (const kind of Object.keys(lexicon) as Kind[]) {
    const hits = scored[kind] = new Map<string, Signal>()
    for (const [index, entries] of lexicon[kind].entries()) {
      const lang = index === 0 ? 'tr' : 'en'
      for (const root of words(entries)) {
        if (root.includes(' ')) {
          const term = phrases.get(root)
          if (term) { hits.set(root, { term, root, weight: 5 }); evidence[lang].add(root) }
        } else {
          // “About” is evidence for project detail only when a project entity is also present.
          const hit = (kind === 'project_detail' && root === 'about' ? tokens.map((token, i) => ({ token, raw: raw[i] })) : kept)
            .find(({ token }) => lang === 'tr' ? (token === root || (!englishKeywords.has(token) && matchesStem(token, root))) && !(root === 'ileti' && token.startsWith('iletisim')) : token === root)
          if (hit) {
            hits.set(hit.token, { term: hit.raw, root, weight: 3 })
            if (!neutral.has(root)) evidence[lang].add(hit.token)
          }
        }
      }
    }
    // The same term inside a matched phrase shouldn't also score as a standalone keyword.
    for (const [key, hit] of hits) if (hit.weight === 3 && [...hits.keys()].some(phrase => phrase.includes(' ') && phrase.split(' ').includes(key))) hits.delete(key)
  }
  const projectKeys = (item: Project) => [item.name, item.slug, ...(item.aliases ?? [])].flatMap(key => normalizePrompt(key).match(termPattern) ?? [])
  const namedProjects = projects.filter(item => projectKeys(item).some(key => key.length > 2 && tokens.includes(key)))
  const namedPlatforms = social.filter(item => tokens.includes(normalizePrompt(item.name)))
  const credit = (kind: Kind, key: string, term: string, weight: number) => scored[kind].set(key, { term, root: key, weight })
  namedProjects.forEach(item => credit('project_detail', item.slug, item.name, 6))
  if (!namedProjects.length) scored.project_detail.clear()
  namedPlatforms.forEach(item => credit('contact_social', normalizePrompt(item.name), item.name, 6))
  if (guest.name || guest.message) credit('guestbook', 'guest draft', source.match(/ad[ıi]m|ismim|my name is|i['’]m|i am|mesaj[ıi]m|yorumum|notum|message|note/iu)?.[0] ?? 'note', 5)
  for (const name of stackNames) {
    const term = phrases.get(name) ?? kept.find(item => item.token === name)?.raw
    if (term && (name !== 'go' || term === 'Go' || tokens.some(token => stackEn.includes(token) || stackTr.includes(token)))) credit('about_stack', name, term, 6)
  }
  // “About Mustafa” is a bio request; “tell me about” alone remains below threshold.
  if (!namedProjects.length && (phrases.has('about mustafa') || phrases.has('about himself') || tokens.length === 1 && tokens[0] === 'about')) {
    credit('about_stack', 'bio', phrases.get('about mustafa') ?? phrases.get('about himself') ?? 'about', tokens.length === 1 ? 3 : 5)
    evidence.en.add('about')
  }

  const has = (kind: Kind, roots: string[]) => [...scored[kind].values()].some(hit => roots.includes(hit.root))
  const active = has('projects', ['aktif', 'active'])
  const archived = has('projects', ['arsiv', 'planlan', 'archive', 'archived', 'planned'])
  const addressOnly = ['adres', 'address'].some(root => tokens.some(token => matchesStem(token, root))) &&
    (scored.mail.size > 0 || scored.contact_social.size > 0)
  if (addressOnly) {
    scored.mail.clear()
    credit('contact_social', 'address', raw[tokens.findIndex(token => matchesStem(token, 'adres') || token === 'address')], 3)
  }
  const job = has('mail', ['is teklifi', 'job offer', 'job opportunity'])
  const collab = has('mail', ['is birligi', 'isbirligi', 'proje is birligi', 'calisalim', 'collaborate', 'collaboration', 'collab', 'freelance'])
  const intro = has('mail', ['tanisma', 'introduction'])
  if (collab && !active && !archived && [...scored.projects.values()].every(hit => ['project', 'proje', 'work'].includes(hit.root))) scored.projects.clear()
  if (scored.mail.size && [...scored.experience.values()].every(hit => hit.root === 'calis')) scored.experience.clear()
  const separate = tokens.some(token => ['and', 've', 'ayrica', 'also', 'plus'].includes(token)) || /[,;]/.test(query)
  if (namedProjects.length && !separate) {
    if (!active && !archived && [...scored.projects.values()].every(hit => ['project', 'projects', 'proje', 'repo', 'kod'].includes(hit.root))) scored.projects.clear()
    if ([...scored.about_stack.values()].every(hit => ['hakkin', 'teknoloji', 'yigin', ...stackEn, ...stackNames].includes(hit.root))) scored.about_stack.clear()
  }
  const language = command ? fallback : evidence.en.size > evidence.tr.size ? 'en' : evidence.tr.size > evidence.en.size ? 'tr' : fallback
  const topic = job ? 0 : collab ? 1 : intro ? 2 : has('mail', ['teklif', 'proposal']) ? 3 : null
  const starter = topic === 3 ? text(language, ['Merhaba Mustafa,\n\nSana bir teklif hakkında yazıyorum. Uygunsan ayrıntıları paylaşmak ve fikrini almak isterim.', 'Hi Mustafa,\n\nI’m writing about a proposal. If you’re interested, I’d like to share the details and hear what you think.']) : undefined
  const intents: Intent[] = [
    { kind: 'project_detail', items: namedProjects },
    { kind: 'projects', filter: active === archived ? 'all' : active ? 'active' : 'archive' },
    { kind: 'experience', resume: has('experience', ['cv', 'resume', 'ozgecmis']) },
    { kind: 'about_stack', stackOnly: [...scored.about_stack.values()].every(hit => [...stackTr, ...stackEn, ...stackNames].includes(hit.root)) },
    { kind: 'guestbook', draft: guest },
    { kind: 'mail', topic, starter },
    { kind: 'contact_social', items: namedPlatforms.length ? namedPlatforms : [...social], addressOnly: addressOnly && !namedPlatforms.length },
  ]
  return { language, matches: intents.flatMap(intent => {
    const hits = [...scored[intent.kind].values()]
    const score = hits.reduce((sum, hit) => sum + hit.weight, 0)
    return score >= minimumScore ? [{ ...intent, score, terms: command ? [prompt] : [...new Set(hits.map(hit => hit.term))] }] : []
  }).sort((a, b) => b.score - a.score).slice(0, 2) }
}

export function mailto(recipient: string, draft: MailDraft, language: Language) {
  const sender = language === 'tr' ? 'Gönderen' : 'Sender'
  return `mailto:${recipient}?subject=${encodeURIComponent(draft.subject)}&body=${encodeURIComponent(`${draft.message}\n\n${sender}: ${draft.name} <${draft.email}>`)}`
}

export function downloadResume(language: Language) {
  const resume = [
    'Mustafa Yıldız', language === 'tr' ? 'Yazılım Mühendisliği öğrencisi · İnönü Üniversitesi' : 'Software Engineering student · İnönü University', '',
    ...bio.map(item => text(language, item)), '',
    language === 'tr' ? 'DENEYİM' : 'EXPERIENCE',
    ...jobs.flatMap(job => [`${job.company} — ${text(language, job.role)} (${text(language, job.period)})`, text(language, job.summary), '']),
    language === 'tr' ? 'SEÇİLİ PROJELER' : 'SELECTED PROJECTS',
    ...projects.filter(project => project.active).map(project => `${project.name} — ${text(language, project.caption)}${project.repo ? ` (${project.repo})` : ''}`), '',
    language === 'tr' ? 'BAĞLANTILAR' : 'LINKS',
    ...social.map(item => `${item.name}: ${item.url}`),
  ].join('\n')
  const url = URL.createObjectURL(new Blob([resume], { type: 'text/plain;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = 'Mustafa-Yildiz-CV.txt'
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
