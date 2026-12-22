'use client'

import { useCallback, useEffect, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { EMAIL_MAX, LINK_MAX, linkFields, linksFromForm, mailtoHref, type NoteLinks } from '@/noteLinks'
import { OWNER_KEY } from '@/visitTypes'
import VisitorLog from './VisitorLog'

type Note = { id: string; name: string; message: string; createdAt: string; status: 'pending' | 'approved'; links?: NoteLinks; editedAt?: string }
type Lists = { pending: Note[]; approved: Note[] }

const TOKEN_KEY = 'portfolio-admin-token'
const field = 'min-h-11 w-full rounded-xl border border-line bg-tint px-3.5 py-2 text-base sm:text-sm'
const button = 'tactile inline-flex min-h-10 items-center rounded-xl border border-line bg-tint px-3.5 text-sm font-semibold hover:bg-hover disabled:opacity-60'
const date = (value: string) => new Intl.DateTimeFormat('tr-TR', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value))

function readToken() {
  try { return sessionStorage.getItem(TOKEN_KEY) ?? '' } catch { return '' }
}
function writeToken(value: string) {
  try { if (value) sessionStorage.setItem(TOKEN_KEY, value); else sessionStorage.removeItem(TOKEN_KEY) } catch { /* private mode */ }
}

/** Keeps the owner's own browser out of the visitor log, also after signing out. */
function markOwner() {
  try { localStorage.setItem(OWNER_KEY, '1') } catch { /* private mode */ }
}

/** Sign-in, the visitor log and the moderation lists. Used by the /yonetim page and by the hidden /yonetim chat command; both share the session token. */
export default function ModerationPanel({ inChat = false }: { inChat?: boolean }) {
  const [token, setToken] = useState('')
  const [lists, setLists] = useState<Lists | null>(null)
  const [state, setState] = useState<'idle' | 'loading' | 'error' | 'denied' | 'limited'>('idle')
  const [busy, setBusy] = useState('')
  const [editing, setEditing] = useState('')
  const [editError, setEditError] = useState('')

  const load = useCallback(async (key: string) => {
    setState('loading')
    const response = await fetch('/api/yonetim', { headers: { Authorization: `Bearer ${key}` }, cache: 'no-store' }).catch(() => null)
    if (response?.status === 401) { writeToken(''); setToken(''); setLists(null); setState('denied'); return }
    if (response?.status === 429) { setState('limited'); return }
    if (!response?.ok) { setState('error'); return }
    writeToken(key); markOwner(); setToken(key); setLists(await response.json()); setState('idle')
  }, [])

  useEffect(() => {
    const saved = readToken()
    if (saved) void load(saved)
  }, [load])

  async function act(id: string, action: 'approve' | 'reject') {
    setBusy(id)
    const response = await fetch('/api/yonetim', { method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ id, action }) }).catch(() => null)
    setBusy('')
    if (response?.ok) await load(token)
    else setState(response?.status === 429 ? 'limited' : 'error')
  }

  async function save(event: FormEvent<HTMLFormElement>, id: string) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const note = { name: String(data.get('name') ?? ''), message: String(data.get('message') ?? ''), links: linksFromForm(data) }
    setBusy(id); setEditError('')
    const response = await fetch('/api/yonetim', { method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ id, action: 'edit', note }) }).catch(() => null)
    setBusy('')
    if (response?.ok) { setEditing(''); await load(token) }
    else if (response?.status === 400) setEditError('Ad, mesaj veya bağlantılardan biri geçersiz. LinkedIn ve GitHub bağlantısı kendi sitelerine ait olmalı.')
    else setState(response?.status === 429 ? 'limited' : 'error')
  }

  const editor = (note: Note) => <form onSubmit={event => void save(event, note.id)} className="grid gap-3">
    <label className="grid gap-1.5 text-sm font-medium">Ad<input name="name" defaultValue={note.name} maxLength={50} required className={field}/></label>
    <label className="grid gap-1.5 text-sm font-medium">Mesaj<textarea name="message" defaultValue={note.message} maxLength={350} rows={4} required className={`${field} resize-y`}/></label>
    <div className="grid gap-3 sm:grid-cols-2">{linkFields.map(item => <label key={item.key} className="grid gap-1.5 text-sm font-medium">{item.label[0]}{!item.public && <span className="-mt-1 text-xs font-normal text-quiet">Sitede görünmez</span>}<input name={`link_${item.key}`} type={item.type === 'email' ? 'email' : 'text'} defaultValue={note.links?.[item.key] ?? ''} maxLength={item.type === 'email' ? EMAIL_MAX : LINK_MAX} placeholder={item.placeholder} className={field}/></label>)}</div>
    {editError && <p role="alert" className="text-sm text-sub">{editError}</p>}
    <div className="flex flex-wrap gap-2"><button className={`${button} !bg-ink !text-canvas`} disabled={busy === note.id}>{busy === note.id ? 'Kaydediliyor…' : 'Kaydet'}</button><button type="button" className={button} onClick={() => { setEditing(''); setEditError('') }}>Vazgeç</button></div>
  </form>

  const editButton = (note: Note) => <button className={button} disabled={busy === note.id} onClick={() => { setEditing(note.id); setEditError('') }}>Düzenle</button>

  function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const value = String(new FormData(event.currentTarget).get('token') ?? '').trim()
    if (value) void load(value)
  }

  const signOut = token && <button className={button} onClick={() => { writeToken(''); setToken(''); setLists(null) }}>Çıkış yap</button>
  return <div className="grid min-w-0 gap-2">
      {inChat && <div className="flex flex-wrap items-center justify-between gap-3"><h3 className="font-semibold">Yönetim</h3>{signOut}</div>}
      {!inChat && signOut && <div className="flex justify-end">{signOut}</div>}

      {!token && <form onSubmit={signIn} className="glass grid gap-4 rounded-2xl p-5 sm:max-w-md">
        <label className="grid gap-1.5 text-sm font-medium">Yönetici anahtarı
          <input name="token" type="password" autoComplete="current-password" required className="min-h-11 rounded-xl border border-line bg-tint px-3.5 text-base"/>
        </label>
        <button className={`${button} w-fit !bg-ink !text-canvas`} disabled={state === 'loading'}>{state === 'loading' ? 'Kontrol ediliyor…' : 'Giriş yap'}</button>
        {state === 'denied' && <p role="alert" className="text-sm text-sub">Anahtar geçersiz.</p>}
      </form>}

      {state === 'limited' && <p role="alert" className="mt-4 text-sm text-sub">Çok fazla hatalı deneme yapıldı. 10 dakika sonra tekrar dene.</p>}
      {state === 'error' && <p role="alert" className="mt-4 text-sm text-sub">Sunucuya ulaşılamadı ya da veritabanı ayarlı değil. Tekrar dene.</p>}

      {token && !lists && state === 'loading' && <p className="text-sm text-sub">Yükleniyor…</p>}
      {token && lists && <>
        <VisitorLog token={token} inChat={inChat}/>
        <Section title="Onay bekleyenler" notes={lists.pending} busy={busy} editing={editing} editor={editor} inChat={inChat} empty="Bekleyen not yok." actions={note => <>
          <button className={`${button} !bg-ink !text-canvas`} disabled={busy === note.id} onClick={() => act(note.id, 'approve')}>Onayla</button>
          {editButton(note)}
          <button className={button} disabled={busy === note.id} onClick={() => act(note.id, 'reject')}>Sil</button>
        </>}/>
        <Section title="Yayında" notes={lists.approved} busy={busy} editing={editing} editor={editor} inChat={inChat} empty="Yayınlanmış not yok." actions={note => <>{editButton(note)}<button className={button} disabled={busy === note.id} onClick={() => act(note.id, 'reject')}>Yayından kaldır</button></>}/>
      </>}
  </div>
}

