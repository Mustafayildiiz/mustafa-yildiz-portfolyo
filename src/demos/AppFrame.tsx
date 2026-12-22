import type { CSSProperties, ReactNode } from 'react'
import { looks } from './looks'
import type { AppId } from './looks'

/** The demo's app window. Everything inside takes the app's own colors, type, and corners. */
export default function AppFrame({ app, light, header, side, footer, below, className = 'p-4 sm:p-5', children }: {
  app: AppId; light: boolean; header?: ReactNode; side?: ReactNode; footer?: ReactNode
  /** Controls that belong to the demo and not to the app, in the site's own look. */
  below?: ReactNode
  className?: string; children: ReactNode
}) {
  const look = looks[app], dark = !light && look.dark, c = dark || look.light
  const vars: Record<string, string> = {
    '--tint': c.tint, '--hover': c.hover, '--line': c.line, '--card': c.surface, '--button-line': c.buttonLine,
    '--accent': c.accent, '--on-accent': c.onAccent, '--accent-ink': c.accentInk, '--accent-soft': c.accentSoft, '--r-card': look.card, '--r-button': look.button,
    '--good-line': c.good.line, '--good-bg': c.good.bg, '--good-ink': c.good.ink, '--bad-line': c.bad.line, '--bad-bg': c.bad.bg, '--bad-ink': c.bad.ink, '--warn-line': c.warn.line, '--warn-bg': c.warn.bg, '--warn-ink': c.warn.ink,
    // Tailwind reads these, and they are fixed at the root, so they are set again here.
    '--color-canvas': c.canvas, '--color-ink': c.ink, '--color-sub': c.sub, '--color-quiet': c.quiet, '--color-line': c.line, '--color-hover': c.hover, '--color-tint': c.tint,
  }
  if (app === 'skop') vars['--button-ink'] = c.accentInk
  if (look.mono) vars['--font-mono'] = look.mono
  return <>
    {look.fontUrl && <link rel="stylesheet" href={look.fontUrl}/>}
    <div data-app={app} className={`demo-app overflow-clip bg-canvas text-ink sm:rounded-2xl sm:border sm:border-line ${!light && !look.dark ? 'shot-bright' : ''}`} style={{ ...vars, colorScheme: dark ? 'dark' : 'light', fontFamily: look.font } as CSSProperties}>
      {header}
      <div className={side ? 'lg:grid lg:grid-cols-[208px_minmax(0,1fr)]' : ''}>{side}<div className={`min-w-0 ${className}`}>{children}</div></div>
      {footer}
    </div>
    {below && <div className="flex flex-wrap items-center gap-3 px-4 pt-4 pb-5 sm:px-1 sm:pb-1">{below}</div>}
  </>
}
