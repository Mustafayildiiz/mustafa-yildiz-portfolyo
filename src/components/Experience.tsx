import type { KeyboardEvent, ReactNode } from 'react'
import { jobs, text } from '../portfolio'
import type { Job, Language, Photo, Teammate } from '../portfolio'

/** The photos of one entry, opened at `index` in the viewer. */
export type Gallery = { title: string; photos: readonly Photo[]; index: number }
type IconOf = (name: string) => ReactNode
type OpenGallery = (gallery: Gallery) => void

const sections = [
  { kind: 'work', label: ['İş deneyimi', 'Work'] },
  { kind: 'competition', label: ['Yarışmalar', 'Competitions'] },
  { kind: 'community', label: ['Topluluk', 'Community'] },
  { kind: 'education', label: ['Eğitim', 'Education'] },
] as const

const teammateLinks = [
  { key: 'github', icon: 'github', label: ['GitHub', 'GitHub'] },
  { key: 'linkedin', icon: 'linkedin', label: ['LinkedIn', 'LinkedIn'] },
  { key: 'website', icon: 'globe', label: ['Kişisel site', 'Personal site'] },
] as const

const initials = (name: string) => { const parts = name.split(' '); return `${parts[0][0]}${parts[parts.length - 1][0]}` }

export function AwardBadge({ job, language, icon }: { job: Job; language: Language; icon: IconOf }) {
  if (!job.award) return null
  return <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[#d9a53a]/50 bg-[#d9a53a]/15 px-2.5 py-1 text-sm font-semibold text-ink">{icon('trophy')}{text(language, job.award)}</span>
}

/** Teammates with links to their own profiles. */
export function TeamList({ team, language, icon, compact = false }: { team: readonly Teammate[]; language: Language; icon: IconOf; compact?: boolean }) {
  return <ul className={`grid grid-cols-[minmax(0,1fr)] gap-2 ${compact ? '' : 'lg:grid-cols-3'}`}>
    {team.map(person => <li key={person.name} className="flex min-w-0 items-center gap-2.5 rounded-xl border border-line bg-tint/40 py-1 pr-1 pl-2.5">
      <span aria-hidden="true" className={`grid size-8 shrink-0 place-items-center rounded-full border border-line bg-tint font-mono text-xs font-medium text-sub ${compact ? '' : 'lg:hidden'}`}>{initials(person.name)}</span>
      <span className="min-w-0 flex-1 text-sm leading-snug font-medium">{person.name}</span>
      <span className="flex shrink-0">
        {teammateLinks.map(link => person[link.key] && <a key={link.key} href={person[link.key]} target="_blank" rel="noreferrer" aria-label={`${person.name} · ${text(language, link.label)}`} title={text(language, link.label)} className="tactile grid h-11 w-9 place-items-center rounded-lg text-quiet hover:bg-hover hover:text-ink">{icon(link.icon)}</a>)}
      </span>
    </li>)}
  </ul>
}

/** One large photo with the rest beside it; below them on small screens. */
export function JobPhotos({ job, language, onOpen }: { job: Job; language: Language; onOpen: OpenGallery }) {
  const photos = job.photos
  if (!photos?.length) return null
  return <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
    {photos.map((photo, index) => <button key={photo.src} type="button" onClick={() => onOpen({ title: job.company, photos, index })}
      className={`group relative min-w-0 cursor-zoom-in overflow-hidden rounded-xl border border-line bg-tint ${index === 0 ? 'col-span-2 aspect-3/2 sm:row-span-2 sm:aspect-auto' : 'aspect-3/2'}`}>
      <img src={photo.src} alt={text(language, photo.alt)} width={photo.width} height={photo.height} loading="lazy" decoding="async" style={photo.focus ? { objectPosition: photo.focus } : undefined}
        className="absolute inset-0 size-full object-cover transition-transform duration-500 ease-glide group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"/>
      {photo.label && <span className="absolute bottom-2 left-2 rounded-full bg-black/65 px-2.5 py-1 text-xs font-medium text-white">{text(language, photo.label)}</span>}
    </button>)}
  </div>
}

export function ExperienceTimeline({ language, icon, onOpen }: { language: Language; icon: IconOf; onOpen: OpenGallery }) {
  const t = (tr: string, en: string) => language === 'tr' ? tr : en
  return <div className="space-y-12 md:space-y-16">
    {sections.map(section => {
      const entries = jobs.filter(job => job.kind === section.kind)
      return entries.length > 0 && <section key={section.kind} aria-labelledby={`experience-${section.kind}`} className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[150px_minmax(0,1fr)] lg:gap-8">
        <h2 id={`experience-${section.kind}`} className="text-lg font-semibold tracking-tight lg:sticky lg:top-6 lg:self-start lg:pt-5">{text(language, section.label)}</h2>
        <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
          {entries.map(job => <article key={job.company} className="glass min-w-0 rounded-3xl p-4 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
              <div className="min-w-0">
                <h3 className="text-xl font-semibold tracking-tight">{job.company}</h3>
                <p className="mt-1 text-[15px] text-sub">{text(language, job.role)}</p>
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <AwardBadge job={job} language={language} icon={icon}/>
                <p className="flex items-center gap-2 font-mono text-sm text-sub">{job.current && <span aria-hidden="true" className="size-2 rounded-full bg-[#22c55e]"/>}{text(language, job.period)}</p>
              </div>
            </div>
            {job.photos && <div className="mt-5"><JobPhotos job={job} language={language} onOpen={onOpen}/></div>}
            <p className="mt-5 max-w-prose text-[15px] leading-relaxed text-sub">{text(language, job.summary)}</p>
            {job.highlights && <ul className="mt-3 max-w-prose list-disc space-y-1.5 pl-5 text-[15px] leading-relaxed text-sub marker:text-quiet">{job.highlights.map(item => <li key={item[1]}>{text(language, item)}</li>)}</ul>}
            <div className="mt-5 flex flex-wrap gap-2">{job.stack.map(item => <span key={item} className="rounded-full border border-line bg-tint px-2.5 py-1 font-mono text-xs text-sub">{item}</span>)}</div>
            {job.post && <a href={job.post} target="_blank" rel="noreferrer" className="tactile mt-4 inline-flex min-h-11 items-center gap-2 rounded-xl border border-line bg-tint px-3.5 text-sm font-medium hover:bg-hover">{icon('linkedin')}{t('LinkedIn gönderisi', 'LinkedIn post')}{icon('external')}</a>}
            {job.team && <div className="mt-6 border-t border-line pt-5">
              <h4 className="mb-3 text-sm font-semibold">{t('Takım arkadaşlarım', 'My teammates')}</h4>
              <TeamList team={job.team} language={language} icon={icon}/>
            </div>}
          </article>)}
        </div>
      </section>
    })}
  </div>
}

/** Contents of the photo dialog. Left and right arrow keys move between photos. */
export function PhotoViewer({ gallery, language, icon, onChange, onClose }: { gallery: Gallery; language: Language; icon: IconOf; onChange: (gallery: Gallery) => void; onClose: () => void }) {
  const t = (tr: string, en: string) => language === 'tr' ? tr : en
  const { photos, index, title } = gallery
  const photo = photos[index]
  const move = (step: number) => onChange({ ...gallery, index: (index + step + photos.length) % photos.length })
  const button = 'tactile grid size-11 shrink-0 place-items-center rounded-xl text-sub hover:bg-hover hover:text-ink'
  const keys = (event: KeyboardEvent) => {
    if (photos.length < 2 || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return
    event.preventDefault()
    move(event.key === 'ArrowLeft' ? -1 : 1)
  }
  return <div onKeyDown={keys} className="flex min-h-0 flex-col">
    <div className="flex shrink-0 items-center justify-between gap-3 border-b border-line py-2 pr-2 pl-5">
      <h2 className="min-w-0 truncate text-base font-semibold tracking-tight">{title}</h2>
      <div className="flex items-center">
        {photos.length > 1 && <>
          <span className="mr-2 font-mono text-sm text-quiet tabular-nums">{index + 1}/{photos.length}</span>
          <button type="button" className={button} aria-label={t('Önceki görsel', 'Previous image')} onClick={() => move(-1)}>{icon('left')}</button>
          <button type="button" className={button} aria-label={t('Sonraki görsel', 'Next image')} onClick={() => move(1)}>{icon('right')}</button>
        </>}
        <button autoFocus type="button" className={button} aria-label={t('Kapat', 'Close')} onClick={onClose}>{icon('close')}</button>
      </div>
    </div>
    <figure className="min-h-0 p-3 sm:p-4">
      <img key={photo.src} src={photo.src} alt={text(language, photo.alt)} width={photo.width} height={photo.height} className={`mx-auto h-auto ${photos.length > 1 ? 'max-h-[calc(85dvh-212px)]' : 'max-h-[calc(85dvh-130px)]'} w-auto max-w-full rounded-xl object-contain ${photo.bright ? 'shot-bright' : ''}`}/>
      <figcaption aria-live="polite" className="mt-3 text-center text-sm text-sub">{photo.label ? `${text(language, photo.label)}: ` : ''}{text(language, photo.alt)}</figcaption>
    </figure>
    {photos.length > 1 && <ul className="flex shrink-0 gap-2 overflow-x-auto px-3 pb-3 sm:justify-center sm:px-4">{photos.map((item, i) => <li key={item.src} className="shrink-0"><button type="button" aria-current={i === index} aria-label={text(language, item.alt)} onClick={() => onChange({ ...gallery, index: i })} className={`block h-14 overflow-hidden rounded-lg border-2 ${i === index ? 'border-current' : 'border-transparent opacity-60 hover:opacity-100'}`} style={{ aspectRatio: Math.max(.62, Math.min(1.7, item.width / item.height)) }}><img src={item.src} alt="" loading="lazy" decoding="async" className={`size-full object-cover object-top ${item.bright ? 'shot-bright' : ''}`}/></button></li>)}</ul>}
  </div>
}
