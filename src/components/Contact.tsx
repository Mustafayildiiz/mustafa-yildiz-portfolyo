import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { mailTopics } from '../chatActions'
import { contactEmail, social, text } from '../portfolio'
import type { Language, Social } from '../portfolio'
import { chatButton, chatPrimary } from './ChatCards'

type ContactProps = {
  language: Language
  icon: (name: string) => ReactNode
  /** Key of the last copied value, for the “copied” state. */
  copied: string
  onCopy: (value: string, key: string) => void
  renderProfile: (item: Social, className: string, children: ReactNode) => ReactNode
}

export function ContactPage({ language, icon, copied, onCopy, renderProfile }: ContactProps) {
  const t = (tr: string, en: string) => language === 'tr' ? tr : en
  return <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 @min-[820px]:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
    <Letter language={language} icon={icon} copied={copied} onCopy={onCopy}/>
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      <LocalTime language={language}/>
      <section aria-labelledby="contact-profiles" className="glass rounded-3xl p-5 sm:p-6">
        <h2 id="contact-profiles" className="text-lg font-semibold tracking-tight">{t('Başka nerelerdeyim', 'Where else to find me')}</h2>
        <ul className="mt-2 divide-y divide-(--line)">
          {social.map(item => <li key={item.name} className="flex min-w-0 items-center gap-1 py-1.5">
            <div className="min-w-0 flex-1">{renderProfile(item, 'tactile group inline-flex min-h-12 w-full items-center rounded-xl px-1 text-left hover:bg-hover [&>span:last-child]:w-full', <>
              <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-line bg-tint">{icon(item.icon)}</span>
              <span className="min-w-0 flex-1"><span className="block text-sm font-semibold">{item.name}</span><span className="block truncate text-sm text-sub">@{item.handle}</span></span>
              <span className="text-quiet">{icon('eye')}</span>
            </>)}</div>
            <button type="button" onClick={() => onCopy(item.url, item.name)} title={copied === item.name ? t('Kopyalandı', 'Copied') : t('Bağlantıyı kopyala', 'Copy link')} aria-label={`${item.name} · ${copied === item.name ? t('Kopyalandı', 'Copied') : t('Bağlantıyı kopyala', 'Copy link')}`} className="tactile grid size-11 shrink-0 place-items-center rounded-xl text-sub hover:bg-hover hover:text-ink">{icon(copied === item.name ? 'check' : 'copy')}</button>
          </li>)}
        </ul>
      </section>
    </div>
  </div>
}

