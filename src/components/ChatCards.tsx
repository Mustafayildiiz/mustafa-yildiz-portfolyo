import { useEffect, useId, useRef, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { mailTopics } from '../chatActions'
import type { GuestDraft, MailDraft } from '../chatActions'
import { noteMoods, text } from '../portfolio'
import type { Language } from '../portfolio'
import { glassTilt, magnetic } from './WorkspaceMotion'
import { NoteLinkFields, NoteLinkIcons } from './NoteLinkFields'
import { linksFromForm, type NoteLinks, type VisitorNote } from '../noteLinks'

type CardProps = { language: Language; icon: (name: string) => ReactNode }
export const chatButton = 'tactile magnetic inline-flex min-h-11 max-w-full items-center rounded-xl border border-line bg-tint px-3.5 text-sm font-semibold text-ink hover:bg-hover disabled:cursor-wait disabled:opacity-65'
export const chatPrimary = `${chatButton} !bg-ink !text-canvas`
const inputStyle = 'min-h-11 min-w-0 w-full rounded-xl border border-line bg-tint px-3 py-2.5 text-base placeholder:text-quiet md:text-sm'
const labelStyle = 'grid min-w-0 gap-1.5 text-sm font-medium'
const buttonContent = 'magnetic-content inline-flex items-center gap-2'

export function ActionSurface({ title, eyebrow, icon, children }: { title: string; eyebrow: string; icon: ReactNode; children: ReactNode }) {
  const id = useId()
  return <section {...glassTilt} data-chat-card aria-labelledby={id} className="action-arrival glass tilt-card relative mt-3 max-w-156 rounded-2xl p-4 sm:p-5">
    <div className="relative mb-3 flex items-center gap-3 border-b border-line pb-3">
      <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-line bg-tint">{icon}</span>
      <div className="min-w-0"><p className="text-sm font-medium text-quiet">{eyebrow}</p><h3 id={id} className="text-base font-semibold tracking-tight">{title}</h3></div>
    </div>
    <div className="relative">{children}</div>
  </section>
}

function Receipt({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => { ref.current?.focus({ preventScroll: true }) }, [])
  return <div ref={ref} tabIndex={-1} className="action-receipt grid gap-3 rounded-xl">{children}</div>
}

export function GuestCard({ language, icon, seed, onSave, onGuestbook }: CardProps & { seed: GuestDraft; onSave: (name: string, message: string, links: NoteLinks) => Promise<void>; onGuestbook: ReactNode }) {
  const t = (tr: string, en: string) => text(language, [tr, en])
  const [draft, setDraft] = useState(seed)
  const [anonymous, setAnonymous] = useState(false)
  const [mood, setMood] = useState<number | null>(null)
  const starter = useRef('')
  const [stage, setStage] = useState<'edit' | 'saving' | 'done'>('edit')
  const [error, setError] = useState('')
  const [prefilled, setPrefilled] = useState(Boolean(seed.name || seed.message))
  useEffect(() => {
    if (!seed.name && !seed.message) return
    setDraft(current => ({ ...current, ...seed }))
    setPrefilled(true)
  }, [seed])
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (stage !== 'edit') return
    const name = anonymous ? t('Anonim', 'Anonymous') : draft.name?.trim()
    const message = draft.message?.trim()
    if (!name || !message) { setError(t('Adını ve mesajını kontrol et.', 'Check your name and message.')); return }
    setError(''); setStage('saving')
    try {
      await onSave(name, message, linksFromForm(new FormData(event.currentTarget)))
      setStage('done')
    } catch {
      setStage('edit')
      setError(t('Not gönderilemedi. Taslağın burada; tekrar deneyebilirsin.', 'The note could not be submitted. Your draft is still here; try again.'))
    }
  }
  return <ActionSurface title={t('Ziyaretçi notu', 'Guestbook note')} eyebrow={t('Sohbet içi işlem', 'Chat action')} icon={icon('note')}>
    {stage === 'done' ? <Receipt>
      <div role="status" className="space-y-2"><span className="inline-flex items-center gap-2 rounded-full border border-line bg-(--pending-bg) px-3 py-1 text-xs font-medium text-(--pending)">{icon('clock')}{t('Onay bekliyor', 'Awaiting approval')}</span><p className="text-sm leading-relaxed text-sub">{t("Notun iletildi. Mustafa'nın onayından sonra Yorum Bırak sayfasında yayınlanacak.", 'Your note was submitted. It will appear in the guestbook after Mustafa approves it.')}</p></div>
      {onGuestbook}
    </Receipt> : <form onSubmit={submit} aria-busy={stage === 'saving'} className="grid gap-3">
      {prefilled && <p role="status" className="rounded-xl border border-line bg-tint px-3 py-2 text-sm text-sub">{t('Sohbetten aldığım bilgileri ekledim. Düzenleyebilir veya onaylayabilirsin.', 'I filled in the details from chat. You can edit or confirm them.')}</p>}
      {!prefilled && <p className="text-sm text-sub">{t('Adını ve notunu sohbete yazabilir veya burada doldurabilirsin. Onaylamadan hiçbir şey gönderilmez.', 'Type your name and note in chat or fill them in here. Nothing is submitted until you confirm.')}</p>}
      <div className="grid gap-2 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
        <label className={labelStyle}>{t('Ad / Takma ad', 'Name / Nickname')}<input name="name" className={inputStyle} autoComplete="nickname" maxLength={50} value={anonymous ? t('Anonim', 'Anonymous') : draft.name ?? ''} onChange={event => setDraft({ ...draft, name: event.target.value })} disabled={anonymous || stage === 'saving'} required={!anonymous}/></label>
        <button {...magnetic} type="button" aria-pressed={anonymous} className={`${chatButton} w-fit aria-pressed:border-current`} onClick={() => setAnonymous(!anonymous)} disabled={stage === 'saving'}><span className={buttonContent}>{icon(anonymous ? 'check' : 'user')}{t('Anonim bırak', 'Post anonymously')}</span></button>
      </div>
      <div role="group" aria-label={t('Not başlangıçları', 'Note starters')} className="flex flex-wrap gap-1.5">
        {noteMoods.map((item, index) => <button key={item.label[0]} type="button" aria-pressed={index === mood} disabled={stage === 'saving'} className={`${chatButton} !rounded-full aria-pressed:border-current`} onClick={() => {
          const active = mood === index
          setMood(active ? null : index)
          if (!draft.message?.trim() || draft.message === starter.current) {
            starter.current = active ? '' : text(language, item.starter)
            setDraft({ ...draft, message: starter.current })
          }
        }}>{text(language, item.label)}</button>)}
      </div>
      <label className={labelStyle}>{t('Mesaj', 'Message')}<textarea name="message" className={`${inputStyle} resize-y`} rows={3} value={draft.message ?? ''} onChange={event => setDraft({ ...draft, message: event.target.value })} placeholder={t('Merhaba Mustafa…', 'Hi Mustafa…')} maxLength={350} required disabled={stage === 'saving'}/></label>
      <NoteLinkFields language={language} icon={icon} inputClass={inputStyle} disabled={stage === 'saving'}/>
      {error && <p role="alert" className="text-sm font-medium text-ink">{error}</p>}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3"><p className="text-sm text-sub">{t('Yayınlanmadan önce incelenir.', 'Reviewed before publishing.')}</p><button {...magnetic} className={chatPrimary} disabled={stage === 'saving'}><span className={buttonContent}>{stage === 'saving' ? t('Gönderiliyor…', 'Submitting…') : prefilled ? t('Onayla ve Gönder', 'Confirm and submit') : t('Notu gönder', 'Submit note')}{icon('up')}</span></button></div>
    </form>}
  </ActionSurface>
}

