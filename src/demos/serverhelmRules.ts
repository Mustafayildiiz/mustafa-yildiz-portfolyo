// ServerHelm'in yetki, komut ve denetim kuralları (docs/06 ve mobile/lib/core/console_command.dart'ın küçük bir örneği).
import type { Pair } from '../portfolio'

export const services = ['minecraft', 'valheim', 'terraria', 'jellyfin'] as const
export type ServiceId = (typeof services)[number]
export const images: Record<ServiceId, string> = {
  minecraft: 'itzg/minecraft-server · 2 GB RAM', valheim: 'lloesche/valheim-server · 4 GB RAM',
  terraria: 'ryshe/terraria · 1 GB RAM', jellyfin: 'jellyfin/jellyfin · 4 GB RAM',
}

export const actions = ['start', 'stop', 'restart', 'logs'] as const
export type Action = (typeof actions)[number]
export const actionNames: Record<Action, Pair> = { start: ['Başlat', 'Start'], stop: ['Durdur', 'Stop'], restart: ['Yeniden başlat', 'Restart'], logs: ['Log oku', 'Read logs'] }

export const people = { owner: 'Ada Kaya', operator: 'Mert Demir', viewer: 'Selin Acar' } as const
export type Who = keyof typeof people
export const roleNames: Record<Who, Pair> = { owner: ['Sahip', 'Owner'], operator: ['Operatör', 'Operator'], viewer: ['İzleyici', 'Viewer'] }

export const presets = ['operator', 'viewer'] as const
export type Preset = (typeof presets)[number]
export type Member = { preset: Preset; services: Record<Action, readonly ServiceId[]>; ack: boolean }
export const presetOf = (preset: Preset): Member => {
  const all: readonly ServiceId[] = preset === 'operator' ? services : []
  return { preset, services: { start: all, stop: all, restart: all, logs: all }, ack: preset === 'operator' }
}

export type Code = 'OK' | 'FORBIDDEN'
export type Audit = { id: number; by: Who; time: string; code: Code; text: Pair }
export type State = {
  running: Record<ServiceId, boolean>
  members: Record<Exclude<Who, 'owner'>, Member>
  audit: readonly Audit[]
  alerts: readonly { id: number; kind: 'cpu' | 'offline' | 'disk'; state: 'open' | 'acked' | 'resolved' }[]
}

export const firstState: State = {
  running: { minecraft: true, valheim: true, terraria: false, jellyfin: true },
  members: {
    operator: { preset: 'operator', services: { start: ['minecraft'], stop: ['minecraft', 'valheim'], restart: [], logs: ['minecraft'] }, ack: true },
    viewer: presetOf('viewer'),
  },
  audit: [{ id: 1, by: 'owner', time: '12:10', code: 'OK', text: ['Ada, Mert’in yetkilerini değiştirdi', 'Ada changed Mert’s permissions'] }],
  alerts: [{ id: 1, kind: 'cpu', state: 'open' }, { id: 2, kind: 'offline', state: 'open' }, { id: 3, kind: 'disk', state: 'open' }],
}

/** Owners may do everything; everyone else only what is written on their membership. */
export const may = (state: State, who: Who, action: Action, service: ServiceId) => who === 'owner' || state.members[who].services[action].includes(service)
export const mayAck = (state: State, who: Who) => who === 'owner' || state.members[who].ack
export const mayManage = (who: Who) => who === 'owner'
export const mayAudit = (who: Who) => who === 'owner'

export const isCustomized = (member: Member) => {
  const base = presetOf(member.preset)
  return member.ack !== base.ack || actions.some(action => member.services[action].length !== base.services[action].length || member.services[action].some(id => !base.services[action].includes(id)))
}

const noun: Record<Action, Pair> = { start: ['başlatma', 'start'], stop: ['durdurma', 'stop'], restart: ['yeniden başlatma', 'restart'], logs: ['log okuma', 'read the logs of'] }
const done: Record<Exclude<Action, 'logs'>, Pair> = { start: ['başlatıldı', 'started'], stop: ['durduruldu', 'stopped'], restart: ['yeniden başlatıldı', 'restarted'] }
const past: Record<Exclude<Action, 'logs'>, Pair> = { start: ['başlattı', 'started'], stop: ['durdurdu', 'stopped'], restart: ['yeniden başlattı', 'restarted'] }
const tried: Record<Action, Pair> = { start: ['başlatmayı denedi', 'tried to start'], stop: ['durdurmayı denedi', 'tried to stop'], restart: ['yeniden başlatmayı denedi', 'tried to restart'], logs: ['logunu okumayı denedi', 'tried to read the logs of'] }