/** A letter addressed to Mustafa. Nothing is sent from the site: it opens as a draft in the visitor's own mail app. */
function Letter({ language, icon, copied, onCopy }: Omit<ContactProps, 'renderProfile'>) {
  const t = (tr: string, en: string) => language === 'tr' ? tr : en
  const [topic, setTopic] = useState<number | null>(null)
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')
  const starter = useRef('')
  const body = useRef<HTMLTextAreaElement>(null)
  function choose(index: number) {
    const item = mailTopics[index]
    setTopic(index)
    // “Other” leaves the subject to the visitor.
    setSubject(index === mailTopics.length - 1 ? '' : text(language, item.label))
    // Replace only an empty message or an untouched starter, never the visitor's own words.
    if (!message.trim() || message === starter.current) { starter.current = text(language, item.starter); setMessage(starter.current) }
    body.current?.focus({ preventScroll: true })
  }
  const mailHref = `mailto:${contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`
  const gmailHref = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(contactEmail)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`
  const row = 'flex min-h-13 items-center gap-3 border-b border-line px-5 sm:px-6'
  const rowLabel = 'w-12 shrink-0 text-sm text-quiet'
  return <section aria-labelledby="contact-letter" className="glass overflow-hidden rounded-3xl">
    <div className="px-5 pt-5 pb-4 sm:px-6 sm:pt-6">
      <h2 id="contact-letter" className="text-xl font-semibold tracking-tight">{t('Bana yaz', 'Write to me')}</h2>
      <div role="group" aria-label={t('Konu seç', 'Choose a topic')} className="mt-4 flex flex-wrap gap-1.5">{mailTopics.map((item, index) => <button key={item.label[1]} type="button" aria-pressed={index === topic} onClick={() => choose(index)} className={`tactile min-h-11 rounded-full border px-3.5 text-sm font-medium ${index === topic ? 'border-transparent bg-ink text-canvas' : 'border-line bg-tint text-sub hover:bg-hover hover:text-ink'}`}>{text(language, item.label)}</button>)}</div>
    </div>
    <div className="border-t border-line">
      <div className={row}><span className={rowLabel}>{t('Kime', 'To')}</span><span className="min-w-0 flex-1 text-[15px] font-medium wrap-anywhere">{contactEmail}</span>
        <button type="button" onClick={() => onCopy(contactEmail, 'mail')} className="tactile -mr-2 inline-flex min-h-11 shrink-0 items-center gap-2 rounded-xl px-2 text-sm font-medium text-sub hover:bg-hover hover:text-ink">{icon(copied === 'mail' ? 'check' : 'copy')}<span className="max-sm:sr-only">{copied === 'mail' ? t('Kopyalandı', 'Copied') : t('Adresi kopyala', 'Copy address')}</span></button></div>
      <label className={row}><span className={rowLabel}>{t('Konu', 'Subject')}</span><input value={subject} onChange={event => setSubject(event.target.value)} maxLength={150} placeholder={t('Ne hakkında?', 'What’s it about?')} className="min-h-11 min-w-0 flex-1 bg-transparent text-base font-medium placeholder:font-normal placeholder:text-quiet md:text-[15px]"/></label>
      <textarea ref={body} value={message} onChange={event => setMessage(event.target.value)} rows={9} maxLength={1800} aria-label={t('Mesaj', 'Message')} placeholder={t('Merhaba Mustafa…', 'Hi Mustafa…')} className="block w-full resize-y bg-transparent px-5 py-4 text-base leading-relaxed placeholder:text-quiet sm:px-6 md:text-[15px]"/>
    </div>
    <div className="border-t border-line px-5 py-4 sm:px-6">
      <div className="flex flex-wrap gap-2">
        <a href={mailHref} className={`${chatPrimary} gap-2`}>{icon('mail')}{t('Posta uygulamasında aç', 'Open in mail app')}</a>
        <a href={gmailHref} target="_blank" rel="noreferrer" className={`${chatButton} gap-2`}>{t('Gmail’de aç', 'Open in Gmail')}{icon('external')}</a>
      </div>
      <p className="mt-3 text-sm leading-relaxed text-sub">{t('Mesajın taslak olarak açılır, göndermeden önce son kez bakabilirsin.', 'Your message opens as a draft, so you can look it over before sending.')}</p>
    </div>
  </section>
}

/** Mustafa's local time on a strip of the day, with the difference from the visitor's clock. */
function LocalTime({ language }: { language: Language }) {
  const t = (tr: string, en: string) => language === 'tr' ? tr : en
  const [now, setNow] = useState<Date | null>(null)
  useEffect(() => {
    const tick = () => setNow(new Date())
    tick()
    const id = window.setInterval(tick, 10_000)
    return () => window.clearInterval(id)
  }, [])
  const clock = now ? new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: 'Europe/Istanbul' }).format(now) : '--:--'
  const [hours, minutes] = clock.split(':').map(Number)
  const day = now && new Intl.DateTimeFormat(language === 'tr' ? 'tr-TR' : 'en-US', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Europe/Istanbul' }).format(now)
  // Türkiye is UTC+3 all year.
  const ahead = now ? (180 + now.getTimezoneOffset()) / 60 : 0
  const gap = Math.abs(ahead).toLocaleString(language === 'tr' ? 'tr-TR' : 'en-US')
  return <section aria-labelledby="contact-time" className="glass rounded-3xl p-5 sm:p-6">
    <h2 id="contact-time" className="text-lg font-semibold tracking-tight">{t('Türkiye’deyim', 'I’m in Türkiye')}</h2>
    <p className="mt-3 flex flex-wrap items-baseline gap-x-3"><time dateTime={now?.toISOString()} className="text-4xl font-semibold tracking-tight tabular-nums">{clock}</time><span className="text-sm text-sub">{day}</span></p>
    <div aria-hidden="true" className="relative mt-4 h-2.5 rounded-full bg-[linear-gradient(90deg,#1d2a4d_0%,#1d2a4d_20%,#e59a5c_28%,#8ec5ee_38%,#8ec5ee_68%,#e0804f_79%,#1d2a4d_88%,#1d2a4d_100%)]">
      {now && <span className="absolute top-1/2 size-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white bg-[#1d2a4d] shadow-[0_1px_6px_#0006]" style={{ left: `clamp(10px, ${((hours * 60 + minutes) / 1440) * 100}%, calc(100% - 10px))` }}/>}
    </div>
    <p className="mt-3 text-sm text-sub">UTC+3{now && ahead !== 0 && ` · ${ahead > 0 ? t(`senden ${gap} saat ileride`, `${gap} h ahead of you`) : t(`senden ${gap} saat geride`, `${gap} h behind you`)}`}</p>
  </section>
}
