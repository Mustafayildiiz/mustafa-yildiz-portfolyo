import { useState } from 'react'
import { text } from '../portfolio'
import type { Pair } from '../portfolio'
import { act, approverOf, chainOf, firstRecord, nextRole, people, risks, roles } from './muhurdarRules'
import type { Action, PersonId, Record_, Risk, Status } from './muhurdarRules'
import AppFrame from './AppFrame'
import { bad, box, field, good, main as primary, small, warn } from './shared'
import type { DemoProps } from './shared'

const statuses: Record<Status, Pair> = {
  DRAFT: ['Taslak', 'Draft'], PENDING_APPROVAL: ['Onay bekliyor', 'Waiting for approval'], APPROVED: ['Onaylandı', 'Approved'], IN_PROGRESS: ['Uygulanıyor', 'In progress'],
  IMPLEMENTED: ['Uygulandı', 'Implemented'], CLOSED: ['Kapandı', 'Closed'], CANCELLED: ['İptal edildi', 'Cancelled'],
}
const line: readonly Status[] = ['DRAFT', 'PENDING_APPROVAL', 'APPROVED', 'IN_PROGRESS', 'IMPLEMENTED', 'CLOSED']
const checks: readonly Pair[] = [['Yedek alındı', 'Backup taken'], ['Bakım penceresi duyuruldu', 'Maintenance window announced'], ['Geri dönüş testi yapıldı', 'Rollback tested']]
const plan: Pair = ['Yükseltme başarısız olursa alınan yedekten geri dönülür, ardından doğrulama sorgusu çalıştırılır. Süre 30 dakika.', 'If the upgrade fails, restore the backup and run the verification query. It takes 30 minutes.']
const reasons: readonly Pair[] = [['Bakım penceresi yoğun saate denk geliyor.', 'The maintenance window falls in busy hours.'], ['Geri dönüş süresi çok uzun.', 'The rollback takes too long.']]
const initials = (name: string) => name.split(' ').map(part => part[0]).join('')

