import { bio, jobs, projects, social, techStack, text } from './portfolio'
import type { Job, Language, Project, ProjectState, SlashCommand, Social } from './portfolio'

export type GuestDraft = { name?: string; message?: string }
export type MailDraft = { name: string; email: string; subject: string; message: string }
export const mailTopics = [
  { label: ['İş Teklifi', 'Job opportunity'], starter: ['Merhaba Mustafa,\n\nEkibimizdeki bir yazılım mühendisliği rolü hakkında seninle görüşmek isterim.', 'Hi Mustafa,\n\nI’d like to talk with you about a software engineering role on our team.'] },
  { label: ['Proje İş Birliği', 'Project collaboration'], starter: ['Merhaba Mustafa,\n\nBir proje fikrim var ve birlikte çalışma olasılığını konuşmak isterim. Uygunsan kısa bir görüşme planlayabiliriz.', 'Hi Mustafa,\n\nI have a project idea and would like to explore working together. If you’re interested, we could set up a short call.'] },
  { label: ['Tanışma', 'Introduction'], starter: ['Merhaba Mustafa,\n\nÇalışmalarını ilgiyle inceledim. Kendimi tanıtmak ve merhaba demek istedim.', 'Hi Mustafa,\n\nI enjoyed looking through your work and wanted to introduce myself.'] },
  { label: ['Diğer', 'Other'], starter: ['', ''] },
] as const

export type { Job }
export type Greeting = 'hello' | 'thanks' | 'bye' | 'help'
export type TechCategory = 'ai' | 'vision' | 'mobile'

type Intent =
  | { kind: 'project_detail'; items: Project[] }
  | { kind: 'job_detail'; items: Job[] }
  | { kind: 'tech_usage'; techs: string[]; category: TechCategory | null; projects: Project[]; jobs: Job[]; listed: boolean }
  | { kind: 'projects'; filter: 'all' | ProjectState }
  | { kind: 'experience'; resume: boolean }
  | { kind: 'education' }
  | { kind: 'strengths' }
  | { kind: 'availability' }
  | { kind: 'about_stack'; stackOnly: boolean }
  | { kind: 'hobbies' }
  | { kind: 'location' }
  | { kind: 'not_shared' }
  | { kind: 'notes' }
  | { kind: 'guestbook'; draft: GuestDraft }
  | { kind: 'mail'; topic: number | null; starter?: string }
  | { kind: 'contact_social'; items: Social[]; addressOnly: boolean }
  | { kind: 'greeting'; mode: Greeting }

export type ChatMatch = Intent & { score: number; terms: string[] }
export type Kind = Intent['kind']
/** `suggest`: close-but-not-confident topics, offered as “did you mean” when nothing matched. */
export type ChatResult = { language: Language; matches: ChatMatch[]; suggest?: Kind[] }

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

