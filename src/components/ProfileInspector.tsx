import type { ReactNode, RefObject } from 'react'
import { bio, jobs, projects, text } from '../portfolio'
import type { Language, Social } from '../portfolio'
import { ContributionCalendar, GithubSummary, MonthActivity, useGithubActivity } from './GithubActivity'

export default function ProfileInspector({ item, open, mobile, language, avatar, icon, close, closeRef }: {
  item: Social | null
  open: boolean
  mobile: boolean
  language: Language
  avatar: ReactNode
  icon: (name: string) => ReactNode
  close: () => void
  closeRef: RefObject<HTMLButtonElement | null>
}) {
  const t = (tr: string, en: string) => language === 'tr' ? tr : en
  return <>
    <div aria-hidden="true" onClick={open ? close : undefined} className={`fixed inset-0 z-40 bg-black/50 transition-opacity duration-[340ms] ease-glide lg:hidden ${open ? 'opacity-100' : 'pointer-events-none opacity-0'}`}/>
    <div data-inspector={open} className={`fixed inset-x-0 bottom-0 z-50 h-[min(86dvh,720px)] overflow-hidden transition-[width,translate,opacity] duration-[340ms] ease-glide lg:relative lg:inset-auto lg:h-full lg:shrink-0 ${open ? 'translate-y-0 opacity-100 lg:w-[420px]' : 'pointer-events-none translate-y-full opacity-0 lg:w-0 lg:translate-y-0'}`}>
      <section role={mobile ? 'dialog' : 'region'} aria-modal={mobile && open ? true : undefined} aria-labelledby="profile-preview-title" inert={!open} aria-hidden={!open}
        onKeyDown={event => {
          if (!mobile || event.key !== 'Tab') return
          const targets = [...event.currentTarget.querySelectorAll<HTMLElement>('a[href], button:not(:disabled)')]
          const first = targets[0], last = targets.at(-1)
          if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus() }
          if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus() }
        }}
        className={`flex h-full w-full flex-col rounded-t-3xl border border-line lg:border-line max-lg:glass max-lg:[--glass:color-mix(in_srgb,var(--side)_94%,transparent)] lg:bg-side transition-[opacity,translate] duration-[340ms] ease-glide [contain:layout_paint] lg:w-[420px] lg:rounded-none lg:border-y-0 lg:border-r-0 ${open ? 'opacity-100 lg:translate-x-0' : 'opacity-0 lg:translate-x-4'}`}>
        {item && <>
          <div aria-hidden="true" className="mx-auto mt-2.5 h-1 w-9 shrink-0 rounded-full bg-sub lg:hidden"/>
          <header className="flex min-h-14 shrink-0 items-center gap-1 border-b border-line safe-mobile-x lg:min-h-17 lg:gap-2 lg:px-5">
            <h2 id="profile-preview-title" className="min-w-0 flex-1 truncate text-sm font-semibold">{t('Bağlantı önizlemesi', 'Link preview')}</h2>
            <a href={item.url} target="_blank" rel="noreferrer" className="tactile flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl px-2 text-sm font-medium text-sub hover:bg-hover hover:text-ink">{t('Yeni sekmede aç', 'Open in new tab')}{icon('external')}</a>
            <button ref={closeRef} type="button" aria-label={t('Önizlemeyi kapat', 'Close preview')} className="tactile grid size-11 shrink-0 place-items-center rounded-xl text-sub hover:bg-hover hover:text-ink" onClick={close}>{icon('close')}</button>
          </header>
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain safe-mobile-x pt-4 pb-[max(20px,env(safe-area-inset-bottom))] lg:p-5"><ProfileContent item={item} language={language} avatar={avatar} icon={icon}/></div>
        </>}
      </section>
    </div>
  </>
}

