import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { bio, jobs, projects, techStack, text } from '../portfolio'
import type { Language } from '../portfolio'
import { glassTilt } from './WorkspaceMotion'
import { ContributionCalendar, GithubSummary, MonthActivity, useGithubActivity } from './GithubActivity'

type SectionProps = {
  language: Language
  icon: (name: string) => ReactNode
}

const panel = 'glass tilt-card relative min-w-0 rounded-3xl p-5 [contain:layout_paint] sm:p-6'
const eyebrow = 'text-xs font-mono font-medium tracking-[.12em] uppercase text-quiet'
const titleClass = 'text-xl font-semibold tracking-tight text-ink'
const focusAreas = [
  { icon: 'spark', name: ['Uygulamalı yapay zekâ', 'Applied AI'], detail: ['OCR, nesne tespiti ve görsel-dil modelleri.', 'OCR, object detection, and vision-language models.'] },
  { icon: 'database', name: ['Kurumsal backend', 'Enterprise backend'], detail: ['Java, Spring Boot ve PostgreSQL ile sağlam servisler.', 'Solid services with Java, Spring Boot, and PostgreSQL.'] },
  { icon: 'layers', name: ['Mobil ve fullstack', 'Mobile and full-stack'], detail: ['Flutter ile uçtan uca ürünler.', 'End-to-end products with Flutter.'] },
] as const

export function AboutBento({ language, icon, avatar }: SectionProps & { avatar: ReactNode }) {
  const t = (tr: string, en: string) => language === 'tr' ? tr : en
  const [now, setNow] = useState<Date | null>(null)
  const [selected, setSelected] = useState<number | null>(null)
  useEffect(() => {
    const tick = () => setNow(new Date())
    tick()
    const id = window.setInterval(tick, 1000)
    return () => window.clearInterval(id)
  }, [])
  const clock = now ? new Intl.DateTimeFormat(language === 'tr' ? 'tr-TR' : 'en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23', timeZone: 'Europe/Istanbul' }).format(now) : '—:—:—'
  return <div className="grid gap-4 @min-[700px]:grid-cols-12">
    <section {...glassTilt} className={`${panel} flex flex-col gap-5 @min-[700px]:col-span-7`}>
      <div className="flex items-center justify-between gap-4"><span className={eyebrow}>01 / {t('Biyografi', 'Biography')}</span>{avatar}</div>
      <div><h2 className="max-w-[23ch] text-2xl leading-tight font-semibold tracking-[-.035em] sm:text-3xl">{t('Merhaba, ben Mustafa Yıldız.', 'Hi, I’m Mustafa Yıldız.')}</h2><p className="mt-3 max-w-[56ch] text-sm leading-relaxed text-sub">{text(language, bio[0])}</p></div>
      <p className="max-w-[56ch] text-sm leading-relaxed text-sub">{text(language, bio[1])}</p>
      <div className="mt-auto border-t border-line pt-4"><h3 className="text-sm font-semibold">{t('Kod dışında', 'Outside of code')}</h3><p className="mt-1 text-sm leading-relaxed text-sub">{t('Okçuluk topluluğunda topluluk yöneticisiyim ve yarışmalara katılıyorum. Kitap, film ve dizi, oyun ve yürüyüş de vazgeçilmezlerim.', 'I manage the archery club and compete in tournaments. I also love books, films and series, games, and long walks.')}</p></div>
    </section>
    <section {...glassTilt} className={`${panel} isolate flex min-h-60 flex-col overflow-hidden @min-[700px]:col-span-5`}>
      <svg aria-hidden="true" viewBox="0 0 180 180" className="pointer-events-none absolute -top-8 -right-10 -z-10 w-50 text-quiet opacity-20"><g fill="none" stroke="currentColor"><circle cx="90" cy="90" r="79"/><ellipse cx="90" cy="90" rx="40" ry="79"/><path d="M11 90h158M90 11v158M20 54h140M20 126h140"/></g></svg>
      <div className="flex items-center gap-2"><span className="relative grid size-2 place-items-center" aria-hidden="true"><span className="absolute inset-0 animate-[quiet-ping_2.8s_ease-in-out_infinite] rounded-full bg-[#22c55e]"/><span className="relative size-2 rounded-full bg-[#22c55e]"/></span><span className={eyebrow}>{t('Yerel saat', 'Local time')}</span></div>
      <div className="mt-6"><h2 className={titleClass}>Türkiye</h2><time dateTime={now?.toISOString()} className="mt-2 block font-mono text-3xl font-medium tracking-tight tabular-nums sm:text-4xl">{clock}</time><p className="mt-2 text-sm text-sub">Europe/Istanbul · UTC+3</p></div>
      <div className="mt-auto pt-5 text-sm text-sub">{t('Şu an: Yankı, NotchGlow ve İNÜ-SKOP', 'Currently: Yankı, NotchGlow, and İNÜ-SKOP')}</div>
    </section>
    <section {...glassTilt} className={`${panel} @min-[700px]:col-span-7`}>
      <span className={eyebrow}>03 / {t('Araç Kutusu', 'Toolbox')}</span>
      <h2 className={`mt-2 ${titleClass}`}>{t('Teknoloji yığını', 'Technology stack')}</h2>
      <div className="stack-emphasis mt-3 divide-y divide-(--line)">
        {techStack.map((group, i) => <div key={i} data-stack-row data-selected={selected === i} className="flex flex-wrap items-center gap-x-3 gap-y-0.5 py-1.5">
          <button type="button" aria-pressed={selected === i} onClick={() => setSelected(value => value === i ? null : i)} className="tactile flex min-h-11 w-31 shrink-0 items-center gap-2 rounded-lg px-2 text-left text-sm font-semibold text-sub">{icon(group.icon)}{text(language, group.label)}</button>
          <div className="flex flex-wrap gap-1.5 pb-1.5 sm:pb-0">{group.items.map(item => <span key={item} data-stack-tag className="rounded-full border border-line bg-tint px-2.5 py-1 font-mono text-xs text-sub transition-colors duration-[260ms] ease-glide">{item}</span>)}</div>
        </div>)}
      </div>
    </section>
    <section {...glassTilt} className={`${panel} @min-[700px]:col-span-5`}>
      <span className={eyebrow}>04 / {t('Şu An', 'Now')}</span><h2 className={`mt-2 ${titleClass}`}>{t('Odak alanları', 'Current focus')}</h2>
      <ul className="mt-3 divide-y divide-(--line)">{focusAreas.map((item, i) => <li key={item.icon} className="grid grid-cols-[auto_1fr] items-start gap-3 py-3"><span className="pt-0.5 font-mono text-xs text-quiet">0{i + 1}</span><div><h3 className="text-sm font-semibold">{text(language, item.name)}</h3><p className="mt-0.5 text-sm leading-relaxed text-sub">{text(language, item.detail)}</p></div></li>)}</ul>
    </section>
    <GithubSection language={language} icon={icon}/>
  </div>
}

