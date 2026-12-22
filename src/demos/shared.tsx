import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import type { Language } from '../portfolio'

/** `active` is false while the demo's window is closed; anything that runs by itself has to stop then. */
export type DemoProps = { language: Language; light: boolean; icon: (name: string) => ReactNode; active?: boolean }
/* Inside AppFrame these take the app's look; outside it they fall back to the site's own. */
const corner = 'rounded-[var(--r-button,.75rem)]', edge = 'border-[var(--button-line,var(--line))]', card = 'bg-[var(--card,var(--tint))]'
export const box = `rounded-[var(--r-card,1rem)] border border-line ${card}`
export const small = `tactile inline-flex min-h-11 items-center gap-2 ${corner} border ${edge} ${card} px-3.5 py-2 text-left text-sm font-medium text-[var(--button-ink,inherit)] hover:bg-hover disabled:opacity-45`
export const main = `tactile inline-flex min-h-11 items-center justify-center gap-2 ${corner} bg-[var(--accent,var(--ink))] px-4 py-2 text-sm font-semibold text-[var(--on-accent,var(--canvas))] disabled:opacity-40`
export const picked = (on: boolean) => `tactile inline-flex min-h-11 items-center gap-2 ${corner} border px-3.5 py-2 text-left text-sm font-medium ${on ? 'border-[var(--accent,currentColor)] bg-[var(--accent-soft,var(--hover))] text-[var(--accent-ink,var(--ink))]' : `${edge} ${card} text-sub hover:bg-hover`}`
export const good = 'border-(--good-line) bg-(--good-bg) text-(--good-ink)'
export const bad = 'border-(--bad-line) bg-(--bad-bg) text-(--bad-ink)'
export const warn = 'border-(--warn-line) bg-(--warn-bg) text-(--warn-ink)'
export const field = `w-full ${corner} border border-[color-mix(in_srgb,var(--color-ink)_38%,transparent)] bg-[var(--card,var(--tint))] px-3 py-2.5 text-base leading-relaxed text-ink sm:text-sm`

/** Moves focus to the new step's heading, but not when the page first loads. */
export function useStepFocus<T extends HTMLElement>(step: number) {
  const ref = useRef<T>(null)
  const last = useRef(step)
  useEffect(() => {
    if (last.current === step) return
    last.current = step
    ref.current?.focus({ preventScroll: true })
    ref.current?.scrollIntoView({ block: 'nearest' })
  }, [step])
  return ref
}

export function Switch({ on, onChange, label, note }: { on: boolean; onChange: (on: boolean) => void; label: string; note?: string }) {
  return <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)} className="tactile flex min-h-11 w-full items-center gap-3 rounded-xl text-left text-sm">
    <span aria-hidden="true" className={`flex h-6 w-10 shrink-0 items-center rounded-full border p-0.5 transition-colors ${on ? 'border-transparent bg-[var(--accent,var(--ink))]' : 'border-quiet bg-hover'}`}><span className={`size-4.5 rounded-full transition-transform motion-reduce:transition-none ${on ? 'translate-x-4 bg-[var(--on-accent,#fff)]' : 'bg-quiet'}`}/></span>
    <span className="min-w-0"><span className="block font-medium">{label}</span>{note && <span className="block text-sub">{note}</span>}</span>
  </button>
}

/** Saves text the visitor made in the demo as a file. */
export function saveFile(name: string, type: string, content: string) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([content], { type }))
  link.download = name
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}
