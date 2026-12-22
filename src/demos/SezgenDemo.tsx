import { useEffect, useMemo, useState } from 'react'
import type { PointerEvent, ReactNode } from 'react'
import { text } from '../portfolio'
import type { Pair } from '../portfolio'
import { clean, clock, defaults, detect, fps, frames, kinds, metresPerFrame, project, risks, runway, sectorOf, toCsv, track, view } from './sezgenRules'
import type { Kind, Risk, Settings, Thing } from './sezgenRules'
import AppFrame from './AppFrame'
import { bad, box, main, picked, saveFile, small, Switch, warn } from './shared'
import type { DemoProps } from './shared'

const colors: Record<Risk, string> = { high: '#ff3b30', medium: '#ff9f0a', low: '#1d70d2' }
/** Each object drawn in a 100 × 60 box. */
const shapes: Record<Kind, ReactNode> = {
  Bolt: <><path d="M4 14h22v34H4z" fill="#9aa3ab"/><path d="M26 22h68v18H26z" fill="#c3cad0"/><path d="M40 22v18M50 22v18M60 22v18M70 22v18M80 22v18" stroke="#7d868e" strokeWidth="4"/></>,
  Nut: <><path d="M26 6h48l22 24-22 24H26L4 30z" fill="#b4bcc3"/><ellipse cx="50" cy="30" rx="19" ry="12" fill="#3a3f44"/></>,
  Nail: <><path d="M12 24h78l8 5-8 6H12z" fill="#b9c0c6"/><path d="M4 12h9v34H4z" fill="#929aa1"/></>,
  Wrench: <path d="M4 16l16-8 12 8v10h46l6-10 14 2-4 10 4 12-14 6-8-10H32v8l-12 10-16-8 10-8V24z" fill="#aab3bb"/>,
  Rock: <><path d="M6 52l8-28 22-18 28 4 24 16 8 26z" fill="#8b8178"/><path d="M36 6l28 4-14 18-26 2z" fill="#a79d93"/></>,
  SodaCan: <><rect x="4" y="8" width="92" height="46" rx="12" fill="#c8342e"/><rect x="4" y="8" width="13" height="46" rx="6" fill="#cfd4d8"/><path d="M34 22q16-10 40 6" stroke="#fff" strokeWidth="6" fill="none"/></>,
  PlasticPart: <path d="M6 44l12-34 34 8 38-10 6 24-30 20-36-4z" fill="#e6e1d6"/>,
  LuggageTag: <><rect x="6" y="10" width="88" height="40" rx="6" fill="#f4e7a1"/><circle cx="17" cy="30" r="5" fill="#4a4740"/><path d="M32 20h48M32 30h48M32 40h28" stroke="#5d594e" strokeWidth="4"/></>,
}
const start: readonly Thing[] = [{ id: 1, kind: 'Bolt', x: -.22, y: 8 }, { id: 2, kind: 'PlasticPart', x: .3, y: 12.5, mark: true }, { id: 3, kind: 'Nail', x: .12, y: 16 }, { id: 4, kind: 'SodaCan', x: -.3, y: 20.5 }]
const lanes = [.28, -.34, .05, .4, -.12]
const most = 10, halfWidth = .55
/** A straight line on the ground, from one point to another, as the camera sees it. */
const ground = (x: number, distance: number) => [view.w / 2 + x * 900 / distance, view.horizon + 558 / distance] as const

