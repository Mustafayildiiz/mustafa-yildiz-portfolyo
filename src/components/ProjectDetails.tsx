import type { ReactNode } from 'react'
import { text } from '../portfolio'
import type { Language, Photo, Project } from '../portfolio'

type IconOf = (name: string) => ReactNode

/** The version of a screen that fits the site's theme. */
function themed(photo: Photo, light: boolean): Photo {
  return { ...photo, src: light && photo.light ? photo.light : photo.src, label: photo.label ?? (light ? undefined : photo.darkLabel) }
}

/** The cover first (when it has one), then the other screens. The viewer and the page share this order. */
export function projectScreens(project: Project, light: boolean): Photo[] {
  return [...(project.image ? [project.image] : []), ...(project.shots ?? [])].map(photo => themed(photo, light))
}

/** Workflow of a project: the main line runs down, and a “no” leaves a decision to the side. */
export function FlowDiagram({ project, language, icon }: { project: Project; language: Language; icon: IconOf }) {
  const t = (tr: string, en: string) => language === 'tr' ? tr : en
  const { note, steps } = project.flow
  return <div>
    {note && <p className="mb-5 text-sm text-sub">{text(language, note)}</p>}
    <ol>
      {steps.map((step, index) => {
        const last = index === steps.length - 1
        const back = step.no?.to !== undefined && step.no.to <= index + 1
        return <li key={step.title[1]}>
          <div className={step.no ? 'grid gap-x-14 md:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]' : 'md:w-[calc((100%-3.5rem)*.5556)]'}>
            <div className={`flex min-w-0 gap-3 rounded-2xl border px-4 py-3 ${step.no ? 'items-center border-[#d9a53a]/70 bg-[#d9a53a]/10' : 'border-line bg-tint'}`}>
              <span aria-hidden="true" className={`mt-0.5 grid size-6 shrink-0 place-items-center border font-mono text-xs font-semibold ${step.no ? 'rotate-45 rounded-[5px] border-[#d9a53a]' : 'rounded-full border-line'}`}><span className={step.no ? '-rotate-45' : ''}>{index + 1}</span></span>
              <div className="min-w-0 flex-1">
                <p className="leading-snug font-semibold"><span className="sr-only">{index + 1}. </span>{text(language, step.title)}</p>
                {step.note && <p className="mt-1 text-sm leading-relaxed text-sub">{text(language, step.note)}</p>}
                {step.parallel && <ul className="mt-2.5 grid gap-2">{step.parallel.map(item => <li key={item[1]} className="rounded-lg border border-line px-3 py-1.5 text-sm">{text(language, item)}</li>)}</ul>}
              </div>
              {step.who && <span className="shrink-0 pt-0.5 font-mono text-xs text-sub max-[420px]:hidden">{text(language, step.who)}</span>}
            </div>
            {step.no && <div className="relative mt-8 ml-10 content-center rounded-2xl border border-dashed border-[#d9a53a]/70 px-4 py-3 text-sm leading-relaxed md:mt-0 md:ml-0">
              <span className="absolute -top-7 left-4 flex h-7 items-center border-l border-dashed border-[#d9a53a] pl-2 font-semibold md:top-1/2 md:right-full md:left-auto md:h-auto md:w-14 md:-translate-y-1/2 md:flex-col md:border-l-0 md:pl-0"><span className="md:-translate-y-3">{t('Hayır', 'No')}</span><span aria-hidden="true" className="hidden border-[#d9a53a] md:absolute md:inset-x-0 md:top-1/2 md:block md:border-t md:border-dashed"/></span>
              <p>{text(language, step.no.then)}</p>
              {step.no.to && <p className="mt-1 flex items-center gap-1.5 text-sub"><span aria-hidden="true" className={back ? '-rotate-90' : 'rotate-90'}>{icon('right')}</span>{back ? t(`${step.no.to}. adıma döner`, `Back to step ${step.no.to}`) : t(`${step.no.to}. adımdan devam eder`, `Continues at step ${step.no.to}`)}</p>}
            </div>}
          </div>
          {!last && <div className="flex h-9 items-center gap-2 pl-7 text-quiet">
            <span aria-hidden="true" className="relative h-full w-px bg-current"><span className="absolute bottom-0.5 left-1/2 size-2 -translate-x-1/2 rotate-45 border-r border-b border-current"/></span>
            {step.no && <span className="text-sm font-semibold text-(--flow-yes)">{t('Evet', 'Yes')}</span>}
          </div>}
        </li>
      })}
    </ol>
  </div>
}