export type Result = { state: State; ok: boolean; message: Pair; code?: 403 }

const record = (state: State, by: Who, code: Code, text: Pair): State => ({ ...state, audit: [...state.audit, { id: state.audit.length + 1, by, time: `14:${String(30 + state.audit.length).padStart(2, '0')}`, code, text }] })
const first = (who: Who) => people[who].split(' ')[0]

/** A command: the permission is checked first, and a refused one is written to the audit log too. */
export function command(state: State, who: Who, action: Action, service: ServiceId): Result {
  const name = first(who)
  if (!may(state, who, action, service)) return {
    state: record(state, who, 'FORBIDDEN', [`${name}, ${service} servisini ${tried[action][0]}`, `${name} ${tried[action][1]} ${service}`]),
    ok: false, code: 403,
    message: [`${service} servisini ${noun[action][0]} iznin yok. Sunucu sahibinden izin iste.`, `You are not allowed to ${noun[action][1]} ${service}. Ask the server owner.`],
  }
  if (action === 'logs') return { state, ok: true, message: ['', ''] }
  const running = state.running[service]
  if (action === 'start' && running) return { state, ok: false, message: [`${service} zaten çalışıyor.`, `${service} is already running.`] }
  if (action !== 'start' && !running) return { state, ok: false, message: [`${service} zaten durmuş.`, `${service} is already stopped.`] }
  const next = { ...state, running: { ...state.running, [service]: action !== 'stop' } }
  return {
    state: record(next, who, 'OK', [`${name}, ${service} servisini ${past[action][0]}`, `${name} ${past[action][1]} ${service}`]),
    ok: true,
    message: [`${service} ${done[action][0]}`, `${service} ${done[action][1]}`],
  }
}

export function setAllowed(state: State, who: Exclude<Who, 'owner'>, action: Action, service: ServiceId, on: boolean): State {
  const member = state.members[who]
  const list = member.services[action].filter(id => id !== service)
  const next = { ...state, members: { ...state.members, [who]: { ...member, services: { ...member.services, [action]: on ? [...list, service] : list } } } }
  return record(next, 'owner', 'OK', [`Ada, ${first(who)} için “${actionNames[action][0]} · ${service}” iznini ${on ? 'açtı' : 'kapattı'}`, `Ada turned “${actionNames[action][1]} · ${service}” ${on ? 'on' : 'off'} for ${first(who)}`])
}

export function setPreset(state: State, who: Exclude<Who, 'owner'>, preset: Preset): State {
  const next = { ...state, members: { ...state.members, [who]: presetOf(preset) } }
  return record(next, 'owner', 'OK', [`Ada, ${first(who)} için ${preset === 'operator' ? 'Operatör' : 'İzleyici'} ön ayarını uyguladı`, `Ada applied the ${preset === 'operator' ? 'Operator' : 'Viewer'} preset to ${first(who)}`])
}

export function ackAlert(state: State, who: Who, id: number, to: 'acked' | 'resolved'): Result {
  if (!mayAck(state, who)) return { state, ok: false, code: 403, message: ['Uyarıları kapatma iznin yok.', 'You are not allowed to close alerts.'] }
  return { state: { ...state, alerts: state.alerts.map(alert => alert.id === id ? { ...alert, state: to } : alert) }, ok: true, message: to === 'acked' ? ['Uyarı onaylandı', 'Alert acknowledged'] : ['Uyarı çözüldü', 'Alert resolved'] }
}

export const verbs = ['status', 'logs', 'restart', 'start', 'stop', 'help', 'clear'] as const
export type Verb = (typeof verbs)[number]
/** Case and dotted/dotless i are ignored, so “Restart” and “RESTART” both work. */
const fold = (word: string) => word.replace(/[İIı]/g, 'i').toLowerCase()

/** The first word is the command and the rest names a service. This is not a shell. */
export function parse(line: string): { word: string; verb?: Verb; service: string } {
  const [word = '', ...rest] = line.trim().split(/\s+/)
  return { word, verb: verbs.find(verb => verb === fold(word)), service: fold(rest.join(' ')) }
}