const words = (list: string) => list ? list.split('|') : []
const stopTr = new Set('bir ve ile ne nedir neler mi mu icin bu su bana goster ben sen da de nasil miymis hangi hangisi nerede neden kac var yok ki gibi olarak daha cok en onun o'.split(' '))
const stopEn = new Set('the a an is are what tell me show his can you please to of and he does did do i would like where when how which has have him was at for with in on it its this that your my any there'.split(' '))
const stop = new Set([...stopTr, ...stopEn, 'about'])
/** Keyword roots per topic: [Turkish (matched as stems), English (matched exactly)]. Multi-word roots match consecutive words. */
const lexicon = {
  project_detail: ['detay|ozellik|mimari', 'detail|details|about|spec|specs|architecture|features'],
  job_detail: ['', ''],
  tech_usage: ['', ''],
  projects: ['proje|urun|uygulama|gelistir|aktif|arsiv|planlan|kod|repo|portfolyo', 'project|projects|app|apps|product|products|built|build|builds|building|shipped|active|archive|archived|planned|portfolio|work|made'],
  experience: ['deneyim|tecrube|kariyer|calis|sirket|staj|is gecmisi|is deneyimi|ozgecmis|cv|rol|pozisyon|gorev', 'experience|career|history|timeline|company|companies|worked|intern|internship|internships|role|roles|resume|jobs'],
  education: ['okul|okuy|universite|egitim|mezun|sinif|bolum|ders|lisans|ogrenci|fakulte|diploma', 'study|studies|studied|studying|university|college|school|education|degree|graduate|graduates|graduation|major|courses|coursework|student|semester'],
  strengths: ['guclu yon|guclu yan|neden ben|neden sen|neden birlikte|neden birlikte calismaliyiz|neden ise alalim|ekip calisma|takim calisma|takim oyuncu|yetkinlik|avantaj|farki ne|neden secmeli', 'strength|strengths|why hire|hire him|why him|why work together|work together|why should|teamwork|team player|soft skills|what makes|stand out|advantages'],
  availability: ['is ariyor|is arayisi|ariyor|ariyoruz|musait|uygun mu|uygun musun|freelance|serbest|uzaktan|remote|ise alim|ise alabilir|calisir mi|calisabilir|ise baslayabilir|acik mi|tam zamanli|yari zamanli', 'open to work|available|availability|hire|hiring|freelance|freelancer|remote|relocate|relocation|looking for work|looking for|job search|for hire|full time|part time|contract'],
  about_stack: ['hakkin|kimdir|biyografi|hikaye|prensip|odak|teknoloji|yigin|dil|arac|yetenek|beceri|programlama|bahset|kendin|tanit', 'who|bio|biography|background|principles|focus|stack|tech|technology|technologies|skills|languages|tools|framework|frameworks|programming|introduce'],
  hobbies: ['hobi|okculuk|okcu|bos zaman|bos zamanlarinda|eglence|ilgi alan|spor|keyif', 'hobby|hobbies|archery|fun|free time|spare time|interests|sport|sports|outside of work|outside work'],
  location: ['yasiyor|yasadig|sehir|konum|nereli|memleket|saat kac|saat dilimi|ulke|neredesin', 'based|live|lives|living|location|located|city|country|timezone|time zone|from where|local time'],
  not_shared: ['yas|kac yas|yasinda|dogum|maas|ucret|evli|bekar|sevgili|telefon|numara|ingilizce|yabanci dil|konusuyor|konustugu|konusur|din|boy|kilo|adres bilgisi|ev adresi', 'age|old|how old|born|birthday|salary|pay|wage|married|single|girlfriend|phone|number|english|speak|speaks|spoken|religion|height|weight|home address'],
  notes: ['', ''],
  guestbook: ['yorum|not|ziyaretci|defter|degerlendirme|geri bildirim|yorum birak|not birak|adim|ismim', 'guestbook|comment|comments|note|notes|feedback|review|sign|leave note|leave comment|leave a note|my name'],
  mail: ['mail|eposta|e posta|ileti|mesaj gonder|teklif|is birligi|isbirligi|calisalim|mail at|is teklifi|proje is birligi|tanisma', 'mail|email|send email|send mail|write email|compose|proposal|collaborate|collaboration|collab|job offer|job opportunity|introduction'],
  contact_social: ['iletisim|ulas|hesap|sosyal|profil|link|baglanti|eposta adresi|e posta adresi|mail adresi', 'contact|reach|social|profile|link|links|email address|get in touch'],
  greeting: ['merhaba|merhabalar|selam|selamlar|gunaydin|iyi aksamlar|iyi gunler|iyi geceler|nasilsin|naber|tesekkur|tesekkurler|sagol|sag ol|eyvallah|gorusuruz|hosca kal|kimsin|sen kimsin|sorabilirim|neler sorabilirim|ne yapabilirsin|yardim', 'hello|hi|hey|hiya|howdy|thanks|thank|thank you|thx|cheers|bye|goodbye|see you|who are you|can you do|help|good morning|good evening'],
} as const satisfies Record<Kind, readonly [string, string]>
const neutral = new Set(['mail', 'cv', 'link', 'repo', 'freelance', 'remote', 'hackathon'])
const englishKeywords = new Set(Object.values(lexicon).flatMap(([, english]) => words(english)))
const turkishRoots = new Set(Object.values(lexicon).flatMap(([turkish]) => words(turkish)))
const stackTr = words('teknoloji|yigin|arac|yetenek|beceri|programlama')
const stackEn = words('stack|tech|technology|technologies|skills|tools|framework|frameworks|programming')