export default function SezgenDemo({ language, light, icon, active = true }: DemoProps) {
  const t = (tr: string, en: string) => language === 'tr' ? tr : en
  const [things, setThings] = useState<readonly Thing[]>(start)
  const [settings, setSettings] = useState<Settings>(defaults)
  const [kind, setKind] = useState<Kind>('Wrench')
  const [frame, setFrame] = useState(0)
  /** The last frame that has been scanned; the list only knows what the camera has seen. */
  const [reached, setReached] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [message, setMessage] = useState<Pair | null>(null)
  const [chosen, setChosen] = useState<number | null>(null)
  const ended = frame >= frames

  useEffect(() => {
    if (!playing || !active) return
    const timer = window.setInterval(() => setFrame(now => Math.min(frames, now + 1)), 1000 / (settings.deep ? fps / 3 : fps))
    return () => window.clearInterval(timer)
  }, [playing, active, settings.deep])
  useEffect(() => {
    setReached(now => Math.max(now, frame))
    if (frame >= frames) setPlaying(false)
  }, [frame])

  const boxes = useMemo(() => clean(detect(things, frame, settings.deep), settings.conf, settings.iou), [things, frame, settings])
  const entries = useMemo(() => track(things, settings, 0, reached), [things, settings, reached])
  const alarm = boxes.some(item => item.confidence >= settings.alarm)
  const camera = frame * metresPerFrame
  const percent = (value: number) => language === 'tr' ? `%${(value * 100).toFixed(0)}` : `${(value * 100).toFixed(0)}%`

  function drop(x: number, y: number) {
    if (things.length >= most) { setMessage([`En fazla ${most} cisim bırakabilirsin. Birini kaldır.`, `You can drop up to ${most} objects. Remove one first.`]); return }
    setThings(list => [...list, { id: Math.max(0, ...list.map(item => item.id)) + 1, kind, x, y }])
    // Already behind the camera: only a new run can find it.
    const behind = y < camera + 3
    if (behind) { setFrame(0); setReached(0); setPlaying(false); setChosen(null) }
    setMessage(behind ? [`${kinds[kind].label[0]} aracın arkasına düştü, video başa sarıldı.`, `The ${kinds[kind].label[1].toLowerCase()} landed behind the vehicle, so the video went back to the start.`] : [`${kinds[kind].label[0]} ${Math.round(y)}. metreye bırakıldı.`, `Dropped a ${kinds[kind].label[1].toLowerCase()} at ${Math.round(y)} m.`])
  }
  const dropAhead = () => drop(lanes[things.length % lanes.length], Math.min(runway - .5, camera + 6))
  const dropAt = (event: PointerEvent<SVGSVGElement>) => {
    const area = event.currentTarget.getBoundingClientRect()
    drop(Math.max(-.45, Math.min(.45, ((event.clientY - area.top) / area.height - .5) * 2 * halfWidth)), Math.max(3.2, Math.min(runway - .3, (event.clientX - area.left) / area.width * runway)))
  }
  const play = () => { if (ended) { setFrame(0); setReached(0); setChosen(null) } setMessage(null); setPlaying(value => ended || !value) }
  const change = (value: Partial<Settings>) => setSettings(now => ({ ...now, ...value }))
  const restart = () => { setThings(start); setSettings(defaults); setKind('Wrench'); setFrame(0); setReached(0); setPlaying(false); setMessage(null); setChosen(null) }

  const slabs = Array.from({ length: 12 }, (_, i) => (Math.ceil(camera / 1.5) + i) * 1.5 - camera).filter(distance => distance > 2 && distance < 16)
  const slider = (key: 'conf' | 'iou' | 'alarm', label: string, note: string, min: number, max: number) => <label className="block text-sm"><span className="flex justify-between gap-3 font-mono text-[13px] font-bold"><span>{label}</span><span className="tabular-nums">{percent(settings[key])}</span></span><input type="range" min={min} max={max} value={Math.round(settings[key] * 100)} onChange={event => change({ [key]: Number(event.target.value) / 100 })} className="mt-1.5 block h-6 w-full accent-(--accent)"/><span className="block text-[13px] leading-snug text-sub">{note}</span></label>

  /** A panel heading as in the app: centered over a thin blue rule. */
  const heading = 'border-b-2 border-(--accent) pb-2.5 text-center text-base font-semibold'
  const pill: Record<Risk, string> = { high: bad, medium: warn, low: 'border-transparent bg-(--accent-soft) text-(--accent-ink)' }
  const log = [...entries].sort((a, b) => a.frame - b.frame).slice(-5)

  return <AppFrame app="sezgen" light={light} className="p-3 sm:p-4" below={<button type="button" className={small} onClick={restart}>{t('Baştan başla', 'Start over')}</button>}
    header={<div className="flex items-center gap-2.5 px-4 pt-4"><span className="text-(--accent-ink)">{icon('target')}</span><span className="text-[22px] leading-none font-bold tracking-tight">Sezgen</span><span className="rounded-full border border-line px-2 py-0.5 text-xs text-sub">{t('Örnek', 'Example')}</span></div>}>
    <div className="grid gap-4">
    <div className="grid items-start gap-3.5 lg:grid-cols-[232px_minmax(0,1fr)_236px]">
      <div className="grid min-w-0 gap-3.5 lg:order-2">
        <div className={`relative overflow-hidden rounded-2xl border-2 bg-black ${alarm ? 'border-[#ff3b30]' : 'border-line'}`}>
          <svg viewBox={`0 0 ${view.w} ${view.h}`} className="block w-full" role="img" aria-label={t(`Kamera görüntüsü, ${clock(frame)}: ${boxes.length ? boxes.map(item => kinds[item.kind].label[0]).join(', ') : 'cisim yok'}`, `Camera view, ${clock(frame)}: ${boxes.length ? boxes.map(item => kinds[item.kind].label[1]).join(', ') : 'nothing found'}`)}>
            <defs><linearGradient id="sezgen-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7fa6c9"/><stop offset="1" stopColor="#dbe5ea"/></linearGradient><linearGradient id="sezgen-road" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7b7e80"/><stop offset="1" stopColor="#4d5052"/></linearGradient></defs>
            <rect width={view.w} height={view.horizon} fill="url(#sezgen-sky)"/><path d={`M0 ${view.horizon}V78q80-14 170-6t190-4 280 4v${view.horizon - 72}z`} fill="#6f8569"/>
            <rect y={view.horizon} width={view.w} height={view.h - view.horizon} fill="url(#sezgen-road)"/>
            {slabs.map(distance => { const [, y] = ground(0, distance); return <path key={Math.round((distance + camera) * 2)} d={`M0 ${y}H${view.w}`} stroke="#3c3f41" strokeWidth={Math.max(.6, 5 / distance)} opacity=".7"/> })}
            {[-1.1, 1.1].map(x => { const [a, b] = ground(x - .05, 40), [c] = ground(x + .05, 40), [d, e] = ground(x - .05, 1.6), [f] = ground(x + .05, 1.6); return <path key={x} d={`M${a} ${b}H${c}L${f} ${e}H${d}z`} fill="#e9e9e4" opacity=".85"/> })}
            {[...things].sort((a, b) => b.y - a.y).map(thing => { const seen = project(thing, frame); if (!seen) return null; const [x1, y1, x2, y2] = seen.box; return thing.mark
              ? <ellipse key={thing.id} cx={(x1 + x2) / 2} cy={y2 - (y2 - y1) * .25} rx={(x2 - x1) * .5} ry={(y2 - y1) * .24} fill="#2c2e2f" opacity=".75"/>
              : <g key={thing.id}><ellipse cx={(x1 + x2) / 2} cy={y2} rx={(x2 - x1) * .5} ry={(y2 - y1) * .12} fill="#000" opacity=".35"/><svg x={x1} y={y1} width={x2 - x1} height={y2 - y1} viewBox="0 0 100 60" preserveAspectRatio="none">{shapes[thing.kind]}</svg></g> })}
            {boxes.map((item, i) => {
              const [x1, y1, x2, y2] = item.box, { risk, label } = kinds[item.kind], name = `${text(language, label)} ${percent(item.confidence)}`, tag = (size: number, className: string) => {
                const width = name.length * size * .58 + 12, height = size * 1.4, left = Math.max(2, Math.min(x1 - 4, view.w - width - 2)), top = Math.max(2, y1 - height - 6)
                return <g className={className}><rect x={left} y={top} width={width} height={height} fill={colors[risk]}/><text x={left + 6} y={top + size * 1.05} fontSize={size} fontWeight="600" fill={risk === 'medium' ? '#1d1300' : '#fff'}>{name}</text></g>
              }
              return <g key={i}><rect x={x1 - 4} y={y1 - 4} width={x2 - x1 + 8} height={y2 - y1 + 8} fill="none" stroke={colors[risk]} strokeWidth="2.5"/>{tag(15, 'max-sm:hidden')}{tag(24, 'sm:hidden')}</g>
            })}
          </svg>
          <p className="absolute top-2 left-2 rounded-md bg-black/65 px-2 py-1 font-mono text-xs text-white">{clock(frame)} · {t('kare', 'frame')} {frame}</p>
          {alarm && <p className="absolute top-2 right-2 rounded-md bg-[#c81e14] px-2.5 py-1 text-xs font-bold text-white">{t('ALARM', 'ALARM')}</p>}
        </div>
        <div className="flex items-center gap-3">
          <button type="button" className={`${main} shrink-0 ${playing ? '!bg-[#dc2626] !text-white' : ''}`} onClick={play}>{playing ? t('Duraklat', 'Pause') : ended ? t('Baştan tara', 'Scan from the start') : t('Taramayı oynat', 'Play the scan')}</button>
          <input type="range" aria-label={t('Video konumu', 'Video position')} aria-valuetext={clock(frame)} min={0} max={frames} value={frame} onChange={event => { setPlaying(false); setFrame(Number(event.target.value)) }} className="h-6 min-w-0 flex-1 accent-(--accent)"/>
        </div>
        <section aria-label={t('Pist', 'Runway')} className={`${box} p-4`}>
          <h3 className={heading}>{t('Piste bir cisim bırak', 'Drop something on the runway')}</h3>
          <div className="mt-2.5 flex flex-wrap gap-2" role="group" aria-label={t('Cisim türü', 'Object type')}>{(Object.keys(kinds) as Kind[]).map(id => <button key={id} type="button" aria-pressed={kind === id} className={`${picked(kind === id)} !px-2.5`} onClick={() => setKind(id)}><svg aria-hidden="true" viewBox="0 0 100 60" className="h-4 w-6 shrink-0">{shapes[id]}</svg>{text(language, kinds[id].label)}</button>)}</div>
          <svg viewBox={`0 0 ${runway * 10} 34`} className="mt-3 block h-16 w-full cursor-crosshair touch-manipulation rounded-lg bg-[#595c5e]" preserveAspectRatio="none" aria-hidden="true" onPointerDown={dropAt}>
            <rect y="1.5" width={runway * 10} height="1" fill="#e9e9e4"/><rect y="31.5" width={runway * 10} height="1" fill="#e9e9e4"/>
            <rect x={camera * 10} width="80" height="34" fill="#7ab8ff" opacity=".28"/><rect x={camera * 10 - 3} width="3" height="34" fill="#7ab8ff"/>
            {things.map(thing => <ellipse key={thing.id} cx={thing.y * 10} cy={17 + thing.x / halfWidth * 17} rx="2.2" ry="2.6" fill={thing.mark ? '#2c2e2f' : colors[kinds[thing.kind].risk]} stroke="#fff" strokeWidth={thing.mark ? 0 : .7}/>)}
          </svg>
          <div className="mt-3 flex flex-wrap items-center gap-2"><button type="button" className={small} onClick={dropAhead}>{icon('plus')}{t('Aracın önüne bırak', 'Drop in front of the vehicle')}</button><button type="button" className={small} disabled={!things.some(item => !item.mark)} onClick={() => { setThings(list => { const last = [...list].reverse().find(item => !item.mark); return list.filter(item => item !== last) }); setMessage(['Son cisim kaldırıldı.', 'Removed the last object.']) }}>{t('Sonuncuyu kaldır', 'Remove the last one')}</button></div>
          <p role="status" className="mt-2 text-sm leading-relaxed text-sub">{message ? text(language, message) : t('Pist çizimine dokunarak da yerini seçebilirsin. Koyu leke bir cisim değil, lastik izi.', 'You can also tap the runway to choose the spot. The dark patch is a tire mark, not an object.')}</p>
        </section>
        <section aria-label={t('Sistem günlükleri', 'System log')} className={`${box} p-4`}>
          <h3 className="text-sm font-semibold">{t('Sistem Günlükleri', 'System log')}</h3>
          <div className="mt-2.5 min-h-24 rounded-lg border border-line bg-tint p-3 font-mono text-xs leading-relaxed"><p className="text-sub">[{clock(0)}] {t('Video yüklendi: ornek-pist.mp4', 'Video loaded: ornek-pist.mp4')}</p>{log.map(entry => { const { risk, label } = kinds[entry.detection.kind]; return <p key={entry.id} className={risk === 'high' ? 'text-(--bad-ink)' : ''}>[{clock(entry.frame)}] {text(language, label)} {percent(entry.detection.confidence)} · {text(language, risks[risk])}</p> })}</div>
        </section>
      </div>

      <div className="contents">
        <section aria-label={t('Tespitler', 'Detections')} className={`${box} min-w-0 p-3.5 lg:order-3`}>
          <div className="flex items-center justify-between gap-2"><h3 className="text-sm font-semibold">{t('Bulunan Eşyalar', 'Found objects')} <span className="ml-1 rounded-full bg-(--accent) px-1.5 py-0.5 text-xs text-(--on-accent)">{entries.length}</span></h3><button type="button" className={`${small} !min-h-10 !px-2.5`} disabled={!entries.length} onClick={() => saveFile('sezgen-ornek-rapor.csv', 'text/csv;charset=utf-8', toCsv(entries, settings.deep))}>{icon('file')}CSV</button></div>
          {entries.length
            ? <ul className="mt-2 grid max-h-[30rem] gap-1.5 overflow-y-auto">{[...entries].reverse().map(entry => { const { risk, label } = kinds[entry.detection.kind]; return <li key={entry.id}><button type="button" aria-current={chosen === entry.id ? 'true' : undefined} onClick={() => { setPlaying(false); setFrame(entry.frame); setChosen(entry.id) }} className={`tactile flex min-h-13 w-full items-center gap-2.5 rounded-[10px] border bg-tint p-2 text-left text-sm ${chosen === entry.id ? 'border-(--accent)' : 'border-line hover:border-(--accent)'}`}><span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-lg bg-[#595c5e] px-1.5"><svg viewBox="0 0 100 60" className="w-full">{shapes[entry.detection.kind]}</svg></span><span className="min-w-0 flex-1"><span className="flex items-start justify-between gap-1.5"><span className="font-semibold">{text(language, label)}</span><span className={`shrink-0 rounded-[4px] px-1.5 text-xs font-semibold ${pill[risk]}`}>{text(language, risks[risk])}</span></span><span className="block font-mono text-xs leading-relaxed text-sub">{percent(entry.detection.confidence)} · {clock(entry.frame)}<br/>{language === 'tr' ? sectorOf(entry.detection.box) : sectorOf(entry.detection.box).replace('Pist', 'Runway')} · {t(`${entry.seen} kare`, `${entry.seen} frames`)}</span></span></button></li> })}</ul>
            : <p className="mt-2 text-sm leading-relaxed text-sub">{t('Henüz bir şey bulunmadı. Taramayı oynat; araç ilerledikçe cisimler buraya düşecek.', 'Nothing found yet. Play the scan; objects show up here as the vehicle moves.')}</p>}
          {entries.length > 0 && <p className="mt-2.5 text-sm leading-relaxed text-sub">{t('Aynı cisim kaç karede görünürse görünsün tek kayıttır. Dokununca en net karesine gider.', 'An object is one entry however many frames it appears in. Tap it to jump to its clearest frame.')}</p>}
        </section>
        <section aria-label={t('Ayarlar', 'Settings')} className={`${box} grid min-w-0 gap-4 p-3.5 lg:order-1`}>
          <h3 className={heading}>{t('Model Ayarları', 'Model settings')}</h3>
          <Switch on={settings.deep} onChange={deep => change({ deep })} label={t('Derin tarama', 'Deep scan')} note={t('Kareyi parçalara bölüp de tarar: küçük cisimleri daha erken görür, video yavaşlar.', 'Also scans the frame in pieces: sees small objects sooner, but the video slows down.')}/>
          {slider('conf', t('Güven eşiği', 'Confidence limit'), t('Bundan emin olmadığını göstermez. %38’e indirince lastik izi yanlış alarm olur.', 'Hides anything less certain. Set it to 38% and the tire mark becomes a false alarm.'), 10, 90)}
          {slider('alarm', t('Alarm eşiği', 'Alarm limit'), t('Bu kadar emin olunca alarm verir.', 'Raises the alarm at this certainty.'), 50, 98)}
          {slider('iou', t('Çakışma eşiği', 'Overlap limit'), t('Bu kadar üst üste binen kutular birleşir.', 'Boxes that overlap this much become one.'), 30, 90)}
        </section>
      </div>
    </div>
    <p className="text-sm leading-relaxed text-sub">{t('Tarayıcıda model çalışmıyor: güven değerleri cismin görüntüdeki boyutundan üretilen örnek değerler. Eşik, birleştirme, takip ve risk kuralları Sezgen’inkilerle aynı.', 'No model runs in the browser: the confidence values are examples based on how large an object looks. The limit, merging, tracking, and risk rules are Sezgen’s own.')}</p>
    </div>
  </AppFrame>
}
