'use client'

import dynamic from 'next/dynamic'
import Image from 'next/image'
import { lazy, Suspense, useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from 'react'
import type { CSSProperties, FormEvent, KeyboardEvent, MouseEvent, ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { assistant, bio, contactEmail as email, jobs, noteMoods, pages, projectPath, projects, projectStates, slashCommands, social, stateLabel, suggestions, techStack, text } from './portfolio'
import type { Job, Language, Project, ProjectState, SlashCommand, Social } from './portfolio'
import Landscape from './components/Landscape'
import Preview from './components/ProjectPreview'
import { GithubChatCard, RepoCommits } from './components/GithubActivity'
import ProfileInspector, { ProfileContent } from './components/ProfileInspector'
import { Floating, HoldLink, SidebarNavigation, glassTilt, magnetic } from './components/WorkspaceMotion'
import { NoteLinkFields, NoteLinkIcons } from './components/NoteLinkFields'
import { linksFromForm, publicLinks, type NoteLinks, type VisitorNote } from './noteLinks'
import { OWNER_KEY, VISIT_KEY } from './visitTypes'
import { AwardBadge, ExperienceTimeline, JobPhotos, PhotoViewer, TeamList } from './components/Experience'
import type { Gallery } from './components/Experience'
import { FlowDiagram, projectScreens } from './components/ProjectDetails'
import { SystemDiagram } from './components/SystemDiagram'
import { AboutBento } from './components/PortfolioSections'
import { ContactPage } from './components/Contact'
import { SkillLinks } from './components/Skills'
import { ActionSurface, GuestCard, MailCard, VisitorNotesCard, chatButton } from './components/ChatCards'
import { downloadResume, mailto, normalizePrompt, parseChat, parseGuest, skillsNamed } from './chatActions'
import type { ChatMatch, ChatResult, MailDraft } from './chatActions'

// Loaded only when someone types the hidden /yonetim command.
const ModerationPanel = dynamic(() => import('./components/ModerationPanel'), { ssr: false })
// Only a few project pages have one.
const ProjectDemo = lazy(() => import('./components/ProjectDemos'))

const paths: Record<string, ReactNode> = {
  chat: <><path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H5l1.5-3A7.5 7.5 0 1 1 20 11.5Z"/><path d="M9 11.5h7"/></>,
  search: <><circle cx="10.8" cy="10.8" r="5.8"/><path d="m15 15 4 4"/></>,
  grid: <><rect x="4" y="4" width="6" height="6" rx="1.2"/><rect x="14" y="4" width="6" height="6" rx="1.2"/><rect x="4" y="14" width="6" height="6" rx="1.2"/><rect x="14" y="14" width="6" height="6" rx="1.2"/></>,
  briefcase: <><rect x="3.5" y="7.5" width="17" height="12" rx="2.5"/><path d="M9 7.5v-2h6v2m-11 5h16m-9 0v2h2v-2"/></>,
  user: <><circle cx="12" cy="8" r="3.25"/><path d="M5.5 20v-1.5a6.5 6.5 0 0 1 13 0V20"/></>,
  note: <><path d="M13 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7M10 14l4-1 6-6-3-3-6 6-1 4Z"/></>,
  mail: <><rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="m4 7 8 6 8-6"/></>,
  database: <><ellipse cx="12" cy="6" rx="6.5" ry="2.7"/><path d="M5.5 6v12c0 3.6 13 3.6 13 0V6m-13 6c0 3.6 13 3.6 13 0"/></>,
  layers: <><path d="m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5"/></>,
  activity: <path d="M3 12h4l3-7 4 14 3-7h4"/>,
  terminal: <><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m7 9 3 3-3 3m6 0h4"/></>,
  file: <path d="M6 3.5h8l4 4v13H6zM14 4v4h4M9 12h6m-6 4h6"/>,
  route: <><circle cx="6" cy="6" r="2"/><circle cx="18" cy="18" r="2"/><path d="M8 6h8a3 3 0 0 1 0 6H8a3 3 0 0 0 0 6h8"/></>,
  code: <path d="m8 7-5 5 5 5m8-10 5 5-5 5m-3-13-2 16"/>,
  spark: <><path d="M12 2.5c.7 5.7 3.8 8.8 9.5 9.5-5.7.7-8.8 3.8-9.5 9.5-.7-5.7-3.8-8.8-9.5-9.5 5.7-.7 8.8-3.8 9.5-9.5Z"/><path d="M20 3v4m-2-2h4"/></>,
  github: <><path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.1a2.7 2.7 0 0 0-.8-2.1c2.7-.3 5.6-1.3 5.6-6A4.7 4.7 0 0 0 18.5 6c.1-.3.6-1.5-.1-3.2 0 0-1-.3-3.4 1.3a13 13 0 0 0-6 0C6.6 2.5 5.6 2.8 5.6 2.8 4.9 4.5 5.4 5.7 5.5 6a4.7 4.7 0 0 0-1.3 3.8c0 4.7 2.9 5.7 5.6 6a2.7 2.7 0 0 0-.8 2.1V21"/></>,
  linkedin: <><rect x="3.5" y="3.5" width="17" height="17" rx="2.5"/><path d="M8 11v5m3.5 0v-5m0 2a2 2 0 0 1 4 0v3M8 8h.01"/></>,
  kaggle: <path d="M7 3v18M17 8l-7 6 7 7"/>,
  external: <path d="M7 17 17 7M8 7h9v9"/>,
  left: <path d="m14 6-6 6 6 6"/>,
  right: <path d="m10 6 6 6-6 6"/>,
  down: <path d="m6 9 6 6 6-6"/>,
  download: <path d="M12 4v10m-4-4 4 4 4-4M5 19h14"/>,
  up: <path d="M12 19V5m-6 6 6-6 6 6"/>,
  panel: <><rect x="3.5" y="5" width="17" height="14" rx="2"/><path d="M9 5v14"/></>,
  sun: <><circle cx="12" cy="12" r="3.8"/><path d="M12 2.8v2m0 14.4v2M2.8 12h2m14.4 0h2M5.5 5.5l1.4 1.4m10.2 10.2 1.4 1.4m0-13-1.4 1.4M6.9 17.1l-1.4 1.4"/></>,
  moon: <path d="M19.8 14.3A8.3 8.3 0 0 1 9.7 4.2a8.2 8.2 0 1 0 10.1 10.1Z"/>,
  dots: <><circle cx="5" cy="12" r=".65"/><circle cx="12" cy="12" r=".65"/><circle cx="19" cy="12" r=".65"/></>,
  plus: <path d="M12 5v14M5 12h14"/>,
  image: <><rect x="3.5" y="5" width="17" height="14" rx="2.5"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="m4 17 5-4.5 3 2.5 4-4 4.5 4.5"/></>,
  mic: <><rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5.5 10v2a6.5 6.5 0 0 0 13 0v-2M12 18.5V22"/></>,
  settings: <><path d="m9.5 4-.7 2.1-2 .9-2-.8L3 9l1.6 1.4v2.4L3 14.2l1.8 2.9 2-.8 2 .9.7 2.3h3.6l.7-2.3 2-.9 2 .8 1.8-2.9-1.6-1.4v-2.4L19.6 9l-1.8-2.8-2 .8-2-.9-.7-2.1H9.5Z"/><circle cx="11.3" cy="11.7" r="2.6"/></>,
  globe: <><circle cx="12" cy="12" r="8"/><ellipse cx="12" cy="12" rx="3.5" ry="8"/><path d="M4 12h16"/></>,
  copy: <><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M15 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2"/></>,
  check: <path d="m5 12 4 4L19 6"/>,
  close: <path d="m6 6 12 12M18 6 6 18"/>,
  clock: <><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5v5l3 2"/></>,
  eye: <><path d="M2.5 12s3.7-6 9.5-6 9.5 6 9.5 6-3.7 6-9.5 6-9.5-6-9.5-6Z"/><circle cx="12" cy="12" r="2.5"/></>,
  lock: <><rect x="6" y="10" width="12" height="10" rx="2"/><path d="M8.5 10V7a3.5 3.5 0 0 1 7 0v3"/></>,
  receipt: <><path d="M6 3.5h12v17l-2.4-1.6-2.4 1.6-2.4-1.6-2.4 1.6L6 18.9z"/><path d="M9 8h6M9 11.5h6M9 15h3.5"/></>,
  access: <><circle cx="12" cy="4.8" r="1.8"/><path d="m5 8.6 7 1.4 7-1.4M12 10v4.5m0 0-3 6m3-6 3 6"/></>,
  target: <><circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3"/></>,
  box: <><path d="m12 3 8 4.5v9L12 21l-8-4.5v-9z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9"/></>,
  notch: <><rect x="3" y="4.5" width="18" height="12.5" rx="2"/><path d="M9 4.5h6v1a1.5 1.5 0 0 1-1.5 1.5h-3A1.5 1.5 0 0 1 9 5.5zM8.5 20.5h7M12 17v3.5"/></>,
  shield: <><path d="M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6z"/><path d="m9 12 2 2 4-4"/></>,
  trophy: <><path d="M7.5 4h9v5a4.5 4.5 0 0 1-9 0zM12 13.5V17m-3.5 3h7m-5.5 0 .5-3h3l.5 3"/><path d="M7.5 5.5H4.5c0 3 1 4.8 3.4 5M16.5 5.5h3c0 3-1 4.8-3.4 5"/></>,
  home: <path d="M4 11 12 4l8 7M6 9.5V20h4.5v-5h3v5H18V9.5"/>,
  bell: <path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20.5h4"/>,
  server: <><rect x="4" y="4" width="16" height="7" rx="2"/><rect x="4" y="13" width="16" height="7" rx="2"/><path d="M8 7.5h.01M8 16.5h.01M12 7.5h4M12 16.5h4"/></>,
}

const iconButton = 'tactile inline-grid size-11 shrink-0 place-items-center rounded-xl text-sub hover:bg-hover hover:text-ink disabled:text-muted disabled:hover:bg-transparent'
const control = 'glass tactile inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-medium hover:bg-hover'
const field = 'min-h-11 min-w-0 w-full rounded-xl border border-line bg-tint px-3.5 py-2.5 text-base placeholder:text-quiet md:text-sm'
const navStyle = 'tactile flex min-h-11 w-full items-center gap-3 rounded-xl border border-transparent px-3 text-left text-sm font-medium text-sub hover:bg-hover hover:text-ink'
const sidebarRow = 'sidebar-row tactile relative flex min-h-11 w-full items-center gap-3 rounded-xl border border-transparent px-3 text-left text-sm font-medium text-sub hover:text-ink aria-[current=page]:text-ink'
const arrow = 'shrink-0 text-quiet transition-transform duration-[260ms] ease-glide group-hover:translate-x-0.5 group-hover:-translate-y-0.5'
const routeHref = (id: string) => `#/${id}`
const portfolioName = 'Mustafa Yıldız'
const heading = 'text-[clamp(28px,3.2vw,34px)] leading-[1.15] font-semibold tracking-[-.025em]'
const smallLabel = 'text-sm font-medium text-(--label)'

function Icon({ name, size = 16, className = '' }: { name: string; size?: 16 | 18; className?: string }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={`shrink-0 ${className}`}>{paths[name] ?? paths.code}</svg>
}

function Avatar({ className = '' }: { className?: string }) {
  const [failed, setFailed] = useState(false)
  return <span aria-hidden="true" className={`relative grid shrink-0 place-items-center overflow-hidden rounded-full border border-line bg-tint text-xs font-semibold ${className}`}>
    {failed ? <span className="relative grid size-full place-items-center bg-side text-ink">MY</span> : <Image alt="" src="/portfolio/avatar.webp" fill sizes="88px" unoptimized className="object-cover" onError={() => setFailed(true)}/>}
  </span>
}

const dotColor: Record<ProjectState, string> = { active: 'bg-[#22c55e]', planned: 'bg-[#d9a53a]', archived: 'bg-[#8a8a8a]' }
function Dot({ state }: { state: ProjectState }) {
  return <span aria-hidden="true" className={`size-1.5 shrink-0 rounded-full ${dotColor[state]}`}/>
}

function Keys({ children }: { children: ReactNode }) {
  return <kbd className="inline-flex min-h-5 items-center rounded-md border border-line bg-tint px-1.5 font-mono text-xs text-sub">{children}</kbd>
}

function Tags({ items }: { items: readonly string[] }) {
  return <div className="flex min-w-0 flex-wrap gap-2">{items.map(item => <span className="max-w-full rounded-full border border-line bg-tint px-2.5 py-1 font-mono text-xs wrap-anywhere text-sub" key={item}>{item}</span>)}</div>
}

const revealCallbacks = new WeakMap<Element, () => void>()
let revealObserver: IntersectionObserver | undefined

function Reveal({ children, className = '', delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const [entered, setEntered] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || !('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches || el.getBoundingClientRect().top < window.innerHeight) return
    const observer = revealObserver ??= new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue
        revealObserver?.unobserve(target)
        revealCallbacks.get(target)?.()
        revealCallbacks.delete(target)
      }
    }, { threshold: .10 })
    revealCallbacks.set(el, () => setEntered(true))
    observer.observe(el)
    return () => { observer.unobserve(el); revealCallbacks.delete(el) }
  }, [])
  return <div ref={ref} className={`${entered ? 'animate-reveal' : ''} ${className}`} style={{ animationDelay: entered ? `${delay}ms` : undefined }}>{children}</div>
}