export function MailCard({ language, icon, topic, starterText, recipient, onPreview }: CardProps & { topic: number | null; starterText?: string; recipient: string; onPreview: (draft: MailDraft) => void }) {
  const t = (tr: string, en: string) => text(language, [tr, en])
  const [selected, setSelected] = useState(topic)
  const starter = useRef(starterText ?? (topic === null ? '' : text(language, mailTopics[topic].starter)))
  const [draft, setDraft] = useState<MailDraft>({ name: '', email: '', subject: topic === null ? '' : text(language, mailTopics[topic].label), message: starter.current })
  const form = useRef<HTMLFormElement>(null)
  const [error, setError] = useState('')
  function validate() {
    if (!form.current?.reportValidity()) return false
    if ([draft.name, draft.email, draft.subject, draft.message].some(value => !value.trim())) {
      setError(t('Lütfen tüm alanları doldur.', 'Please complete all fields.'))
      return false
    }
    setError('')
    return true
  }
  return <ActionSurface title={t('E-posta hazırla', 'Compose an email')} eyebrow={t('Sohbet içi işlem', 'Chat action')} icon={icon('mail')}>
    <form ref={form} onSubmit={event => { event.preventDefault(); if (validate()) onPreview(draft) }} className="grid gap-3">
      <p className="text-sm text-sub">{t('Alıcı', 'To')}: <span className="font-medium wrap-anywhere text-ink">{recipient}</span></p>
      <div role="group" aria-label={t('Konu önerileri', 'Subject suggestions')} className="flex flex-wrap gap-1.5">{mailTopics.map((item, index) => <button key={item.label[0]} type="button" aria-pressed={index === selected} className={`${chatButton} !rounded-full aria-pressed:border-current`} onClick={() => {
        setSelected(index)
        const message = !draft.message.trim() || draft.message === starter.current ? text(language, item.starter) : draft.message
        starter.current = text(language, item.starter)
        setDraft({ ...draft, subject: text(language, item.label), message })
      }}>{text(language, item.label)}</button>)}</div>
      <div className="grid gap-3 md:grid-cols-2">
        <label className={labelStyle}>{t('Gönderen adı', 'Your name')}<input className={inputStyle} name="name" autoComplete="name" maxLength={80} value={draft.name} onChange={event => setDraft({ ...draft, name: event.target.value })} required/></label>
        <label className={labelStyle}>{t('Gönderen e-postası', 'Your email')}<input className={inputStyle} name="email" type="email" autoComplete="email" maxLength={180} value={draft.email} onChange={event => setDraft({ ...draft, email: event.target.value })} required/></label>
      </div>
      <label className={labelStyle}>{t('Konu', 'Subject')}<input className={inputStyle} name="subject" maxLength={150} value={draft.subject} onChange={event => { setSelected(null); setDraft({ ...draft, subject: event.target.value }) }} required/></label>
      <label className={labelStyle}>{t('Mesaj', 'Message')}<textarea className={`${inputStyle} resize-y`} name="message" rows={4} maxLength={1800} value={draft.message} onChange={event => setDraft({ ...draft, message: event.target.value })} required/></label>
      {error && <p role="alert" className="text-sm font-medium text-ink">{error}</p>}
      <div className="flex flex-wrap items-center gap-2 border-t border-line pt-3">
        <button {...magnetic} className={chatPrimary} type="submit"><span className={buttonContent}>{t('Taslağı gözden geçir', 'Review draft')}{icon('up')}</span></button>
      </div>
      <p className="text-sm text-sub">{t('Taslak, e-posta uygulamanda açılır; göndermeden önce son kez kontrol edebilirsin.', 'The draft opens in your email app, so you can check it once more before sending.')}</p>
    </form>
  </ActionSurface>
}

