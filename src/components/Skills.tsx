import { useId, useRef, useState } from 'react'
import type { KeyboardEvent, MouseEvent, ReactNode } from 'react'
import { projectPath, projects, techStack, text } from '../portfolio'
import type { Language, Skill } from '../portfolio'

type OpenPage = (event: MouseEvent<HTMLAnchorElement>, id: string) => void

/** Where a skill was used: project pages, other pages of the site, or public repos. */
export function SkillLinks({ skill, icon, onOpen }: { skill: Skill; icon: (name: string) => ReactNode; onOpen: OpenPage }) {
  const chip = 'tactile inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-line bg-tint px-2.5 text-sm font-medium text-sub hover:bg-hover hover:text-ink pointer-coarse:min-h-11'
  const used = projects.filter(project => skill.projects?.includes(project.slug))
  if (!used.length && !skill.links?.length) return null
  return <div className="flex flex-wrap gap-1.5">
    {used.map(project => <a key={project.slug} href={`#/${projectPath(project)}`} onClick={event => onOpen(event, projectPath(project))} className={chip}>{icon(project.icon)}{project.name}</a>)}
    {skill.links?.map(link => 'page' in link
      ? <a key={link.label} href={`#/${link.page}`} onClick={event => onOpen(event, link.page)} className={chip}>{icon('briefcase')}{link.label}</a>
      : <a key={link.label} href={link.url} target="_blank" rel="noreferrer" className={chip}>{icon('github')}{link.label}</a>)}
  </div>
}

/** The technology stack by area, each entry saying where it was used. */
export function SkillsPanel({ language, icon, onOpen }: { language: Language; icon: (name: string) => ReactNode; onOpen: OpenPage }) {
  const [selected, setSelected] = useState(0)
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  const id = useId()
  const group = techStack[selected]
  function keys(event: KeyboardEvent) {
    const last = techStack.length - 1
    const next = event.key === 'ArrowRight' ? (selected === last ? 0 : selected + 1) : event.key === 'ArrowLeft' ? (selected === 0 ? last : selected - 1) : event.key === 'Home' ? 0 : event.key === 'End' ? last : null
    if (next === null) return
    event.preventDefault()
    setSelected(next)
    tabs.current[next]?.focus()
  }
  return <>
    <div role="tablist" aria-label={language === 'tr' ? 'Teknoloji alanları' : 'Technology areas'} onKeyDown={keys} className="mt-4 flex flex-wrap gap-1.5">
      {techStack.map((item, i) => <button key={item.icon} ref={node => { tabs.current[i] = node }} type="button" role="tab" id={`${id}-tab-${i}`} aria-selected={i === selected} aria-controls={`${id}-panel`} tabIndex={i === selected ? 0 : -1} onClick={() => setSelected(i)}
        className={`tactile flex min-h-11 items-center gap-2 rounded-xl border px-3 text-sm font-medium ${i === selected ? 'border-transparent bg-ink text-canvas' : 'border-line bg-tint text-sub hover:bg-hover hover:text-ink'}`}>{icon(item.icon)}{text(language, item.label)}<span className={`font-mono text-xs tabular-nums ${i === selected ? 'opacity-70' : 'text-quiet'}`}>{item.items.length}</span></button>)}
    </div>
    <div role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-tab-${selected}`} key={selected} className="card-arrival mt-5">
      <p className="max-w-prose text-[15px] leading-relaxed text-sub">{text(language, group.summary)}</p>
      <ul className="mt-2 grid grid-cols-[minmax(0,1fr)] gap-x-10 @min-[700px]:grid-cols-2">
        {group.skills.map(skill => <li key={skill.name} className="min-w-0 border-t border-line py-4 first:border-t-0 @min-[700px]:nth-2:border-t-0">
          <h3 className="font-semibold tracking-tight">{skill.name}</h3>
          <p className="mt-1 mb-2.5 text-sm leading-relaxed text-sub">{text(language, skill.note)}</p>
          <SkillLinks skill={skill} icon={icon} onOpen={onOpen}/>
        </li>)}
      </ul>
    </div>
  </>
}