function ProjectCard({ project, language, compact, go, onPreview }: { project: Project; language: Language; compact?: 'detail' | 'summary'; go: (id: string) => void; onPreview?: (item: Project) => void }) {
  if (compact) {
    const detail = compact === 'detail'
    return <section {...glassTilt} className="glass tilt-card relative grid min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-3 rounded-[20px] p-3.5 [contain:layout_paint]">
      <div className="relative flex min-w-0 flex-wrap items-center gap-2.5">
        <span className="grid size-9 shrink-0 place-items-center rounded-xl border border-line bg-tint"><Icon name={project.icon} size={18}/></span>
        <div className="min-w-0 flex-1"><h3 className="font-semibold">{project.name}</h3><p className="text-sm text-sub">{text(language, project.kind)}</p></div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-tint px-2 py-1 text-xs text-sub"><Dot state={project.state}/>{text(language, stateLabel(project.state))}</span>
      </div>
      {detail && project.image && <div className="relative w-full max-w-[460px]"><Preview project={project} language={language}/></div>}
      <p className="relative text-sm leading-relaxed text-sub">{text(language, detail ? project.overview : project.caption)}</p>
      <Tags items={project.stack}/>
      {detail && project.repo && <RepoCommits repo={project.repo} language={language}/>}
      <div className="relative flex flex-wrap items-center gap-2">
        <a href={routeHref(projectPath(project))} onClick={event => follow(event, projectPath(project), go)} className={chatButton}><span className="inline-flex items-center gap-2">{text(language, ['Sayfayı aç', 'Open page'])}<Icon name="right"/></span></a>
        {project.releases && <a href={project.releases} target="_blank" rel="noreferrer" className={chatButton}><span className="inline-flex items-center gap-2"><Icon name="download"/>{text(language, ['Sürümler', 'Releases'])}</span></a>}
        {onPreview && <button type="button" className={chatButton} onClick={() => onPreview(project)}><span className="inline-flex items-center gap-2"><Icon name="eye"/>{text(language, ['Önizle', 'Preview'])}</span></button>}
      </div>
    </section>
  }
  const previewLabel = language === 'tr' ? 'Önizle' : 'Preview'
  return <article {...glassTilt} className="glass tilt-card group relative flex h-full min-w-0 flex-col gap-3 rounded-2xl p-2.5 text-left [contain:layout_paint]">
    <Preview project={project} language={language}/>
    <div className="px-2 pt-0.5">
      <div className="flex items-center gap-2 text-sm text-sub"><Dot state={project.state}/><span className="sr-only">{text(language, stateLabel(project.state))}: </span>{text(language, project.kind)}</div>
      <h3 className="mt-1 text-xl font-semibold tracking-tight"><a href={routeHref(projectPath(project))} onClick={event => follow(event, projectPath(project), go)} className="rounded-sm after:absolute after:inset-0 after:rounded-2xl focus-visible:after:outline-2 focus-visible:after:-outline-offset-3">{project.name}</a></h3>
      <p className="mt-1.5 pb-2 text-sm leading-relaxed text-sub">{text(language, project.caption)}</p>
    </div>
    <div className="mt-auto flex min-h-12 items-center justify-between gap-1.5 border-t border-line px-2 pt-1.5"><Tags items={project.stack}/>{onPreview && <button type="button" title={previewLabel} aria-label={`${previewLabel}: ${project.name}`} className={`relative z-10 ${iconButton}`} onClick={() => onPreview(project)}><Icon name="eye" size={18}/></button>}</div>
  </article>
}

function ProjectGallery({ language, go, onPreview }: { language: Language; go: (id: string) => void; onPreview: (item: Project) => void }) {
  const [filter, setFilter] = useState(0)
  const filters = [{ id: null, label: ['Tümü', 'All'] as const }, ...projectStates.filter(state => projects.some(item => item.state === state.id))]
  const items = projects.filter(item => filter === 0 || item.state === filters[filter].id)
  return <>
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
      <div role="group" aria-label={language === 'tr' ? 'Projeleri filtrele' : 'Filter projects'} className="glass w-full max-w-100 rounded-2xl p-1">
        <div className="relative grid grid-flow-col auto-cols-fr">
          <span aria-hidden="true" className="absolute inset-y-0 left-0 rounded-xl border border-line bg-hover shadow-sm transition-transform duration-[300ms] ease-glide" style={{ width: `${100 / filters.length}%`, transform: `translateX(${filter * 100}%)` }}/>
          {filters.map((item, index) => <button type="button" key={index} aria-pressed={filter === index} onClick={() => setFilter(index)} className={`tactile relative min-h-11 rounded-xl px-1 text-sm font-semibold ${filter === index ? 'text-ink' : 'text-sub hover:text-ink'}`}>{text(language, item.label)}</button>)}
        </div>
      </div>
      <p aria-live="polite" className="text-sm text-quiet">{language === 'tr' ? `${items.length} proje` : `${items.length} projects`}</p>
    </div>
    <div key={filter} className="grid gap-4 @min-[560px]:grid-cols-2 @min-[880px]:grid-cols-3">
      {items.map((item, index) => <div key={item.slug} className="card-arrival min-w-0" style={{ animationDelay: `${index * 45}ms` }}><ProjectCard project={item} language={language} go={go} onPreview={onPreview}/></div>)}
    </div>
  </>
}

const scrollTimers = new WeakMap<HTMLElement, number>()
function showScrollThumb(target: EventTarget) {
  if (!(target instanceof HTMLElement)) return
  clearTimeout(scrollTimers.get(target))
  target.dataset.scrolling = ''
  scrollTimers.set(target, window.setTimeout(() => { delete target.dataset.scrolling; scrollTimers.delete(target) }, 650))
}

function follow(event: MouseEvent<HTMLAnchorElement>, id: string, go: (id: string) => void) {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return
  event.preventDefault()
  go(id)
}

function Modal({ children, onClose, label, className = '', drawer = false, windowed = false, large = false, solid = large, open = true }: { children: ReactNode; onClose: () => void; label: string; className?: string; drawer?: boolean; windowed?: boolean; large?: boolean; solid?: boolean; open?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    if (!open) return
    const dialog = ref.current
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null
    dialog?.showModal()
    return () => { dialog?.close(); if (previous?.isConnected && !previous.closest('[inert]')) previous.focus({ preventScroll: true }); else document.querySelector<HTMLElement>('#portfolio-content')?.focus({ preventScroll: true }) }
  }, [open])
  // Selecting text and letting go over the backdrop is not a click on the backdrop.
  const pressed = useRef(false)
  return <dialog ref={ref} aria-label={label} onCancel={event => { event.preventDefault(); onClose() }} onPointerDown={event => { pressed.current = event.target === event.currentTarget }} onClick={event => { if (event.target === event.currentTarget && pressed.current) onClose() }}
    className={`${drawer ? 'mobile-nav-dialog fixed inset-y-0 left-0 m-0 h-dvh max-h-none w-[min(82vw,300px)] max-w-none overflow-visible bg-transparent lg:hidden' : `fixed inset-0 m-auto overflow-visible bg-transparent ${large ? 'max-h-dvh w-full max-w-[1080px] sm:max-h-[90dvh] sm:w-[calc(100%-2rem)]' : `max-h-[85dvh] w-[calc(100%-2rem)] ${windowed ? 'max-w-[700px]' : 'max-w-140'}`}`} text-ink backdrop:bg-black/50 ${!drawer ? 'backdrop:backdrop-blur-sm' : ''} ${className}`}><div className={drawer ? 'h-full' : windowed || large ? `glass flex ${large ? 'h-dvh rounded-none sm:h-auto sm:max-h-[90dvh] sm:rounded-3xl' : 'max-h-[85dvh] rounded-3xl'} animate-[browser-in_340ms_var(--ease-glide)] flex-col overflow-hidden shadow-[0_24px_100px_#0007] ${solid ? '[--glass:var(--color-canvas)]' : '[--glass:var(--panel-glass)]'}` : 'glass animate-enter max-h-[85dvh] overflow-auto rounded-2xl'}>{children}</div></dialog>
}

function WindowHead({ name, note, language, onClose }: { name: string; note: string; language: Language; onClose: () => void }) {
  return <div className="flex shrink-0 items-start justify-between gap-3 border-b border-line py-3 pr-2 pl-4 sm:pl-6"><div className="min-w-0 py-1"><h2 className="text-lg font-semibold tracking-tight">{name}</h2><p className="mt-0.5 text-sm text-sub">{note}</p></div><button autoFocus className={iconButton} type="button" aria-label={text(language, ['Pencereyi kapat', 'Close window'])} onClick={onClose}><Icon name="close"/></button></div>
}

/** The demo of a project, opened from its page or from a preview button. */
function DemoWindow({ project, language, light, open = true, onClose, children }: { project: Project; language: Language; light: boolean; open?: boolean; onClose: () => void; children?: ReactNode }) {
  if (!project.demo) return null
  const label = text(language, ['kendin dene', 'try it'])
  return <Modal large open={open} label={`${project.name}: ${label}`} onClose={onClose}>
    <WindowHead name={`${project.name}: ${label}`} note={text(language, ['Ana fikri gösteren küçük bir örnek. Uygulamanın kendisi değil, veriler uydurma.', 'A small example of the main idea. Not the app itself, and the data is made up.'])} language={language} onClose={onClose}/>
    <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain sm:p-4"><Suspense fallback={<div role="status" className="demo-wait grid min-h-80 place-content-center gap-4 p-6 text-center"><p className="font-medium">{text(language, ['Demo yükleniyor…', 'Loading the demo…'])}</p><span aria-hidden="true" className="mx-auto block h-1.5 w-56 max-w-full overflow-hidden rounded-full bg-hover"><span className="demo-wait-bar block h-full w-1/3 rounded-full bg-ink"/></span></div>}><ProjectDemo id={project.demo.id} language={language} light={light} icon={name => <Icon name={name}/>} active={open}/></Suspense>{children}</div>
  </Modal>
}

/** What a project page keeps out of sight: each tile opens its own window. The demo keeps its state while the page is open. */
function ProjectWindows({ project, language, light, onGallery }: { project: Project; language: Language; light: boolean; onGallery: (gallery: Gallery) => void }) {
  const t = (tr: string, en: string) => language === 'tr' ? tr : en
  const [view, setView] = useState<'demo' | 'how' | null>(null)
  const [demoUsed, setDemoUsed] = useState(false)
  const [steps, setSteps] = useState(false)
  const icon = (name: string) => <Icon name={name}/>
  const close = () => setView(null)
  const screens = projectScreens(project, light)
  const firstShot = screens.length - (project.shots?.length ?? 0)
  const tiles = [
    project.demo && { id: 'demo', icon: 'target', name: t('Kendin dene', 'Try it'), note: text(language, project.demo.about), open: () => { setDemoUsed(true); setView('demo') } },
    { id: 'how', icon: 'route', name: t('Nasıl çalışır?', 'How it works'), note: t('İş akış diyagramı ve adım adım akış', 'Workflow diagram and step-by-step flow'), open: () => setView('how') },
    project.shots && { id: 'shots', icon: 'panel', name: t('Arayüz', 'Interface'), note: t(`${project.shots.length} ekran görüntüsü`, `${project.shots.length} screens`), open: () => onGallery({ title: project.name, photos: screens, index: firstShot }) },
  ].filter(item => item !== undefined)
  return <>
    <div className={`mt-4 grid gap-3 ${tiles.length === 3 ? 'md:grid-cols-3' : tiles.length === 2 ? 'md:grid-cols-2' : ''}`}>{tiles.map(tile => <button key={tile.id} type="button" aria-haspopup="dialog" onClick={tile.open} className="glass tactile group flex min-h-20 items-center gap-3.5 rounded-2xl p-4 text-left">
      <span aria-hidden="true" className={`grid size-11 shrink-0 place-items-center rounded-xl ${tile.id === 'demo' ? 'bg-ink text-canvas' : 'border border-line bg-tint'}`}><Icon name={tile.icon} size={18}/></span>
      <span className="min-w-0 flex-1"><span className="block font-semibold">{tile.name}</span><span className="mt-0.5 block text-sm leading-snug text-sub">{tile.note}</span></span>
      <span aria-hidden="true" className="text-quiet transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"><Icon name="right"/></span>
    </button>)}</div>
    {demoUsed && <DemoWindow project={project} language={language} light={light} open={view === 'demo'} onClose={close}/>}
    {view === 'how' && <Modal large label={`${project.name} · ${t('Nasıl çalışır?', 'How it works')}`} onClose={close}>
      <WindowHead name={`${project.name}: ${t('nasıl çalışır?', 'how it works')}`} note={text(language, project.kind)} language={language} onClose={close}/>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6">
        <p className="max-w-prose leading-7 text-sub">{text(language, project.how)}</p>
        <div role="group" aria-label={t('Gösterim', 'View')} className="mt-5 mb-4 flex w-fit gap-1 rounded-xl border border-line bg-tint p-1">{[false, true].map(value => <button key={String(value)} type="button" aria-pressed={steps === value} onClick={() => setSteps(value)} className={`tactile min-h-10 rounded-lg px-3.5 text-sm font-medium ${steps === value ? 'bg-hover text-ink' : 'text-sub hover:text-ink'}`}>{value ? t('Adım adım', 'Step by step') : t('İş akış diyagramı', 'Workflow diagram')}</button>)}</div>
        {steps
          ? <FlowDiagram project={project} language={language} icon={icon}/>
          : <><SystemDiagram id={project.slug} {...project.system} title={[`${project.name} iş akış diyagramı`, `${project.name} workflow diagram`]} language={language}/>{project.system.note && <p className="mt-5 text-sm text-sub">{text(language, project.system.note)}</p>}</>}
      </div>
    </Modal>}
  </>
}

/** `admin`: the hidden /yonetim command, which shows moderation in the chat instead of an answer. */
type Turn = ChatResult & { prompt: string; newest: number; model: string; followups?: string[]; noteSent?: boolean; admin?: boolean; reply?: string }

// Hidden replies. “muzdaba” unlocks the others until the page is reloaded.
const hiddenReplies: Record<string, string> = { muzdaba: 'H?', znobruner: 'h bala', bes: 'he he hee forza bes + bir' }
type Note = VisitorNote

function shortTitle(prompt: string) {
  const words = prompt.trim().split(/\s+/)
  const lead = words.slice(0, 5).join(' ')
  return lead.length > 52 ? `${lead.slice(0, 51).trimEnd()}…` : `${lead}${words.length > 5 ? '…' : ''}`
}

const recovery = [
  { label: pages[1].label, command: 'projects' },
  { label: pages[2].label, command: 'experience' },
  { label: pages[3].label, command: 'about' },
  { label: ['Yorum bırak', 'Leave a note'], command: 'guestbook' },
  { label: ['Mail gönder', 'Write an email'], command: 'mail' },
] as const
const chipStrip = 'flex max-w-full flex-nowrap gap-2 overflow-x-auto overscroll-x-contain px-1 py-1 snap-x snap-proximity [scrollbar-width:none] [&::-webkit-scrollbar]:hidden [&>button]:shrink-0 [&>button]:snap-start [&>button]:whitespace-nowrap max-md:[&>button]:[translate:none] md:flex-wrap md:justify-center md:overflow-visible'

function readRoute() {
  const path = window.location.hash.replace(/^#\/?/, '')
  return pages.some(page => page.id === path) || projects.some(project => projectPath(project) === path) ? path : 'sohbet'
}

/** Tells the visitor log about this visit: once per tab, and never from the owner's browser. */
function reportVisit() {
  try {
    if (localStorage.getItem(OWNER_KEY) || sessionStorage.getItem(VISIT_KEY)) return
    sessionStorage.setItem(VISIT_KEY, '1')
  } catch { /* private mode: the server still ignores repeats */ }
  void fetch('/ziyaret', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ route: readRoute(), referrer: document.referrer }) }).catch(() => {})
}