function Section({ title, notes, empty, actions, editing, editor, inChat }: { title: string; notes: Note[]; busy: string; empty: string; actions: (note: Note) => ReactNode; editing: string; editor: (note: Note) => ReactNode; inChat: boolean }) {
  return <section className={inChat ? 'mt-4' : 'mt-8'}>
    <h2 className={`mb-3 flex items-center gap-2 font-semibold ${inChat ? 'text-base' : 'text-lg'}`}>{title}<span className="rounded-full border border-line bg-tint px-2 py-0.5 font-mono text-xs text-quiet">{notes.length}</span></h2>
    {notes.length === 0 ? <p className="text-sm text-sub">{empty}</p> : <ul className="grid gap-3">{notes.map(note => <li key={note.id} className="glass rounded-2xl p-4">
      {editing === note.id ? editor(note) : <>
        <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-semibold">{note.name}</h3><time dateTime={note.createdAt} className="text-sm text-quiet">{date(note.createdAt)}{note.editedAt && ' · düzenlendi'}</time></div>
        <p className="mt-2 text-sm leading-relaxed whitespace-pre-wrap wrap-anywhere text-sub">{note.message}</p>
        {note.links && Object.keys(note.links).length > 0 && <dl className="mt-3 grid gap-1 text-sm">{linkFields.filter(item => note.links?.[item.key]).map(item => <div key={item.key} className="flex min-w-0 gap-2"><dt className="shrink-0 text-quiet">{item.label[0]}{!item.public && ' (gizli)'}</dt><dd className="min-w-0 truncate"><a className="underline decoration-line underline-offset-4 hover:text-ink" href={item.key === 'email' ? mailtoHref(note.links!.email!) : note.links![item.key]} target="_blank" rel="noopener noreferrer nofollow">{note.links![item.key]}</a></dd></div>)}</dl>}
        <div className="mt-3 flex flex-wrap gap-2 border-t border-line pt-3">{actions(note)}</div>
      </>}
    </li>)}</ul>}
  </section>
}
