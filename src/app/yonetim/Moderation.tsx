'use client'

import ModerationPanel from '@/components/ModerationPanel'

export default function Moderation() {
  return <main data-portfolio data-theme="dark" className="min-h-dvh bg-canvas px-4 py-10 text-ink sm:px-8">
    <div className="mx-auto max-w-3xl">
      <div className="mb-8"><p className="font-mono text-sm text-quiet">~/yonetim</p><h1 className="mt-2 text-3xl font-semibold tracking-tight">Yorum yönetimi</h1></div>
      <ModerationPanel />
    </div>
  </main>
}