/** The latest approved visitor notes. `onWrite` opens the note form as the next answer. */
export function VisitorNotesCard({ language, icon, onWrite, allNotes }: CardProps & { onWrite: () => void; allNotes: ReactNode }) {
  const t = (tr: string, en: string) => text(language, [tr, en])
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading')
  const [notes, setNotes] = useState<VisitorNote[]>([])
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    const abort = new AbortController()
    setState('loading')
    void fetch('/guestbook-data', { signal: abort.signal, cache: 'no-store' })
      .then(async response => {
        if (!response.ok) throw new Error('unavailable')
        const result: { notes: VisitorNote[] } = await response.json()
        if (!abort.signal.aborted) { setNotes(result.notes); setState('ready') }
      })
      .catch(() => { if (!abort.signal.aborted) setState('error') })
    return () => abort.abort()
  }, [attempt])
  const shown = notes.slice(0, 5)
  const date = new Intl.DateTimeFormat(language === 'tr' ? 'tr-TR' : 'en-US', { dateStyle: 'medium' })
  return <ActionSurface title={t('Ziyaretçi yorumları', 'Visitor comments')} eyebrow={state === 'ready' && notes.length ? t(`${notes.length} yorum`, `${notes.length} ${notes.length === 1 ? 'comment' : 'comments'}`) : t('Portfolyodan', 'From the portfolio')} icon={icon('note')}>
    <div aria-busy={state === 'loading'}>
      {state === 'loading' && <p role="status" className="text-sm text-sub">{t('Yorumlar yükleniyor…', 'Loading comments…')}</p>}
      {state === 'error' && <div className="flex flex-wrap items-center gap-3 text-sm text-sub"><p>{t('Yorumlar yüklenemedi.', 'Comments could not be loaded.')}</p><button type="button" className={chatButton} onClick={() => setAttempt(value => value + 1)}>{t('Tekrar dene', 'Try again')}</button></div>}
      {state === 'ready' && !notes.length && <p className="text-sm leading-relaxed text-sub">{t('Henüz yayınlanmış yorum yok. İlkini sen bırakabilirsin.', 'No published comments yet. You can leave the first one.')}</p>}
      {!!shown.length && <ul className="divide-y divide-(--line)">{shown.map(note => <li key={note.id} className="py-3 first:pt-0">
        <div className="flex min-h-9 items-center gap-2"><h4 className="min-w-0 text-sm font-semibold wrap-anywhere">{note.name}</h4><time dateTime={note.createdAt} className="shrink-0 text-sm text-quiet">{date.format(new Date(note.createdAt))}</time><span className="ml-auto shrink-0"><NoteLinkIcons links={note.links} name={note.name} icon={icon}/></span></div>
        <p className="text-sm leading-relaxed wrap-anywhere whitespace-pre-wrap text-sub">{language === 'en' ? note.messageEn ?? note.message : note.message}</p>
      </li>)}</ul>}
    </div>
    <div className="mt-3 flex flex-wrap gap-2 border-t border-line pt-4">
      <button {...magnetic} type="button" className={chatPrimary} onClick={onWrite}><span className={buttonContent}>{icon('note')}{t('Yorum bırak', 'Leave a comment')}</span></button>
      {notes.length > shown.length && allNotes}
    </div>
  </ActionSurface>
}
