import type { Pair } from '../portfolio'

/** İNÜ-SKOP's loan rules: who may decide what, and when. Dates are plain “YYYY-MM-DD” days. */
export type PersonId = 'elif' | 'ahmet' | 'selin' | 'can' | 'muzik'
export type Role = 'president' | 'advisor' | 'sks' | 'club'
export const people: Record<PersonId, { name: string; role: Role; title: Pair }> = {
  elif: { name: 'Elif Demir', role: 'president', title: ['Yazılım Topluluğu başkanı', 'Software Club president'] },
  ahmet: { name: 'Ahmet Yalçın', role: 'advisor', title: ['Danışman hoca', 'Faculty advisor'] },
  selin: { name: 'Selin Aksoy', role: 'sks', title: ['SKS yöneticisi', 'SKS manager'] },
  can: { name: 'Can Öztürk', role: 'sks', title: ['SKS yöneticisi', 'SKS manager'] },
  muzik: { name: 'Burak Şen', role: 'club', title: ['Müzik Topluluğu başkanı', 'Music Club president'] },
}
export type ItemId = 'projector' | 'mic'
export const items: Record<ItemId, { name: Pair; owner: Pair; sks: boolean; total: number; free: number }> = {
  projector: { name: ['Projeksiyon cihazı', 'Projector'], owner: ['SKS', 'SKS'], sks: true, total: 5, free: 3 },
  mic: { name: ['Kablosuz mikrofon', 'Wireless microphone'], owner: ['Müzik Topluluğu', 'Music Club'], sks: false, total: 4, free: 2 },
}
export const availability = (free: number, total: number): Pair => free === 0 ? ['Kullanımda', 'In use'] : free * 2 <= total ? ['Kısmen müsait', 'Partly available'] : ['Müsait', 'Available']

export type Status = 'none' | 'advisor' | 'unclaimed' | 'pending' | 'approved' | 'delivered' | 'returned' | 'rejected' | 'cancelled'
export type LogEntry = { id: number; day: string; by?: PersonId; text: Pair }
export type State = {
  today: string; status: Status
  item: ItemId; count: number; start: string; end: string
  owner?: PersonId; permanent: boolean; code?: string
  /** The receiver scanned the QR and waits for the QR's owner. */
  scan?: 'handover' | 'return'
  late: boolean; damaged?: string; reason?: { by: PersonId; text: string }
  log: readonly LogEntry[]
}
export type Action =
  | { type: 'request'; item: ItemId; count: number; start: string; end: string }
  | { type: 'approve' } | { type: 'claim' } | { type: 'decide'; permanent: boolean }
  | { type: 'reject'; reason: string } | { type: 'cancel'; reason: string }
  | { type: 'scan' } | { type: 'confirm'; damage?: { note: string; photo: boolean } } | { type: 'refuse'; reason: string }
  | { type: 'skip'; days: number }
export type Result = { state: State; ok: boolean; message: Pair }