export default function MuhurdarDemo({ language, light, icon }: DemoProps) {
  const t = (tr: string, en: string) => language === 'tr' ? tr : en
  const [record, setRecord] = useState<Record_>(firstRecord)
  const [who, setWho] = useState<PersonId>('mehmet')
  const [message, setMessage] = useState<{ ok: boolean; text: Pair; edit: boolean } | null>(null)
  const [reason, setReason] = useState<string | null>(null)
  const [outcome, setOutcome] = useState<'SUCCESS' | 'FAILED_ROLLED_BACK'>('SUCCESS')
  const [note, setNote] = useState('')

  function run(action: Action) {
    const result = act(record, who, action)
    setRecord(result.record)
    if (result.message) setMessage({ ok: result.ok, text: result.message, edit: action.type === 'risk' || action.type === 'checklist' })
    else if (result.ok) setMessage(null)
    if (result.ok && action.type === 'reject') setReason(null)
    if (result.ok && action.type === 'finish') setNote('')
  }
  const choose = (id: PersonId) => { setWho(id); setMessage(null); setReason(null) }
  const restart = () => { setRecord(firstRecord); choose('mehmet'); setOutcome('SUCCESS'); setNote('') }

  const { status } = record
  const role = nextRole(record)
  const turn: PersonId | undefined = status === 'CLOSED' || status === 'CANCELLED' ? undefined : role ? approverOf(role) : 'mehmet'
  const at = line.indexOf(status)
  const requester = who === 'mehmet'
  const draft = status === 'DRAFT'
  const over = status === 'CLOSED' || status === 'CANCELLED'
  const tone = `status-${status.toLowerCase().replace('_', '-')}`

  const said = message && <p className={`flex gap-2.5 rounded-md border px-3 py-2.5 text-sm leading-relaxed ${message.ok ? good : bad}`}><span aria-hidden="true" className="mt-0.5">{icon(message.ok ? 'check' : 'close')}</span>{text(language, message.text)}</p>

  const place = requester ? 1 : 2
  const menu: readonly [string, Pair][] = [['grid', ['Panel', 'Dashboard']], ['file', ['Kayıtlarım', 'My records']], ['mail', ['Onay kutum', 'My approvals']], ['route', ['Vekâletlerim', 'My delegations']], ['clock', ['Denetim kayıtları', 'Audit log']]]
  const logo = <span className="flex items-center gap-2 text-lg font-semibold text-(--accent-ink)"><span aria-hidden="true" className="grid size-7 place-items-center rounded-full border-2 border-current text-xs font-bold">M</span>Mühürdar</span>

  return <AppFrame app="muhurdar" light={light} below={<button type="button" className={small} onClick={restart}>{t('Baştan başla', 'Start over')}</button>}
    header={<div className="flex min-h-14 items-center gap-3 border-b border-line bg-(--card) px-4"><span className="lg:w-[192px]">{logo}</span><span aria-hidden="true" className="hidden h-9 w-64 items-center gap-2 rounded-md border border-(--button-line) px-3 text-sm text-sub md:flex">{icon('search')}CHG-1042</span><span className="ml-auto flex min-w-0 items-center gap-2 text-sm"><span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full bg-(--accent-soft) text-xs font-semibold text-(--accent-ink)">{initials(people[who].name)}</span><span className="min-w-0"><span className="block truncate leading-tight font-semibold">{people[who].name}</span><span className="block text-xs leading-tight text-sub">{text(language, roles[people[who].role])}</span></span></span></div>}
    side={<ul aria-hidden="true" className="hidden content-start gap-0.5 border-r border-line bg-(--card) p-3 text-sm lg:grid">{menu.map(([glyph, name], i) => <li key={glyph} className={`flex min-h-10 items-center gap-2.5 rounded-md px-3 ${i === place ? 'bg-(--accent-soft) font-semibold text-(--accent-ink)' : 'text-sub'}`}>{icon(glyph)}{text(language, name)}{i === 2 && role && <span className="ml-auto rounded-full bg-(--accent) px-2 text-xs font-semibold text-(--on-accent)">1</span>}</li>)}</ul>}>
    <div className="grid gap-5">
    <div>
      <p className="mb-2 text-sm font-semibold">{t('Kimin yerine geçmek istersin?', 'Who do you want to be?')}</p>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(9.5rem,1fr))] gap-2">{(Object.keys(people) as PersonId[]).map(id => {
        const person = people[id], on = who === id
        return <button key={id} type="button" aria-pressed={on} onClick={() => choose(id)} className={`tactile relative flex min-h-14 min-w-0 items-center gap-2.5 rounded-md border px-2.5 py-2 text-left ${on ? 'border-(--accent) bg-hover' : 'border-line bg-tint hover:bg-hover'}`}>
          <span aria-hidden="true" className={`grid size-8 shrink-0 place-items-center rounded-full text-xs font-semibold ${on ? 'bg-(--accent) text-(--on-accent)' : 'bg-hover'}`}>{initials(person.name)}</span>
          <span className="min-w-0"><span className="block text-sm leading-snug font-medium">{person.name}</span><span className="block text-xs leading-snug text-sub">{text(language, roles[person.role])}</span></span>
          {turn === id && <span className="absolute -top-2 right-2 rounded-full border border-(--warn-line) bg-(--warn-bg) px-2 text-xs font-semibold text-(--warn-ink)">{t('sırada', 'next')}</span>}
        </button>
      })}</div>
    </div>

    <ol aria-label={t('Kaydın durumu', 'Record status')} className="grid grid-cols-6 gap-1.5">{line.map((item, i) => <li key={item} aria-current={item === status ? 'step' : undefined} className="min-w-0"><span aria-hidden="true" className={`block h-1.5 rounded-full ${i <= at ? 'bg-(--accent)' : 'bg-hover'}`}/><span className={`mt-1.5 text-xs leading-tight max-sm:sr-only sm:block ${item === status ? 'font-semibold' : 'text-sub'}`}>{text(language, statuses[item])}</span></li>)}</ol>

    <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
      <section aria-label={t('Kayıt', 'Record')} className={`${box} min-w-0 p-4 sm:p-5`}>
        <p className="font-mono text-xs text-sub">CHG-1042 · {t('revizyon', 'revision')} {record.revision}</p>
        <h3 className="mt-1 text-lg leading-snug font-semibold tracking-tight">{t('Ödeme servisi veritabanı sürüm yükseltmesi', 'Payment service database upgrade')}</h3>
        <div className="mt-2.5 flex flex-wrap items-center gap-2 text-sm"><span className={`rounded-[4px] border px-2.5 py-1 font-semibold ${tone}`}>{text(language, statuses[status])}</span><span className={`rounded-md border px-2.5 py-1 font-medium risk-${record.risk.toLowerCase()}`}>{t('Risk', 'Risk')}: {text(language, risks[record.risk])}</span><span className="text-sub">{t('taban', 'floor')}: {text(language, risks[record.floor])}</span></div>
        {record.rejection && draft && <p className={`mt-3 rounded-md border px-3 py-2 text-sm leading-relaxed ${bad}`}>{people[record.rejection.by].name}: {record.rejection.reason}</p>}

        <div className="mt-4 grid gap-4 border-t border-line pt-4">
          <div role="group" aria-label={t('Risk seviyesi', 'Risk level')}><p className="mb-2 text-sm font-semibold">{t('Risk', 'Risk')}</p><div className="flex flex-wrap gap-2">{(Object.keys(risks) as Risk[]).map(risk => <button key={risk} type="button" aria-pressed={record.risk === risk} className={`${small} ${record.risk === risk ? '!border-(--accent) !bg-hover' : 'text-sub'}`} onClick={() => run({ type: 'risk', value: risk })}>{text(language, risks[risk])}</button>)}</div></div>
          <div role="status" className="empty:hidden">{message?.edit && said}</div>
          <div><label htmlFor="muhurdar-plan" className="text-sm font-semibold">{t('Geri dönüş planı', 'Backout plan')}</label>
            {draft && requester
              ? <><textarea id="muhurdar-plan" rows={3} maxLength={240} className={`${field} mt-2`} placeholder={t('Değişiklik ters giderse ne yapılacak?', 'What happens if the change goes wrong?')} value={record.backout} onChange={event => run({ type: 'backout', value: event.target.value })}/>{!record.backout && <button type="button" className={`${small} mt-2`} onClick={() => run({ type: 'backout', value: text(language, plan) })}>{t('Örnek plan yaz', 'Fill in an example')}</button>}</>
              : <p id="muhurdar-plan" className="mt-1 text-sm leading-relaxed text-sub">{record.backout || t('Henüz yazılmadı.', 'Not written yet.')}</p>}
          </div>
          <fieldset><legend className="text-sm font-semibold">{t('Kontrol listesi', 'Checklist')}</legend>{checks.map((item, i) => <label key={item[1]} className="flex min-h-10 w-fit cursor-pointer items-center gap-2.5 text-sm"><input type="checkbox" className="size-4 accent-(--accent)" checked={record.checklist[i]} onChange={() => run({ type: 'checklist', index: i })}/>{text(language, item)}</label>)}</fieldset>
          {record.outcome && <div><p className="text-sm font-semibold">{t('Sonuç', 'Result')}: {record.outcome === 'SUCCESS' ? t('Başarılı', 'Successful') : t('Başarısız, geri alındı', 'Failed, rolled back')}</p><p className="mt-1 text-sm text-sub">{record.note}</p></div>}
        </div>
      </section>

      <div className={`grid min-w-0 gap-4 ${draft ? '' : 'max-lg:order-first'}`}>
        <section aria-label={t('Onay zaman çizelgesi', 'Approval timeline')} className={`${box} p-4`}>
          <h3 className="text-sm font-semibold">{t('Onay zaman çizelgesi', 'Approval timeline')}</h3>
          <ol className="mt-3">{chainOf(record).map((item, i, all) => {
            const approval = record.approvals[i], waiting = role === item
            return <li key={item} className="relative flex gap-3 pb-4 last:pb-0">
              {i < all.length - 1 && <span aria-hidden="true" className="absolute top-7 bottom-0 left-3.5 w-px bg-line"/>}
              <span aria-hidden="true" className={`grid size-7 shrink-0 place-items-center rounded-full border ${approval ? good : waiting ? warn : 'border-line'}`}>{icon(approval ? 'check' : waiting ? 'clock' : 'dots')}</span>
              <div className="min-w-0 text-sm"><p className="font-medium">{i + 1}. {text(language, roles[item])} · {people[approval?.by ?? approverOf(item)].name}</p><p className="text-sub">{approval ? approval.onBehalf ? t(`Onayladı, ${people[approval.onBehalf].name} vekili olarak`, `Approved on behalf of ${people[approval.onBehalf].name}`) : t('Onayladı', 'Approved') : waiting ? t('Karar bekleniyor', 'Waiting for a decision') : t('Sırası gelmedi', 'Not yet')}</p></div>
            </li>
          })}</ol>
          {record.delegate && <p className="mt-3 border-t border-line pt-3 text-sm text-sub">{t(`Vekâlet: ${people[record.delegate.from].name} → ${people[record.delegate.to].name}, 7 gün`, `Delegation: ${people[record.delegate.from].name} → ${people[record.delegate.to].name}, 7 days`)}</p>}
        </section>

        <section aria-label={t('İşlemler', 'Actions')} className={`${box} p-4`}>
          <h3 className="text-sm font-semibold">{t(`${people[who].name} olarak`, `As ${people[who].name}`)}</h3>
          {over
            ? <p className="mt-2 text-sm leading-relaxed text-sub">{status === 'CLOSED' ? t('Kayıt kapandı, yapılacak işlem kalmadı.', 'The record is closed; nothing is left to do.') : t('Kayıt iptal edildi.', 'The record was cancelled.')}</p>
            : <div className="mt-3 flex flex-wrap gap-2">
              {draft && <button type="button" className={primary} onClick={() => run({ type: 'submit' })}>{t('Onaya gönder', 'Send for approval')}</button>}
              {status === 'PENDING_APPROVAL' && <>
                <button type="button" className={primary} onClick={() => run({ type: 'approve' })}>{icon('check')}{t('Onayla', 'Approve')}</button>
                <button type="button" className={small} aria-expanded={reason !== null} onClick={() => setReason(reason === null ? '' : null)}>{icon('close')}{t('Reddet', 'Reject')}</button>
                <button type="button" className={small} onClick={() => run({ type: 'raise' })}>{icon('up')}{t('Riski yükselt', 'Raise the risk')}</button>
              </>}
              {(status === 'APPROVED' || status === 'PENDING_APPROVAL') && <button type="button" className={status === 'APPROVED' ? primary : small} onClick={() => run({ type: 'start' })}>{t('Uygulamaya başla', 'Start the change')}</button>}
              {(status === 'IN_PROGRESS' || status === 'IMPLEMENTED') && <button type="button" className={status === 'IMPLEMENTED' ? primary : small} onClick={() => run({ type: 'close' })}>{t('Kaydı kapat', 'Close the record')}</button>}
              {requester && <button type="button" className={small} onClick={() => run({ type: 'cancel' })}>{t('İptal et', 'Cancel')}</button>}
            </div>}
          {reason !== null && status === 'PENDING_APPROVAL' && <div className="mt-3 grid gap-2"><label htmlFor="muhurdar-reason" className="text-sm font-medium">{t('Ret gerekçesi', 'Reason')}</label><textarea id="muhurdar-reason" rows={2} maxLength={160} className={field} value={reason} onChange={event => setReason(event.target.value)}/><div className="flex flex-wrap gap-2">{reasons.map(item => <button key={item[1]} type="button" className={`${small} font-normal`} onClick={() => setReason(text(language, item))}>{text(language, item)}</button>)}</div><button type="button" className={`${primary} w-fit`} onClick={() => run({ type: 'reject', reason })}>{t('Gerekçeyle reddet', 'Reject with this reason')}</button></div>}
          {status === 'IN_PROGRESS' && requester && <div className="mt-4 grid gap-2 border-t border-line pt-4"><div role="group" aria-label={t('Sonuç', 'Result')} className="flex flex-wrap gap-2">{(['SUCCESS', 'FAILED_ROLLED_BACK'] as const).map(item => <button key={item} type="button" aria-pressed={outcome === item} className={`${small} ${outcome === item ? '!border-(--accent) !bg-hover' : 'text-sub'}`} onClick={() => setOutcome(item)}>{item === 'SUCCESS' ? t('Başarılı', 'Successful') : t('Başarısız, geri alındı', 'Failed, rolled back')}</button>)}</div><label htmlFor="muhurdar-note" className="text-sm font-medium">{t('Sonuç notu', 'Result note')}</label><textarea id="muhurdar-note" rows={2} maxLength={160} className={field} placeholder={t('Ne yapıldı, nasıl doğrulandı?', 'What was done and how was it checked?')} value={note} onChange={event => setNote(event.target.value)}/><button type="button" className={`${primary} w-fit`} onClick={() => run({ type: 'finish', outcome, note })}>{t('Sonucu kaydet', 'Save the result')}</button></div>}
          {!requester && !over && <div className="mt-4 border-t border-line pt-4"><p className="mb-2 text-sm font-medium">{t('Vekâlet ver', 'Delegate to')}</p><div className="flex flex-wrap gap-2">{(Object.keys(people) as PersonId[]).filter(id => id !== who && id !== 'mehmet').map(id => <button key={id} type="button" className={small} onClick={() => run({ type: 'delegate', to: id })}>{people[id].name}</button>)}</div></div>}
          <div role="status" className="mt-3 min-h-16">{!message?.edit && said}</div>
        </section>
      </div>
    </div>

    <section aria-label={t('Denetim kaydı', 'Audit log')} className={`${box} p-4`}>
      <div className="flex items-center justify-between gap-3"><h3 className="text-sm font-semibold">{t('Denetim kaydı', 'Audit log')}</h3><span className="text-sm text-sub">{t('Silinemez', 'Can’t be deleted')}</span></div>
      <ol tabIndex={0} aria-label={t('Denetim kaydı satırları', 'Audit log entries')} className="mt-2 max-h-72 divide-y divide-line overflow-y-auto">{[...record.log].reverse().map(entry => <li key={entry.id} className="grid gap-x-4 gap-y-0.5 py-2.5 text-sm sm:grid-cols-[10rem_minmax(0,1fr)]">
        <span className="font-mono text-xs leading-5 text-sub">{String(entry.id).padStart(2, '0')} {entry.code}</span>
        <div className="min-w-0"><p>{people[entry.by].name} · {text(language, entry.text)}</p>{entry.from && <p className="mt-1 flex flex-wrap items-center gap-1.5 font-mono text-xs"><span className={`rounded border px-1.5 py-0.5 ${bad}`}>− {entry.from}</span><span className={`rounded border px-1.5 py-0.5 ${good}`}>+ {entry.to}</span></p>}</div>
      </li>)}</ol>
    </section>
    </div>
  </AppFrame>
}