/** Technologies he lists, keyed by normalized name. */
const techNames = new Map<string, string>()
for (const name of [...techStack.flatMap(group => group.items), ...projects.flatMap(item => item.stack), ...jobs.flatMap(job => job.stack)]) {
  const key = normalizePrompt(name).replace(/\s*\/.*$/, '').replace(/\s+\d+$/, '')
  if (!techNames.has(key)) techNames.set(key, name)
}
for (const skip of ['kalite guvence', 'smoke test', 'service desk', 'veri isleme', 'sinyal isleme', 'organizasyon', 'ekip calismasi', 'makine ogrenmesi', 'bilgisayarli goru', 'devops']) techNames.delete(skip)
techNames.set('next js', 'Next.js'); techNames.set('nextjs', 'Next.js'); techNames.set('golang', 'Go'); techNames.set('yolo', 'YOLO'); techNames.set('spring', 'Spring Boot'); techNames.set('postgres', 'PostgreSQL'); techNames.set('win32', 'Win32 / WinRT')
/** Well-known technologies he does not list, so the answer can say so instead of guessing. */
const otherTech = new Map<string, string>([
  ['react', 'React'], ['reactjs', 'React'], ['vue', 'Vue'], ['vuejs', 'Vue'], ['angular', 'Angular'], ['svelte', 'Svelte'],
  ['node', 'Node.js'], ['nodejs', 'Node.js'], ['javascript', 'JavaScript'], ['js', 'JavaScript'], ['typescript', 'TypeScript'], ['ts', 'TypeScript'],
  ['kotlin', 'Kotlin'], ['swift', 'Swift'], ['csharp', 'C#'], ['dotnet', '.NET'], ['net', '.NET'], ['cpp', 'C++'], ['php', 'PHP'], ['laravel', 'Laravel'],
  ['django', 'Django'], ['flask', 'Flask'], ['ruby', 'Ruby'], ['rails', 'Rails'], ['kubernetes', 'Kubernetes'], ['k8s', 'Kubernetes'], ['aws', 'AWS'], ['gcp', 'GCP'],
  ['firebase', 'Firebase'], ['mongodb', 'MongoDB'], ['mongo', 'MongoDB'], ['mysql', 'MySQL'], ['redis', 'Redis'], ['graphql', 'GraphQL'], ['tailwind', 'Tailwind'],
  ['nextjs', 'Next.js'], ['unity', 'Unity'], ['scala', 'Scala'], ['terraform', 'Terraform'], ['kafka', 'Kafka'], ['jenkins', 'Jenkins'], ['linux', 'Linux'],
  ['excel', 'Excel'], ['tableau', 'Tableau'], ['solidity', 'Solidity'], ['blockchain', 'Blockchain'], ['c', 'C'],
])

const categories: Record<TechCategory, { roots: readonly [string, string]; uses: (item: Project) => boolean }> = {
  ai: { roots: ['yapay zeka|yapay zek|makine ogrenmesi|derin ogrenme|llm', 'ai|artificial intelligence|machine learning|deep learning|ml|llm|neural'], uses: item => item.stack.some(tech => ['PyTorch', 'YOLO26', 'OpenCV', 'ONNX', 'PaddleOCR', 'Gemini', 'TensorFlow'].includes(tech)) },
  vision: { roots: ['goruntu isleme|bilgisayarli goru|nesne tespiti|ocr|goruntu', 'computer vision|vision|object detection|ocr|image processing'], uses: item => item.stack.some(tech => ['OpenCV', 'YOLO26', 'PaddleOCR', 'ONNX'].includes(tech)) },
  mobile: { roots: ['mobil|android|ios|telefon uygulamasi', 'mobile|android|ios|phone app'], uses: item => item.stack.includes('Flutter') },
}

/** The stack entries behind technology names, with where each was used. */
export const skillsNamed = (names: readonly string[]) => techStack.flatMap(group => group.skills).filter(skill => names.includes(skill.name))

