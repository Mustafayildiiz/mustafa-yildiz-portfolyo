import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { text } from '../portfolio'
import type { Pair } from '../portfolio'
import { ackAlert, actionNames, actions, command, firstState, images, isCustomized, may, mayAck, mayAudit, mayManage, parse, people, presets, roleNames, services, setAllowed, setPreset, verbs } from './serverhelmRules'
import type { Action, ServiceId, State, Who } from './serverhelmRules'
import AppFrame from './AppFrame'
import { bad, good, picked, small, warn } from './shared'
import type { DemoProps } from './shared'

type Screen = { name: 'home' | 'servers' | 'server' | 'services' | 'console' | 'members' | 'audit' | 'alerts' | 'settings' } | { name: 'service'; id: ServiceId } | { name: 'member'; id: Exclude<Who, 'owner'> }
type Line = { id: number; input: string; output: readonly (readonly [string, 'ok' | 'bad' | 'plain'])[] }
type Accent = 'graphite' | 'blue' | 'teal' | 'purple'

/** The app's main colours: dark, then light. */
const accents: Record<Accent, readonly [string, string]> = { graphite: ['#d3dae0', '#33424e'], blue: ['#6ea8ff', '#1f49c6'], teal: ['#4fc3d0', '#0a5e6b'], purple: ['#b7a2ff', '#5b3bc2'] }
const accentNames: Record<Accent, Pair> = { graphite: ['Grafit', 'Graphite'], blue: ['Mavi', 'Blue'], teal: ['Turkuaz', 'Teal'], purple: ['Mor', 'Purple'] }
const title = 'font-[family-name:var(--sh-condensed)] font-semibold'
const card = 'rounded-[14px] bg-(--card)'
const press = 'tactile rounded-[12px] text-sm font-semibold min-h-12 px-4'
const soft = `${press} bg-tint text-ink hover:bg-hover`
const initials = (name: string) => name.split(' ').map(part => part[0]).join('')
const machines = [
  { name: ['Ev Sunucusu', 'Home server'], note: ['12 gündür çalışıyor', 'Up for 12 days'], cpu: 34, ram: 61, disk: 72, state: 'ok' },
  { name: ['Atölye Mini PC', 'Workshop mini PC'], note: ['21 saattir çalışıyor', 'Up for 21 hours'], cpu: 92, ram: 71, disk: 91, state: 'warn' },
  { name: ['Atölye NAS', 'Workshop NAS'], note: ['3 saat önce görüldü', 'Seen 3 hours ago'], cpu: 12, ram: 38, disk: 84, state: 'off' },
] as const
const alertText = { cpu: [['CPU %92', 'CPU 92%'], ['Atölye Mini PC, 4 dk önce', 'Workshop mini PC, 4 min ago']], offline: [['Ajan çevrimdışı', 'Agent offline'], ['Atölye NAS, 3 sa önce', 'Workshop NAS, 3 h ago']], disk: [['Disk %91', 'Disk 91%'], ['Atölye Mini PC, 6 sa önce', 'Workshop mini PC, 6 h ago']] } as const
const logs: Record<ServiceId, readonly string[]> = {
  minecraft: ['[14:32:06] Done (3.8s)! For help, type "help"', '[14:35:11] Player joined the game', '[14:41:27] WARN Can’t keep up! 2150 ms behind'],
  valheim: ['[14:05:12] Game server connected', '[14:20:40] Got character ZDOID', '[14:37:03] World saved (78.2ms)'],
  terraria: ['[13:02:44] Saving world data: 100%', '[13:02:45] Server stopped'],
  jellyfin: ['[14:11:02] Scan library completed', '[14:29:18] Playback started', '[14:44:51] Playback stopped'],
}

