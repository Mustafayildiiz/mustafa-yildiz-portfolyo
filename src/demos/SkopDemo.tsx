import { useState } from 'react'
import { text } from '../portfolio'
import type { Pair } from '../portfolio'
import { act, addDays, availability, daysBetween, firstState, isOpen, items, people, stock, turnOf } from './skopRules'
import type { Action, ItemId, PersonId, State, Status } from './skopRules'
import AppFrame from './AppFrame'
import { bad, box, field, good, main as primary, small, warn } from './shared'
import type { DemoProps } from './shared'

const names: Record<Status, Pair> = {
  none: ['Talep yok', 'No request'], advisor: ['Danışman onayında', 'With the advisor'], unclaimed: ['Üstlenilmeyi bekliyor', 'Waiting to be claimed'], pending: ['Karar bekliyor', 'Waiting for a decision'], approved: ['Onaylandı', 'Approved'],
  delivered: ['Teslim edildi', 'Handed over'], returned: ['İade edildi', 'Returned'], rejected: ['Reddedildi', 'Rejected'], cancelled: ['İptal edildi', 'Cancelled'],
}
const reasons: readonly Pair[] = [['Tarih sınav haftasına denk geliyor.', 'The dates fall in exam week.'], ['Aynı gün başka bir etkinlik için ayrıldı.', 'It is reserved for another event that day.']]
const initials = (name: string) => name.split(' ').map(part => part[0]).join('')

/** A drawing that looks like a QR code; it only belongs to this example. */
function Qr({ code, label }: { code: string; label: string }) {
  const size = 21, corner = (x: number, y: number) => ([[0, 0], [14, 0], [0, 14]] as const).find(([a, b]) => x >= a && x < a + 7 && y >= b && y < b + 7)
  let seed = [...code].reduce((all, letter) => (all * 31 + letter.charCodeAt(0)) >>> 0, 7)
  const cells: string[] = []
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    seed = (seed * 1664525 + 1013904223) >>> 0
    const at = corner(x, y)
    if (at) { const a = x - at[0], b = y - at[1]; if (a === 0 || a === 6 || b === 0 || b === 6 || (a > 1 && a < 5 && b > 1 && b < 5)) cells.push(`M${x} ${y}h1v1h-1z`); continue }
    if (x < 8 && (y < 8 || y > 12) || x > 12 && y < 8) continue
    if (seed >>> 28 > 7) cells.push(`M${x} ${y}h1v1h-1z`)
  }
  return <svg role="img" aria-label={label} viewBox="-2 -2 25 25" className="size-32 shrink-0 rounded-lg bg-white" shapeRendering="crispEdges"><path d={cells.join('')} fill="#0b2c33"/></svg>
}

const photos: Record<ItemId, string> = { projector: '/projects/inu-skop/projeksiyon.webp', mic: '/projects/inu-skop/mikrofon.webp' }
const menu: readonly [string, Pair][] = [['grid', ['Genel Bakış', 'Overview']], ['layers', ['Ortak Envanter Havuzu', 'Shared inventory']], ['route', ['Ödünç ve Malzeme Talepleri', 'Loan requests']], ['target', ['Zimmet ve QR İşlemleri', 'Handover and QR']], ['receipt', ['Harcama Talepleri', 'Expense requests']], ['briefcase', ['Topluluklar', 'Clubs']]]

