import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent, ReactNode } from 'react'
import { text } from '../portfolio'
import type { Pair } from '../portfolio'
import AppFrame from './AppFrame'
import { picked, small } from './shared'
import type { DemoProps } from './shared'

type Tab = 'music' | 'pomodoro' | 'calendar' | 'shelf'
type Theme = 'glass' | 'material' | 'frosted' | 'flat' | 'contrast'
type EventKind = 'volume' | 'charge' | 'headphones' | 'message' | 'meeting' | 'agent' | 'phase'
type Visibility = 'fixed' | 'peek' | 'smart'
type Look = { surface: string; ink: string; sub: string; soft: string; accent: string; onAccent: string; border: string; blur?: boolean }

const themes: Record<Theme, { name: Pair; dark: Look; light: Look }> = {
  glass: { name: ['Liquid Glass', 'Liquid Glass'], dark: { surface: 'rgb(16 12 30 / .72)', ink: '#fff', sub: 'rgb(255 255 255 / .72)', soft: 'rgb(255 255 255 / .14)', accent: '#fff', onAccent: '#15131c', border: 'rgb(255 255 255 / .22)', blur: true }, light: { surface: 'rgb(255 255 255 / .66)', ink: '#15131c', sub: 'rgb(21 19 28 / .74)', soft: 'rgb(21 19 28 / .1)', accent: '#26242c', onAccent: '#fff', border: 'rgb(255 255 255 / .9)', blur: true } },
  material: { name: ['Material You', 'Material You'], dark: { surface: '#241d38', ink: '#efe7ff', sub: '#c5b9dd', soft: '#3d3357', accent: '#d2bfff', onAccent: '#2a1a52', border: 'transparent' }, light: { surface: '#efe6fc', ink: '#211a30', sub: '#574c6c', soft: '#ddcff3', accent: '#64489f', onAccent: '#fff', border: 'transparent' } },
  frosted: { name: ['Buzlu Cam', 'Frosted Glass'], dark: { surface: 'rgb(30 30 36 / .82)', ink: '#f4f4f6', sub: '#bcbcc6', soft: 'rgb(255 255 255 / .12)', accent: '#7db7ff', onAccent: '#0b1c30', border: 'rgb(255 255 255 / .12)', blur: true }, light: { surface: 'rgb(240 240 245 / .84)', ink: '#1c1c22', sub: '#50505c', soft: 'rgb(0 0 0 / .08)', accent: '#1d62b8', onAccent: '#fff', border: 'rgb(0 0 0 / .08)', blur: true } },
  flat: { name: ['Düz', 'Flat'], dark: { surface: '#000', ink: '#fff', sub: '#b4b4b4', soft: '#262626', accent: '#fff', onAccent: '#000', border: 'transparent' }, light: { surface: '#fff', ink: '#111', sub: '#555', soft: '#ececec', accent: '#111', onAccent: '#fff', border: 'transparent' } },
  contrast: { name: ['Yüksek Kontrast', 'High Contrast'], dark: { surface: '#000', ink: '#fff', sub: '#fff', soft: '#1d1d1d', accent: '#3fe0ff', onAccent: '#000', border: '#fff' }, light: { surface: '#fff', ink: '#000', sub: '#000', soft: '#e6e6e6', accent: '#0a3fb5', onAccent: '#fff', border: '#000' } },
}
const tracks = [{ title: 'Gece Treni', artist: 'Ada Kıyı', length: 225, cover: ['#ff6f61', '#c94b9b', '#5a48e0'] }, { title: 'Deniz Feneri', artist: 'Ada Kıyı', length: 198, cover: ['#2fb5a6', '#2f7fc4', '#243b7a'] }] as const
const lyrics = ['Sokak lambaları tek tek söner', 'Rayların sesi yavaşça gelir', 'Son vagonda bir şarkı kaldı', 'Pencereden sabah düşer', 'Biz yine de uyanık kalırız']
const firstFiles = [['PDF', 'rapor_final.pdf', '#d94a4a'], ['PNG', 'ekran-01.png', '#4a95e0'], ['ZIP', 'odev3.zip', '#8f7643'], ['DOC', 'staj_formu.docx', '#3f6fd6'], ['CSV', 'veri.csv', '#2f8f5f'], ['MD', 'notlar.md', '#6b6b78']] as const
const clips: readonly Pair[] = [['cargo build --release', 'cargo build --release'], ['Toplantı B-204’te', 'The meeting is in B-204'], ['#7A5CFF', '#7A5CFF']]
const apps = [['K', '#4a7cf0'], ['T', '#f08c32'], ['M', '#e65a92'], ['D', '#e2b534'], ['N', '#3f9f70'], ['S', '#8d66e4']] as const
const paths: Record<string, ReactNode> = {
  music: <><path d="M9 18V6l10-2v11"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="15" r="2.5"/></>,
  pomodoro: <><circle cx="12" cy="14" r="7"/><path d="M12 10.5V14l2 1.5M10 3h4"/></>,
  calendar: <><rect x="4" y="5.5" width="16" height="14" rx="2.5"/><path d="M4 10h16M8 3.5v4M16 3.5v4"/></>,
  shelf: <><path d="M4 13 6.5 5.5h11L20 13v5.5H4z"/><path d="M4 13h4.5l1.5 2.5h4l1.5-2.5H20"/></>,
  system: <path d="M4 16l4-5 4 3 7-8"/>, weather: <path d="M7 18h10a3.5 3.5 0 0 0 .3-7A5.5 5.5 0 0 0 7 10.5 3.8 3.8 0 0 0 7 18z"/>, tools: <><rect x="5" y="5" width="5.5" height="5.5" rx="1.2"/><rect x="13.5" y="5" width="5.5" height="5.5" rx="1.2"/><rect x="5" y="13.5" width="5.5" height="5.5" rx="1.2"/><rect x="13.5" y="13.5" width="5.5" height="5.5" rx="1.2"/></>,
  play: <path d="M8 5.5v13l10-6.5z" fill="currentColor"/>, pause: <path d="M8.5 5.5v13M15.5 5.5v13" strokeWidth="3"/>, prev: <path d="M17.5 6v12L9 12zM6.5 6v12"/>, next: <path d="M6.5 6v12L15 12zM17.5 6v12"/>,
  lyrics: <path d="M5 7h14M5 12h9M5 17h12"/>, volume: <path d="M5 9.5v5h3l4 3.5V6L8 9.5zM15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>, bolt: <path d="M13 3 6 13.5h5L10.5 21 18 10h-5.5z"/>,
  headphones: <path d="M5 16v-3.5a7 7 0 0 1 14 0V16M5 14.5h2.5V20H6a1 1 0 0 1-1-1zM19 14.5h-2.5V20H18a1 1 0 0 0 1-1z"/>, message: <path d="M5 6h14v10h-7l-4 3.5V16H5z"/>, agent: <><rect x="4" y="5" width="16" height="14" rx="2.5"/><path d="m8 10 2.5 2L8 14M13 14.5h3.5"/></>, skip: <path d="M5.5 7v10l6-5zM12.5 7v10l6-5z"/>,
}
const Glyph = ({ name, className = 'size-5' }: { name: string; className?: string }) => <svg aria-hidden="true" viewBox="0 0 24 24" className={`shrink-0 ${className}`} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>
const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`
/** Işıl, the pixel firefly. Letters are colours, dots are empty. */
const firefly = ['..k....k..', '...k..k...', '.wwkkkkww.', 'wwwkwwkwww', '.wwkkkkww.', '...kkkk...', '...yyyy...', '...yyyy...', '....yy....']
const Firefly = () => <svg aria-hidden="true" viewBox="0 0 10 9" className="h-5 w-[22px] shrink-0" shapeRendering="crispEdges">{firefly.flatMap((row, y) => [...row].map((cell, x) => cell === '.' ? null : <rect key={`${x}-${y}`} x={x} y={y} width="1.02" height="1.02" fill={{ k: 'currentColor', w: 'var(--n-sub)', y: '#ffb52e' }[cell]}/>))}</svg>
const Wave = ({ on }: { on: boolean }) => <span aria-hidden="true" className="flex h-4 items-center gap-[2.5px]">{[.5, 1, .7, .9, .45].map((size, i) => <span key={i} className={`w-[2.5px] rounded-full bg-current ${on ? 'notch-wave' : ''}`} style={{ height: `${size * 100}%`, animationDelay: `${i * -170}ms` }}/>)}</span>

export default function NotchDemo({ language, light, icon }: DemoProps) {
  const t = (tr: string, en: string) => language === 'tr' ? tr : en
  const [theme, setTheme] = useState<Theme>('glass')
  // Follows the site until a tone is picked.
  const [ownTone, setOwnTone] = useState<'light' | 'dark' | null>(null)
  const [island, setIsland] = useState(true)
  const [visibility, setVisibility] = useState<Visibility>('fixed')
  const [full, setFull] = useState(false)
  const [open, setOpen] = useState(false)
  const [tab, setTab] = useState<Tab>('music')
  const [hover, setHover] = useState(false)
  const [peek, setPeek] = useState(false)
  const [event, setEvent] = useState<{ kind: EventKind; id: number } | null>(null)
  const [track, setTrack] = useState(0)
  const [playing, setPlaying] = useState(true)
  const [position, setPosition] = useState(72)
  const [words, setWords] = useState(false)
  const [volume, setVolume] = useState(50)
  const [camera, setCamera] = useState(false)
  const [focus, setFocus] = useState(25)
  const [rest, setRest] = useState(5)
  const [session, setSession] = useState<{ phase: 'focus' | 'break'; round: number; left: number; running: boolean } | null>(null)
  const [fast, setFast] = useState(true)
  const [meeting, setMeeting] = useState(12 * 60)
  const [files, setFiles] = useState<readonly (readonly [string, string, string])[]>(firstFiles)
  const [selected, setSelected] = useState<readonly string[]>([])
  const [clipboard, setClipboard] = useState(false)
  const [copied, setCopied] = useState<number | null>(null)
  const [answer, setAnswer] = useState('')
  const island_ = useRef<HTMLDivElement>(null)
  const pill = useRef<HTMLButtonElement>(null)
  const leave = useRef(0)
  const returnFocus = useRef(false)

  const tone = ownTone ?? (light ? 'light' : 'dark')
  const look = themes[theme][tone]
  const song = tracks[track]
  const live = playing || Boolean(session?.running)

  // One clock for the song, the Pomodoro, and the meeting.
  useEffect(() => {
    if (!live) return
    const timer = window.setInterval(() => {
      if (playing) setPosition(value => (value + 1) % song.length)
      if (session?.running) setSession(value => value && { ...value, left: Math.max(0, value.left - (fast ? 60 : 1)) })
    }, 1000)
    return () => window.clearInterval(timer)
  }, [live, playing, session?.running, fast, song.length])
  useEffect(() => {
    if (!session?.running || session.left > 0) return
    const next = session.phase === 'focus' ? 'break' : 'focus'
    const over = next === 'focus' && session.round === 4
    setSession(over ? null : { phase: next, round: next === 'focus' ? session.round + 1 : session.round, left: (next === 'focus' ? focus : rest) * 60, running: true })
    // A permission request waits for an answer, so nothing replaces it.
    setEvent(value => value?.kind === 'agent' ? value : { kind: 'phase', id: (value?.id ?? 0) + 1 })
  }, [session, focus, rest])
  useEffect(() => {
    if (!event || event.kind === 'agent') return
    const timer = window.setTimeout(() => setEvent(null), 2800)
    return () => window.clearTimeout(timer)
  }, [event])
  useEffect(() => {
    if (!answer) return
    const timer = window.setTimeout(() => setAnswer(''), 4000)
    return () => window.clearTimeout(timer)
  }, [answer])
  useEffect(() => {
    if (!open) { if (returnFocus.current) { returnFocus.current = false; pill.current?.focus({ preventScroll: true }) } return }
    island_.current?.querySelector<HTMLElement>('[role=tab][aria-selected=true]')?.focus({ preventScroll: true })
    const outside = (e: PointerEvent) => { if (!island_.current?.contains(e.target as Node)) setOpen(false) }
    document.addEventListener('pointerdown', outside)
    return () => document.removeEventListener('pointerdown', outside)
  }, [open])
  useEffect(() => () => window.clearTimeout(leave.current), [])

  const fire = (kind: EventKind) => { setOpen(false); setEvent(value => ({ kind, id: (value?.id ?? 0) + 1 })) }
  const louder = (step: number) => { setVolume(value => Math.min(100, Math.max(0, value + step))); fire('volume') }
  const skip = (step: number) => { setTrack(value => (value + step + tracks.length) % tracks.length); setPosition(0) }
  const near = () => { setMeeting(value => value > 600 ? 5 * 60 : value > 60 ? 45 : 12 * 60); fire('meeting') }
  const reply = (yes: boolean) => { setEvent(null); setAnswer(yes ? t('Agent’a izin verildi.', 'The agent was allowed.') : t('Agent reddedildi.', 'The agent was refused.')) }
  const close = () => { returnFocus.current = true; setOpen(false) }

  const away = visibility === 'peek' || (visibility === 'smart' && full)
  const hidden = away && !open && !event && !peek
  const meetingColor = meeting < 60 ? '#ff5b52' : meeting < 600 ? '#e9b23a' : look.accent
  const meetingText = meeting < 60 ? t(`${meeting} saniye sonra`, `In ${meeting} seconds`) : t(`${Math.round(meeting / 60)} dakika sonra`, `In ${Math.round(meeting / 60)} minutes`)
  const heights: Record<Tab, number> = { music: words ? 296 : 206, pomodoro: 214, calendar: 206, shelf: clipboard ? 258 : 274 }
  const eventSize: Record<EventKind, [number, number]> = { volume: [264, 40], charge: [220, 40], headphones: [256, 40], message: [320, 58], meeting: [290, 58], agent: [340, 112], phase: [264, 40] }
  const showSession = Boolean(session) && !playing
  const [w, h] = open ? [400, heights[tab]] : event ? eventSize[event.kind] : [(playing || showSession ? 220 : 170) + (hover ? 16 : 0), hover ? 40 : 36]
  const radius = open ? 28 : 18
  const vars = { '--n-ink': look.ink, '--n-sub': look.sub, '--n-soft': look.soft, '--n-accent': look.accent, '--n-on': look.onAccent } as CSSProperties
  const round = 'tactile grid size-11 shrink-0 place-items-center rounded-full hover:bg-(--n-soft)'
  const chip = (on: boolean) => `tactile min-h-9 rounded-lg px-3 text-sm font-medium ${on ? 'bg-(--n-soft)' : 'text-(--n-sub) hover:bg-(--n-soft)'}`
  const action = 'tactile inline-flex min-h-10 items-center gap-1.5 rounded-xl px-3.5 text-sm font-semibold'
  const cover = (size: string) => <span aria-hidden="true" className={`grid shrink-0 place-items-center text-white/85 ${size}`} style={{ background: `linear-gradient(135deg, ${song.cover.join(', ')})` }}>{size.includes('size-14') && <Glyph name="music"/>}</span>
  const bar = (value: number, color = 'var(--n-accent)') => <span aria-hidden="true" className="block h-1 w-full overflow-hidden rounded-full bg-(--n-soft)"><span className="block h-full rounded-full transition-[width] duration-300" style={{ width: `${value * 100}%`, background: color }}/></span>
  const tabs: [string, Tab | null, Pair][] = [['music', 'music', ['Müzik', 'Music']], ['pomodoro', 'pomodoro', ['Pomodoro', 'Pomodoro']], ['calendar', 'calendar', ['Takvim', 'Calendar']], ['shelf', 'shelf', ['Raf', 'Shelf']], ['system', null, ['Sistem', 'System']], ['weather', null, ['Hava', 'Weather']], ['tools', null, ['Araçlar', 'Tools']]]
  const onTabs = (e: KeyboardEvent) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
    e.preventDefault()
    const list = tabs.flatMap(item => item[1] ? [item[1]] : [])
    const next = list[(list.indexOf(tab) + (e.key === 'ArrowRight' ? 1 : -1) + list.length) % list.length]
    setTab(next)
    island_.current?.querySelector<HTMLElement>(`#notch-tab-${next}`)?.focus()
  }

  const closed = <button ref={pill} type="button" onClick={() => { setOpen(true); setEvent(null); setTab(showSession ? 'pomodoro' : tab) }} aria-label={t('Notch’u aç', 'Open the notch')} className="flex size-full items-center gap-2.5 px-3.5 text-sm font-medium whitespace-nowrap">
    {playing ? <>{cover('size-5 rounded-md')}<span className="min-w-0 flex-1 truncate text-center">{song.title}</span><Wave on/></>
      : showSession && session ? <><Glyph name="pomodoro" className="size-4.5"/><span className="flex-1 text-left text-(--n-sub)">{session.phase === 'focus' ? t('Odak', 'Focus') : t('Mola', 'Break')}</span><span className="font-semibold tabular-nums">{clock(session.left)}</span></>
        : <><Firefly/><span className="flex-1"/><span className="font-semibold tabular-nums">20:14</span></>}
    {camera && <span className="size-2 shrink-0 rounded-full bg-[#35c759]"><span className="sr-only">{t('Kamera açık', 'Camera on')}</span></span>}
  </button>

  const happening = event && ({
    volume: <><Glyph name="volume"/><span className="flex-1">{bar(volume / 100)}</span><span className="w-7 text-right font-semibold tabular-nums">{volume}</span></>,
    charge: <><span className="text-[#35c759]"><Glyph name="bolt"/></span><span className="flex-1">{t('Şarj oluyor', 'Charging')}</span><span className="font-semibold tabular-nums">{t('%82', '82%')}</span></>,
    headphones: <><Glyph name="headphones"/><span className="flex-1">{t('Kulaklık bağlandı', 'Headphones connected')}</span><span className="font-semibold tabular-nums">{t('%64', '64%')}</span></>,
    message: <><span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-lg bg-[#e65a92] text-sm font-semibold text-white">M</span><span className="min-w-0 flex-1 leading-tight"><span className="block font-semibold">Deniz</span><span className="block truncate text-(--n-sub)">{t('Sunumu yükledim, bakar mısın?', 'I uploaded the slides, can you look?')}</span></span></>,
    meeting: <><span aria-hidden="true" className="h-8 w-1 shrink-0 rounded-full" style={{ background: meetingColor }}/><span className="min-w-0 flex-1 leading-tight"><span className="block font-semibold">{t('Proje toplantısı', 'Project meeting')}</span><span className="block text-(--n-sub)">{meetingText} · B-204</span></span></>,
    phase: <><Glyph name="pomodoro"/><span className="flex-1">{!session ? t('Pomodoro tamamlandı', 'Pomodoro finished') : session.phase === 'break' ? t('Mola başladı', 'Break started') : t(`Odak ${session.round}/4 başladı`, `Focus ${session.round}/4 started`)}</span></>,
    agent: null,
  } satisfies Record<EventKind, ReactNode>)[event.kind]

  const panel = <div className="flex h-full flex-col px-4 pt-1.5 pb-4" onKeyDown={e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close() } }}>
    <div role="tablist" aria-label={t('Notch sayfaları', 'Notch pages')} className="flex items-center justify-between" onKeyDown={onTabs}>
      {tabs.map(([name, id, label]) => id
        ? <button key={name} id={`notch-tab-${id}`} type="button" role="tab" aria-selected={tab === id} aria-controls="notch-panel" tabIndex={tab === id ? 0 : -1} aria-label={text(language, label)} title={text(language, label)} onClick={() => setTab(id)} className={`tactile grid h-11 w-9 place-items-center rounded-lg ${tab === id ? '' : 'text-(--n-sub) opacity-75 hover:opacity-100'}`}><Glyph name={name} className={tab === id ? 'size-5.5' : 'size-5'}/></button>
        : <span key={name} aria-hidden="true" className="grid h-11 w-8 place-items-center opacity-30"><Glyph name={name}/></span>)}
      <button type="button" className="tactile grid h-11 w-9 place-items-center rounded-lg text-(--n-sub)" aria-label={t('Notch’u kapat', 'Close the notch')} onClick={close}>{icon('close')}</button>
    </div>
    <div id="notch-panel" role="tabpanel" aria-labelledby={`notch-tab-${tab}`} className="flex min-h-0 flex-1 flex-col">
      {tab === 'music' && <>
        <div className="flex items-center gap-3">{cover('size-14 rounded-xl')}<div className="min-w-0 flex-1"><p className="truncate font-semibold">{song.title}</p><p className="truncate text-sm text-(--n-sub)">{song.artist} · {t('Müzik çalar', 'Music player')}</p></div><Wave on={playing}/></div>
        {words && <div className="flex flex-1 flex-col justify-center text-center text-sm">{track === 0 ? lyrics.map((item, i) => { const now = Math.floor(position / 36) % lyrics.length; return <p key={item} lang="tr" className={`leading-[1.55] ${i === now ? 'font-semibold' : 'text-(--n-sub)'}`} style={{ opacity: i === now ? 1 : Math.abs(i - now) === 1 ? .9 : .7 }}>{item}</p> }) : <p className="text-(--n-sub)">{t('Bu parçanın sözleri bulunamadı.', 'No lyrics for this track.')}</p>}</div>}
        <div className="mt-auto flex items-center gap-3 text-xs text-(--n-sub) tabular-nums"><span>{clock(position)}</span><input type="range" min={0} max={song.length - 1} value={position} onChange={e => setPosition(Number(e.target.value))} aria-label={t('Parçadaki yer', 'Position in the track')} aria-valuetext={clock(position)} className="h-6 min-w-0 flex-1 accent-(--n-accent)"/><span>{clock(song.length)}</span></div>
        <div className="-mb-2 flex items-center justify-between"><button type="button" className={round} aria-label={t('Sesi kıs', 'Volume down')} onClick={() => setVolume(value => Math.max(0, value - 10))}><Glyph name="volume"/></button><div className="flex gap-1"><button type="button" className={round} aria-label={t('Önceki parça', 'Previous track')} onClick={() => skip(-1)}><Glyph name="prev"/></button><button type="button" className={round} aria-label={playing ? t('Duraklat', 'Pause') : t('Çal', 'Play')} onClick={() => setPlaying(!playing)}><Glyph name={playing ? 'pause' : 'play'} className="size-6"/></button><button type="button" className={round} aria-label={t('Sonraki parça', 'Next track')} onClick={() => skip(1)}><Glyph name="next"/></button></div><button type="button" className={`${round} ${words ? 'bg-(--n-soft)' : ''}`} aria-pressed={words} aria-label={t('Sözler', 'Lyrics')} onClick={() => setWords(!words)}><Glyph name="lyrics"/></button></div>
      </>}
      {tab === 'pomodoro' && (session
        ? <>
          <p className="flex justify-between text-sm text-(--n-sub)"><span>{session.phase === 'focus' ? t(`Odak seansı ${session.round}/4`, `Focus session ${session.round}/4`) : t('Mola', 'Break')}</span><span>{session.phase === 'focus' ? t(`Sonraki: mola ${rest} dk`, `Next: ${rest} min break`) : t(`Sonraki: odak ${focus} dk`, `Next: ${focus} min focus`)}</span></p>
          <div className="mt-1 flex items-center justify-between"><p className="text-4xl font-semibold tracking-tight tabular-nums">{clock(session.left)}</p><span aria-hidden="true" className="flex gap-1.5">{[1, 2, 3, 4].map(i => <span key={i} className="size-2.5 rounded-full" style={{ background: i <= session.round ? look.accent : look.soft, opacity: i < session.round ? .55 : 1 }}/>)}</span></div>
          <div className="mt-2.5">{bar(1 - session.left / ((session.phase === 'focus' ? focus : rest) * 60))}</div>
          <div className="mt-auto flex items-center gap-1.5"><button type="button" className={`${action} bg-(--n-accent) text-(--n-on)`} onClick={() => setSession({ ...session, running: !session.running })}>{session.running ? t('Duraklat', 'Pause') : t('Sürdür', 'Resume')}</button><button type="button" className={`${action} bg-(--n-soft)`} onClick={() => setSession(null)}>{t('Sıfırla', 'Reset')}</button><button type="button" className={`${action} bg-(--n-soft) !px-2.5`} aria-label={t('Sonraki bölüme atla', 'Skip to the next phase')} onClick={() => setSession({ ...session, left: 0, running: true })}><Glyph name="skip"/></button><button type="button" aria-pressed={fast} className={`${action} ml-auto !px-2.5 ${fast ? 'bg-(--n-soft)' : 'text-(--n-sub)'}`} aria-label={t('Hızlandır: 1 saniye 1 dakika sayılır', 'Speed up: 1 second counts as 1 minute')} title={t('Hızlandır: 1 saniye 1 dakika sayılır', 'Speed up: 1 second counts as 1 minute')} onClick={() => setFast(!fast)}>60×</button></div>
        </>
        : <>
          {([[t('Odak', 'Focus'), [15, 25, 45, 50], focus, setFocus], [t('Mola', 'Break'), [5, 10, 15], rest, setRest]] as const).map(([label, values, value, set]) => <div key={label} role="group" aria-label={label} className="mt-1 flex items-center gap-1"><span className="w-14 text-sm text-(--n-sub)">{label}</span>{values.map(item => <button key={item} type="button" aria-pressed={item === value} className={chip(item === value)} onClick={() => set(item)}>{item}</button>)}<span className="ml-auto text-sm text-(--n-sub)">{t('dk', 'min')}</span></div>)}
          <button type="button" className={`${action} mt-auto justify-center bg-(--n-accent) text-(--n-on)`} onClick={() => setSession({ phase: 'focus', round: 1, left: focus * 60, running: true })}>{t('4 seanslık odağı başlat', 'Start 4 focus sessions')}</button>
        </>)}
      {tab === 'calendar' && <>
        <div className="flex items-start gap-3 rounded-2xl bg-(--n-soft) p-3"><span aria-hidden="true" className="h-10 w-1 shrink-0 rounded-full" style={{ background: meetingColor }}/><div className="min-w-0 flex-1"><div className="flex items-baseline justify-between gap-3"><p className="truncate font-semibold">{t('Proje toplantısı', 'Project meeting')}</p><p className="shrink-0 text-sm font-semibold">{meetingText}</p></div><p className="text-sm text-(--n-sub)">20:30–22:00 · B-204</p></div></div>
        <ul className="mt-3 grid gap-2.5 text-sm">{([['23:00', t('Yedekleme', 'Backup')], [t('Yarın 09:00', 'Tomorrow 09:00'), t('Laboratuvar', 'Lab')]] as const).map(([when, what]) => <li key={when} className="flex justify-between"><span>{what}</span><span className="text-(--n-sub) tabular-nums">{when}</span></li>)}</ul>
      </>}
      {tab === 'shelf' && <>
        <div className="flex gap-1">{[false, true].map(value => <button key={String(value)} type="button" aria-pressed={clipboard === value} className={chip(clipboard === value)} onClick={() => { setClipboard(value); setCopied(null) }}>{value ? t('Pano', 'Clipboard') : t('Dosyalar', 'Files')}</button>)}</div>
        {clipboard
          ? <ul className="mt-2 grid gap-1.5">{clips.map((item, i) => <li key={item[1]}><button type="button" className="tactile flex min-h-10 w-full items-center gap-2 rounded-xl bg-(--n-soft) px-3 text-left text-sm" onClick={() => setCopied(i)}><span className="min-w-0 flex-1 truncate">{text(language, item)}</span><span className="text-(--n-sub)">{copied === i ? t('Seçildi', 'Picked') : icon('copy')}</span></button></li>)}</ul>
          : <><ul className="mt-2 grid grid-cols-4 gap-x-1 gap-y-1.5">{files.map(([kind, name, color]) => { const on = selected.includes(name); return <li key={name}><button type="button" aria-pressed={on} aria-label={name} title={name} onClick={() => setSelected(on ? selected.filter(item => item !== name) : [...selected, name])} className={`tactile grid w-full justify-items-center gap-1 rounded-lg px-1 py-1 ${on ? 'bg-(--n-soft)' : ''}`}><span aria-hidden="true" className="grid h-9 w-8 place-items-end justify-center rounded-md pb-1 text-[10px] font-bold text-white" style={{ background: color }}>{kind}</span><span className="w-full truncate text-center text-xs">{name}</span></button></li> })}</ul>
            <div className="mt-auto flex items-center justify-between text-sm"><span className="text-(--n-sub)">{selected.length ? t(`${selected.length} seçili`, `${selected.length} selected`) : t(`${files.length} öğe`, `${files.length} items`)}</span>{selected.length > 0 ? <button type="button" className={`${action} bg-(--n-soft)`} onClick={() => { setFiles(files.filter(item => !selected.includes(item[1]))); setSelected([]) }}>{t('Raftan kaldır', 'Take off the shelf')}</button> : files.length < firstFiles.length ? <button type="button" className={`${action} bg-(--n-soft)`} onClick={() => setFiles(firstFiles)}>{t('Geri getir', 'Bring back')}</button> : null}</div></>}
      </>}
    </div>
  </div>

  const wall = tone === 'light' ? 'radial-gradient(circle at 8% 0%, #ffc49c 0, transparent 46%), radial-gradient(circle at 105% 75%, #8ec3fa 0, transparent 48%), linear-gradient(155deg, #ead8e2, #cfdcfb 50%, #bfeade)' : 'radial-gradient(circle at 12% -5%, #3f7ad0 0, transparent 42%), radial-gradient(circle at 105% 80%, #e65a86 0, transparent 46%), linear-gradient(150deg, #1c1740, #451c72 55%, #6b2a6d)'
  const group = (label: string, content: ReactNode) => <div role="group" aria-label={label}><p className="mb-2 text-sm font-semibold">{label}</p><div className="flex flex-wrap gap-2">{content}</div></div>

  return <div className="grid gap-5 max-sm:p-4">
    <div data-stage className="desktop-window relative h-[400px] w-full overflow-hidden rounded-2xl border border-line sm:h-[440px] lg:h-auto lg:min-h-[400px]" style={{ ...vars, background: wall }}>
      {full && <div aria-hidden="true" className="absolute inset-0 grid place-items-center bg-[#0b0d10] text-center text-sm text-white/75"><span>{t('Tam ekran uygulama', 'Full-screen app')}</span></div>}
      {away && !open && !event && <button type="button" className="absolute inset-x-0 top-0 z-10 mx-auto h-11 w-60 rounded-b-2xl" aria-label={t('Gizli notch’u göster', 'Show the hidden notch')} onPointerEnter={() => setPeek(true)} onFocus={() => setPeek(true)} onClick={() => setPeek(true)}><span aria-hidden="true" className={`mx-auto mb-9 block h-1 w-16 rounded-full bg-white/70 ${peek ? 'opacity-0' : ''}`}/></button>}
      <div ref={island_} inert={hidden}
        onPointerEnter={e => { window.clearTimeout(leave.current); if (e.pointerType === 'mouse') setHover(true) }}
        onPointerLeave={e => { if (e.pointerType !== 'mouse') return; setHover(false); leave.current = window.setTimeout(() => { setOpen(false); setPeek(false) }, open ? 300 : 700) }}
        onBlur={e => { if (away && !e.currentTarget.contains(e.relatedTarget)) setPeek(false) }}
        className="absolute left-1/2 z-20 overflow-hidden border transition-[width,height,border-radius,translate,background-color] duration-[480ms] ease-[linear(0,.16_9%,.46_19%,.78_30%,.97_42%,1.035_54%,1.025_68%,1)]"
        style={{ width: `min(${w}px, calc(100% - 16px))`, height: h, top: island ? 8 : 0, translate: `-50% ${hidden ? '-160%' : '0'}`, borderRadius: island ? radius : `0 0 ${open ? 28 : 14}px ${open ? 28 : 14}px`, background: look.surface, color: look.ink, borderColor: look.border, borderWidth: (edge => island ? edge : `0 ${edge} ${edge}`)(theme === 'contrast' ? '2px' : '1px'), backdropFilter: look.blur ? 'blur(22px) saturate(150%)' : undefined, WebkitBackdropFilter: look.blur ? 'blur(22px) saturate(150%)' : undefined, boxShadow: '0 10px 30px rgb(0 0 0 / .22)' }}>
        {open ? panel : event?.kind === 'agent'
          ? <div className="flex size-full flex-col justify-between p-3 text-sm"><div className="flex items-center gap-2.5"><Glyph name="agent"/><p className="min-w-0 flex-1 leading-snug"><span className="font-semibold">{t('Agent izin istiyor', 'An agent asks for permission')}</span><span className="block truncate font-mono text-xs text-(--n-sub)">cargo test --workspace</span></p></div><div className="grid grid-cols-2 gap-2"><button type="button" className={`${action} justify-center bg-(--n-soft)`} onClick={() => reply(false)}>{t('Reddet', 'Refuse')}</button><button type="button" className={`${action} justify-center bg-(--n-accent) text-(--n-on)`} onClick={() => reply(true)}>{t('İzin ver', 'Allow')}</button></div></div>
          : event ? <div className="flex size-full items-center gap-2.5 px-3.5 text-sm whitespace-nowrap">{happening}</div> : closed}
      </div>
      <div aria-hidden="true" className={`absolute inset-x-2 bottom-2 mx-auto flex h-12 max-w-[470px] items-center gap-2 rounded-2xl border px-2.5 transition-[translate] duration-300 ${full ? 'translate-y-[150%]' : ''}`} style={{ background: look.surface, borderColor: look.border, color: look.ink, backdropFilter: look.blur ? 'blur(18px)' : undefined }}>
        <Firefly/><span className="mx-1 h-6 w-px bg-(--n-soft)"/>{apps.map(([letter, color], i) => <span key={letter} className={`grid size-8 shrink-0 place-items-center rounded-lg text-sm font-semibold text-white ${i > 3 ? 'max-sm:hidden' : ''}`} style={{ background: color }}>{letter}</span>)}<span className="ml-auto text-right text-xs leading-tight tabular-nums">20:14<span className="block text-(--n-sub)">27.11.2026</span></span>
      </div>
    </div>
    <p role="status" className="sr-only">{answer}</p>

    {group(t('Bir şey olsun', 'Make something happen'), <>
      <button type="button" className={small} onClick={() => louder(10)}>{t('Sesi aç', 'Volume up')}</button>
      <button type="button" className={small} onClick={() => louder(-10)}>{t('Sesi kıs', 'Volume down')}</button>
      <button type="button" className={small} onClick={() => fire('charge')}>{t('Şarja tak', 'Plug in')}</button>
      <button type="button" className={small} onClick={() => fire('headphones')}>{t('Kulaklık bağla', 'Connect headphones')}</button>
      <button type="button" className={small} onClick={() => fire('message')}>{t('Mesaj gelsin', 'Get a message')}</button>
      <button type="button" className={small} onClick={near}>{t('Toplantı yaklaşsın', 'Move the meeting closer')}</button>
      <button type="button" className={small} onClick={() => fire('agent')}>{t('Agent izin istesin', 'Agent asks permission')}</button>
      <button type="button" aria-pressed={playing} className={picked(playing)} onClick={() => setPlaying(!playing)}>{t('Müzik', 'Music')}</button>
      <button type="button" aria-pressed={camera} className={picked(camera)} onClick={() => setCamera(!camera)}>{t('Kamera', 'Camera')}</button>
      <button type="button" aria-pressed={full} className={picked(full)} onClick={() => { setFull(!full); if (!full) setVisibility('smart') }}>{t('Tam ekran uygulama', 'Full-screen app')}</button>
    </>)}
    <AppFrame app="notch" light={tone === 'light'} grow
      header={<div className="flex items-center gap-2.5 border-b border-line bg-(--card) px-4 py-3"><Firefly/><span className="text-sm font-semibold">NotchGlow</span><span className="text-sm text-sub">{t('Ayarlar', 'Settings')}</span></div>}>
    <h3 className="text-xl font-semibold tracking-tight">{t('Görünüm', 'Appearance')}</h3>
    <div className="mt-4 grid gap-5 lg:grid-cols-2">
      {group(t('Tema', 'Theme'), (Object.keys(themes) as Theme[]).map(id => <button key={id} type="button" aria-pressed={theme === id} className={picked(theme === id)} onClick={() => setTheme(id)}>{text(language, themes[id].name)}</button>))}
      {group(t('Ton', 'Tone'), (['dark', 'light'] as const).map(id => <button key={id} type="button" aria-pressed={tone === id} className={picked(tone === id)} onClick={() => setOwnTone(id)}>{id === 'dark' ? t('Koyu', 'Dark') : t('Açık', 'Light')}</button>))}
      {group(t('Şekil', 'Shape'), [true, false].map(value => <button key={String(value)} type="button" aria-pressed={island === value} className={picked(island === value)} onClick={() => setIsland(value)}>{value ? t('Yüzen Ada', 'Floating Island') : 'Notch'}</button>))}
      {group(t('Görünürlük', 'Visibility'), ([['fixed', t('Sabit', 'Always on')], ['peek', t('Göz atma', 'Peek')], ['smart', t('Akıllı', 'Smart')]] as const).map(([id, label]) => <button key={id} type="button" aria-pressed={visibility === id} className={picked(visibility === id)} onClick={() => { setVisibility(id); setPeek(false) }}>{label}</button>))}
    </div>
    <p className="mt-4 text-sm leading-relaxed text-sub">{{ fixed: t('Notch’a tıklayınca panel açılır; dışına tıklayınca kapanır.', 'Click the notch to open the panel; click outside to close it.'), peek: t('Notch gizli durur. Üst kenara gelince ya da bir olay olunca görünür.', 'The notch stays hidden. It appears at the top edge or when something happens.'), smart: t('Tam ekran uygulama açıkken gizlenir, olay olunca kısa süre görünür.', 'It hides under a full-screen app and shows briefly when something happens.') }[visibility]}</p>
    </AppFrame>
  </div>
}