export default function ServerhelmDemo({ language, light, icon }: DemoProps) {
  const t = (tr: string, en: string) => language === 'tr' ? tr : en
  const percent = (value: number) => language === 'tr' ? `%${value}` : `${value}%`
  const [state, setState] = useState<State>(firstState)
  const [who, setWho] = useState<Who>('operator')
  const [screen, setScreen] = useState<Screen>({ name: 'home' })
  const [toast, setToast] = useState<{ id: number; ok: boolean; text: Pair } | null>(null)
  const [confirm, setConfirm] = useState<ServiceId | null>(null)
  const [lines, setLines] = useState<Line[]>([])
  const [input, setInput] = useState('')
  // Follows the site until a tone is picked in the app's own settings.
  const [ownTone, setOwnTone] = useState<'light' | 'dark' | null>(null)
  const [accent, setAccent] = useState<Accent>('graphite')
  const heading = useRef<HTMLHeadingElement>(null)
  const moved = useRef(false)
  const nextId = useRef(0)
  const appLight = ownTone ? ownTone === 'light' : light

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(null), 3200)
    return () => window.clearTimeout(timer)
  }, [toast])
  useEffect(() => {
    if (!moved.current) return
    heading.current?.focus({ preventScroll: true })
    heading.current?.closest('[data-screen]')?.scrollTo({ top: 0 })
  }, [screen])

  const go = (next: Screen) => { moved.current = true; setScreen(next); setConfirm(null) }
  const notify = (ok: boolean, message: Pair) => setToast({ id: ++nextId.current, ok, text: message })
  const run = (action: Action, service: ServiceId) => {
    const result = command(state, who, action, service)
    setState(result.state); setConfirm(null)
    if (result.message[0]) notify(result.ok, result.message)
  }
  const choose = (next: Who) => {
    setWho(next); setToast(null); setConfirm(null); setLines([])
    // A screen the new person may not see falls back to the server.
    if (screen.name === 'member' || (screen.name === 'audit' && !mayAudit(next))) setScreen({ name: 'server' })
  }
  const restart = () => { setState(firstState); setWho('operator'); setScreen({ name: 'home' }); setLines([]); setInput(''); setToast(null); setConfirm(null); setOwnTone(null); setAccent('graphite') }

  function submit(raw: string) {
    if (!raw.trim()) return
    setInput('')
    const typed = parse(raw)
    if (typed.verb === 'clear') { setLines([]); return }
    const output: Line['output'][number][] = []
    const service = services.find(id => id === typed.service)
    if (!typed.verb) output.push([t(`"${typed.word}" diye bir komut yok. Komutları görmek için help yaz.`, `There is no command "${typed.word}". Type help to see the commands.`), 'bad'])
    else if (typed.verb === 'help') output.push([verbs.join(' · '), 'plain'], [t('Burası shell değil: yalnızca bu komutlar çalışır.', 'This is not a shell: only these words work.'), 'plain'])
    else if (typed.verb === 'status') output.push([`CPU ${percent(34)}, RAM ${percent(61)}, Disk ${percent(72)}`, 'plain'], ...services.map((id): Line['output'][number] => [`${id.padEnd(10)} ${state.running[id] ? t('Çalışıyor', 'Running') : t('Durdu', 'Stopped')}`, state.running[id] ? 'ok' : 'plain']))
    else if (!service) output.push([typed.service ? t(`"${typed.service}" adlı bir servis yok.`, `There is no service called "${typed.service}".`) : t(`Hangi servis? Örnek: ${typed.verb} minecraft`, `Which service? For example: ${typed.verb} minecraft`), 'bad'])
    else {
      const result = command(state, who, typed.verb, service)
      setState(result.state)
      if (result.ok && typed.verb === 'logs') output.push(...logs[service].map((line): Line['output'][number] => [line, 'plain']))
      else output.push([text(language, result.message), result.ok ? 'ok' : 'bad'])
    }
    setLines(list => [...list.slice(-7), { id: ++nextId.current, input: raw.trim(), output }])
  }

  const openAlerts = state.alerts.filter(alert => alert.state !== 'resolved')
  const tab = screen.name === 'home' ? 'home' : screen.name === 'alerts' ? 'alerts' : screen.name === 'settings' ? 'settings' : 'servers'
  const parent: Partial<Record<Screen['name'], Screen>> = { server: { name: 'servers' }, services: { name: 'server' }, service: { name: 'services' }, console: { name: 'server' }, members: { name: 'server' }, member: { name: 'members' }, audit: { name: 'server' } }
  const back = parent[screen.name]
  const names: Record<Screen['name'], string> = {
    home: t('Genel', 'Overview'), servers: t('Sunucular', 'Servers'), server: t('Ev Sunucusu', 'Home server'), services: t('Servisler', 'Services'), service: screen.name === 'service' ? screen.id : '',
    console: t('Konsol', 'Console'), members: t('Üyeler', 'Members'), member: t('Üye yetkileri', 'Permissions'), audit: t('Denetim kaydı', 'Audit log'), alerts: t('Uyarılar', 'Alerts'), settings: t('Ayarlar', 'Settings'),
  }

  const badge = (running: boolean) => <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${running ? good : 'border-transparent bg-tint text-sub'}`}>{running ? icon('check') : <span aria-hidden="true" className="size-2.5 rounded-[2px] border border-current"/>}{running ? t('Çalışıyor', 'Running') : t('Durdu', 'Stopped')}</span>
  const meter = (label: string, value: number) => <div className="min-w-0"><p className="flex justify-between text-xs"><span className="text-sub">{label}</span><span className={`${title} tabular-nums`}>{percent(value)}</span></p><span aria-hidden="true" className="mt-1 block h-1 overflow-hidden rounded-full bg-tint"><span className="block h-full rounded-full" style={{ width: `${value}%`, background: value > 90 ? 'var(--bad-ink)' : 'var(--accent)' }}/></span></div>
  const gauge = (label: string, value: number) => <div className="grid justify-items-center gap-1"><div className="relative size-19"><svg aria-hidden="true" viewBox="0 0 40 40" className="size-full rotate-135" fill="none" strokeWidth="3" strokeLinecap="round"><circle cx="20" cy="20" r="17" stroke="var(--color-tint)" strokeDasharray="80.1 107"/><circle cx="20" cy="20" r="17" stroke="var(--accent)" strokeDasharray={`${80.1 * value / 100} 107`}/></svg><span className={`${title} absolute inset-0 grid place-items-center text-xl tabular-nums`}>{percent(value)}</span></div><span className="text-xs text-sub">{label}</span></div>
  const link = (label: string, note: string, glyph: string, to: Screen) => <button type="button" onClick={() => go(to)} className="tactile flex min-h-14 w-full items-center gap-3 px-4 text-left text-sm hover:bg-hover"><span aria-hidden="true" className="text-sub">{icon(glyph)}</span><span className="min-w-0 flex-1 font-semibold">{label}</span><span className="text-sub">{note}</span><span aria-hidden="true" className="text-sub">{icon('right')}</span></button>
  const alertCard = (alert: State['alerts'][number], actionsToo: boolean) => <li key={alert.id} className="grid gap-2">
    <div className={`${card} flex items-center gap-3 p-3.5`}><span aria-hidden="true" className={alert.kind === 'offline' ? 'text-(--bad-ink)' : 'text-(--warn-ink)'}>{icon(alert.kind === 'offline' ? 'close' : 'activity')}</span><span className="min-w-0 flex-1"><span className={`${title} block text-base`}>{text(language, alertText[alert.kind][0])}</span><span className="block text-xs text-sub">{text(language, alertText[alert.kind][1])}</span></span>{alert.state === 'acked' && <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${warn}`}>{t('Onaylandı', 'Acknowledged')}</span>}</div>
    {actionsToo && mayAck(state, who) && <div className="grid grid-cols-2 gap-2">{(['acked', 'resolved'] as const).map(to => <button key={to} type="button" disabled={alert.state === to} className={`${soft} disabled:opacity-45`} onClick={() => { const result = ackAlert(state, who, alert.id, to); setState(result.state); notify(result.ok, result.message) }}>{to === 'acked' ? t('Onayla', 'Acknowledge') : t('Çöz', 'Resolve')}</button>)}</div>}
  </li>
  const actionIcon: Record<Action, ReactNode> = {
    logs: icon('file'),
    start: <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round"><path d="M8 5.5v13l10-6.5z"/></svg>,
    restart: <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12a7 7 0 1 1-2.1-5M19 4v4h-4"/></svg>,
    stop: <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 text-(--bad-ink)" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round"><rect x="6" y="6" width="12" height="12" rx="1.5"/></svg>,
  }
  /** Only the actions this person has are shown, as in the app. */
  const buttons = (id: ServiceId) => <div className="flex justify-end gap-2">{(['logs', 'start', 'restart', 'stop'] as const).filter(action => may(state, who, action, id)).map(action => <button key={action} type="button" aria-label={`${id}: ${text(language, actionNames[action])}`} title={text(language, actionNames[action])} className="tactile grid size-12 place-items-center rounded-full bg-tint hover:bg-hover" onClick={() => { if (action === 'logs') go({ name: 'service', id }); else if (action === 'stop' && state.running[id]) setConfirm(id); else run(action, id) }}>{actionIcon[action]}</button>)}</div>
  const serviceCard = (id: ServiceId) => <div className={`${card} grid gap-2 p-4`}><div className="flex items-center justify-between gap-2"><h4 className={`${title} text-lg`}>{id}</h4>{badge(state.running[id])}</div><p className="truncate font-mono text-xs text-sub">{images[id]}</p>{buttons(id)}</div>

  const body = () => {
    if (screen.name === 'home') return <>
      <div className={`${card} p-4`}><div className="flex items-center gap-2.5"><span aria-hidden="true" className="text-(--good-ink)">{icon('check')}</span><div><h4 className={`${title} text-lg leading-tight`}>{text(language, machines[0].name)}</h4><p className="text-xs text-sub">{text(language, machines[0].note)}</p></div></div><div className="mt-4 grid grid-cols-3">{gauge('CPU', 34)}{gauge('RAM', 61)}{gauge('Disk', 72)}</div><button type="button" className={`${soft} mt-4 w-full`} onClick={() => go({ name: 'server' })}>{t('Sunucuyu aç', 'Open the server')}</button></div>
      <h4 className={`${title} mt-2 text-xl`}>{openAlerts.length ? t(`${openAlerts.length} açık uyarı`, `${openAlerts.length} open alerts`) : t('Açık uyarı yok', 'No open alerts')}</h4>
      <ul className="grid gap-2">{openAlerts.map(alert => alertCard(alert, false))}</ul>
    </>
    if (screen.name === 'servers') return <ul className="grid gap-3">{machines.map((machine, i) => <li key={machine.name[1]}><button type="button" disabled={i > 0} onClick={() => go({ name: 'server' })} className={`${card} tactile grid w-full gap-3 p-4 text-left disabled:opacity-70`}><span className="flex items-center gap-2.5"><span aria-hidden="true" className={machine.state === 'ok' ? 'text-(--good-ink)' : machine.state === 'warn' ? 'text-(--warn-ink)' : 'text-sub'}>{icon(machine.state === 'ok' ? 'check' : machine.state === 'warn' ? 'activity' : 'close')}</span><span><span className={`${title} block text-lg leading-tight`}>{text(language, machine.name)}</span><span className="block text-xs text-sub">{text(language, machine.note)}{i > 0 && t(' · bu örnekte kapalı', ' · closed in this example')}</span></span></span><span className="grid grid-cols-3 gap-3">{meter('CPU', machine.cpu)}{meter('RAM', machine.ram)}{meter('Disk', machine.disk)}</span></button></li>)}</ul>
    if (screen.name === 'server') return <>
      <div className={`${card} grid grid-cols-3 gap-3 p-4`}>{meter('CPU', 34)}{meter('RAM', 61)}{meter('Disk', 72)}</div>
      <div className={`${card} divide-y divide-line overflow-hidden`}>
        {link(t('Servisler', 'Services'), String(services.length), 'layers', { name: 'services' })}
        {link(t('Konsol', 'Console'), t('Güvenli komutlar', 'Safe commands'), 'terminal', { name: 'console' })}
        {link(t('Üyeler', 'Members'), '3', 'user', { name: 'members' })}
        {mayAudit(who) && link(t('Denetim kaydı', 'Audit log'), String(state.audit.length), 'lock', { name: 'audit' })}
      </div>
    </>
    if (screen.name === 'services') return <ul className="grid gap-3">{services.map(id => <li key={id}>{serviceCard(id)}</li>)}</ul>
    if (screen.name === 'service') {
      const id = screen.id, allowed = actions.filter(action => may(state, who, action, id))
      return <>
        {who !== 'owner' && <p className="rounded-full border border-line px-3 py-2 text-center text-xs font-semibold">{t('Rol', 'Role')}: {text(language, roleNames[who])}{allowed.length > 0 && ` · ${allowed.map(action => text(language, actionNames[action]).toLocaleLowerCase(language)).join(', ')}`}</p>}
        {serviceCard(id)}
        {!allowed.length && <div className={`${card} p-4 text-sm`}><p className={`${title} text-base`}>{t('Yalnızca durum görünür', 'You can only see the status')}</p><p className="mt-1 text-sub">{t('Bu serviste eylem ve log iznin yok. Yetki için sunucu sahibine başvur.', 'You have no action or log permission for this service. Ask the server owner.')}</p></div>}
        {allowed.includes('logs') && <><h4 className={`${title} text-xl`}>{t('Log (son 3 satır)', 'Log (last 3 lines)')}</h4><div className={`${card} grid gap-1 p-3 font-mono text-xs leading-relaxed`}>{logs[id].map(line => <p key={line} className={line.includes('WARN') ? 'text-(--warn-ink)' : ''}>{line}</p>)}</div></>}
      </>
    }
    if (screen.name === 'console') return <>
      <div className="grid gap-4 font-mono text-xs leading-relaxed" role="log" aria-label={t('Konsol çıktısı', 'Console output')}>
        {!lines.length && <p className="text-sub">{t('Aşağıdaki düğmelerden birine dokun ya da komut yaz. Örnek: restart minecraft', 'Tap a button below or type a command. For example: restart minecraft')}</p>}
        {lines.map(line => <div key={line.id}><p className="text-ink">› {line.input}</p>{line.output.map(([out, tone], i) => <p key={i} className={`whitespace-pre-wrap ${tone === 'ok' ? 'text-(--good-ink)' : tone === 'bad' ? 'text-(--bad-ink)' : 'text-sub'}`}>{out}</p>)}</div>)}
      </div>
    </>
    if (screen.name === 'members') return <>
      <ul className={`${card} divide-y divide-line overflow-hidden`}>{(Object.keys(people) as Who[]).map(id => { const member = id === 'owner' ? null : state.members[id]; const open = id !== 'owner' && mayManage(who); const inner = <><span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full bg-tint text-xs font-semibold">{initials(people[id])}</span><span className="min-w-0 flex-1"><span className={`${title} block truncate text-base`}>{people[id]}{id === who && t(' (sen)', ' (you)')}</span><span className="block text-xs text-sub">{!member ? t('Tüm yetkiler', 'All permissions') : isCustomized(member) ? t('Özelleştirilmiş', 'Customised') : t('Ön ayar', 'Preset')}</span></span><span className="rounded-full bg-tint px-2.5 py-1 text-xs font-semibold">{text(language, roleNames[member ? member.preset : 'owner'])}</span>{open && <span aria-hidden="true" className="text-sub">{icon('right')}</span>}</>
        return <li key={id}>{open ? <button type="button" className="tactile flex min-h-16 w-full items-center gap-3 px-4 text-left hover:bg-hover" onClick={() => go({ name: 'member', id: id as Exclude<Who, 'owner'> })}>{inner}</button> : <div className="flex min-h-16 items-center gap-3 px-4">{inner}</div>}</li> })}</ul>
      <p className="text-sm text-sub">{mayManage(who) ? t('Yetkilerini görmek veya değiştirmek için bir üyeye dokun.', 'Tap a member to see or change their permissions.') : t('Yetkileri yalnızca sunucu sahibi değiştirebilir.', 'Only the server owner can change permissions.')}</p>
    </>
    if (screen.name === 'member') {
      const id = screen.id, member = state.members[id]
      return <>
        <p className={`${title} text-lg`}>{people[id]}</p>
        <div role="group" aria-label={t('Ön ayar', 'Preset')} className="grid grid-cols-2 gap-1 rounded-full bg-(--card) p-1">{presets.map(preset => <button key={preset} type="button" aria-pressed={member.preset === preset} className={`tactile min-h-10 rounded-full text-sm font-semibold ${member.preset === preset ? 'bg-tint text-ink' : 'text-sub'}`} onClick={() => setState(setPreset(state, id, preset))}>{text(language, roleNames[preset])}</button>)}</div>
        {isCustomized(member) && <p className="text-xs text-sub">{t(`${roleNames[member.preset][0]}, özelleştirilmiş`, `${roleNames[member.preset][1]}, customised`)}</p>}
        {actions.map(action => <fieldset key={action} className={`${card} p-3`}><legend className="sr-only">{text(language, actionNames[action])}</legend><p aria-hidden="true" className={`${title} mb-2 text-base`}>{text(language, actionNames[action])}</p><div className="flex flex-wrap gap-1.5">{services.map(service => { const on = member.services[action].includes(service); return <button key={service} type="button" aria-pressed={on} onClick={() => setState(setAllowed(state, id, action, service, !on))} className={`tactile inline-flex min-h-10 items-center gap-1 rounded-full px-3 text-xs font-semibold ${on ? 'bg-(--accent) text-(--on-accent)' : 'bg-tint text-sub'}`}>{on && icon('check')}{service}</button> })}</div></fieldset>)}
      </>
    }
    if (screen.name === 'audit') return <ul className={`${card} divide-y divide-line`}>{[...state.audit].reverse().map(entry => <li key={entry.id} className="flex gap-3 p-3.5"><span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full bg-tint text-xs font-semibold">{initials(people[entry.by])}</span><div className="min-w-0 flex-1"><p className="text-sm">{text(language, entry.text)}</p><p className="mt-1.5 flex items-center justify-between gap-2 text-xs text-sub"><span>{entry.time}</span><span className={`rounded-full px-2 py-0.5 font-semibold ${entry.code === 'OK' ? good : bad}`}>{entry.code === 'OK' ? t('Başarılı', 'Success') : t('Reddedildi (403)', 'Refused (403)')}</span></p></div></li>)}</ul>
    if (screen.name === 'alerts') return openAlerts.length
      ? <><ul className="grid gap-4">{openAlerts.map(alert => alertCard(alert, true))}</ul>{!mayAck(state, who) && <p className="text-sm text-sub">{t('Uyarıları görebilirsin; onaylama ve çözme iznin yok.', 'You can see alerts but not acknowledge or resolve them.')}</p>}</>
      : <p className={`${card} p-6 text-center text-sm text-sub`}>{t('Açık uyarı yok.', 'No open alerts.')}</p>
    return <>
      <div className={`${card} flex items-center gap-3 p-4`}><span aria-hidden="true" className="grid size-10 place-items-center rounded-full bg-tint text-xs font-semibold">{initials(people[who])}</span><div><p className={`${title} text-base`}>{people[who]}</p><p className="text-xs text-sub">{text(language, roleNames[who])}</p></div></div>
      <h4 className={`${title} text-xl`}>{t('Görünüm', 'Appearance')}</h4>
      <div className={`${card} divide-y divide-line`}>
        <div className="p-4"><p className="mb-2 text-sm">{t('Tema', 'Theme')}</p><div role="group" aria-label={t('Tema', 'Theme')} className="grid grid-cols-3 gap-1 rounded-full bg-tint p-1">{([null, 'light', 'dark'] as const).map(tone => <button key={tone ?? 'system'} type="button" aria-pressed={ownTone === tone} onClick={() => setOwnTone(tone)} className={`tactile min-h-10 rounded-full text-sm font-semibold ${ownTone === tone ? 'bg-(--card) text-ink' : 'text-sub'}`}>{tone === 'light' ? t('Açık', 'Light') : tone === 'dark' ? t('Koyu', 'Dark') : t('Sistem', 'System')}</button>)}</div></div>
        <div className="p-4"><p className="mb-2 flex justify-between text-sm"><span>{t('Ana renk', 'Main colour')}</span><span className="text-sub">{text(language, accentNames[accent])}</span></p><div role="group" aria-label={t('Ana renk', 'Main colour')} className="flex gap-3">{(Object.keys(accents) as Accent[]).map(id => <button key={id} type="button" aria-pressed={accent === id} aria-label={text(language, accentNames[id])} onClick={() => setAccent(id)} className={`tactile grid size-12 place-items-center rounded-full border-2 ${accent === id ? 'border-ink' : 'border-transparent'}`}><span aria-hidden="true" className="size-8 rounded-full" style={{ background: accents[id][appLight ? 1 : 0] }}/></button>)}</div></div>
      </div>
    </>
  }

  const navItems = [['home', 'home', ['Genel', 'Overview']], ['servers', 'server', ['Sunucular', 'Servers']], ['alerts', 'bell', ['Uyarılar', 'Alerts']], ['settings', 'settings', ['Ayarlar', 'Settings']]] as const
  const controls = <div className="grid w-full gap-3">
    <p className="text-sm font-semibold">{t('Telefon kimin elinde?', 'Who is holding the phone?')}</p>
    <div className="flex flex-wrap gap-2 lg:grid">{(Object.keys(people) as Who[]).map(id => <button key={id} type="button" aria-pressed={who === id} className={picked(who === id)} onClick={() => choose(id)}><span><span className="block">{people[id]}</span><span className="block text-xs text-sub">{text(language, roleNames[id])}</span></span></button>)}</div>
    <p className="text-sm leading-relaxed text-sub">{t('Deneme: Operatörken Konsol’a “restart minecraft” yaz, reddedilsin. Sahip ol, Üyeler’den Mert’e yeniden başlatma izni ver, tekrar dene. Sahibin Denetim kaydında ikisi de görünür.', 'Try this: as the operator, type “restart minecraft” in the Console and watch it get refused. Become the owner, allow Mert to restart under Members, and try again. Both show up in the owner’s audit log.')}</p>
    <button type="button" className={`${small} w-fit`} onClick={restart}>{t('Baştan başla', 'Start over')}</button>
  </div>

  const lineColor = accents[accent][appLight ? 1 : 0]
  return <AppFrame app="serverhelm" light={appLight} tune={{ accent: lineColor }} below={controls} className="p-4"
    header={<div className="flex min-h-14 shrink-0 items-center gap-2 px-4 py-1">
      {back ? <button type="button" aria-label={t('Geri', 'Back')} className="tactile grid size-11 shrink-0 place-items-center rounded-full bg-(--card)" onClick={() => go(back)}>{icon('left')}</button> : null}
      <h3 ref={heading} tabIndex={-1} className={`${title} min-w-0 flex-1 truncate outline-none ${back ? 'text-center text-xl' : 'text-4xl'}`}>{names[screen.name]}</h3>
      {back ? <span className="size-11 shrink-0"/> : null}
    </div>}
    footer={<div className="shrink-0 bg-canvas max-sm:sticky max-sm:bottom-0">
      <div role="status" className="px-4">{toast && <p key={toast.id} className={`${card} action-arrival mb-2 flex items-center gap-2.5 border border-line px-3.5 py-3 text-sm`}><span aria-hidden="true" className={toast.ok ? 'text-(--good-ink)' : 'text-(--bad-ink)'}>{icon(toast.ok ? 'check' : 'close')}</span>{text(language, toast.text)}</p>}</div>
      {confirm && <div role="alertdialog" aria-label={t(`${confirm} durdurulsun mu?`, `Stop ${confirm}?`)} className={`${card} mx-3 mb-2 border border-line p-4`}><p className={`${title} text-xl`}>{t(`${confirm} durdurulsun mu?`, `Stop ${confirm}?`)}</p><p className="mt-1 text-sm text-sub">{t('Bu servisi kullananların bağlantısı kesilir.', 'Anyone using this service will be disconnected.')}</p><div className="mt-3 grid grid-cols-2 gap-2"><button type="button" className={soft} onClick={() => setConfirm(null)}>{t('Vazgeç', 'Cancel')}</button><button autoFocus type="button" className={`${press} bg-(--bad-ink) text-(--color-canvas)`} onClick={() => run('stop', confirm)}>{t('Durdur', 'Stop')}</button></div></div>}
      {screen.name === 'console' && <div className="rounded-t-[24px] bg-(--card) px-3 pt-3"><div className="flex gap-1.5 overflow-x-auto">{['status', 'logs minecraft', 'restart minecraft', 'stop valheim', 'help'].map(item => <button key={item} type="button" className="tactile min-h-10 shrink-0 rounded-full bg-tint px-3.5 font-mono text-xs" onClick={() => submit(item)}>{item}</button>)}</div><form className="mt-2 flex gap-2" onSubmit={event => { event.preventDefault(); submit(input) }}><input value={input} onChange={event => setInput(event.target.value)} maxLength={40} autoCapitalize="none" autoComplete="off" spellCheck={false} aria-label={t('Komut', 'Command')} placeholder={t('› Komut yaz', '› Type a command')} className="min-h-12 min-w-0 flex-1 rounded-[12px] bg-tint px-3.5 font-mono text-base text-ink sm:text-sm"/><button type="submit" aria-label={t('Gönder', 'Send')} className="tactile grid size-12 shrink-0 place-items-center rounded-full bg-(--accent) text-(--on-accent)">{icon('up')}</button></form></div>}
      <nav aria-label={t('ServerHelm ekranları', 'ServerHelm screens')} className="m-3 flex items-center gap-1 rounded-full border border-line bg-(--card) p-1">{navItems.map(([id, glyph, label]) => <button key={id} type="button" aria-current={tab === id ? 'page' : undefined} aria-label={text(language, label)} onClick={() => go({ name: id })} className={`tactile relative inline-flex min-h-12 items-center justify-center gap-2 rounded-full text-sm font-semibold ${tab === id ? 'flex-[2] bg-tint text-ink' : 'flex-1 text-sub'}`}>{icon(glyph)}{tab === id && <span className={title}>{text(language, label)}</span>}{id === 'alerts' && openAlerts.length > 0 && tab !== id && <span aria-hidden="true" className="absolute top-2 right-4 size-2 rounded-full bg-(--bad-ink)"/>}</button>)}</nav>
    </div>}>
    <div className="grid content-start gap-3">{body()}</div>
  </AppFrame>
}