export function ProfileContent({ item, language, avatar, icon }: { item: Social; language: Language; avatar: ReactNode; icon: (name: string) => ReactNode }) {
  const t = (tr: string, en: string) => language === 'tr' ? tr : en
  const repos = projects.filter(project => project.repo?.includes('github.com/Mustafayildiiz'))
  return <>
            <div className="overflow-hidden rounded-2xl border border-line bg-(--surface)">
              <div className="flex items-center justify-between gap-3 border-b border-line bg-[linear-gradient(145deg,var(--hover),var(--surface))] px-4 py-4 text-sm font-medium"><span className="flex items-center gap-2">{icon(item.icon)}{item.name}</span><span className="rounded-full border border-line bg-(--surface) px-2.5 py-1 font-mono text-xs font-medium text-sub">@{item.handle}</span></div>
              <div className="space-y-4 p-4">
                <div className="flex items-center gap-3">{avatar}<div><h3 className="font-semibold tracking-tight">Mustafa Yıldız</h3><p className="text-sm text-sub">{t('Yazılım Mühendisliği öğrencisi · İnönü Üniversitesi', 'Software Engineering student · İnönü University')}</p></div></div>
                <p className="text-sm leading-relaxed text-sub">{text(language, bio[0])}</p>
              </div>
            </div>
            {item.name === 'GitHub' && <GithubPreview language={language}/>}
            {item.name === 'GitHub' && <div className="mt-5 space-y-4">
              <h3 className="text-sm font-semibold">{t('Öne çıkan depolar', 'Featured repositories')}</h3>
              <div className="grid gap-2">{repos.map(project => <a key={project.slug} href={project.repo} target="_blank" rel="noreferrer" className="tactile block rounded-xl border border-line bg-(--surface) p-3 hover:bg-hover"><h4 className="flex items-center gap-2 text-sm font-semibold">{icon('code')}{project.repo?.split('/').pop()}</h4><p className="mt-1 text-sm text-sub">{text(language, project.caption)}</p><span className="mt-2 block font-mono text-xs text-quiet">{project.stack[0]}</span></a>)}</div>
            </div>}
            {item.name === 'LinkedIn' && <div className="mt-5 space-y-3"><h3 className="text-sm font-semibold">{t('Deneyim özeti', 'Experience snapshot')}</h3>{jobs.slice(0, 3).map(job => <article key={job.company} className="flex items-start gap-3 rounded-xl border border-line bg-(--surface) p-3"><span className="mt-0.5">{icon(job.icon)}</span><div><h4 className="text-sm font-semibold">{text(language, job.role)}</h4><p className="mt-0.5 text-sm text-sub">{job.company} · {text(language, job.period)}</p></div></article>)}</div>}
            {item.name === 'Kaggle' && <div className="mt-5 space-y-3"><h3 className="text-sm font-semibold">{t('Veri bilimi ve makine öğrenmesi', 'Data science and machine learning')}</h3><p className="text-sm leading-relaxed text-sub">{t('Veri analizi, derin öğrenme ve bilgisayarlı görü çalışmaları.', 'Data analysis, deep learning, and computer vision work.')}</p><div className="flex flex-wrap gap-2">{['Python', 'PyTorch', 'TensorFlow', 'YOLO'].map(label => <span key={label} className="rounded-full border border-line bg-tint px-2.5 py-1 font-mono text-xs text-sub">{label}</span>)}</div></div>}
  </>
}

function GithubPreview({ language }: { language: Language }) {
  const t = (tr: string, en: string) => language === 'tr' ? tr : en
  const github = useGithubActivity()
  if (github.status === 'error') return null
  if (github.status === 'loading') return <div aria-hidden="true" className="mt-5 h-32 animate-pulse rounded-2xl bg-(--gh-0)"/>
  return <div className="@container mt-5 space-y-4 rounded-2xl border border-line bg-(--surface) p-4">
    <div className="flex items-center justify-between gap-3"><h3 className="text-sm font-semibold">{t('Katkılar', 'Contributions')}</h3><GithubSummary data={github.data} language={language}/></div>
    <ContributionCalendar data={github.data} language={language}/>
    <div className="border-t border-line pt-4"><MonthActivity data={github.data} language={language} compact/></div>
  </div>
}