const jobKeys = new Map<Job, readonly string[]>(jobs.map(job => [job, job.keys ?? []]))
const sharedJobKeys = new Set(jobs.flatMap(job => job.keys ?? []).filter((key, i, all) => all.indexOf(key) !== i))

const shortSuffix = /^(?:u|i|a|e|un|in|im|um|lar|ler)(?:um|im|i|u|in|un|iniz|imiz|den|dan|de|da|e|a|le|la)?$/
const matchesStem = (token: string, root: string) => token === root || (token.startsWith(root) &&
  (root.length >= 4 || (root.length === 3 && shortSuffix.test(token.slice(3)))))
/** Optimal string alignment distance (Levenshtein plus adjacent swaps), capped for speed. */
function distance(a: string, b: string, cap = 2) {
  if (Math.abs(a.length - b.length) > cap) return cap + 1
  const rows = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array<number>(b.length).fill(0)])
  for (let j = 1; j <= b.length; j++) rows[0][j] = j
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    const cost = a[i - 1] === b[j - 1] ? 0 : 1
    rows[i][j] = Math.min(rows[i - 1][j] + 1, rows[i][j - 1] + 1, rows[i - 1][j - 1] + cost)
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) rows[i][j] = Math.min(rows[i][j], rows[i - 2][j - 2] + 1)
  }
  return rows[a.length][b.length]
}
/** A misspelling of `root`: whole word for English, word start for Turkish (to allow suffixes). */
function near(token: string, root: string, lang: 'tr' | 'en', limit = 1) {
  // A word that starts with the root is a stem match (or was ruled out on purpose), not a typo.
  if (root.length < 5 || token.length < 4 || token.startsWith(root)) return false
  if (lang === 'en') return distance(token, root, limit) <= limit
  return [root.length - 1, root.length, root.length + 1].some(size => size <= token.length && distance(token.slice(0, size), root, limit) <= limit)
}
const minimumScore = 3
/** Verbs that mean writing a note (“yorum yap”, “yazabilir miyim”), as opposed to reading what others wrote (“yazılan”, “yazmış”). */
const writesNote = (token: string) => /^(?:leave|write|add|post|sign|submit|adim|ismim)$/.test(token) ||
  (/^(?:birak|yaz|yap|ekle|gonder|paylas)/.test(token) && !/^(?:yazil|yapil|birakil|eklen|gonderil|paylasil)/.test(token) && !/(?:mis|misler|mislar|di|ti|dilar|diler|tilar|iyor|iyorlar|anlar|enler)$/.test(token))
