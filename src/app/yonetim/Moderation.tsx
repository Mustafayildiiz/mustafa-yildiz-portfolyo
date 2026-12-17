'use client'

import { useCallback, useEffect, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'

type Note = { id: string; name: string; message: string; createdAt: string; status: 'pending' | 'approved' }
type Lists = { pending: Note[]; approved: Note[] }

const TOKEN_KEY = 'portfolio-admin-token'
const button = 'tactile inline-flex min-h-10 items-center rounded-xl border border-line bg-tint px-3.5 text-sm font-semibold hover:bg-hover disabled:opacity-60'
const date = (value: string) => new Intl.DateTimeFormat('tr-TR', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value))

function readToken() {
  try { return sessionStorage.getItem(TOKEN_KEY) ?? '' } catch { return '' }
}
function writeToken(value: string) {
  try { if (value) sessionStorage.setItem(TOKEN_KEY, value); else sessionStorage.removeItem(TOKEN_KEY) } catch { /* private mode */ }
}

export default function Moderation() {
  const [token, setToken] = useState('')
  const [lists, setLists] = useState<Lists | null>(null)
  const [state, setState] = useState<'idle' | 'loading' | 'error' | 'denied'>('idle')
  const [busy, setBusy] = useState('')

  const load = useCallback(async (key: string) => {
    setState('loading')
    const response = await fetch('/api/yonetim', { headers: { Authorization: `Bearer ${key}` }, cache: 'no-store' }).catch(() => null)
    if (response?.status === 401) { writeToken(''); setToken(''); setLists(null); setState('denied'); return }
    if (!response?.ok) { setState('error'); return }
    writeToken(key); setToken(key); setLists(await response.json()); setState('idle')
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
    else setState('error')
  }

  function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const value = String(new FormData(event.currentTarget).get('token') ?? '').trim()
    if (value) void load(value)
  }

  return <main data-portfolio data-theme="dark" className="min-h-dvh bg-canvas px-4 py-10 text-ink sm:px-8">
    <div className="mx-auto max-w-3xl">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
        <div><p className="font-mono text-sm text-quiet">~/yonetim</p><h1 className="mt-2 text-3xl font-semibold tracking-tight">Yorum yönetimi</h1></div>
        {token && <button className={button} onClick={() => { writeToken(''); setToken(''); setLists(null) }}>Çıkış yap</button>}
      </div>

      {!token && <form onSubmit={signIn} className="glass grid gap-4 rounded-2xl p-5 sm:max-w-md">
        <label className="grid gap-1.5 text-sm font-medium">Yönetici anahtarı
          <input name="token" type="password" autoComplete="current-password" required className="min-h-11 rounded-xl border border-line bg-tint px-3.5 text-base"/>
        </label>
        <button className={`${button} w-fit !bg-ink !text-canvas`} disabled={state === 'loading'}>{state === 'loading' ? 'Kontrol ediliyor…' : 'Giriş yap'}</button>
        {state === 'denied' && <p role="alert" className="text-sm text-sub">Anahtar geçersiz.</p>}
      </form>}

      {state === 'error' && <p role="alert" className="mt-4 text-sm text-sub">Sunucuya ulaşılamadı ya da veritabanı ayarlı değil. Tekrar dene.</p>}

      {token && lists && <>
        <Section title="Onay bekleyenler" notes={lists.pending} busy={busy} empty="Bekleyen not yok." actions={note => <>
          <button className={`${button} !bg-ink !text-canvas`} disabled={busy === note.id} onClick={() => act(note.id, 'approve')}>Onayla</button>
          <button className={button} disabled={busy === note.id} onClick={() => act(note.id, 'reject')}>Sil</button>
        </>}/>
        <Section title="Yayında" notes={lists.approved} busy={busy} empty="Yayınlanmış not yok." actions={note => <button className={button} disabled={busy === note.id} onClick={() => act(note.id, 'reject')}>Yayından kaldır</button>}/>
      </>}
    </div>
  </main>
}

function Section({ title, notes, empty, actions }: { title: string; notes: Note[]; busy: string; empty: string; actions: (note: Note) => ReactNode }) {
  return <section className="mt-8">
    <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold">{title}<span className="rounded-full border border-line bg-tint px-2 py-0.5 font-mono text-xs text-quiet">{notes.length}</span></h2>
    {notes.length === 0 ? <p className="text-sm text-sub">{empty}</p> : <ul className="grid gap-3">{notes.map(note => <li key={note.id} className="glass rounded-2xl p-4">
      <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-semibold">{note.name}</h3><time dateTime={note.createdAt} className="text-sm text-quiet">{date(note.createdAt)}</time></div>
      <p className="mt-2 text-sm leading-relaxed whitespace-pre-wrap wrap-anywhere text-sub">{note.message}</p>
      <div className="mt-3 flex flex-wrap gap-2 border-t border-line pt-3">{actions(note)}</div>
    </li>)}</ul>}
  </section>
}