/** Hidden until the data arrives, and stays hidden if GitHub is not configured or unreachable. */
function GithubSection({ language, icon }: SectionProps) {
  const t = (tr: string, en: string) => language === 'tr' ? tr : en
  const github = useGithubActivity()
  if (github.status === 'error') return null
  return <section {...glassTilt} aria-busy={github.status === 'loading'} className={`${panel} @container @min-[700px]:col-span-12`}>
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div><span className={eyebrow}>05 / GitHub</span><h2 className={`mt-2 ${titleClass}`}>{t('GitHub etkinliği', 'GitHub activity')}</h2></div>
      {github.status === 'ready' && <a href={`https://github.com/${github.data.login}`} target="_blank" rel="noreferrer" className="tactile flex min-h-11 items-center gap-1.5 rounded-xl px-2 text-sm font-medium text-sub hover:bg-hover hover:text-ink">@{github.data.login}{icon('external')}</a>}
    </div>
    {github.status === 'loading'
      ? <div aria-hidden="true" className="mt-4 h-36 animate-pulse rounded-xl bg-(--gh-0)"/>
      : <>
        <div className="mt-3"><GithubSummary data={github.data} language={language}/></div>
        <div className="mt-4"><ContributionCalendar data={github.data} language={language}/></div>
        <div className="mt-5 border-t border-line pt-5"><MonthActivity data={github.data} language={language}/></div>
      </>}
  </section>
}

export function ExperienceTimeline({ language, icon }: SectionProps) {
  const t = (tr: string, en: string) => language === 'tr' ? tr : en
  const metrics = [
    { value: projects.length, label: t('Proje', 'Projects') },
    { value: projects.filter(item => item.active).length, label: t('Aktif proje', 'Active projects') },
    { value: jobs.length, label: t('Deneyim kaydı', 'Milestones') },
  ]
  return <>
    <dl className="glass mb-8 grid grid-cols-3 divide-x divide-(--line) rounded-2xl py-4">
      {metrics.map(metric => <div key={metric.label} className="flex min-w-0 flex-col-reverse gap-1 px-3 sm:px-5"><dt className="text-sm text-sub">{metric.label}</dt><dd className="text-xl font-semibold tracking-tight tabular-nums sm:text-2xl">{metric.value}</dd></div>)}
    </dl>
    <ol className="relative space-y-4 before:absolute before:top-6 before:bottom-6 before:left-[13px] before:w-px before:bg-[linear-gradient(var(--quiet),var(--line))] sm:before:left-[19px]">
      {jobs.map(job => <li key={job.company} className="relative grid grid-cols-[28px_minmax(0,1fr)] items-start gap-2 sm:grid-cols-[40px_minmax(0,1fr)] sm:gap-4">
        <span aria-hidden="true" className={`relative mx-auto mt-6 size-3 rounded-full border border-line ${job.current ? 'bg-[#22c55e] shadow-[0_0_15px_#22c55e77]' : 'bg-quiet shadow-[0_0_12px_var(--line)]'}`}/>
        <article className="glass rounded-2xl p-4 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-3"><span className="hidden size-9 shrink-0 place-items-center rounded-xl border border-line bg-tint sm:grid">{icon(job.icon)}</span><div><h2 className="font-semibold tracking-tight">{text(language, job.role)}</h2><p className="mt-1 text-sm text-sub">{job.company}</p></div></div>
            <p className="font-mono text-sm text-sub">{text(language, job.period)}</p>
          </div>
          <details className="milestone-details group mt-3 border-t border-line">
            <summary className="tactile flex min-h-11 w-fit list-none items-center gap-2 rounded-lg pr-2 text-sm font-medium text-sub hover:text-ink [&::-webkit-details-marker]:hidden"><span className="group-open:hidden">{t('Detayları göster', 'Show details')}</span><span className="hidden group-open:inline">{t('Detayları gizle', 'Hide details')}</span><span className="transition-transform duration-[260ms] ease-glide group-open:rotate-180">{icon('down')}</span></summary>
            <div className="pb-1"><p className="mb-3 max-w-prose text-sm leading-relaxed text-sub">{text(language, job.summary)}</p><div className="flex flex-wrap gap-2">{job.stack.map(item => <span key={item} className="rounded-full border border-line bg-tint px-2.5 py-1 font-mono text-xs text-sub">{item}</span>)}</div></div>
          </details>
        </article>
      </li>)}
    </ol>
  </>
}