export default function SkopDemo({ language, light, icon }: DemoProps) {
  const t = (tr: string, en: string) => language === 'tr' ? tr : en
  const [state, setState] = useState<State>(firstState)
  const [who, setWho] = useState<PersonId>('elif')
  const [message, setMessage] = useState<{ ok: boolean; text: Pair } | null>(null)
  const [draft, setDraft] = useState({ item: 'projector' as ItemId, count: 1, start: addDays(firstState.today, 7), end: addDays(firstState.today, 9) })
  const [asking, setAsking] = useState<'reject' | 'cancel' | 'refuse' | null>(null)
  const [reason, setReason] = useState('')
  const [permanent, setPermanent] = useState(false)
  const [sure, setSure] = useState(false)
  const [damage, setDamage] = useState({ on: false, note: '', photo: false })
  const day = (value: string) => value ? new Intl.DateTimeFormat(language === 'tr' ? 'tr-TR' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${value}T00:00:00Z`)) : '–'

  function run(action: Action) {
    const result = act(state, who, action)
    setState(result.state); setMessage({ ok: result.ok, text: result.message })
    if (!result.ok) return
    setAsking(null); setReason(''); setSure(false)
    if (action.type !== 'skip') setDamage({ on: false, note: '', photo: false })
  }
  const choose = (id: PersonId) => { setWho(id); setMessage(null); setAsking(null); setReason(''); setSure(false) }
  const restart = () => { setState(firstState); choose('elif'); setDraft({ item: 'projector', count: 1, start: addDays(firstState.today, 7), end: addDays(firstState.today, 9) }); setPermanent(false); setDamage({ on: false, note: '', photo: false }) }

  const { status, scan } = state, item = items[state.item], role = people[who].role
  const open = isOpen(state), turn = turnOf(state), mine = who === state.owner
  const sks = open || status === 'delivered' || status === 'returned' ? item.sks : items[draft.item].sks
  const line: readonly Status[] = ['advisor', ...(sks ? ['unclaimed' as const] : []), 'pending', 'approved', 'delivered', ...(state.permanent ? [] : ['returned' as const])]
  const at = line.indexOf(status)
  const visible: readonly PersonId[] = sks ? ['elif', 'ahmet', 'selin', 'can'] : ['elif', 'ahmet', 'muzik']
  const hidden = status === 'advisor' && (role === 'sks' || role === 'club')
  const left = state.end ? daysBetween(state.today, state.end) : 0
  const tone = status === 'rejected' || status === 'cancelled' || state.late && status === 'delivered' ? bad : ['approved', 'delivered', 'returned'].includes(status) ? good : status === 'none' ? 'border-line bg-tint' : warn
  const askFor = (kind: 'reject' | 'cancel' | 'refuse', label: string) => <button type="button" className={small} aria-expanded={asking === kind} onClick={() => { setAsking(asking === kind ? null : kind); setReason('') }}>{icon('close')}{label}</button>
  const waitText: Pair = !open ? ['Bekleyen bir iş yok.', 'Nothing is waiting.'] : [`Sırada ${turn.map(id => people[id].name).join(' ya da ')} var.`, `Next: ${turn.map(id => people[id].name).join(' or ')}.`]

  /** The app's status pill: a colored dot before the text. */
  const pill = 'inline-flex w-fit items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold before:size-1.5 before:rounded-full before:bg-current'
  const place = ['approved', 'delivered', 'returned'].includes(status) ? 3 : open || role !== 'president' ? 2 : 1
  const logo = <span className="flex items-center gap-2.5"><span aria-hidden="true" className="grid size-9 place-items-center rounded-lg border border-white/70 text-xs font-bold">İS</span><span className="text-sm leading-tight font-bold">İNÜ-SKOP<span className="block text-xs font-normal">İnönü Üniversitesi</span></span></span>

  return <AppFrame app="skop" light={light} below={<button type="button" className={small} onClick={restart}>{t('Baştan başla', 'Start over')}</button>}
    header={<div className="bg-(--accent) px-4 py-3 text-(--on-accent) lg:hidden">{logo}</div>}
    side={<div aria-hidden="true" className="hidden bg-(--accent) text-(--on-accent) lg:block"><div className="p-4">{logo}</div><p className="px-4 pt-1 text-xs">{t('ÇALIŞMA ALANI', 'WORKSPACE')}</p><p className="px-4 pt-0.5 pb-3 text-sm font-bold">{text(language, people[who].title)}</p><ul className="text-sm">{menu.map(([glyph, name], i) => <li key={glyph} className={`flex min-h-11 items-center gap-2.5 px-4 py-1.5 leading-snug ${i === place ? 'bg-white/18 font-semibold' : ''}`}>{icon(glyph)}{text(language, name)}</li>)}</ul></div>}>
    <div className="grid gap-5">
    <div className="-mx-4 -mt-4 flex min-h-14 items-center gap-3 border-b border-line bg-(--card) px-4 py-2 sm:-mx-5 sm:-mt-5 sm:px-5"><h3 className="mr-auto text-lg font-semibold">{text(language, menu[place][1])}</h3><span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-lg bg-(--accent-soft) text-xs font-bold text-(--accent-ink)">{initials(people[who].name)}</span><span className="text-sm leading-tight font-semibold max-sm:hidden">{people[who].name}<span className="block text-xs font-normal text-sub">{text(language, people[who].title)}</span></span></div>
    <div>
      <p className="mb-2 text-sm font-semibold">{t('Kimin yerine geçmek istersin?', 'Who do you want to be?')}</p>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(9.5rem,1fr))] gap-2">{visible.map(id => { const person = people[id], on = who === id
        return <button key={id} type="button" aria-pressed={on} onClick={() => choose(id)} className={`tactile relative flex min-h-14 min-w-0 items-center gap-2.5 rounded-lg border px-2.5 py-2 text-left ${on ? 'border-(--accent) bg-hover' : 'border-line bg-tint hover:bg-hover'}`}>
          <span aria-hidden="true" className={`grid size-8 shrink-0 place-items-center rounded-full text-xs font-semibold ${on ? 'bg-(--accent) text-(--on-accent)' : 'bg-hover'}`}>{initials(person.name)}</span>
          <span className="min-w-0"><span className="block text-sm leading-snug font-medium">{person.name}</span><span className="block text-xs leading-snug text-sub">{text(language, person.title)}</span></span>
          {turn.includes(id) && <span className="absolute -top-2 right-2 rounded-full border border-(--warn-line) bg-(--warn-bg) px-2 text-xs font-semibold text-(--warn-ink)">{t('sırada', 'next')}</span>}
        </button> })}</div>
    </div>

    <ol aria-label={t('Talebin durumu', 'Request status')} className="grid auto-cols-fr grid-flow-col gap-1.5">{line.map((step, i) => <li key={step} aria-current={step === status ? 'step' : undefined} className="min-w-0"><span aria-hidden="true" className={`block h-1.5 rounded-full ${i <= at ? 'bg-(--accent)' : 'bg-hover'}`}/><span className={`mt-1.5 text-xs leading-tight max-sm:sr-only sm:block ${step === status ? 'font-semibold' : 'text-sub'}`}>{text(language, names[step])}</span></li>)}</ol>

    <div className={`${box} flex flex-wrap items-center gap-x-4 gap-y-2.5 px-4 py-3`}>
      <p className="mr-auto text-sm"><span className="text-sub">{t('Bugün', 'Today')}: </span><span className="font-semibold">{day(state.today)}</span></p>
      <div className="flex flex-wrap gap-2"><button type="button" className={small} onClick={() => run({ type: 'skip', days: 1 })}>{t('1 gün ilerlet', 'Skip 1 day')}</button><button type="button" className={small} onClick={() => run({ type: 'skip', days: 7 })}>{t('1 hafta ilerlet', 'Skip 1 week')}</button>
        {status === 'approved' && state.start > state.today && <button type="button" className={small} onClick={() => run({ type: 'skip', days: daysBetween(state.today, state.start) })}>{t('Teslim gününe git', 'Go to the handover day')}</button>}
        {status === 'delivered' && !state.permanent && left >= 0 && <button type="button" className={small} onClick={() => run({ type: 'skip', days: left + 1 })}>{t('İade gününü kaçır', 'Miss the return date')}</button>}</div>
    </div>

    <div role="status" className="empty:hidden">{message && <p className={`flex gap-2.5 rounded-lg border px-3 py-2.5 text-sm leading-relaxed ${message.ok ? good : bad}`}><span aria-hidden="true" className="mt-0.5">{icon(message.ok ? 'check' : 'close')}</span>{text(language, message.text)}</p>}</div>

    <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
      <section aria-label={t(`${people[who].name} ekranı`, `${people[who].name}’s screen`)} className={`${box} min-w-0 p-4 sm:p-5`}>
        {!open && role === 'president' && <>
          {status !== 'none' && <p className={`mb-4 rounded-lg border px-3 py-2.5 text-sm leading-relaxed ${tone}`}><b className="font-semibold">{text(language, names[status])}.</b> {state.reason && ['rejected', 'cancelled'].includes(status) ? `${people[state.reason.by].name}: ${state.reason.text}` : state.damaged ? t(`Hasar notu: ${state.damaged}`, `Damage note: ${state.damaged}`) : state.permanent ? t('Eşya artık Yazılım Topluluğu’nun envanterinde.', 'The item now belongs to the Software Club.') : t('İşlem kapandı, geçmişi aşağıda.', 'This is closed; its history is below.')}</p>}
          <h4 className="text-lg font-semibold tracking-tight">{t('Ortak havuzdan iste', 'Request from the shared pool')}</h4>
          <div role="group" aria-label={t('Eşya', 'Item')} className="mt-3 grid gap-2 sm:grid-cols-2">{(Object.keys(items) as ItemId[]).map(id => { const { free, total } = stock(state, id); return <button key={id} type="button" aria-pressed={draft.item === id} onClick={() => setDraft(now => ({ ...now, item: id, count: 1 }))} className={`tactile rounded-[10px] border p-3.5 text-left text-sm ${draft.item === id ? 'border-(--accent) bg-(--accent-soft)' : 'border-line hover:bg-hover'}`}><img src={photos[id]} alt="" width={91} height={90} className="mx-auto mb-3 size-20 rounded-md object-cover"/><span className="block text-base font-semibold">{text(language, items[id].name)}</span><span className="block text-sub">{text(language, items[id].owner)} · {t(`${free} / ${total} müsait`, `${free} of ${total} free`)}</span><span className={`mt-2 ${pill} ${free * 2 > total ? good : free ? warn : bad}`}>{text(language, availability(free, total))}</span></button> })}</div>
          <form noValidate className="mt-4 grid gap-3 sm:grid-cols-[1fr_1fr_88px]" onSubmit={event => { event.preventDefault(); run({ type: 'request', ...draft }) }}>
            <label className="grid gap-1 text-sm font-medium">{t('Başlangıç', 'Start')}<input type="date" className={field} value={draft.start} onChange={event => setDraft(now => ({ ...now, start: event.target.value }))}/></label>
            <label className="grid gap-1 text-sm font-medium">{t('Bitiş', 'End')}<input type="date" className={field} value={draft.end} onChange={event => setDraft(now => ({ ...now, end: event.target.value }))}/></label>
            <label className="grid gap-1 text-sm font-medium">{t('Adet', 'Count')}<input type="number" inputMode="numeric" min={1} className={field} value={draft.count || ''} onChange={event => setDraft(now => ({ ...now, count: Number(event.target.value) }))}/></label>
            <div className="flex flex-wrap gap-2 sm:col-span-3"><button type="submit" className={primary}>{t('Talebi gönder', 'Send the request')}</button><button type="button" className={small} onClick={() => setDraft(now => ({ ...now, start: addDays(state.today, 15), end: addDays(state.today, 17) }))}>{t('En erken tarihi seç', 'Pick the earliest dates')}</button></div>
          </form>
          <p className="mt-3 text-sm leading-relaxed text-sub">{t('Talep, başlangıçtan en az 15 gün önce açılmalı.', 'A request has to be opened at least 15 days before the start.')}</p>
        </>}

        {(open || role !== 'president') && (status === 'none' || hidden
          ? <div className="grid min-h-44 place-content-center text-center"><p className="font-medium">{t('Sana düşen bir talep yok', 'No requests for you')}</p><p className="mt-1 max-w-80 text-sm leading-relaxed text-sub">{hidden ? t('Danışman onaylamadan talep malzemenin sahibine görünmez.', 'The owner cannot see a request until the advisor approves it.') : t('Önce Elif Demir ortak havuzdan bir eşya istemeli.', 'Elif Demir has to request an item first.')}</p></div>
          : <>
            <div className="flex flex-wrap items-center gap-2 text-sm"><span className={`${pill} ${tone}`}>{text(language, names[status])}</span>{state.late && <span className={`${pill} ${bad}`}>{t('Gecikti', 'Late')}</span>}{state.permanent && <span className={`${pill} bg-(--accent-soft) text-(--accent-ink)`}>{t('Kalıcı devir', 'Permanent transfer')}</span>}</div>
            <div className="mt-3 flex items-center gap-3"><img src={photos[state.item]} alt="" width={91} height={90} className="size-16 rounded-md border border-line object-cover"/><h4 className="text-lg font-semibold tracking-tight">{state.count} × {text(language, item.name)}</h4></div>
            <dl className="mt-3 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1.5 text-sm"><dt className="text-sub">{t('İsteyen', 'Requested by')}</dt><dd>{t('Yazılım Topluluğu', 'Software Club')}</dd><dt className="text-sub">{t('Sahibi', 'Owner')}</dt><dd>{text(language, item.owner)}</dd><dt className="text-sub">{t('Tarih', 'Dates')}</dt><dd>{day(state.start)} – {day(state.end)}</dd>{state.owner && <><dt className="text-sub">{t('Sorumlu', 'In charge')}</dt><dd>{people[state.owner].name}</dd></>}{state.damaged && <><dt className="text-sub">{t('Hasar', 'Damage')}</dt><dd>{state.damaged}</dd></>}</dl>
            {status === 'delivered' && !state.permanent && <p className={`mt-3 rounded-lg border px-3 py-2.5 text-sm ${state.late ? bad : 'border-line'}`}>{state.late ? t(`İade ${-left} gün gecikti.`, `The return is ${-left} days late.`) : left ? t(`İadeye ${left} gün var.`, `${left} days until the return.`) : t('İade günü bugün.', 'The return is due today.')}</p>}
            {state.code && ['approved', 'delivered'].includes(status) && <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-line pt-4">{mine
              ? <><Qr code={state.code} label={t('Örnek QR kod', 'Example QR code')}/><div className="min-w-40 flex-1 text-sm leading-relaxed"><p className="font-semibold">{t('Dijital tutanak', 'Digital record')}</p><p className="font-mono text-xs text-sub">{state.code}</p><p className="mt-1.5 text-sub">{t('Bu kodu yalnızca sen görürsün. Karşı taraf okutur, sen onaylarsın.', 'Only you can see this code. The other side scans it and you approve.')}</p></div></>
              : <p className="text-sm leading-relaxed text-sub">{t(`QR kod ${people[state.owner!].name} ekranında; yalnızca veren kişi görür.`, `The QR code is on ${people[state.owner!].name}’s screen; only the giver can see it.`)}</p>}</div>}
          </>)}
      </section>

      <div className="grid min-w-0 gap-4">
        {(open || role !== 'president') && status !== 'none' && <section aria-label={t('İşlemler', 'Actions')} className={`${box} p-4`}>
          <h3 className="text-sm font-semibold">{t(`${people[who].name} olarak`, `As ${people[who].name}`)}</h3>
          <div className="mt-3 grid gap-3">
            {status === 'advisor' && role === 'advisor' && <div className="flex flex-wrap gap-2"><button type="button" className={primary} onClick={() => run({ type: 'approve' })}>{icon('check')}{t('Onayla', 'Approve')}</button>{askFor('reject', t('Reddet', 'Reject'))}</div>}
            {status === 'unclaimed' && role === 'sks' && <button type="button" className={`${primary} w-fit`} onClick={() => run({ type: 'claim' })}>{t('Talebi üstlen', 'Claim the request')}</button>}
            {status === 'pending' && (role === 'sks' || role === 'club') && <>
              <div role="group" aria-label={t('Karar türü', 'Kind of decision')} className="grid gap-2">{[false, true].map(value => <button key={String(value)} type="button" aria-pressed={permanent === value} onClick={() => { setPermanent(value); setSure(false) }} className={`tactile rounded-lg border px-3 py-2.5 text-left text-sm ${permanent === value ? 'border-(--accent) bg-hover' : 'border-line hover:bg-hover'}`}><span className="block font-medium">{value ? t('Kalıcı devir', 'Permanent transfer') : t('Geçici ödünç', 'Temporary loan')}</span><span className="block text-sub">{value ? t('Adetler hemen karşı envantere geçer, iade olmaz.', 'The items move to the other club at once; no return.') : t('Tarihler ayrılır, eşya geri gelir.', 'The dates are reserved and the item comes back.')}</span></button>)}</div>
              {permanent && sure && <p className={`rounded-lg border px-3 py-2.5 text-sm ${warn}`}>{t('Kalıcı devir geri alınmaz. Emin misin?', 'A permanent transfer cannot be undone. Are you sure?')}</p>}
              <div className="flex flex-wrap gap-2"><button type="button" className={primary} onClick={() => permanent && !sure && mine ? setSure(true) : run({ type: 'decide', permanent })}>{icon('check')}{permanent && sure ? t('Evet, devret', 'Yes, transfer') : t('Onayla', 'Approve')}</button>{askFor('reject', t('Reddet', 'Reject'))}</div>
            </>}
            {role === 'president' && (status === 'approved' || status === 'delivered' && !state.permanent) && !scan && <button type="button" className={`${primary} w-fit`} onClick={() => run({ type: 'scan' })}>{icon('target')}{status === 'approved' ? t('QR’ı okut, teslim al', 'Scan the QR to receive') : t('Aynı QR’ı okut, iade et', 'Scan the same QR to return')}</button>}
            {scan && (role === 'sks' || role === 'club') && <>
              <p className="text-sm leading-relaxed">{scan === 'handover' ? t('Elif Demir kodu okuttu, teslim almak istiyor.', 'Elif Demir scanned the code to receive the item.') : t('Elif Demir kodu okuttu, eşyayı geri getirdi.', 'Elif Demir scanned the code and brought the item back.')}</p>
              {scan === 'return' && <div className="grid gap-2 text-sm"><label className="flex min-h-10 cursor-pointer items-center gap-2.5"><input type="checkbox" className="size-4 accent-(--accent)" checked={damage.on} onChange={event => setDamage(now => ({ ...now, on: event.target.checked }))}/>{t('Eşya hasarlı geldi', 'The item came back damaged')}</label>
                {damage.on && <><label className="grid gap-1 font-medium">{t('Hasar notu', 'Damage note')}<input className={field} maxLength={80} value={damage.note} placeholder={t('Ör. mercek çizik', 'E.g. scratched lens')} onChange={event => setDamage(now => ({ ...now, note: event.target.value }))}/></label><button type="button" aria-pressed={damage.photo} className={`${small} w-fit`} onClick={() => setDamage(now => ({ ...now, photo: !now.photo }))}>{icon(damage.photo ? 'check' : 'plus')}{damage.photo ? t('Örnek fotoğraf eklendi', 'Example photo added') : t('Örnek fotoğraf ekle', 'Add an example photo')}</button></>}</div>}
              <div className="flex flex-wrap gap-2"><button type="button" className={primary} onClick={() => run({ type: 'confirm', damage: scan === 'return' && damage.on ? { note: damage.note, photo: damage.photo } : undefined })}>{icon('check')}{scan === 'handover' ? t('Teslimi onayla', 'Approve the handover') : t('İadeyi onayla', 'Approve the return')}</button>{askFor('refuse', t('Geri çevir', 'Turn down'))}</div>
            </>}
            {role === 'president' && ['advisor', 'unclaimed', 'pending', 'approved'].includes(status) && <div>{askFor('cancel', t('Talebi iptal et', 'Cancel the request'))}</div>}
            {asking && <form className="grid gap-2" onSubmit={event => { event.preventDefault(); run({ type: asking, reason }) }}><label className="grid gap-1 text-sm font-medium">{t('Gerekçe', 'Reason')}<input className={field} maxLength={100} value={reason} onChange={event => setReason(event.target.value)}/></label><div className="flex flex-wrap gap-2">{reasons.map(item => <button key={item[1]} type="button" className="tactile min-h-9 rounded-full border border-line px-3 py-1 text-left text-sm text-sub hover:bg-hover hover:text-ink" onClick={() => setReason(text(language, item))}>{text(language, item)}</button>)}</div><button type="submit" className={`${small} w-fit`}>{t('Gerekçeyle gönder', 'Send with the reason')}</button></form>}
            {!turn.includes(who) && <p className="text-sm leading-relaxed text-sub">{text(language, waitText)}</p>}
          </div>
        </section>}
        <section aria-label={t('Denetim izi', 'Audit trail')} className={`${box} p-4`}>
          <h3 className="text-sm font-semibold">{t('Denetim izi', 'Audit trail')}</h3>
          {state.log.length ? <ol className="mt-2 grid max-h-64 gap-2.5 overflow-y-auto text-sm">{[...state.log].reverse().map(entry => <li key={entry.id}><span className="font-medium">{entry.by ? people[entry.by].name : t('Sistem', 'System')}</span> <span className="text-sub">· {day(entry.day)}</span><span className="block text-sub">{text(language, entry.text)}</span></li>)}</ol> : <p className="mt-2 text-sm text-sub">{t('Her onay ve teslim buraya yazılır.', 'Every approval and handover is written here.')}</p>}
        </section>
      </div>
    </div>
    </div>
  </AppFrame>
}