const termPattern = /[\p{L}\p{N}#+]+/gu

export function parseChat(prompt: string, fallback: Language, command?: Exclude<SlashCommand['id'], 'clear'>): ChatResult {
  const slashExample = {
    projects: 'projects', experience: 'experience', stack: 'stack', about: 'bio',
    contact: 'contact', notes: 'comments', guestbook: 'leave comment', mail: 'mail',
  }
  const source = command ? slashExample[command] : prompt
  const guest = parseGuest(command ? '' : prompt)
  // Do not score the body of a supplied note as a second request.
  const query = guest.name && guest.message ? source.slice(0, source.lastIndexOf(guest.name)) : source
  const raw = (query.normalize('NFC').replace(/(\p{L})['’](\p{L})/gu, '$1 $2').match(termPattern) ?? []).map(word => word.replace(/^[#+]+/, '')).filter(Boolean)
  const tokens = raw.map(word => normalizePrompt(word).replace(/#/g, 'sharp').replace(/\+\+/g, 'pp').replace(/\+/g, ''))
  const all = tokens.map((token, i) => ({ token, raw: raw[i] }))
  const kept = all.filter(word => !stop.has(word.token))
  const evidence = { tr: new Set<string>(), en: new Set<string>() }
  for (const token of tokens) {
    if (stopTr.has(token)) evidence.tr.add(token)
    if (stopEn.has(token)) evidence.en.add(token)
  }
  if (/[çğıİöşü]/iu.test(query || source)) evidence.tr.add('diacritics')
  if (guest.name) (/ad[ıi]m|ismim/iu.test(source) ? evidence.tr : evidence.en).add('name phrase')

  /** Finds a multi-word root as consecutive words (Turkish words may carry suffixes). */
  const phrase = (root: string, lang: 'tr' | 'en') => {
    const parts = root.split(' ')
    for (let i = 0; i + parts.length <= all.length; i++) {
      const group = all.slice(i, i + parts.length)
      if (group.every((word, k) => lang === 'tr' ? matchesStem(word.token, parts[k]) : word.token === parts[k] || word.token === `${parts[k]}s`)) return group.map(word => word.raw).join(' ')
    }
    return undefined
  }
  type Signal = { term: string; root: string; weight: number; fuzzy?: boolean }
  const scored = {} as Record<Kind, Map<string, Signal>>
  const weak = new Map<Kind, number>()
  const entityTokens = new Set<string>()
  const credit = (kind: Kind, key: string, term: string, weight: number) => scored[kind].set(key, { term, root: key, weight })
  for (const kind of Object.keys(lexicon) as Kind[]) scored[kind] = new Map()

  // Named things first: projects, platforms, jobs and technologies.
  const projectKeys = (item: Project) => [item.name, item.slug, ...(item.aliases ?? [])].flatMap(key => normalizePrompt(key).match(/[\p{L}\p{N}]+/gu) ?? [])
  const namedProjects = projects.filter(item => projectKeys(item).some(key => key.length > 2 && tokens.includes(key) && entityTokens.add(key)) || item.keys?.some(key => phrase(key, 'tr')))
  for (const item of projects) if (!namedProjects.includes(item)) {
    const hit = kept.find(word => projectKeys(item).some(key => key.length >= 5 && near(word.token, key, 'en')))
    if (hit) { namedProjects.push(item); entityTokens.add(hit.token) }
  }
  const namedPlatforms = social.filter(item => {
    const key = normalizePrompt(item.name)
    const hit = kept.find(word => word.token === key || near(word.token, key, 'en'))
    if (hit) entityTokens.add(hit.token)
    return Boolean(hit)
  })
  const jobHits = jobs.map(job => ({ job, keys: (jobKeys.get(job) ?? []).filter(key => key.includes(' ') ? phrase(key, 'tr') : tokens.some(token => token === key || (key.length >= 5 && matchesStem(token, key)))) }))
  // “TUA hackathon” means TUA: a key of its own beats the keys several entries share.
  const ownJobs = jobHits.filter(({ keys }) => keys.some(key => !sharedJobKeys.has(key)))
  const namedJobs = (ownJobs.length ? ownJobs : jobHits.filter(({ keys }) => keys.length)).map(({ job }) => job)
  namedProjects.forEach(item => credit('project_detail', item.slug, item.name, 6))
  namedPlatforms.forEach(item => credit('contact_social', normalizePrompt(item.name), item.name, 6))
  namedJobs.forEach(job => credit('job_detail', job.company, job.company, 6))
  const techs: string[] = []
  let listed = true
  for (const [key, name] of techNames) {
    const term = key.includes(' ') ? phrase(key, 'en') : all.find(word => word.token === key)?.raw
    // “go” is also a verb: count it when capitalized or asked about as a technology.
    if (term && (key !== 'go' || term === 'Go' || tokens.some(token => stackEn.includes(token) || stackTr.includes(token))) && !techs.includes(name)) { techs.push(name); entityTokens.add(key) }
  }
  if (!techs.length) for (const [key, name] of otherTech) {
    const hit = all.find(word => word.token === key && (key.length > 1 || word.raw === 'C'))
    if (hit && !techs.includes(name)) { techs.push(name); listed = false; entityTokens.add(key) }
  }
  if (!techs.length) for (const [key, name] of techNames) if (key.length >= 5 && !key.includes(' ')) {
    const hit = kept.find(word => !entityTokens.has(word.token) && near(word.token, key, 'en'))
    if (hit && !techs.includes(name)) { techs.push(name); entityTokens.add(hit.token) }
  }
  let category: TechCategory | null = null
  for (const [name, item] of Object.entries(categories) as [TechCategory, (typeof categories)[TechCategory]][]) {
    for (const [index, list] of item.roots.entries()) for (const root of words(list)) {
      if (category) break
      const lang = index === 0 ? 'tr' : 'en'
      const term = root.includes(' ') ? phrase(root, lang) : all.find(word => word.token === root || (lang === 'tr' && root.length >= 4 && matchesStem(word.token, root)))?.raw
      if (term) { category = name; credit('tech_usage', `category:${name}`, term, 7); evidence[lang].add(root); root.split(' ').forEach(part => entityTokens.add(part)) }
    }
  }
  techs.forEach(name => credit('tech_usage', normalizePrompt(name), name, 7))

  // Topic keywords.
  for (const kind of Object.keys(lexicon) as Kind[]) {
    const hits = scored[kind]
    for (const [index, entries] of lexicon[kind].entries()) {
      const lang = index === 0 ? 'tr' : 'en'
      for (const root of words(entries)) {
        if (root.includes(' ')) {
          const term = phrase(root, lang)
          if (term) { hits.set(root, { term, root, weight: 5 }); evidence[lang].add(root) }
          continue
        }
        // “About” is evidence for project detail only when a project entity is also present.
        const pool = kind === 'project_detail' && root === 'about' ? all : kept
        const hit = pool.find(({ token }) => lang === 'tr'
          ? (token === root || (!englishKeywords.has(token) && matchesStem(token, root))) && !(root === 'ileti' && token.startsWith('iletis')) && !(root === 'yas' && token.startsWith('yasiyor'))
          : token === root)
        if (hit) {
          hits.set(hit.token, { term: hit.raw, root, weight: 3 })
          if (!neutral.has(root)) evidence[lang].add(hit.token)
          continue
        }
        // Misspellings: only for words that are not already known words or names.
        const typo = kept.find(({ token }) => !entityTokens.has(token) && !englishKeywords.has(token) && !turkishRoots.has(token) && !techNames.has(token) && near(token, root, lang))
        if (typo) {
          if (!hits.has(typo.token)) { hits.set(typo.token, { term: typo.raw, root, weight: 3, fuzzy: true }); evidence[lang].add(typo.token) }
        } else if (kept.some(({ token }) => token.length >= 6 && root.length >= 6 && !entityTokens.has(token) && near(token, root, lang, 2))) weak.set(kind, (weak.get(kind) ?? 0) + 1)
      }
    }
    // The same term inside a matched phrase shouldn't also score as a standalone keyword.
    for (const [key, hit] of hits) if (hit.weight === 3 && [...hits.keys()].some(other => other.includes(' ') && other.split(' ').some(part => matchesStem(key, part)))) hits.delete(key)
  }
  // Detail words only count when a project is actually named.
  if (!namedProjects.length) scored.project_detail.clear()
  if (guest.name || guest.message) credit('guestbook', 'guest draft', source.match(/ad[ıi]m|ismim|my name is|i['’]m|i am|mesaj[ıi]m|yorumum|notum|message|note/iu)?.[0] ?? 'note', 5)
  // “Yorumlar” shows what visitors wrote; “yorum bırak / yorum yap / leave a comment” opens the form.
  if (scored.guestbook.size && !guest.name && !guest.message && !tokens.some(writesNote)) {
    scored.guestbook.forEach((hit, key) => scored.notes.set(key, hit))
    scored.guestbook.clear()
  }
  // “About Mustafa” is a bio request; “tell me about” alone remains below threshold.
  if (!namedProjects.length && (phrase('about mustafa', 'en') || phrase('about himself', 'en') || tokens.length === 1 && tokens[0] === 'about')) {
    credit('about_stack', 'bio', phrase('about mustafa', 'en') ?? phrase('about himself', 'en') ?? 'about', tokens.length === 1 ? 3 : 5)
    evidence.en.add('about')
  }

  // Just his name: show the short bio.
  if (kept.length && kept.every(word => ['mustafa', 'yildiz'].includes(word.token))) credit('about_stack', 'bio', raw.join(' '), 3)

  const roots = (kind: Kind) => [...scored[kind].values()].map(hit => hit.root)
  const only = (kind: Kind, list: string[]) => scored[kind].size > 0 && roots(kind).every(root => list.includes(root))
  const has = (kind: Kind, list: string[]) => roots(kind).some(root => list.includes(root))
  const active = has('projects', ['aktif', 'active'])
  const planned = has('projects', ['planlan', 'planned'])
  const archived = has('projects', ['arsiv', 'archive', 'archived'])
  /** Set when exactly one kind of project was asked for. */
  const states = ([[active, 'active'], [planned, 'planned'], [archived, 'archived']] as const).flatMap(([asked, state]) => asked ? [state] : [])
  const addressOnly = ['adres', 'address'].some(root => tokens.some(token => matchesStem(token, root))) &&
    (scored.mail.size > 0 || scored.contact_social.size > 0) && !has('not_shared', ['ev adresi', 'home address', 'adres bilgisi'])
  if (addressOnly) {
    scored.mail.clear()
    credit('contact_social', 'address', raw[tokens.findIndex(token => matchesStem(token, 'adres') || token === 'address')], 3)
  }
  const job = has('mail', ['is teklifi', 'job offer', 'job opportunity'])
  const collab = has('mail', ['is birligi', 'isbirligi', 'proje is birligi', 'calisalim', 'collaborate', 'collaboration', 'collab'])
  const intro = has('mail', ['tanisma', 'introduction'])
  const generic = ['project', 'projects', 'proje', 'repo', 'kod', 'work', 'uygulama', 'app', 'apps', 'yapti', 'yaptigi', 'made', 'built', 'build', 'gelistir']
  if (collab && !states.length && only('projects', generic)) scored.projects.clear()
  if (scored.mail.size && only('experience', ['calis'])) scored.experience.clear()
  // A question about a specific technology answers the project/stack question itself.
  if (scored.tech_usage.size) {
    if (!states.length && only('projects', generic)) scored.projects.clear()
    if (only('about_stack', [...stackTr, ...stackEn, 'dil', 'languages'])) scored.about_stack.clear()
    if (only('experience', ['deneyim', 'tecrube', 'experience', 'calis', 'worked'])) scored.experience.clear()
  }
  if (scored.availability.size) {
    if (only('projects', generic)) scored.projects.clear()
    if (only('experience', ['calis', 'staj', 'intern', 'worked', 'jobs'])) scored.experience.clear()
    if (only('mail', ['teklif', 'proposal'])) scored.mail.clear()
  }
  if (scored.strengths.size) {
    if (only('experience', ['calis', 'worked'])) scored.experience.clear()
    if (only('projects', generic)) scored.projects.clear()
    if (only('availability', ['hire', 'hiring', 'calisir mi', 'calisabilir'])) scored.availability.clear()
  }
  if (scored.not_shared.size && only('about_stack', ['dil', 'languages'])) scored.about_stack.clear()
  if (scored.education.size && only('experience', ['ders', 'rol'])) scored.experience.clear()
  if (scored.job_detail.size) {
    if (only('experience', ['staj', 'intern', 'internship', 'deneyim', 'experience', 'rol', 'role', 'gorev', 'calis', 'worked'])) {
      scored.job_detail.forEach(hit => { hit.weight += 3 })
      scored.experience.clear()
    }
    if (only('projects', generic)) scored.projects.clear()
  }
  const separate = tokens.some(token => ['and', 've', 'ayrica', 'also', 'plus'].includes(token)) || /[,;]/.test(query)
  if (namedProjects.length && !separate) {
    if (!states.length && only('projects', generic)) scored.projects.clear()
    if (only('about_stack', ['hakkin', 'teknoloji', 'yigin', ...stackEn])) scored.about_stack.clear()
    if (only('experience', ['calis', 'worked'])) scored.experience.clear()
  }
  // Small talk only answers when nothing else was asked.
  const greetingMode: Greeting = has('greeting', ['tesekkur', 'tesekkurler', 'sagol', 'sag ol', 'eyvallah', 'thanks', 'thank', 'thank you', 'thx', 'cheers']) ? 'thanks'
    : has('greeting', ['gorusuruz', 'hosca kal', 'iyi geceler', 'bye', 'goodbye', 'see you']) ? 'bye'
    : has('greeting', ['kimsin', 'sen kimsin', 'sorabilirim', 'neler sorabilirim', 'ne yapabilirsin', 'yardim', 'who are you', 'can you do', 'help']) ? 'help' : 'hello'
  const total = (kind: Kind) => [...scored[kind].values()].reduce((sum, hit) => sum + hit.weight, 0)
  if ((Object.keys(scored) as Kind[]).some(kind => kind !== 'greeting' && total(kind) >= minimumScore)) scored.greeting.clear()

  const language = command ? fallback : evidence.en.size > evidence.tr.size ? 'en' : evidence.tr.size > evidence.en.size ? 'tr' : fallback
  const topic = job ? 0 : collab ? 1 : intro ? 2 : has('mail', ['teklif', 'proposal']) ? 3 : null
  const starter = topic === 3 ? text(language, ['Merhaba Mustafa,\n\nSana bir teklif hakkında yazıyorum. Uygunsan ayrıntıları paylaşmak ve fikrini almak isterim.', 'Hi Mustafa,\n\nI’m writing about a proposal. If you’re interested, I’d like to share the details and hear what you think.']) : undefined
  const usesTech = (stack: readonly string[]) => stack.some(tech => techs.some(name => normalizePrompt(tech).startsWith(normalizePrompt(name).replace(/\s*\/.*$/, ''))))
  const intents: Intent[] = [
    { kind: 'project_detail', items: namedProjects },
    { kind: 'job_detail', items: namedJobs },
    { kind: 'tech_usage', techs, category, projects: projects.filter(item => (category ? categories[category].uses(item) : false) || usesTech(item.stack) || skillsNamed(techs).some(skill => skill.projects?.includes(item.slug))), jobs: jobs.filter(entry => usesTech(entry.stack)), listed },
    { kind: 'projects', filter: states.length === 1 ? states[0] : 'all' },
    { kind: 'experience', resume: has('experience', ['cv', 'resume', 'ozgecmis']) },
    { kind: 'education' },
    { kind: 'strengths' },
    { kind: 'availability' },
    { kind: 'about_stack', stackOnly: roots('about_stack').every(root => [...stackTr, ...stackEn, 'dil', 'languages'].includes(root)) },
    { kind: 'hobbies' },
    { kind: 'location' },
    { kind: 'not_shared' },
    { kind: 'notes' },
    { kind: 'guestbook', draft: guest },
    { kind: 'mail', topic, starter },
    { kind: 'contact_social', items: namedPlatforms.length ? namedPlatforms : [...social], addressOnly: addressOnly && !namedPlatforms.length },
    { kind: 'greeting', mode: greetingMode },
  ]
  const matches = intents.flatMap(intent => {
    const hits = [...scored[intent.kind].values()]
    const score = hits.reduce((sum, hit) => sum + hit.weight, 0)
    return score >= minimumScore ? [{ ...intent, score, terms: command ? [prompt] : [...new Set(hits.map(hit => hit.term))] }] : []
  }).sort((a, b) => b.score - a.score).slice(0, 2)
  const suggest = matches.length ? [] : [...weak.entries()].sort((a, b) => b[1] - a[1]).map(([kind]) => kind).filter(kind => !['greeting', 'job_detail', 'tech_usage', 'project_detail'].includes(kind)).slice(0, 3)
  return { language, matches, ...(suggest.length ? { suggest } : {}) }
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
    ...jobs.flatMap(job => [`${job.company} — ${text(language, job.role)} (${text(language, job.period)})${job.award ? ` · ${text(language, job.award)}` : ''}`, text(language, job.summary), ...(job.highlights ?? []).map(item => `- ${text(language, item)}`), '']),
    language === 'tr' ? 'SEÇİLİ PROJELER' : 'SELECTED PROJECTS',
    ...projects.filter(project => project.state === 'active').map(project => `${project.name} — ${text(language, project.caption)}${project.repo ? ` (${project.repo})` : ''}`), '',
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