const THEME_KEY = 'portfolio-theme'
// Runs while the prerendered page is still parsing, so a saved light theme never flashes dark first.
const themeScript = `try{if(localStorage.getItem('${THEME_KEY}')==='light')document.documentElement.dataset.theme=document.currentScript.parentElement.dataset.theme='light'}catch{}`

export default function App() {
  const [language, setLanguage] = useState<Language>('tr')
  const [theme, setTheme] = useState<'dark' | 'light'>('dark')
  const [sceneStep, setSceneStep] = useState(0)
  const [route, setRoute] = useState('sohbet')
  const [historyPosition, setHistoryPosition] = useState(0)
  const historyMax = useRef(0)
  const [collapsed, setCollapsed] = useState(false)
  const [drawer, setDrawer] = useState(false)
  const [popover, setPopover] = useState('')
  const [palette, setPalette] = useState(false)
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState(0)
  const [slashIndex, setSlashIndex] = useState(0)
  const [draft, setDraft] = useState('')
  const [model, setModel] = useState('Portfolio')
  const [turns, setTurns] = useState<Turn[]>([])
  const counter = useRef(0)
  const unlocked = useRef(false)
  const [notes, setNotes] = useState<Note[]>([])
  const [pendingNotes, setPendingNotes] = useState<Note[]>([])
  const [noteState, setNoteState] = useState<'loading' | 'ready' | 'error'>('loading')
  const [noteRefresh, setNoteRefresh] = useState(0)
  const [sendingNote, setSendingNote] = useState(false)
  const [copied, setCopied] = useState('')
  const [feedback, setFeedback] = useState('')
  const [listening, setListening] = useState(false)
  const [quickProject, setQuickProject] = useState<Project | null>(null)
  const [gallery, setGallery] = useState<Gallery | null>(null)
  const [browserItem, setBrowserItem] = useState<Social | null>(null)
  const [mailPreview, setMailPreview] = useState<MailDraft | null>(null)
  const [inspector, setInspector] = useState<{ item: Social | null; open: boolean }>({ item: null, open: false })
  const [mobileInspector, setMobileInspector] = useState(false)
  const sidebarHidden = collapsed || (inspector.open && !mobileInspector)
  const noteMessage = useRef<HTMLTextAreaElement>(null)
  const [noteMood, setNoteMood] = useState<string | null>(null)
  const lastStarter = useRef('')
  const scroll = useRef<HTMLElement>(null)
  const input = useRef<HTMLTextAreaElement>(null)
  const composerRef = useRef<HTMLFormElement>(null)
  const shellRef = useRef<HTMLDivElement>(null)
  const addRef = useRef<HTMLButtonElement>(null)
  const quickRef = useRef<HTMLButtonElement>(null)
  const closeInspectorRef = useRef<HTMLButtonElement>(null)
  const previewTrigger = useRef<HTMLElement | null>(null)
  const savedDraft = useRef<string | null>(null)
  const focusDestination = useRef(false)
  const recognition = useRef<{ stop: () => void } | null>(null)
  const t = (tr: string, en: string) => language === 'tr' ? tr : en
  const title = (pair: readonly [string, string]) => text(language, pair)
  const project = projects.find(item => projectPath(item) === route)
  const page = pages.find(item => item.id === (project ? 'projeler' : route)) ?? pages[0]
  const isChat = route === 'sohbet'
  const landing = isChat && turns.length === 0
  const chatTitle = turns[0] ? shortTitle(turns[0].prompt) : title(pages[0].label)
  const themeLabel = theme === 'dark' ? t('Aydınlık tema', 'Light theme') : t('Karanlık tema', 'Dark theme')
  const dateLocale = language === 'tr' ? 'tr-TR' : 'en-US'

  useLayoutEffect(() => {
    try {
      if (localStorage.getItem(THEME_KEY) !== 'light') return
      document.documentElement.dataset.theme = 'light'
      setTheme('light')
    } catch { /* private mode: the default theme stays */ }
  }, [])
  useEffect(() => { reportVisit() }, [])
  useEffect(() => {
    setRoute(readRoute())
    window.history.replaceState({ portfolioIndex: 0 }, '')
    const onPop = () => {
      setRoute(readRoute()); setHistoryPosition(window.history.state?.portfolioIndex ?? 0); setDrawer(false); setPopover(''); setQuickProject(null); setBrowserItem(null); setMailPreview(null); setInspector(value => ({ ...value, open: false }))
      if (scroll.current) scroll.current.scrollTop = 0
    }
    const resize = window.matchMedia('(min-width: 1024px)')
    const onResize = () => { if (resize.matches) setDrawer(false) }
    const onSplit = () => setMobileInspector(!resize.matches)
    onSplit()
    resize.addEventListener('change', onSplit)
    window.addEventListener('popstate', onPop)
    resize.addEventListener('change', onResize)
    return () => { window.removeEventListener('popstate', onPop); resize.removeEventListener('change', onResize); resize.removeEventListener('change', onSplit); recognition.current?.stop() }
  }, [])
  useEffect(() => {
    const shell = shellRef.current
    const viewport = window.visualViewport
    if (!shell || !viewport) return
    const narrow = matchMedia('(max-width: 1023px)')
    const fit = () => {
      if (narrow.matches && viewport.scale === 1 && window.innerHeight - viewport.height > 100) {
        shell.style.setProperty('--visible-height', `${Math.floor(viewport.height)}px`)
      } else shell.style.removeProperty('--visible-height')
    }
    fit()
    viewport.addEventListener('resize', fit)
    narrow.addEventListener('change', fit)
    return () => { viewport.removeEventListener('resize', fit); narrow.removeEventListener('change', fit); shell.style.removeProperty('--visible-height') }
  }, [])
  useEffect(() => {
    document.documentElement.lang = language
    document.title = `${project?.name ?? (isChat ? chatTitle : title(page.label))} · ${portfolioName}`
  }, [language, page, project, isChat, chatTitle])
  useEffect(() => {
    if (route !== 'yorumlar') { setNoteMood(null); lastStarter.current = ''; return }
    const abort = new AbortController()
    setNoteState('loading')
    void fetch('/guestbook-data', { signal: abort.signal, cache: 'no-store' })
      .then(async response => {
        if (!response.ok) throw new Error('Guestbook unavailable')
        const result: { notes: Note[] } = await response.json()
        if (!abort.signal.aborted) { setNotes(result.notes); setNoteState('ready') }
      })
      .catch(() => { if (!abort.signal.aborted) setNoteState('error') })
    return () => abort.abort()
  }, [route, noteRefresh])
  useEffect(() => {
    if (focusDestination.current) {
      focusDestination.current = false
      scroll.current?.focus({ preventScroll: true })
    }
  }, [route])
  useEffect(() => {
    if (!turns.length || route !== 'sohbet') return
    const frame = requestAnimationFrame(() => {
      const node = document.getElementById(`turn-${turns.at(-1)?.newest}`)
      node?.scrollIntoView({ block: 'start', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
    })
    return () => cancelAnimationFrame(frame)
  }, [turns, route])
  useEffect(() => {
    if (!popover) return
    const outside = (event: PointerEvent) => { if (event.target instanceof Element && !event.target.closest('[data-popover]')) setPopover('') }
    window.addEventListener('pointerdown', outside)
    return () => window.removeEventListener('pointerdown', outside)
  }, [popover])
  useEffect(() => {
    if (inspector.open) closeInspectorRef.current?.focus({ preventScroll: true })
  }, [inspector.open, inspector.item])
  useEffect(() => {
    if (popover === 'quick' || popover === 'actions' || popover === 'context') {
      document.querySelector<HTMLElement>(`#${popover === 'quick' ? 'quick-actions' : 'composer-actions'} button`)?.focus({ preventScroll: true })
    }
  }, [popover])
  useEffect(() => {
    if (!feedback) return
    const timer = window.setTimeout(() => setFeedback(''), 4000)
    return () => window.clearTimeout(timer)
  }, [feedback])
  useEffect(() => {
    if (!copied) return
    const timer = window.setTimeout(() => setCopied(''), 2200)
    return () => window.clearTimeout(timer)
  }, [copied])

  function go(id: string) {
    if (id !== route) {
      const next = historyPosition + 1
      historyMax.current = next
      window.history.pushState({ portfolioIndex: next }, '', routeHref(id))
      setHistoryPosition(next)
      focusDestination.current = true
      setRoute(id)
    }
    setDrawer(false); setPalette(false); setPopover(''); setQuickProject(null); setBrowserItem(null); setMailPreview(null); setInspector(value => ({ ...value, open: false })); savedDraft.current = null
    if (scroll.current) scroll.current.scrollTop = 0
  }
  function reset() { setTurns([]); setDraft(''); go('sohbet') }
  function ask(value: string) {
    setTurns([]); setDraft(value); go('sohbet')
    window.setTimeout(() => input.current?.focus({ preventScroll: true }), 80)
  }
  function openSearch() {
    setDrawer(false); setPopover(''); setQuery(''); setSelected(0); setPalette(true)
  }
  function openSlash() {
    if (!isChat) return
    if (!draft.startsWith('/')) savedDraft.current = draft
    setDraft(draft.startsWith('/') ? draft : '/')
    setSlashIndex(0); setPopover('slash')
    input.current?.focus({ preventScroll: true })
  }
  function dismissSlash() {
    if (savedDraft.current !== null) setDraft(savedDraft.current)
    else if (draft === '/') setDraft('')
    savedDraft.current = null
    setPopover('')
  }
  function openInspector(item: Social, trigger: HTMLElement) {
    previewTrigger.current = trigger
    setDrawer(false); setPopover(''); setInspector({ item, open: true })
    if (inspector.open && inspector.item === item) closeInspectorRef.current?.focus({ preventScroll: true })
  }
  function openProfileWindow(item: Social, trigger: HTMLElement) {
    trigger.focus({ preventScroll: true })
    setPopover(''); setBrowserItem(item)
  }
  function closeInspector() {
    setInspector(value => ({ ...value, open: false }))
    requestAnimationFrame(() => {
      const trigger = previewTrigger.current
      if (trigger?.isConnected && !trigger.closest('[inert]')) trigger.focus({ preventScroll: true })
      else scroll.current?.focus({ preventScroll: true })
    })
  }
  const handleShortcut = useEffectEvent((event: globalThis.KeyboardEvent) => {
    if (event.defaultPrevented || event.isComposing || event.repeat || browserItem || quickProject || gallery || mailPreview || palette || document.querySelector('dialog[open]')) return
    if (event.key === 'Escape') {
      if (popover) {
        event.preventDefault()
        if (popover === 'slash') { dismissSlash(); input.current?.focus({ preventScroll: true }) }
        else {
          const trigger = popover === 'quick' ? quickRef.current
            : popover === 'actions' || popover === 'context' ? addRef.current
            : Array.from(document.querySelectorAll<HTMLButtonElement>(`[data-popover] button[data-trigger="${popover}"][aria-expanded="true"]`)).find(button => button.getClientRects().length && !button.closest('[inert]'))
          trigger?.focus({ preventScroll: true })
          setPopover('')
        }
      } else if (!drawer && inspector.open) { event.preventDefault(); closeInspector() }
      return
    }
    const target = event.composedPath()[0]
    if (target instanceof HTMLElement && (target.isContentEditable || target.closest('input, textarea, select, [role="textbox"]'))) return
    if (inspector.open && mobileInspector) return
    if ((event.ctrlKey || event.metaKey) && !event.altKey && event.key.toLowerCase() === 'k') {
      event.preventDefault(); openSearch()
    } else if (event.key === '/' && isChat && !drawer && !event.metaKey && !event.ctrlKey && !event.altKey) {
      event.preventDefault(); openSlash()
    }
  })
  useEffect(() => {
    const keys = (event: globalThis.KeyboardEvent) => handleShortcut(event)
    window.addEventListener('keydown', keys)
    return () => window.removeEventListener('keydown', keys)
  }, [])

  function toggleTheme(event?: MouseEvent<HTMLElement> | KeyboardEvent<HTMLElement>) {
    const bounds = event?.currentTarget.getBoundingClientRect()
    const x = bounds ? bounds.x + bounds.width / 2 : window.innerWidth / 2
    const y = bounds ? bounds.y + bounds.height / 2 : window.innerHeight / 2
    const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))
    const next = theme === 'dark' ? 'light' : 'dark'
    let applied = false
    const apply = () => {
      if (applied) return
      applied = true
      document.documentElement.dataset.theme = next
      flushSync(() => setTheme(next))
      try { localStorage.setItem(THEME_KEY, next) } catch { /* private mode */ }
    }
    if (!document.startViewTransition || document.hidden || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { apply(); return }
    const transition = document.startViewTransition(apply)
    const fallback = window.setTimeout(() => {
      if (!applied) { transition.skipTransition(); apply() }
    }, 180)
    void transition.updateCallbackDone.catch(apply).finally(() => window.clearTimeout(fallback))
    void transition.ready.then(() => {
      document.documentElement.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] }, { duration: 550, easing: 'cubic-bezier(.22,1,.36,1)', pseudoElement: '::view-transition-new(root)' })
    }).catch(() => {})
  }
  function switchLanguage() { setLanguage(current => current === 'tr' ? 'en' : 'tr') }
  function clearComposer() {
    setDraft(''); setPopover(''); savedDraft.current = null
  }
  function queueTurn(prompt: string, parsed: ChatResult) {
    const newest = ++counter.current
    setTurns(items => [...items, { ...parsed, prompt, newest, model }])
    clearComposer()
    if (matchMedia('(min-width: 768px)').matches) requestAnimationFrame(() => input.current?.focus({ preventScroll: true }))
  }
  function submitPrompt(value: string) {
    const prompt = value.trim()
    if (!prompt) { input.current?.focus(); return }
    const slashName = normalizePrompt(prompt)
    // Hidden on purpose: not in the command list or autocomplete. The API still requires the admin token.
    if (slashName === '/yonetim' || slashName === '/admin') {
      const newest = ++counter.current
      setTurns(items => [...items, { language, matches: [], prompt, newest, model, admin: true }])
      clearComposer()
      return
    }
    // Matched without stripping accents, so that “beş” stays an ordinary word.
    const word = prompt.toLocaleLowerCase('tr-TR')
    if (word === 'muzdaba') unlocked.current = true
    if (unlocked.current && Object.hasOwn(hiddenReplies, word)) {
      const newest = ++counter.current
      setTurns(items => [...items, { language, matches: [], prompt, newest, model, reply: hiddenReplies[word] }])
      clearComposer()
      return
    }
    const command = slashCommands.find(item => item.names.some(name => name === slashName))
    if (command) { runSlash(command); return }
    const parsed = parseChat(prompt, language)
    const last = turns.at(-1)
    const guest = last?.matches.find(match => match.kind === 'guestbook')
    if (last && guest && !last.noteSent && !prompt.startsWith('/')) {
      const patch = parseGuest(prompt, !parsed.matches.length)
      if (patch.name || patch.message) {
        setTurns(items => items.map(item => item.newest === last.newest ? {
          ...item, matches: item.matches.map(match => match.kind === 'guestbook' ? { ...match, draft: { ...match.draft, ...patch } } : match), followups: [...(item.followups ?? []), prompt],
        } : item))
        clearComposer()
        return
      }
    }
    queueTurn(prompt, parsed)
  }
  function runSlash(command: SlashCommand) {
    if (command.id === 'clear') reset()
    else {
      const name = normalizePrompt(draft)
      const lang = name === command.names[0] && name !== command.names[1] ? 'tr' : name === command.names[1] && name !== command.names[0] ? 'en' : language
      const prompt = text(lang, command.names)
      queueTurn(prompt, parseChat(prompt, lang, command.id))
    }
  }
  async function copy(value: string, key: string) {
    try { await navigator.clipboard.writeText(value); setCopied(key) }
    catch { setFeedback(t('Panoya erişilemedi. Adresi elle kopyalayabilirsin.', 'Clipboard unavailable. You can copy the address manually.')) }
  }
  function microphone() {
    if (listening) { recognition.current?.stop(); setListening(false); return }
    type ResultEvent = { results: ArrayLike<ArrayLike<{ transcript: string }>> }
    type Recognition = { lang: string; start: () => void; stop: () => void; onresult: ((event: ResultEvent) => void) | null; onend: (() => void) | null; onerror: (() => void) | null }
    const browser = window as Window & { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition }
    const Speech = browser.SpeechRecognition ?? browser.webkitSpeechRecognition
    if (!Speech) { setFeedback(t('Bu tarayıcı sesli girişi desteklemiyor.', 'This browser does not support voice input.')); return }
    const listen = new Speech()
    listen.lang = dateLocale
    listen.onresult = event => { const result = event.results[0]?.[0]?.transcript; if (result) setDraft(value => [value, result].filter(Boolean).join(' ')) }
    listen.onend = () => setListening(false)
    listen.onerror = () => { setListening(false); setFeedback(t('Mikrofon kullanılamadı. Tarayıcı izinlerini kontrol et.', 'Microphone unavailable. Check your browser permissions.')) }
    recognition.current = listen
    try { listen.start(); setListening(true) } catch { listen.onerror() }
  }

  const activeClass = 'border-line bg-hover !text-ink'
  const copiedLabel = t('Kopyalandı ✓', 'Copied ✓')
  const copyLabel = t('Kopyala', 'Copy')
  const searchLabel = t('Arama', 'Search')
  const settingsLabel = t('Ayarlar', 'Settings')
  const closeLabel = t('Kapat', 'Close')
  const role = t('Yazılım Mühendisi', 'Software Engineer')
  const projectsLabel = t('Projeler', 'Projects')
  const status = (state: ProjectState) => title(stateLabel(state))
  const askLabel = t('Asistana sor', 'Ask the assistant')
  function sidebar(mobile = false) {
    return <aside aria-label={t('Kenar çubuğu', 'Sidebar')} className={`${mobile ? 'h-full rounded-r-3xl border-r border-r-(--rim) pl-[env(safe-area-inset-left)] shadow-[8px_0_36px_var(--shadow)]' : 'h-dvh border-r border-(--sidebar-line)'} relative z-20 flex min-h-0 w-full shrink-0 flex-col overflow-hidden bg-side [contain:layout_paint]`}>
      <div className={`flex shrink-0 items-center gap-1 ${mobile ? 'justify-between pb-2 pl-5 pr-4 pt-[max(12px,env(safe-area-inset-top))]' : 'min-h-22 px-3'}`}>
        {mobile ? <span className="text-lg leading-none font-semibold tracking-tight" aria-label={portfolioName}>MY.</span> : <button onClick={reset} className="tactile flex min-h-11 min-w-11 flex-1 items-center rounded-xl pl-2 text-left text-lg leading-none font-semibold tracking-tight hover:bg-hover" aria-label={`${portfolioName}, ${title(pages[0].label)}`}>MY.</button>}
        {!mobile && <div className="flex shrink-0 items-center">
          <button className={iconButton} disabled={historyPosition === 0} title={t('Geri', 'Back')} aria-label={t('Geri', 'Back')} onClick={() => window.history.back()}><Icon name="left"/></button>
          <button className={iconButton} disabled={historyPosition >= historyMax.current} title={t('İleri', 'Forward')} aria-label={t('İleri', 'Forward')} onClick={() => window.history.forward()}><Icon name="right"/></button>
        </div>}
        <button autoFocus={mobile} className={`${iconButton} ${mobile ? 'mobile-glass-control' : ''}`} title={mobile ? closeLabel : t('Kenar çubuğunu daralt', 'Collapse sidebar')} aria-label={mobile ? closeLabel : t('Kenar çubuğunu daralt', 'Collapse sidebar')} onClick={() => { if (mobile) { setDrawer(false); setPopover('') } else { setCollapsed(true); requestAnimationFrame(() => document.getElementById('sidebar-trigger')?.focus()) } }}><Icon name={mobile ? 'close' : 'panel'}/></button>
      </div>
      <div className="shrink-0 px-3.5">
        <SidebarNavigation current={route} label={t('Sohbet işlemleri', 'Chat navigation')}>
          <button data-nav-row="plus" className={sidebarRow} onClick={reset} aria-current={isChat ? 'page' : undefined}><Icon name="plus"/><span data-nav-label>{title(pages[0].label)}</span></button>
          <button data-nav-row="search" aria-keyshortcuts={mobile ? undefined : 'Control+K Meta+K'} className={sidebarRow} onClick={openSearch}><Icon name="search"/><span data-nav-label>{searchLabel}</span>{!mobile && <span className="ml-auto"><Keys>Ctrl K</Keys></span>}</button>
        </SidebarNavigation>
        <div className="mx-2 my-2 border-t border-line" aria-hidden="true"/>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3.5 pb-2">
        <SidebarNavigation current={route} label={t('Ana menü', 'Main navigation')}>
          {pages.slice(1).map(item => <a data-nav-row={item.icon} key={item.id} href={routeHref(item.id)} onClick={event => follow(event, item.id, go)} aria-current={route === item.id ? 'page' : undefined} className={sidebarRow}><Icon name={item.icon}/><span data-nav-label>{title(item.label)}</span></a>)}
          <div className="mx-2 mt-2 border-t border-line"/>
          {projectStates.filter(({ id }) => projects.some(item => item.state === id)).map(({ id: state, group }) => <section className="mb-1" key={state}>
            <div className="flex min-h-11 items-center justify-between pl-3">
              <h2 className="cursor-default text-sm font-medium text-quiet">{title(group)}</h2>
              {state === 'active' && <a href={routeHref('projeler')} onClick={event => follow(event, 'projeler', go)} className={`${iconButton} group`} aria-label={t('Tüm projeler', 'All projects')} title={t('Tüm projeler', 'All projects')}><Icon name="external" className={arrow}/></a>}
            </div>
            {projects.filter(item => item.state === state).map(item => <a data-nav-row={item.icon} key={item.slug} href={routeHref(projectPath(item))} onClick={event => follow(event, projectPath(item), go)} aria-current={project === item ? 'page' : undefined} className={sidebarRow}><Icon name={item.icon}/><span data-nav-label className="min-w-0 flex-1 truncate">{item.name}</span><Dot state={state}/><span className="sr-only">{status(state)}</span></a>)}
          </section>)}
        </SidebarNavigation>
      </div>
      <div className={`relative mx-3 mt-1 shrink-0 ${mobile ? 'mb-[max(14px,env(safe-area-inset-bottom))]' : 'mb-3'}`} data-popover>
        {popover === 'settings' && <div className="glass animate-enter absolute inset-x-0 bottom-[calc(100%+8px)] z-30 max-h-[max(44px,calc(100dvh-116px-env(safe-area-inset-bottom)-env(safe-area-inset-top)))] overflow-y-auto overscroll-contain rounded-2xl p-2">
          <p className="px-2 py-1.5 text-sm font-semibold">{settingsLabel}</p>
          <button className={navStyle} onClick={toggleTheme}><Icon name={theme === 'dark' ? 'sun' : 'moon'}/>{themeLabel}</button>
          <button className={navStyle} onClick={switchLanguage}><Icon name="globe"/>{t('Dil', 'Language')}<span className="ml-auto font-mono text-xs">{language === 'tr' ? 'TR / EN' : 'EN / TR'}</span></button>
          <div className="mx-2 my-1 border-t border-line"/>
          {social.map(item => <a key={item.name} className={navStyle} href={item.url} target="_blank" rel="noreferrer"><Icon name={item.icon}/>{item.name}<Icon name="external" className="ml-auto"/></a>)}
        </div>}
        <div className="flex items-center gap-2 border-t border-line py-2 pl-1.5">
          <Avatar className="size-9"/>
          <div className="min-w-0 flex-1"><div className="truncate text-[14px] font-medium">{portfolioName}</div><div className={`${smallLabel} leading-4 tracking-tight ${mobile ? '' : 'whitespace-nowrap'}`}>{role}</div></div>
          <button data-trigger="settings" type="button" className={iconButton} onClick={() => setPopover(popover === 'settings' ? '' : 'settings')} title={settingsLabel} aria-label={settingsLabel} aria-expanded={popover === 'settings'}><Icon name="settings"/></button>
        </div>
      </div>
    </aside>
  }

  const commands = [
    ...pages.map(item => ({ id: item.id, icon: item.icon, label: title(item.label), type: t('Sayfa', 'Page'), run: () => item.id === 'sohbet' ? reset() : go(item.id) })),
    ...projects.map(item => ({ id: item.slug, icon: item.icon, label: item.name, type: status(item.state), run: () => go(projectPath(item)) })),
    ...social.map(item => ({ id: item.name, icon: item.icon, label: item.name, type: t('Bağlantı', 'Link'), run: () => window.open(item.url, '_blank', 'noopener,noreferrer') })),
    { id: 'theme', icon: theme === 'dark' ? 'sun' : 'moon', label: themeLabel, type: t('Ayar', 'Setting'), run: toggleTheme },
    { id: 'language', icon: 'globe', label: t('Dili İngilizce yap', 'Switch to Turkish'), type: language === 'tr' ? 'TR → EN' : 'EN → TR', run: switchLanguage },
  ]
  const results = commands.filter(item => `${item.label} ${item.id} ${item.type}`.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().includes(query.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim()))
  function runCommand(index: number, event?: MouseEvent<HTMLElement> | KeyboardEvent<HTMLElement>) { if (results[index]) { results[index].run(event); setPalette(false) } }
  function paletteKeys(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      if (!results.length) return
      const next = (selected + (event.key === 'ArrowDown' ? 1 : -1) + results.length) % results.length
      setSelected(next)
      document.getElementById(`command-${next}`)?.scrollIntoView({ block: 'nearest' })
    }
    if (event.key === 'Enter') { event.preventDefault(); runCommand(selected) }
  }

  const slashOpen = popover === 'slash'
  const slashResults = slashCommands.filter(command => command.names.some(name => name.startsWith(normalizePrompt(draft))))
  const actionOpen = popover === 'actions' || popover === 'context'
  function composerKeys(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.nativeEvent.isComposing) return
    if (slashOpen) {
      if (event.key === 'Escape') { event.preventDefault(); dismissSlash(); return }
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault()
        if (!slashResults.length) return
        const index = (slashIndex + (event.key === 'ArrowDown' ? 1 : -1) + slashResults.length) % slashResults.length
        setSlashIndex(index)
        document.getElementById(`slash-${slashResults[index].id}`)?.scrollIntoView({ block: 'nearest' })
        return
      }
      if (event.key === 'Enter' && !event.shiftKey && slashResults[slashIndex]) {
        event.preventDefault(); runSlash(slashResults[slashIndex]); return
      }
      if (event.key === 'Tab') dismissSlash()
    }
    if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); submitPrompt(draft) }
  }
  function changeDraft(value: string) {
    setDraft(value)
    if (/^\/[a-zçğıöşü-]*$/i.test(value)) { setSlashIndex(0); setPopover('slash') }
    else if (slashOpen) { savedDraft.current = null; setPopover('') }
  }
  function profileLink(item: Social, className: string, children: ReactNode, lang = language) {
    return <HoldLink key={item.name} item={item} className={className} onPreview={openInspector} onWindow={openProfileWindow} hint={text(lang, ['Tıkla: Önizle · Basılı tut: Pencerede aç', 'Click: Preview · Hold: Open window'])} keyboardHint={text(lang, ['Enter: önizle. Boşluk: pencerede aç.', 'Enter: preview. Space: open window.'])}>{children}</HoldLink>
  }

  function composer() {
    return <form ref={composerRef} onSubmit={event => { event.preventDefault(); if (slashOpen && slashResults[slashIndex]) runSlash(slashResults[slashIndex]); else submitPrompt(draft) }} className={`glass relative w-full rounded-3xl p-1.5 text-left shadow-[0_20px_65px_var(--shadow),inset_0_1px_var(--shine)] md:p-2.5 ${landing ? '[--glass:var(--photo-glass)]' : ''}`}>
      <div className="relative">
        <textarea ref={input} data-popover value={draft} onChange={event => changeDraft(event.target.value)} rows={1} maxLength={1200} onKeyDown={composerKeys} aria-controls={slashOpen ? 'slash-list' : undefined} aria-activedescendant={slashOpen && slashResults[slashIndex] ? `slash-${slashResults[slashIndex].id}` : undefined} aria-label={t('Asistana mesaj yaz', 'Write a message to the assistant')} placeholder=" " className={`peer block min-h-11 w-full resize-none rounded-xl px-3.5 py-2.5 text-base leading-6 md:py-3 ${landing ? 'h-13 md:h-18' : ''}`}/>
        <span aria-hidden="true" className="pointer-events-none absolute inset-x-3.5 top-2.5 hidden truncate text-base leading-6 text-sub peer-placeholder-shown:block md:top-3"><span className="md:hidden">{t('Bir soru sor veya / yaz…', 'Ask anything or type /…')}</span><span className="hidden md:inline">{t('Bir soru sor ya da komutlar için / yaz…', 'Ask a question, or type / for commands…')}</span></span>
      </div>
      <div className="flex items-center gap-0.5 px-0.5 md:gap-1">
        <div className="relative" data-popover>
          <button ref={addRef} type="button" aria-controls="composer-actions" aria-expanded={actionOpen} aria-label={t('Sohbet işlemleri', 'Composer actions')} title={t('Sohbet işlemleri', 'Composer actions')} className={`${iconButton} ${actionOpen ? 'bg-hover text-ink' : ''}`} onClick={() => setPopover(actionOpen ? '' : 'actions')}><Icon name="plus" className={`transition-transform duration-[220ms] ease-glide ${actionOpen ? 'rotate-45' : ''}`}/></button>
        </div>
        <div className="relative min-w-0" data-popover>
          <button data-trigger="model" type="button" onClick={() => setPopover(popover === 'model' ? '' : 'model')} aria-expanded={popover === 'model'} aria-label={`${t('Yanıt modu', 'Response mode')}: ${model}`} className="tactile flex min-h-11 min-w-11 max-w-full items-center gap-1 rounded-xl px-1.5 text-sm font-medium text-sub hover:bg-tint hover:text-ink md:gap-2 md:px-2"><Icon name="spark"/><span className="truncate">{model === 'Portfolio' ? t('Portfolyo', 'Portfolio') : t('Kısa yanıt', 'Quick answer')}</span><Icon name="down" className="hidden min-[360px]:block"/></button>
          {popover === 'model' && <div className={`glass animate-enter absolute left-0 z-30 w-53 rounded-2xl p-1.5 ${landing ? 'bottom-[calc(100%+6px)] md:top-full md:bottom-auto' : 'bottom-[calc(100%+6px)]'}`}>{['Portfolio', 'Quick'].map(item => <button key={item} type="button" onClick={() => { setModel(item); setPopover('') }} aria-pressed={model === item} className={navStyle}><Icon name={item === 'Portfolio' ? 'spark' : 'terminal'} size={16}/>{item === 'Portfolio' ? t('Portfolyo', 'Portfolio') : t('Kısa yanıt', 'Quick answer')}{model === item && <Icon name="check" size={16} className="ml-auto"/>}</button>)}</div>}
        </div>
        <div className="ml-auto flex items-center gap-1">
          <button type="button" aria-pressed={listening} onClick={microphone} aria-label={listening ? t('Dinlemeyi durdur', 'Stop listening') : t('Sesli giriş', 'Voice input')} title={t('Sesli giriş', 'Voice input')} className={`${iconButton} ${listening ? 'bg-tint text-ink ring-1 ring-current' : ''}`}><Icon name="mic"/></button>
          <button {...magnetic} type="submit" aria-label={t('Gönder', 'Send')} title={t('Gönder', 'Send')} className="magnetic tactile relative grid size-11 shrink-0 place-items-center rounded-full bg-ink text-canvas hover:bg-(--prose)"><Icon name="up"/></button>
        </div>
      </div>
    </form>
  }

  function composerPopovers() {
    const actions = [
      { symbol: '@', name: t('Bir proje hakkında sor', 'Ask about a project'), desc: t('Projelerinden biri hakkında soru başlat', 'Start a question about a project'), run: () => setPopover('context') },
      { symbol: '/', name: t('Slash komutları', 'Slash commands'), desc: t('Asistanın çalıştırabileceği tüm komutlar', 'See what the assistant can run'), run: openSlash },
      { symbol: 'search', name: t('Sitede ara', 'Search the site'), desc: t('Sayfalar, projeler ve bağlantılar', 'Pages, projects, and links'), run: openSearch },
    ]
    return <>
      <Floating id="composer-actions" open={actionOpen} anchor={addRef} variant="actions">
        <div className="p-1.5">
          {popover === 'context' ? <>
            <button type="button" onClick={() => setPopover('actions')} className={navStyle}><Icon name="left"/>{t('Bir proje seç', 'Choose a project')}</button>
            {projects.map(item => <button type="button" key={item.slug} className={navStyle} onClick={() => { const previous = savedDraft.current ?? (draft.startsWith('/') ? '' : draft); savedDraft.current = null; setDraft(previous ? `${previous} @${item.name}` : t(`${item.name} hakkında bilgi ver.`, `Tell me about ${item.name}.`)); setPopover(''); input.current?.focus({ preventScroll: true }) }}><Icon name={item.icon}/>{item.name}<span className="ml-auto"><Dot state={item.state}/></span></button>)}
          </> : actions.map(item => <button type="button" key={item.symbol} onClick={item.run} className="tactile grid min-h-14 w-full grid-cols-[36px_1fr] items-center gap-2 rounded-xl px-2 py-2 text-left hover:bg-hover">
            <span aria-hidden="true" className="grid size-9 place-items-center rounded-lg border border-line bg-tint font-mono text-base">{item.symbol === 'search' ? <Icon name="search"/> : item.symbol}</span>
            <span className="min-w-0"><span className="block text-sm font-semibold">{item.name}</span><span className="block text-sm leading-snug text-sub">{item.desc}</span></span>
          </button>)}
        </div>
      </Floating>
      <Floating id="slash-commands" open={slashOpen} anchor={composerRef} variant="slash">
        <div className="flex min-h-11 items-center justify-between gap-2 border-b border-line px-3">
          <span className="flex items-center gap-2 text-sm font-semibold"><Icon name="terminal"/>{t('Slash komutları', 'Slash commands')}</span><span className="flex gap-1"><Keys>↑ ↓</Keys><Keys>↵</Keys><Keys>Esc</Keys></span>
        </div>
        <div id="slash-list" role="listbox" aria-label={t('Slash komutları', 'Slash commands')} className="relative mx-1.5 my-1.5">
          {!!slashResults.length && <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-14 rounded-xl border border-line bg-hover transition-transform duration-[220ms] ease-glide" style={{ transform: `translateY(${slashIndex * 56}px)` }}/>}
          {slashResults.map((item, index) => <button type="button" role="option" tabIndex={-1} id={`slash-${item.id}`} aria-selected={index === slashIndex} key={item.id} onPointerEnter={event => { if (event.pointerType === 'mouse') setSlashIndex(index) }} onMouseDown={event => event.preventDefault()} onClick={() => runSlash(item)} className="relative grid h-14 w-full grid-cols-[minmax(7rem,34%)_1fr] items-center gap-2 rounded-xl px-2 text-left text-sm sm:px-3"><span className="font-mono font-medium text-ink">{title(item.names)}</span><span className="text-sm leading-4 text-sub">{title(item.desc)}</span></button>)}
          {!slashResults.length && <p className="px-3 py-3 text-sm text-sub">{t('Eşleşen komut yok.', 'No matching commands.')}</p>}
        </div>
      </Floating>
    </>
  }

  function pageTitle() {
    return <div className="mb-8 sm:mb-9"><div className={`breadcrumb-arrival mb-3 w-fit max-w-full font-mono ${smallLabel}`}>~/{language === 'tr' ? page.id : ({ projeler: 'projects', deneyim: 'experience', hakkinda: 'about', yorumlar: 'guestbook', iletisim: 'contact', sohbet: 'chat' }[page.id])}</div><h1 className={`heading-arrival ${heading}`}>{title(page.label)}</h1>{'intro' in page && <p className="mt-3 text-[15px] leading-relaxed text-sub">{title(page.intro)}</p>}</div>
  }

  function sectionTitle(value: string, count?: number) {
    return <h2 className="mb-4 flex items-center gap-2.5 text-lg font-semibold tracking-tight">{value}{count !== undefined && <span className="rounded-full border border-line bg-tint px-2 py-0.5 font-mono text-xs text-quiet">{count}</span>}</h2>
  }

  async function saveNote(name: string, message: string, links: NoteLinks = {}) {
    const response = await fetch('/guestbook-data', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, message, links }) })
    if (!response.ok) throw new Error(response.status === 400 ? 'invalid_note' : response.status === 429 ? 'rate_limited' : 'unavailable')
    const receipt: Pick<Note, 'id' | 'createdAt'> = await response.json()
    setPendingNotes(items => [{ ...receipt, name, message, links: publicLinks(links) }, ...items])
  }

  async function submitNote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (sendingNote) return
    const form = event.currentTarget
    const data = new FormData(form)
    const name = String(data.get('name') ?? '').trim()
    const message = String(data.get('message') ?? '').trim()
    if (!name || !message) { setFeedback(t('Adını ve mesajını yaz.', 'Enter your name and message.')); return }
    setSendingNote(true)
    try {
      await saveNote(name, message, linksFromForm(data))
      form.reset()
      setNoteMood(null); lastStarter.current = ''
      setFeedback(t("Notun iletildi. Mustafa'nın onayından sonra burada yayınlanacak.", 'Your note was submitted. It will appear here after Mustafa approves it.'))
    } catch (error) {
      const reason = error instanceof Error ? error.message : ''
      setFeedback(reason === 'invalid_note' ? t('Adını, mesajını ve bağlantılarını kontrol et.', 'Check your name, message, and links.') : reason === 'rate_limited' ? t('Kısa sürede çok fazla not gönderildi. Biraz sonra tekrar dene.', 'Too many notes in a short time. Try again in a little while.') : t('Not gönderilemedi. Lütfen tekrar dene.', 'Your note could not be sent. Try again.'))
    } finally {
      setSendingNote(false)
    }
  }

  const noteDate = (value: string) => new Intl.DateTimeFormat(dateLocale, { dateStyle: 'medium' }).format(new Date(value))

  const currentProjectIndex = project ? projects.indexOf(project) : -1
  const navigationProject = (step: number) => projects[(currentProjectIndex + step + projects.length) % projects.length]
  function chooseMood(mood: (typeof noteMoods)[number]) {
    const node = noteMessage.current
    if (!node) return
    const selected = noteMood === mood.label[0]
    setNoteMood(selected ? null : mood.label[0])
    if (!node.value.trim() || node.value === lastStarter.current) {
      const draftText = selected ? '' : title(mood.starter)
      node.value = draftText; lastStarter.current = draftText
    }
    node.focus({ preventScroll: true })
    node.setSelectionRange(node.value.length, node.value.length)
  }

  function jumpChip(id: string, label: string) {
    return <a {...magnetic} href={routeHref(id)} className={`${chatButton} w-fit`} onClick={event => follow(event, id, go)}><span className="magnetic-content inline-flex items-center gap-2">{label}<Icon name="right"/></span></a>
  }
  function matchLabel(match: ChatMatch, lang: Language) {
    switch (match.kind) {
      case 'project_detail': return match.items.map(item => item.name).join(', ')
      case 'projects': return text(lang, pages[1].label)
      case 'experience': return text(lang, pages[2].label)
      case 'about_stack': return match.stackOnly ? text(lang, ['Teknoloji yığını', 'Technology stack']) : text(lang, pages[3].label)
      case 'guestbook': return text(lang, pages[4].label)
      case 'notes': return text(lang, ['Ziyaretçi yorumları', 'Visitor comments'])
      case 'mail': return text(lang, ['E-posta taslağı', 'Email draft'])
      case 'contact_social': return text(lang, pages[5].label)
      case 'job_detail': return match.items.map(item => item.company).join(', ')
      case 'tech_usage': return match.techs.length ? match.techs.join(', ') : match.category ? text(lang, assistant.categories[match.category]) : text(lang, ['Teknoloji', 'Technology'])
      case 'education': return text(lang, ['Eğitim', 'Education'])
      case 'strengths': return text(lang, ['Güçlü yönler', 'Strengths'])
      case 'availability': return text(lang, ['Çalışma durumu', 'Availability'])
      case 'hobbies': return text(lang, ['Kod dışında', 'Outside of code'])
      case 'location': return text(lang, ['Konum', 'Location'])
      case 'not_shared': return text(lang, ['Paylaşılmayan bilgi', 'Not shared'])
      case 'greeting': return text(lang, ['Sohbet', 'Chat'])
    }
  }
  /** A chip that asks the assistant a follow-up question. */
  function askChip(prompt: string, lang: Language, key = prompt) {
    return <button key={key} type="button" className={chatButton} onClick={() => queueTurn(prompt, parseChat(prompt, lang))}>{prompt}</button>
  }
  function jobEntry(job: Job, lang: Language) {
    const icon = (name: string) => <Icon name={name}/>
    return <div key={job.company} className="grid grid-cols-[minmax(0,1fr)] gap-2">
      <h4 className="text-sm font-semibold">{job.company}</h4>
      <p className="text-sm text-sub">{text(lang, job.role)} · {text(lang, job.period)}</p>
      <AwardBadge job={job} language={lang} icon={icon}/>
      <JobPhotos job={job} language={lang} onOpen={setGallery}/>
      <p className="text-sm leading-relaxed text-sub">{text(lang, job.summary)}</p>
      {job.highlights && <ul className="list-disc space-y-1 pl-5 text-sm leading-relaxed text-sub marker:text-quiet">{job.highlights.map(item => <li key={item[1]}>{text(lang, item)}</li>)}</ul>}
      <Tags items={job.stack}/>
      {job.team && <div className="mt-1 grid grid-cols-[minmax(0,1fr)] gap-2"><h5 className="text-sm font-semibold">{text(lang, ['Takım arkadaşları', 'Teammates'])}</h5><TeamList team={job.team} language={lang} icon={icon} compact/></div>}
    </div>
  }
  function mailChip(lang: Language, prompt = text(lang, ['Mustafa’ya yaz', 'Write to Mustafa'])) {
    return <button type="button" className={chatButton} onClick={() => queueTurn(prompt, parseChat(prompt, lang, 'mail'))}><span className="inline-flex items-center gap-2"><Icon name="mail"/>{prompt}</span></button>
  }
  function matchContent(turn: Turn, action: ChatMatch) {
    const lang = turn.language
    const say = (tr: string, en: string) => text(lang, [tr, en])
    const icon = (name: string) => <Icon name={name}/>
    const eyebrow = say('Portfolyodan', 'From the portfolio')
    const label = matchLabel(action, lang)
    switch (action.kind) {
      case 'guestbook':
        return <GuestCard language={lang} icon={icon} seed={action.draft} onSave={async (name, message, links) => {
          await saveNote(name, message, links)
          setTurns(items => items.map(item => item.newest === turn.newest ? { ...item, noteSent: true } : item))
        }} onGuestbook={jumpChip('yorumlar', say('Yorum Bırak sayfasına git', 'Go to the guestbook'))}/>
      case 'notes': {
        const prompt = say('Yorum bırak', 'Leave a comment')
        return <VisitorNotesCard language={lang} icon={icon} onWrite={() => queueTurn(prompt, parseChat(prompt, lang, 'guestbook'))} allNotes={jumpChip(pages[4].id, say('Tümünü gör', 'See all'))}/>
      }
      case 'mail':
        return <MailCard language={lang} icon={icon} topic={action.topic} starterText={action.starter} recipient={email} onPreview={setMailPreview}/>
      case 'project_detail':
        return <div className="grid min-w-0 gap-3">{action.items.map(item => <ProjectCard key={item.slug} project={item} language={lang} compact={turn.model === 'Quick' ? 'summary' : 'detail'} go={go} onPreview={setQuickProject}/>)}</div>
      case 'projects': {
        const items = projects.filter(item => action.filter === 'all' || item.state === action.filter)
        const count = items.length
        const summary = { all: say(`${count} proje`, `${count} projects`), active: say(`${count} aktif proje`, `${count} active projects`), planned: say(`${count} planlanan proje`, `${count} planned projects`), archived: say(`Arşivde ${count} proje`, `${count} archived projects`) }[action.filter]
        return <section className="grid min-w-0 gap-3">
          <h3 className="font-semibold">{count ? summary : say('Şu an bu durumda bir proje yok.', 'There is no project in this state right now.')}</h3>
          {turn.model !== 'Quick' && <p className="text-sm leading-relaxed text-sub">{text(lang, pages[1].intro)}</p>}
          <div className="grid min-w-0 gap-3 @min-[680px]:grid-cols-2">{items.map(item => <ProjectCard key={item.slug} project={item} language={lang} compact="summary" go={go} onPreview={setQuickProject}/>)}</div>
          {jumpChip(pages[1].id, say('Projeler sayfasını aç', 'Open the Projects page'))}
        </section>
      }
      case 'experience': {
        return <ActionSurface title={label} eyebrow={eyebrow} icon={icon(pages[2].icon)}>
          <ol className="ml-1 grid gap-4 border-l border-line pl-4">{jobs.map(job => <li key={job.company} className="relative grid gap-1.5 before:absolute before:top-1.5 before:-left-[21px] before:size-2.5 before:rounded-full before:border before:border-line before:bg-sub">
            <h4 className="text-sm font-semibold">{job.company}</h4>
            <p className="text-sm text-sub">{text(lang, job.role)} · {text(lang, job.period)}</p>
            <AwardBadge job={job} language={lang} icon={icon}/>
            <Tags items={job.stack}/>
          </li>)}</ol>
          <div className="mt-4 flex flex-wrap gap-2">{jumpChip(pages[2].id, say('Tüm deneyimi gör', 'See all experience'))}{action.resume && <button type="button" className={chatButton} onClick={() => downloadResume(lang)}>{say('CV indir', 'Download résumé')}</button>}</div>
        </ActionSurface>
      }
      case 'about_stack':
        return <ActionSurface title={label} eyebrow={eyebrow} icon={icon(action.stackOnly ? 'layers' : pages[3].icon)}>
          {!action.stackOnly && <div className="mb-4"><p className="text-sm leading-relaxed text-sub">{text(lang, bio[0])}</p><h4 className="mt-4 text-sm font-semibold">{say('Teknoloji yığını', 'Technology stack')}</h4></div>}
          <dl className="grid gap-3">{techStack.map(group => <div key={group.icon} className="grid gap-1.5"><dt className="flex items-center gap-2 text-sm font-semibold text-sub">{icon(group.icon)}{text(lang, group.label)}</dt><dd><Tags items={group.items}/></dd></div>)}</dl>
          <div className="mt-4">{jumpChip(pages[3].id, say('Hakkında sayfasını aç', 'Open the About page'))}</div>
        </ActionSurface>
      case 'greeting': {
        const examples = assistant.examples.map(item => text(lang, item))
        return <section className="grid gap-3">
          <p className="text-sm leading-relaxed text-sub">{text(lang, assistant.greeting[action.mode])}</p>
          <div className="flex min-w-0 flex-wrap gap-2">{action.mode === 'bye' ? jumpChip(pages[4].id, say('Yorum Bırak sayfasına git', 'Go to the guestbook')) : examples.map(prompt => askChip(prompt, lang))}</div>
        </section>
      }
      case 'job_detail':
        return <ActionSurface title={label} eyebrow={eyebrow} icon={icon(pages[2].icon)}>
          <div className="grid grid-cols-[minmax(0,1fr)] gap-7">{action.items.map(job => jobEntry(job, lang))}</div>
          <div className="mt-4">{jumpChip(pages[2].id, say('Tüm deneyimi gör', 'See all experience'))}</div>
        </ActionSurface>
      case 'education': {
        const school = jobs.find(job => job.company === 'İnönü Üniversitesi')
        return <ActionSurface title={label} eyebrow={eyebrow} icon={icon('file')}>
          {school && jobEntry(school, lang)}
          <div className="mt-4">{jumpChip(pages[2].id, say('Tüm deneyimi gör', 'See all experience'))}</div>
        </ActionSurface>
      }
      case 'tech_usage': {
        const name = label
        const allTech = [...new Set(techStack.flatMap(group => group.items))]
        const skills = skillsNamed(action.techs)
        const usage = skills.length > 0 && <ul className="grid gap-3">{skills.map(skill => <li key={skill.name} className="grid gap-2"><p className="text-sm leading-relaxed text-sub"><strong className="font-semibold text-ink">{skill.name}:</strong> {text(lang, skill.note)}</p>{!action.projects.length && <SkillLinks skill={skill} icon={icon} onOpen={(event, id) => follow(event, id, go)}/>}</li>)}</ul>
        return <section className="grid min-w-0 gap-3">
          {!action.listed ? <>
            <p className="text-sm leading-relaxed text-sub">{say(`${name}, Mustafa’nın listelediği teknolojiler arasında yok. Kullandığı teknolojiler şunlar:`, `${name} isn’t among the technologies Mustafa lists. Here’s what he uses:`)}</p>
            <Tags items={allTech}/>
            <div className="flex flex-wrap gap-2">{mailChip(lang, say('Ona sor', 'Ask him'))}{jumpChip(pages[3].id, say('Hakkında sayfasını aç', 'Open the About page'))}</div>
          </> : action.projects.length ? <>
            <h3 className="font-semibold">{action.category && !action.techs.length ? say(`${name} kullanan ${action.projects.length} proje`, `${action.projects.length} ${name.toLowerCase()} projects`) : say(`${name} kullandığı ${action.projects.length} proje`, `${action.projects.length} projects using ${name}`)}</h3>
            {usage}
            <div className="grid min-w-0 gap-3 @min-[680px]:grid-cols-2">{action.projects.map(item => <ProjectCard key={item.slug} project={item} language={lang} compact="summary" go={go} onPreview={setQuickProject}/>)}</div>
            {action.jobs.length > 0 && <p className="text-sm text-sub">{say('Ayrıca:', 'Also:')} {action.jobs.map(job => job.company).join(', ')}</p>}
          </> : action.jobs.length ? <ActionSurface title={name} eyebrow={eyebrow} icon={icon('layers')}>
            <p className="mb-3 text-sm text-sub">{say(`${name} şu deneyimde kullanıldı:`, `${name} was used here:`)}</p>
            <div className="grid gap-4">{action.jobs.map(job => jobEntry(job, lang))}</div>
          </ActionSurface> : <>
            {usage || <p className="text-sm leading-relaxed text-sub">{say(`${name}, Mustafa’nın teknoloji yığınında yer alıyor; öne çıkan projelerinde ayrıca listelenmemiş.`, `${name} is part of Mustafa’s stack, though it isn’t listed on his featured projects.`)}</p>}
            <div>{jumpChip(pages[3].id, say('Hakkında sayfasını aç', 'Open the About page'))}</div>
          </>}
        </section>
      }
      case 'strengths':
        return <ActionSurface title={label} eyebrow={eyebrow} icon={icon('spark')}>
          <ul className="grid list-disc gap-2 pl-5 text-sm leading-relaxed text-sub marker:text-quiet">{assistant.strengths.map(item => <li key={item[0]}>{text(lang, item)}</li>)}</ul>
          <div className="mt-4 flex flex-wrap gap-2">{jumpChip(pages[1].id, say('Projeleri gör', 'See the projects'))}{mailChip(lang)}</div>
        </ActionSurface>
      case 'availability':
      case 'not_shared':
        return <section className="grid gap-3">
          <p className="text-sm leading-relaxed text-sub">{text(lang, action.kind === 'availability' ? assistant.availability : assistant.notShared)}</p>
          <div className="flex flex-wrap gap-2">{action.kind === 'availability' ? askChip(say('İş teklifi', 'Job offer'), lang) : mailChip(lang)}{jumpChip(pages[5].id, say('İletişim sayfasını aç', 'Open the Contact page'))}</div>
        </section>
      case 'hobbies':
        return <section className="grid gap-3">
          <p className="text-sm leading-relaxed text-sub">{text(lang, assistant.hobbies)}</p>
          <div>{jumpChip(pages[3].id, say('Hakkında sayfasını aç', 'Open the About page'))}</div>
        </section>
      case 'location': {
        const time = new Intl.DateTimeFormat(lang === 'tr' ? 'tr-TR' : 'en-US', { timeZone: 'Europe/Istanbul', hour: '2-digit', minute: '2-digit' }).format(new Date())
        return <section className="grid gap-3">
          <p className="text-sm leading-relaxed text-sub">{text(lang, assistant.location)} {say(`Orada saat şu an ${time} (UTC+3).`, `It’s ${time} there right now (UTC+3).`)}</p>
          <div>{jumpChip(pages[5].id, say('İletişim sayfasını aç', 'Open the Contact page'))}</div>
        </section>
      }
      case 'contact_social':
        return <section className="grid gap-3">
          <h3 className="font-semibold">{label}</h3>
          {(action.addressOnly || action.items.length === social.length) && <div className="glass flex flex-wrap items-center justify-between gap-2 rounded-2xl p-3.5"><a className="inline-flex min-h-11 min-w-0 items-center gap-2 rounded-xl text-sm wrap-anywhere hover:underline" href={`mailto:${email}`}>{icon('mail')}{email}</a><button type="button" className={chatButton} onClick={() => void copy(email, 'mail')}>{copied === 'mail' ? say('Kopyalandı', 'Copied') : say('Kopyala', 'Copy')}</button></div>}
          {!action.addressOnly && <>
            <p className="text-sm text-sub">{say('Önizlemek için dokun, pencerede açmak için basılı tut.', 'Tap to preview, or press and hold to open in a window.')}</p>
            <div className="grid min-w-0 gap-2 @min-[680px]:grid-cols-2">{action.items.map(item => profileLink(item, 'glass tactile flex min-h-11 w-full rounded-2xl p-3 text-left hover:bg-hover [&>span:last-child]:w-full', <>
              <span className="grid size-9 shrink-0 place-items-center rounded-xl border border-line bg-tint">{icon(item.icon)}</span>
              <span className="min-w-0 flex-1"><span className="block text-sm font-semibold">{item.name}</span><span className="block text-sm wrap-anywhere text-sub">{new URL(item.url).hostname.replace(/^www\./, '')}</span></span><span className="flex shrink-0 items-center gap-1 rounded-lg border border-line bg-tint p-2 text-sm" aria-hidden="true">{icon('eye')}<span className="hidden min-[370px]:inline">{say('Önizle', 'Preview')}</span></span>
            </>, lang))}</div>
          </>}
          {!action.addressOnly && action.items.some(item => item.name === 'GitHub') && action.items.length < social.length && <GithubChatCard language={lang}/>}
          {jumpChip(pages[5].id, say('İletişim sayfasını aç', 'Open the Contact page'))}
        </section>
    }
  }
  function chatResponse(turn: Turn) {
    const lang = turn.language
    const say = (tr: string, en: string) => text(lang, [tr, en])
    return <div lang={lang} className="min-w-0">
      <div className="flex min-h-8 items-center gap-2 text-sm font-medium md:min-h-0 md:pt-1"><span className="glass grid size-8 shrink-0 place-items-center rounded-xl md:hidden"><Icon name="spark"/></span>{say('Portfolyo asistanı', 'Portfolio assistant')}</div>
      {turn.reply ? <p className="mt-2 text-sm leading-relaxed text-sub">{turn.reply}</p> : turn.admin ? <div className="mt-3 min-w-0"><ModerationPanel inChat/></div> : turn.matches.length ? <>
        <details className={`group mt-1 ${smallLabel}`}>
          <summary className="tactile flex min-h-11 w-fit list-none items-center gap-2 rounded-lg hover:text-ink [&::-webkit-details-marker]:hidden">{say('İki adımda tamamlandı', 'Completed in 2 steps')}<Icon name="down" className="transition-transform group-open:rotate-180"/></summary>
          <ol className="animate-enter list-decimal space-y-1 pb-3 pl-5 wrap-anywhere">
            <li>{say('Algılanan terimler:', 'Detected terms:')} {[...new Set(turn.matches.flatMap(match => match.terms))].map(term => `“${term}”`).join(', ')}</li>
            <li>{say('Açılan içerikler:', 'Content shown:')} {turn.matches.map(match => matchLabel(match, lang)).join(' · ')}</li>
          </ol>
        </details>
        <div className="grid min-w-0 gap-5">{turn.matches.map(match => <div key={match.kind} data-intent={match.kind} className="min-w-0">{matchContent(turn, match)}</div>)}</div>
      </> : <div className="mt-2 grid gap-3">
        {turn.suggest?.length ? <>
          <p className="text-sm leading-relaxed text-sub">{say('Tam anlayamadım. Şunu mu demek istedin?', 'I didn’t quite get that. Did you mean:')}</p>
          <div className="flex min-w-0 flex-wrap gap-2">{turn.suggest.flatMap(kind => kind in assistant.topics ? [askChip(text(lang, assistant.topics[kind as keyof typeof assistant.topics]), lang, kind)] : [])}</div>
          <p className="text-sm text-quiet">{say('Ya da bunlardan birini seç:', 'Or pick one of these:')}</p>
        </> : <p className="text-sm leading-relaxed text-sub">{say('Bu soruyu portfolyodaki bir konuyla eşleştiremedim. Projeleri, deneyimi, kullandığı teknolojileri, eğitimini, güçlü yönlerini ya da ona nasıl ulaşacağını sorabilirsin.', 'I couldn’t match that to a portfolio topic. Ask about his projects, experience, the technologies he uses, his education, his strengths, or how to reach him.')}</p>}
        <div className="flex min-w-0 flex-wrap gap-2">{recovery.map(item => {
          const prompt = text(lang, item.label)
          return <button key={item.command} type="button" className={chatButton} onClick={() => queueTurn(prompt, parseChat(prompt, lang, item.command))}>{prompt}</button>
        })}</div>
      </div>}
    </div>
  }

  const contextPill = 'flex min-w-0 items-center gap-1.5 rounded-xl border border-line bg-(--side) px-2 py-1.5 font-semibold text-ink sm:gap-2 sm:px-2.5'
  const darkHeader = landing && theme === 'dark' ? 'lg:glass lg:!border-white/20 lg:!text-ink lg:[--glass:rgb(15_15_15/0.84)] lg:[backdrop-filter:none]' : ''
  return <div ref={shellRef} data-portfolio data-theme={theme} suppressHydrationWarning className="flex h-[var(--visible-height,100dvh)] min-h-0 overflow-hidden bg-canvas text-ink" onScrollCapture={event => showScrollThumb(event.target)}>
    <script dangerouslySetInnerHTML={{ __html: themeScript }}/>
    <div id="desktop-sidebar" inert={sidebarHidden} aria-hidden={sidebarHidden} className={`relative z-30 hidden h-full shrink-0 overflow-hidden transition-[width] duration-[340ms] ease-glide lg:block ${sidebarHidden ? 'w-0' : 'w-[252px]'}`}>
      <div className={`h-full w-[252px] transition-[translate,opacity] duration-[340ms] ease-glide ${sidebarHidden ? '-translate-x-3 opacity-0' : 'translate-x-0 opacity-100'}`}>{sidebar()}</div>
    </div>
    <Modal drawer open={drawer} label={t('Kenar çubuğu', 'Sidebar')} onClose={() => { setDrawer(false); setPopover('') }}>{sidebar(true)}</Modal>
    <div data-workspace inert={inspector.open && mobileInspector} className="@container relative isolate flex min-w-0 flex-1 flex-col overflow-hidden [contain:paint]">
      <Landscape ambient={!landing} theme={theme} step={sceneStep}/>
      <header className={`relative z-20 flex shrink-0 items-center justify-between gap-1.5 safe-mobile-x pb-2 pt-[max(12px,env(safe-area-inset-top))] lg:min-h-22 lg:px-8 lg:py-0 ${landing ? 'photo-controls [--glass:var(--photo-glass)]' : ''}`}>
        <div className="flex min-w-0 items-center gap-1.5 text-sm sm:gap-2.5">
          <button {...magnetic} id="sidebar-trigger" type="button" title={t('Kenar çubuğunu aç', 'Expand sidebar')} aria-label={t('Kenar çubuğunu aç', 'Expand sidebar')} aria-expanded={drawer} className={`${iconButton} ${darkHeader} mobile-glass-control magnetic overflow-hidden transition-[width,margin,opacity,translate] duration-[340ms] ease-glide ${!collapsed || inspector.open ? 'lg:invisible lg:-mr-2 lg:w-0 lg:opacity-0' : ''}`} onClick={() => { setPopover(''); if (window.matchMedia('(min-width:1024px)').matches) { setCollapsed(false); requestAnimationFrame(() => document.querySelector<HTMLElement>('#desktop-sidebar aside button')?.focus({ preventScroll: true })) } else setDrawer(true) }}><Icon name="panel"/></button>
          <div className={contextPill}>
            <Icon name={page.icon} className="hidden text-sub sm:block"/>
            {project ? <><a href={routeHref('projeler')} onClick={event => follow(event, 'projeler', go)} className="tactile hidden min-h-11 shrink-0 items-center rounded-lg text-sub hover:text-ink md:inline-flex">{projectsLabel}</a><Icon name="right" className="hidden text-sub md:block"/><span className="truncate">{project.name}</span></> : <span key={isChat ? chatTitle : page.id} className="animate-fade truncate" aria-live="polite">{isChat ? chatTitle : title(page.label)}</span>}
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <div className="relative" data-popover>
            <button {...magnetic} ref={quickRef} className={`mobile-glass-control magnetic ${iconButton} ${darkHeader}`} aria-label={t('Hızlı işlemler', 'Quick actions')} title={t('Hızlı işlemler', 'Quick actions')} aria-controls="quick-actions" aria-expanded={popover === 'quick'} onClick={() => setPopover(popover === 'quick' ? '' : 'quick')}><Icon name="dots"/></button>
          </div>
          <button {...magnetic} className={`mobile-glass-control lg:glass magnetic ${iconButton} ${darkHeader}`} onClick={toggleTheme} title={themeLabel} aria-label={themeLabel}><Icon name={theme === 'dark' ? 'sun' : 'moon'}/></button>
        </div>
      </header>
      <main ref={scroll} tabIndex={-1} id="portfolio-content" className="relative z-10 min-h-0 flex-1 overflow-x-hidden overflow-y-auto outline-none [contain:layout_paint]">
        {landing ? <div key="landing" className="photo-controls animate-enter relative flex min-h-full flex-col safe-mobile-x pt-4 [--glass:var(--photo-glass)] [--mobile-gutter:20px] md:items-center md:justify-center md:pt-10 md:pb-24 md:[--mobile-gutter:32px]">
          <section className="mx-auto flex w-full max-w-[790px] flex-1 flex-col text-center md:flex-none" aria-labelledby="hero-heading">
            <div className="flex flex-1 flex-col items-center justify-center pb-6 md:block md:flex-none md:pb-0">
              <div className="glass mx-auto mb-5 inline-flex max-w-full items-center gap-1.5 rounded-full py-1.5 pr-2.5 pl-1.5 text-left text-sm font-medium md:mb-6 md:gap-2.5 md:pr-3.5">
              <Avatar className="size-7"/><span>{portfolioName}</span><span className="h-3 w-px shrink-0 bg-line"/><span className="text-sub">{role}</span>
            </div>
              <h1 id="hero-heading" className={`photo-headline mx-auto max-w-2xl text-balance ${heading}`}>{t('Mustafa hakkında ne bilmek istiyorsun?', 'What would you like to know about Mustafa?')}</h1>
              <div className="mx-auto mt-5 flex w-full flex-wrap justify-center gap-2 max-[380px]:gap-1.5 md:mt-6 md:mb-3">{social.slice(0, 3).map(item => profileLink(item, 'glass tactile group inline-flex min-h-11 items-center justify-center rounded-full px-4 text-sm text-sub hover:bg-hover hover:text-ink max-[380px]:px-3 [&>span:last-child]:gap-1.5 md:px-3 md:[&>span:last-child]:gap-2', <><Icon name={item.icon}/>{item.name}<Icon name="eye" className="hidden text-quiet md:block"/></>))}</div>
            </div>
            <div className="sticky bottom-0 z-10 flex flex-col pb-[max(12px,env(safe-area-inset-bottom))] md:static md:pb-0">
              {composer()}
              <div className="question-rail relative mb-2.5 max-md:-order-1 max-md:-mx-[var(--mobile-gutter)] md:mt-4 md:mb-0"><div role="group" aria-label={t('Soru önerileri', 'Suggested questions')} className={`${chipStrip} max-md:px-[var(--mobile-gutter)] max-md:scroll-px-[var(--mobile-gutter)] md:p-0`}>
              {suggestions.map((item, index) => <button {...magnetic} key={item.label[0]} type="button" onClick={() => submitPrompt(title(item.label))} className="glass tactile magnetic inline-flex min-h-11 items-center rounded-full px-4 text-sm text-sub hover:bg-hover hover:text-ink"><span className="magnetic-content">{index === 4 ? <><span className="md:hidden">{t('Neden ben?', 'Why hire?')}</span><span className="hidden md:inline">{title(item.label)}</span></> : title(item.label)}</span></button>)}
              {recovery.slice(3).map((item, index) => {
                const prompt = title(item.label)
                return <button key={item.command} type="button" className="glass tactile inline-flex min-h-11 items-center gap-1.5 rounded-full px-4 text-sm text-sub hover:bg-hover hover:text-ink md:hidden" onClick={() => queueTurn(prompt, parseChat(prompt, language, item.command))}><Icon name={index === 0 ? 'note' : 'mail'}/>{prompt}</button>
              })}
            </div></div>
            <div role="group" aria-label={t('Sohbet işlemleri', 'Chat actions')} className={`${chipStrip} hidden md:mt-3 md:flex md:p-0`}>
              {recovery.slice(3).map((item, index) => {
                const prompt = title(item.label)
                return <button key={item.command} {...magnetic} type="button" className={`${chatButton} glass !rounded-full max-md:px-2.5 max-md:[--glass:color-mix(in_srgb,var(--photo-glass)_84%,var(--ink))]`} onClick={() => queueTurn(prompt, parseChat(prompt, language, item.command))}><span className="magnetic-content inline-flex items-center gap-1.5 md:gap-2"><Icon name={index === 0 ? 'note' : 'mail'}/>{prompt}<Icon name="right" className="hidden md:block"/></span></button>
              })}
            </div>
            </div>
          </section>
        </div> : null}
        {!!turns.length && <div key="conversation" className={`${isChat ? 'action-arrival flex' : 'hidden'} mx-auto min-h-full w-full max-w-216 flex-col safe-mobile-x [--glass:var(--veil-glass)] md:[--mobile-gutter:32px]`}>
          <div className="flex-1 space-y-7 py-5 md:space-y-9 md:py-11">
            {turns.map(turn => <article key={turn.newest} id={`turn-${turn.newest}`} className="animate-enter space-y-4 md:space-y-6">
                <div className="grid justify-items-end gap-2">{[turn.prompt, ...(turn.followups ?? [])].map((message, i) => <div key={i} className="glass max-w-[90%] rounded-[20px] rounded-br-md px-4 py-3 text-sm leading-6 wrap-anywhere whitespace-pre-wrap">{message}</div>)}</div>
                <div className="flex items-start gap-3">
                  <span className="glass hidden size-8 shrink-0 place-items-center rounded-xl md:grid"><Icon name="spark"/></span>
                  <div className="min-w-0 flex-1">{chatResponse(turn)}</div>
                </div>
              </article>)}
          </div>
          <div className="sticky bottom-0 z-10 pt-2 pb-[max(14px,env(safe-area-inset-bottom))] max-md:bg-[linear-gradient(transparent,var(--canvas)_74%)] md:pt-4 md:pb-5">{composer()}</div>
        </div>}
        {!isChat && <div key={route} className="action-arrival mx-auto w-full max-w-268 safe-mobile-x pt-6 pb-[max(48px,env(safe-area-inset-bottom))] [--glass:var(--veil-glass)] md:pt-10 md:pb-16 md:[--mobile-gutter:40px]">
          {!project && pageTitle()}
          {route === 'projeler' && <ProjectGallery language={language} go={go} onPreview={setQuickProject}/>}
          {project && <>
            <div className="mb-7"><div className="breadcrumb-arrival mb-4 w-fit max-w-full font-mono text-sm text-quiet">~/{language === 'tr' ? 'projeler' : 'projects'}/{project.slug}</div>
              <div className="flex flex-wrap items-center gap-3 text-sm text-sub"><span className="glass inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs"><Dot state={project.state}/>{status(project.state)}</span>{title(project.kind)}</div>
              <h1 className={`heading-arrival mt-3 ${heading}`}>{project.name}</h1><p className="mt-3 text-[15px] text-sub">{title(project.caption)}</p>
              <div className="mt-6 flex flex-wrap gap-2">{project.repo && <a {...magnetic} href={project.repo} target="_blank" rel="noreferrer" className={`${control} magnetic !bg-ink !text-canvas`}><span className="magnetic-content inline-flex items-center gap-2"><Icon name="github" size={16}/>{t('GitHub’da incele', 'View on GitHub')}<Icon name="external" size={16}/></span></a>}{project.releases && <a href={project.releases} target="_blank" rel="noreferrer" className={control}><Icon name="download" size={16}/>{t('Sürümleri indir', 'Download releases')}<Icon name="external" size={16}/></a>}{project.post && <a href={project.post} target="_blank" rel="noreferrer" className={control}><Icon name="linkedin" size={16}/>{t('LinkedIn gönderisi', 'LinkedIn post')}<Icon name="external" size={16}/></a>}<button className={control} onClick={() => ask(t(`${project.name} hakkında bilgi ver.`, `Tell me about ${project.name}.`))}><Icon name="spark" size={16}/>{askLabel}</button></div>
            </div>
            <Reveal><div className="glass rounded-3xl p-2.5 sm:p-3">{project.image
              ? <button type="button" className="block w-full cursor-zoom-in rounded-xl" aria-label={`${title(project.image.alt)} · ${t('Büyüt', 'Enlarge')}`} onClick={() => setGallery({ title: project.name, photos: projectScreens(project, theme === 'light'), index: 0 })}><Preview project={project} large language={language}/></button>
              : <Preview project={project} large language={language}/>}</div></Reveal>
            <Reveal><ProjectWindows key={project.slug} project={project} language={language} light={theme === 'light'} onGallery={setGallery}/></Reveal>
            <div className="mt-8 grid gap-6 md:grid-cols-[1.5fr_1fr]"><Reveal>{sectionTitle(t('Genel bakış', 'Overview'))}<p className="leading-7 text-sub">{title(project.overview)}</p></Reveal><Reveal delay={70}><div className="glass rounded-2xl p-5"><h2 className="text-sm font-semibold">{t('Durum', 'Status')}</h2><p className="mt-2 flex items-center gap-2 text-sm text-sub"><Dot state={project.state}/>{status(project.state)}</p><p className="mt-2 text-sm leading-relaxed text-sub">{title(project.status)}</p><h2 className="mt-5 mb-2 text-sm font-semibold">{t('Teknolojiler', 'Technologies')}</h2><Tags items={project.stack}/></div></Reveal></div>
            {project.team && <Reveal className="mt-10">{sectionTitle(t('Takım arkadaşlarım', 'My teammates'))}<TeamList team={project.team} language={language} icon={name => <Icon name={name}/>}/></Reveal>}
            <div className="mt-9 flex flex-wrap justify-between gap-2 border-t border-line pt-4">{[-1, 1].map(step => { const item = navigationProject(step); return <a className={control} key={step} href={routeHref(projectPath(item))} onClick={event => follow(event, projectPath(item), go)}><Icon name={step < 0 ? 'left' : 'right'} size={16}/><span><span className="block text-quiet">{step < 0 ? t('Önceki proje', 'Previous project') : t('Sonraki proje', 'Next project')}</span>{item.name}</span></a> })}</div>
          </>}
          {route === 'deneyim' && <ExperienceTimeline language={language} icon={name => <Icon name={name}/>} onOpen={setGallery}/>}
          {route === 'hakkinda' && <AboutBento language={language} icon={name => <Icon name={name}/>} avatar={<Avatar className="size-14"/>} onOpen={(event, id) => follow(event, id, go)}/>}
          {route === 'yorumlar' && <>
            <form onSubmit={submitNote} aria-busy={sendingNote} className="glass grid gap-5 rounded-3xl p-5 sm:p-7">
              <div className="flex items-center gap-3"><span className="grid size-11 shrink-0 place-items-center rounded-xl border border-line bg-tint"><Icon name="note" size={18}/></span><div><h2 className="text-xl font-semibold tracking-tight">{t('Bir not bırak', 'Leave a note')}</h2><p className="mt-1 text-sm text-sub">{t('Bir düşünceyi paylaş ya da sadece selam ver.', 'Share a thought or just say hello.')}</p></div></div>
              <label className="grid gap-1.5 text-sm font-medium sm:max-w-80">{t('Adın', 'Your name')}<input className={field} name="name" placeholder={t('Ad Soyad', 'Full name')} maxLength={50} disabled={sendingNote} required/></label>
              <div className="space-y-2">
                <div role="group" aria-label={t('Not başlangıçları', 'Note starters')} className="flex flex-wrap items-center gap-1.5"><span className="mr-2 text-sm text-quiet">{t('Bir başlangıç seç:', 'Start with:')}</span>{noteMoods.map(mood => <button type="button" key={mood.label[0]} aria-pressed={noteMood === mood.label[0]} onClick={() => chooseMood(mood)} disabled={sendingNote} className={`tactile min-h-11 rounded-full border px-3 text-sm font-medium hover:bg-hover ${noteMood === mood.label[0] ? 'border-current bg-hover text-ink' : 'border-line bg-tint text-sub'}`}>{title(mood.label)}</button>)}</div>
                <label className="grid gap-1.5 text-sm font-medium">{t('Mesajın', 'Your message')}<textarea ref={noteMessage} className={`${field} resize-y font-normal`} name="message" placeholder={t('Merhaba Mustafa…', 'Hi Mustafa…')} rows={3} maxLength={350} disabled={sendingNote} required/></label>
              </div>
              <NoteLinkFields language={language} icon={name => <Icon name={name}/>} inputClass={field} disabled={sendingNote}/>
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3"><p className="flex items-center gap-2 text-sm text-quiet"><Icon name="lock"/>{t('Notlar onaylandıktan sonra herkese görünür.', 'Notes become public after approval.')}</p><button className={`${control} !bg-ink !text-canvas disabled:opacity-60`} type="submit" disabled={sendingNote}>{sendingNote ? t('Gönderiliyor…', 'Submitting…') : t('Notu gönder', 'Submit note')}<Icon name="up"/></button></div>
            </form>
            {pendingNotes.filter(pending => !notes.some(note => note.id === pending.id)).map(pending => <article key={pending.id} className="glass animate-enter mt-4 rounded-2xl border-dashed p-5 [--glass:var(--panel-glass)]"><div className="mb-2 flex flex-wrap items-center justify-between gap-2"><h2 className="text-[15px] font-medium">{pending.name}</h2><span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-(--pending-bg) px-2.5 py-1 text-xs font-medium text-(--pending)"><Icon name="clock"/>{t('Onay bekliyor', 'Awaiting approval')}</span></div><p className="text-sm leading-relaxed wrap-anywhere whitespace-pre-wrap text-sub">{pending.message}</p></article>)}
            <section className="mt-8" aria-busy={noteState === 'loading'}>{sectionTitle(t('Ziyaretçi notları', 'Visitor notes'), noteState === 'ready' ? notes.length : undefined)}
              {noteState === 'loading' && <p className="text-sm text-sub" role="status">{t('Notlar yükleniyor…', 'Loading notes…')}</p>}
              {noteState === 'error' && <div className="flex flex-wrap items-center gap-3 text-sm text-sub"><p>{t('Notlar yüklenemedi.', 'Notes could not be loaded.')}</p><button className={control} onClick={() => setNoteRefresh(value => value + 1)}>{t('Tekrar dene', 'Try again')}</button></div>}
              {noteState === 'ready' && notes.length === 0 && <p className="text-sm text-sub">{t('Henüz yayınlanmış not yok. İlk notu sen bırakabilirsin.', 'No published notes yet. You can leave the first one.')}</p>}
              <div className="gap-4 @min-[610px]:columns-2">{notes.map((note, index) => <Reveal key={note.id} className="mb-4 break-inside-avoid" delay={index % 2 * 75}>
                <article className="glass editorial-card rounded-2xl p-5 wrap-anywhere transition-[translate,border-color,box-shadow] duration-[260ms] ease-glide hover:-translate-y-0.5">
                  <div className="mb-4 flex items-center gap-3"><span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full border border-line bg-tint font-mono text-sm text-sub">{note.name.split(/\s+/).slice(0, 2).map(part => part[0]).join('').toLocaleUpperCase(dateLocale)}</span><div className="min-w-0"><h3 className="text-[15px] font-semibold">{note.name}</h3><time dateTime={note.createdAt} className="text-sm text-quiet">{noteDate(note.createdAt)}</time></div><div className="ml-auto flex items-center gap-1"><NoteLinkIcons links={note.links} name={note.name} icon={name => <Icon name={name}/>}/><span aria-hidden="true" className="font-serif text-3xl leading-none text-quiet">“</span></div></div>
                  <p className="text-sm leading-relaxed whitespace-pre-wrap text-sub">{language === 'en' ? note.messageEn ?? note.message : note.message}</p>
                </article>
              </Reveal>)}</div>
            </section>
          </>}
          {route === 'iletisim' && <ContactPage language={language} icon={name => <Icon name={name}/>} copied={copied} onCopy={(value, key) => void copy(value, key)} renderProfile={profileLink}/>}
        </div>}
      </main>
      <div className="pointer-events-none absolute right-4 bottom-5 left-4 z-30 flex justify-center" role="status">{feedback && <div className="glass animate-enter max-w-md rounded-2xl px-5 py-3 text-center text-sm [--glass:var(--panel-glass)]">{feedback}</div>}<span className="sr-only">{copied ? copiedLabel : ''}</span></div>
    </div>
    <ProfileInspector item={inspector.item} open={inspector.open} mobile={mobileInspector} language={language} avatar={<Avatar className="size-11"/>} icon={name => <Icon name={name}/>} close={closeInspector} closeRef={closeInspectorRef}/>
    {mailPreview && <Modal windowed label={t('E-posta taslağı', 'Email draft')} onClose={() => setMailPreview(null)}>
      <div className="flex items-center justify-between gap-3 border-b border-line py-2 pr-2 pl-5"><h2 className="text-lg font-semibold">{t('E-posta taslağı', 'Email draft')}</h2><button autoFocus type="button" className={iconButton} onClick={() => setMailPreview(null)} aria-label={closeLabel}><Icon name="close"/></button></div>
      <div className="min-h-0 space-y-4 overflow-y-auto p-5 text-sm">
        <p className="wrap-anywhere text-sub">{t('Alıcı', 'To')}: <span className="font-medium text-ink">{email}</span></p>
        <p className="wrap-anywhere font-semibold">{mailPreview.subject}</p>
        <p className="rounded-xl border border-line bg-tint p-3 leading-relaxed wrap-anywhere whitespace-pre-wrap text-sub">{mailPreview.message}</p>
        <a {...magnetic} className={chatButton} href={mailto(email, mailPreview, language)}><span className="magnetic-content inline-flex items-center gap-2">{t('Mail uygulamasına geç', 'Continue to mail app')}<Icon name="external"/></span></a>
      </div>
    </Modal>}
    {browserItem && <Modal windowed label={`${browserItem.name} · ${t('Bağlantı penceresi', 'Link window')}`} onClose={() => setBrowserItem(null)}>
      <div className="flex shrink-0 flex-wrap items-center gap-2 border-b border-line p-2 sm:p-3">
        <span aria-hidden="true" className="hidden shrink-0 items-center gap-1.5 px-2 sm:flex"><span className="size-2 rounded-full bg-muted"/><span className="size-2 rounded-full bg-line"/><span className="size-2 rounded-full bg-line"/></span>
        <div className="order-last flex h-10 w-full min-w-0 items-center gap-2 rounded-xl border border-line bg-tint px-3 text-sm text-sub sm:order-none sm:w-auto sm:flex-1"><Icon name="lock"/><span className="truncate font-mono">{browserItem.url.replace(/^https:\/\//, '')}</span></div>
        <span className="mr-auto pl-2 text-sm font-semibold sm:hidden">{browserItem.name}</span>
        <a href={browserItem.url} target="_blank" rel="noreferrer" className="tactile inline-flex min-h-11 items-center gap-1.5 rounded-xl px-2 text-sm font-medium hover:bg-hover">{t('Yeni sekmede aç', 'Open in new tab')}<Icon name="external"/></a>
        <button autoFocus className={iconButton} type="button" onClick={() => setBrowserItem(null)} aria-label={t('Pencereyi kapat', 'Close window')}><Icon name="close"/></button>
      </div>
      <div className="min-h-0 overflow-y-auto overscroll-contain p-4 sm:p-6"><ProfileContent item={browserItem} language={language} avatar={<Avatar className="size-12"/>} icon={name => <Icon name={name}/>}/></div>
    </Modal>}
    {quickProject?.demo && <DemoWindow project={quickProject} language={language} light={theme === 'light'} onClose={() => setQuickProject(null)}><div className="flex flex-wrap gap-2 px-4 pb-5 sm:px-1 sm:pt-3 sm:pb-1"><a href={routeHref(projectPath(quickProject))} className={control} onClick={event => follow(event, projectPath(quickProject), go)}>{t('Projenin tamamı', 'View full project')}<Icon name="right"/></a>{quickProject.releases && <a href={quickProject.releases} target="_blank" rel="noreferrer" className={control}><Icon name="download"/>{t('Sürümleri indir', 'Download releases')}<Icon name="external"/></a>}</div></DemoWindow>}
    {quickProject && !quickProject.demo && <Modal windowed label={`${quickProject.name} · ${t('Önizleme', 'Preview')}`} onClose={() => setQuickProject(null)}>
      <div className="flex shrink-0 items-center justify-between gap-3 border-b border-line py-2 pr-2 pl-5"><div><p className="text-sm text-sub">{title(quickProject.kind)}</p><h2 className="text-xl font-semibold tracking-tight">{quickProject.name}</h2></div><button autoFocus className={iconButton} type="button" aria-label={closeLabel} onClick={() => setQuickProject(null)}><Icon name="close"/></button></div>
      <div className="min-h-0 space-y-4 overflow-y-auto overscroll-contain p-4 sm:p-5"><Preview project={quickProject} large language={language}/><p className="text-sm leading-relaxed text-sub">{title(quickProject.overview)}</p><Tags items={quickProject.stack}/><a href={routeHref(projectPath(quickProject))} className={control} onClick={event => follow(event, projectPath(quickProject), go)}>{t('Projenin tamamı', 'View full project')}<Icon name="right"/></a></div>
    </Modal>}
    {gallery && <Modal windowed solid className="!max-w-[1000px]" label={`${gallery.title} · ${t('Fotoğraflar', 'Photos')}`} onClose={() => setGallery(null)}><PhotoViewer gallery={gallery} language={language} icon={name => <Icon name={name}/>} onChange={setGallery} onClose={() => setGallery(null)}/></Modal>}
    {isChat && composerPopovers()}
    <Floating id="quick-actions" open={popover === 'quick'} anchor={quickRef} variant="quick">
      <div className="flex items-center justify-between border-b border-line pl-3"><span className="text-sm font-semibold">{t('Hızlı işlemler', 'Quick actions')}</span><button type="button" className={iconButton} aria-label={closeLabel} onClick={() => { setPopover(''); quickRef.current?.focus({ preventScroll: true }) }}><Icon name="close"/></button></div>
      <div className="p-1.5">{[{ icon: 'plus', label: title(pages[0].label), action: reset }, { icon: 'search', label: searchLabel, action: openSearch }, { icon: 'image', label: t('Arka planı değiştir', 'Change background'), action: () => setSceneStep(value => value + 1) }, { icon: 'globe', label: t('Dili değiştir', 'Switch language'), action: () => { switchLanguage(); setPopover(''); quickRef.current?.focus({ preventScroll: true }) } }].map((item, index) => <button data-cascade style={{ '--stagger': `${index * 20}ms` } as CSSProperties} key={item.icon} className={navStyle} onClick={item.action}><Icon name={item.icon}/>{item.label}</button>)}</div>
    </Floating>
    {palette && <Modal onClose={() => setPalette(false)} label={searchLabel}>
      <div className="flex min-h-16 items-center gap-3 border-b border-line px-4"><Icon name="search"/><input autoFocus aria-label={t('Sayfa, proje veya bağlantı ara', 'Search pages, projects, or links')} role="combobox" aria-expanded="true" aria-controls="command-results" aria-autocomplete="list" aria-activedescendant={results.length ? `command-${selected}` : undefined} value={query} onKeyDown={paletteKeys} onChange={event => { setQuery(event.target.value); setSelected(0) }} className="min-h-11 min-w-0 flex-1 rounded-lg px-1 text-base placeholder:text-quiet" placeholder={t('Sayfa, proje veya bağlantı ara…', 'Search pages, projects, or links…')}/><button className={iconButton} title={closeLabel} aria-label={closeLabel} onClick={() => setPalette(false)}><Keys>Esc</Keys></button></div>
      <div role="listbox" id="command-results" aria-label={t('Sonuçlar', 'Results')} className="max-h-[min(46dvh,420px)] overflow-y-auto p-2">{results.length ? results.map((item, index) => <button type="button" tabIndex={-1} role="option" id={`command-${index}`} key={item.id} aria-selected={index === selected} className={`${navStyle} ${index === selected ? activeClass : ''}`} onPointerEnter={event => { if (event.pointerType === 'mouse') setSelected(index) }} onClick={event => runCommand(index, event)}><Icon name={item.icon}/><span className="min-w-0 flex-1">{item.label}</span><span className="font-mono text-xs text-quiet">{item.type}</span></button>) : <p className="p-4 text-sm text-sub">{t('Sonuç bulunamadı.', 'No results found.')}</p>}</div>
      <div className="flex flex-wrap gap-3 border-t border-line p-3 text-sm text-quiet"><span><Keys>↑ ↓</Keys> {t('Gezin', 'Navigate')}</span><span><Keys>↵</Keys> {t('Seç', 'Select')}</span></div>
    </Modal>}
  </div>
}