export function addDays(day: string, days: number) {
  const date = new Date(`${day}T00:00:00Z`)
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}
export const daysBetween = (from: string, to: string) => Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 864e5)
const isDay = (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00Z`))

export const firstState: State = { today: '2026-12-22', status: 'none', item: 'projector', count: 1, start: '', end: '', owner: undefined, permanent: false, code: undefined, scan: undefined, late: false, damaged: undefined, reason: undefined, log: [] }
export const noticeDays = 15
const over: readonly Status[] = ['none', 'returned', 'rejected', 'cancelled']
export const isOpen = (state: State) => !over.includes(state.status) && !(state.permanent && state.status === 'delivered')

/** The one person who can move the request forward now; two when any SKS manager may claim it. */
export function turnOf(state: State): PersonId[] {
  if (!isOpen(state)) return state.status === 'delivered' ? [] : ['elif']
  if (state.status === 'advisor') return ['ahmet']
  if (state.status === 'unclaimed') return ['selin', 'can']
  if (state.status === 'pending' || state.scan) return state.owner ? [state.owner] : []
  return ['elif']
}

/** How many are free once this request is counted: lent ones are away, transferred ones are gone from the total too. */
export function stock(state: State, item: ItemId) {
  const { free, total } = items[item]
  if (state.item !== item || !['approved', 'delivered', 'returned'].includes(state.status)) return { free, total }
  if (state.permanent) return { free: free - state.count, total: total - state.count }
  return state.status === 'returned' ? { free, total } : { free: free - state.count, total }
}

/** Every button goes through here, so a refusal comes from the rule itself. */
export function act(state: State, by: PersonId, action: Action): Result {
  const { role } = people[by], sks = items[state.item].sks
  const no = (tr: string, en: string): Result => ({ state, ok: false, message: [tr, en] })
  const yes = (change: Partial<State>, text: Pair, message: Pair = text): Result => ({ ok: true, message, state: { ...state, ...change, log: [...state.log, { id: state.log.length + 1, day: state.today, by, text }] } })
  const decides = () => by === state.owner

  switch (action.type) {
    case 'request': {
      if (role !== 'president') return no('Talebi yalnızca topluluk başkanı açar.', 'Only the club president can open a request.')
      if (isOpen(state)) return no('Açık bir talep var; önce o sonuçlanmalı.', 'There is already an open request; it has to finish first.')
      const { free } = items[action.item]
      if (!isDay(action.start) || !isDay(action.end)) return no('Başlangıç ve bitiş tarihi seçilmeli.', 'Pick a start and an end date.')
      const ahead = daysBetween(state.today, action.start)
      if (ahead < noticeDays) return no(`Başlangıca ${Math.max(0, ahead)} gün var. Talep en az ${noticeDays} gün önceden açılmalı.`, `The start is ${Math.max(0, ahead)} days away. A request needs at least ${noticeDays} days.`)
      if (action.end < action.start) return no('Bitiş tarihi başlangıçtan önce olamaz.', 'The end date cannot be before the start.')
      if (!Number.isInteger(action.count) || action.count < 1 || action.count > free) return no(`En fazla ${free} adet istenebilir.`, `You can ask for up to ${free}.`)
      return yes({ ...firstState, today: state.today, log: state.log, status: 'advisor', item: action.item, count: action.count, start: action.start, end: action.end }, [`${action.count} adet ${items[action.item].name[0]} istendi`, `Requested ${action.count} × ${items[action.item].name[1]}`], ['Talep danışman hocaya gitti. Malzemenin sahibi henüz görmüyor.', 'The request went to the advisor. The owner cannot see it yet.'])
    }
    case 'approve':
      if (state.status !== 'advisor') return no('Danışman onayı bekleyen bir talep yok.', 'No request is waiting for the advisor.')
      if (role !== 'advisor') return no('İlk onayı talep eden topluluğun danışmanı verir.', 'The first approval comes from the club’s own advisor.')
      return sks
        ? yes({ status: 'unclaimed' }, ['Danışman onayladı', 'The advisor approved'], ['Onaylandı. Talep bütün SKS yöneticilerine düştü.', 'Approved. The request now shows up for every SKS manager.'])
        : yes({ status: 'pending', owner: 'muzik' }, ['Danışman onayladı', 'The advisor approved'], ['Onaylandı. Karar artık eşyanın sahibi olan toplulukta.', 'Approved. The club that owns the item decides now.'])
    case 'claim':
      if (state.status !== 'unclaimed') return no('Üstlenilmeyi bekleyen bir talep yok.', 'No request is waiting to be claimed.')
      if (role !== 'sks') return no('Talebi yalnızca bir SKS yöneticisi üstlenebilir.', 'Only an SKS manager can claim the request.')
      return yes({ status: 'pending', owner: by }, ['Talebi üstlendi', 'Claimed the request'], ['Talep artık senin; kararı yalnızca sen verebilirsin.', 'The request is yours; only you can decide it.'])
    case 'decide': {
      if (state.status !== 'pending') return no('Karar bekleyen bir talep yok.', 'No request is waiting for a decision.')
      if (!decides()) return no(sks ? 'Kararı yalnızca talebi üstlenen yönetici verir.' : 'Kararı eşyanın sahibi olan topluluk verir.', sks ? 'Only the manager who claimed it can decide.' : 'The club that owns the item decides.')
      const code = `SKOP-${state.item === 'projector' ? 'P' : 'M'}${state.start.slice(5).replace('-', '')}-${state.count}`
      return yes({ status: 'approved', permanent: action.permanent, code }, action.permanent ? ['Kalıcı devri onayladı', 'Approved a permanent transfer'] : ['Geçici ödüncü onayladı', 'Approved a temporary loan'], action.permanent ? ['Adetler Yazılım Topluluğu’na geçti. Tutanak ve QR kod hazır.', 'The items moved to the Software Club. The record and QR code are ready.'] : ['Tarihler takvimde ayrıldı. Tutanak ve QR kod hazır.', 'The dates are reserved. The record and QR code are ready.'])
    }
    case 'reject':
      if (state.status !== 'advisor' && state.status !== 'pending') return no('Reddedilecek bir talep yok.', 'There is no request to reject.')
      if (state.status === 'advisor' ? role !== 'advisor' : !decides()) return no('Bu aşamada karar sende değil.', 'The decision is not yours at this stage.')
      if (!action.reason.trim()) return no('Reddetmek için gerekçe yazılmalı.', 'A rejection needs a reason.')
      return yes({ status: 'rejected', reason: { by, text: action.reason.trim() } }, ['Talebi reddetti', 'Rejected the request'])
    case 'cancel':
      if (role !== 'president' || !['advisor', 'unclaimed', 'pending', 'approved'].includes(state.status)) return no('Bu talep şu anda iptal edilemez.', 'This request cannot be cancelled now.')
      if (!action.reason.trim()) return no('İptal için gerekçe yazılmalı.', 'Cancelling needs a reason.')
      return yes({ status: 'cancelled', scan: undefined, reason: { by, text: action.reason.trim() } }, ['Talebi iptal etti', 'Cancelled the request'])
    case 'scan':
      if (state.status !== 'approved' && (state.status !== 'delivered' || state.permanent)) return no('Okutulacak bir QR kod yok.', 'There is no QR code to scan.')
      if (by === state.owner) return no('QR kod sende; karşı taraf okutmalı.', 'The QR code is yours; the other side has to scan it.')
      if (role !== 'president') return no('QR kodu eşyayı alan topluluk okutur.', 'The club receiving the item scans the code.')
      if (state.scan) return no('İstek zaten gönderildi, onay bekleniyor.', 'The request was already sent and is waiting.')
      return state.status === 'approved'
        ? yes({ scan: 'handover' }, ['QR’ı okuttu, teslim istedi', 'Scanned the QR and asked for the handover'], ['Teslim isteği gitti. QR sahibi onaylayınca eşya sende sayılır.', 'The handover request was sent. It counts once the QR’s owner approves.'])
        : yes({ scan: 'return' }, ['Aynı QR’ı okuttu, iade istedi', 'Scanned the same QR to return it'], ['İade isteği gitti. QR sahibi eşyayı görüp onaylayacak.', 'The return request was sent. The QR’s owner checks the item and approves.'])
    case 'confirm': {
      if (!state.scan) return no('Önce karşı taraf QR kodu okutmalı.', 'The other side has to scan the QR first.')
      if (!decides()) return no('Onayı yalnızca QR kodun sahibi verir.', 'Only the owner of the QR code can approve.')
      if (state.scan === 'handover') return yes({ status: 'delivered', scan: undefined }, ['Teslimi onayladı', 'Approved the handover'], state.permanent ? ['Teslim tamam. Kalıcı devirde iade yok, işlem bitti.', 'Handed over. A permanent transfer has no return, so this is done.'] : ['Teslim tamam. İki onay da dijital imza olarak saklandı.', 'Handed over. Both approvals are kept as digital signatures.'])
      if (action.damage && (!action.damage.note.trim() || !action.damage.photo)) return no('Hasarlı iadede not ve fotoğraf zorunlu.', 'A damaged return needs a note and a photo.')
      return yes({ status: 'returned', scan: undefined, damaged: action.damage?.note.trim() }, action.damage ? ['Hasarlı iadeyi kaydetti', 'Recorded a damaged return'] : ['İadeyi onayladı', 'Approved the return'], action.damage ? ['İade, hasar notuyla birlikte kapandı.', 'The return is closed with the damage note.'] : ['İade tamam, eşya yeniden havuzda.', 'Returned; the item is back in the pool.'])
    }
    case 'refuse':
      if (!state.scan || !decides()) return no('Geri çevrilecek bir istek yok.', 'There is no request to turn down.')
      if (!action.reason.trim()) return no('Geri çevirmek için gerekçe yazılmalı.', 'Turning it down needs a reason.')
      return yes({ scan: undefined, reason: { by, text: action.reason.trim() } }, state.scan === 'handover' ? ['Teslim isteğini geri çevirdi', 'Turned down the handover'] : ['İade isteğini geri çevirdi', 'Turned down the return'])
    case 'skip': {
      const today = addDays(state.today, Math.max(0, action.days))
      const late = state.status === 'delivered' && !state.permanent && today > state.end
      if (!late || state.late) return { ok: true, state: { ...state, today }, message: [`${action.days} gün geçti.`, `${action.days} days went by.`] }
      // Written once, however many days pass.
      return { ok: false, message: ['İade tarihi geçti. Gecikme kayda işlendi, iki tarafa da uyarı gitti.', 'The return date has passed. The delay is on record and both sides were warned.'], state: { ...state, today, late: true, log: [...state.log, { id: state.log.length + 1, day: today, text: ['Gecikme kayda işlendi, uyarı gönderildi', 'Delay recorded, warning sent'] }] } }
    }
  }
}
