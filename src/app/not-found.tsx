import Link from 'next/link'

export default function NotFound() {
  return <main className="mx-auto flex min-h-dvh max-w-2xl flex-col items-center justify-center px-8 py-16 text-center">
    <p className="font-mono text-sm text-quiet">404</p>
    <h1 className="mt-3 text-3xl font-semibold tracking-tight">Sayfa bulunamadı</h1>
    <p className="mt-3 text-sub">Aradığın sayfa yok ya da taşınmış olabilir.</p>
    <Link className="glass tactile mt-6 inline-flex min-h-11 items-center rounded-xl px-4 text-sm font-medium hover:bg-hover" href="/">← Ana sayfaya dön</Link>
  </main>
}
