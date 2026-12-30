import { useEffect, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import { looks } from './looks'
import type { AppId, Colors } from './looks'

/** A phone screen, 9:19.5. */
const phone = { width: 360, height: 780 }

/** Shrinks the phone to the height of the demo window, so its shape never changes. */
function usePhoneZoom(on: boolean) {
  const [zoom, setZoom] = useState(1)
  useEffect(() => {
    if (!on) return
    // Below 640px the app fills the real phone, so there is no frame to fit.
    const fit = () => setZoom(window.innerWidth < 640 ? 1 : Math.min(1, Math.max(.68, (window.innerHeight * .9 - 116) / phone.height)))
    fit()
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [on])
  return zoom
}

/**
 * The demo's app window, in the shape of the device the app runs on: a phone for mobile apps and a desktop
 * window for the rest. Everything inside takes the app's own colors, type, and corners.
 */
export default function AppFrame({ app, light, tune, header, side, footer, below, grow, className = 'p-4 sm:p-5', children }: {
  app: AppId; light: boolean
  /** Colours the visitor picked inside the demo. */
  tune?: Partial<Colors>; header?: ReactNode; side?: ReactNode; footer?: ReactNode
  /** Controls that belong to the demo and not to the app, in the site's own look. */
  below?: ReactNode
  /** A panel that takes its own height instead of the window's shape. */
  grow?: boolean
  className?: string; children: ReactNode
}) {
  const look = looks[app], dark = !light && look.dark, c = { ...(dark || look.light), ...tune }
  const mobile = look.device === 'phone'
  const zoom = usePhoneZoom(mobile)
  const vars: Record<string, string> = {
    '--tint': c.tint, '--hover': c.hover, '--line': c.line, '--card': c.surface, '--button-line': c.buttonLine,
    '--accent': c.accent, '--on-accent': c.onAccent, '--accent-ink': c.accentInk, '--accent-soft': c.accentSoft, '--r-card': look.card, '--r-button': look.button,
    '--good-line': c.good.line, '--good-bg': c.good.bg, '--good-ink': c.good.ink, '--bad-line': c.bad.line, '--bad-bg': c.bad.bg, '--bad-ink': c.bad.ink, '--warn-line': c.warn.line, '--warn-bg': c.warn.bg, '--warn-ink': c.warn.ink,
    // Tailwind reads these, and they are fixed at the root, so they are set again here.
    '--color-canvas': c.canvas, '--color-ink': c.ink, '--color-sub': c.sub, '--color-quiet': c.quiet, '--color-line': c.line, '--color-hover': c.hover, '--color-tint': c.tint,
  }
  if (app === 'skop') vars['--button-ink'] = c.accentInk
  if (look.mono) vars['--font-mono'] = look.mono
  const skin = { ...vars, colorScheme: dark ? 'dark' : 'light', fontFamily: look.font } as CSSProperties
  const bright = !light && !look.dark ? 'shot-bright' : ''
  const body = <div className={side ? 'lg:grid lg:grid-cols-[208px_minmax(0,1fr)]' : ''}>{side}<div className={`min-w-0 ${className}`}>{children}</div></div>
  const extra = below && <div className="flex flex-wrap items-center gap-3 px-4 pt-4 pb-5 sm:px-1 sm:pb-1">{below}</div>

  if (mobile) return <div className="flex flex-col lg:flex-row lg:items-start lg:justify-center lg:gap-8">
    {look.fontUrl && <link rel="stylesheet" href={look.fontUrl}/>}
    <div className="shrink-0 sm:mx-auto sm:w-fit lg:mx-0">
      <div data-app={app} data-device="phone" className={`demo-app bg-canvas text-ink sm:flex sm:flex-col sm:overflow-hidden sm:rounded-[46px] sm:border-[10px] sm:border-[#0a0a0b] sm:shadow-[0_0_0_1px_#ffffff26,0_20px_50px_#0006] ${bright}`} style={{ ...skin, '--phone-w': `${phone.width + 20}px`, '--phone-h': `${phone.height + 20}px`, zoom } as CSSProperties}>
        <div aria-hidden="true" className="relative flex h-8 shrink-0 items-center justify-between px-7 text-xs font-semibold max-sm:hidden"><span className="tabular-nums">20:14</span><span className="absolute top-2 left-1/2 h-4 w-20 -translate-x-1/2 rounded-full bg-[#0a0a0b]"/><span className="flex items-center gap-1"><span className="h-2 w-3 rounded-[2px] bg-current opacity-70"/><span className="h-2.5 w-5 rounded-[3px] border border-current p-px"><span className="block h-full w-3/4 bg-current"/></span></span></div>
        {header}
        <div data-screen className="min-h-0 flex-1 sm:overflow-y-auto sm:overscroll-contain">{body}</div>
        {footer}
      </div>
    </div>
    {below && <div className="min-w-0 max-lg:order-first lg:w-[300px] lg:self-center">{extra}</div>}
  </div>

  return <>
    {look.fontUrl && <link rel="stylesheet" href={look.fontUrl}/>}
    <div data-app={app} data-device="desktop" data-grow={grow || undefined} className={`demo-app desktop-window overflow-clip bg-canvas text-ink sm:rounded-2xl sm:border sm:border-line lg:flex lg:flex-col ${bright}`} style={skin}>
      {look.title && <div aria-hidden="true" className="flex h-9 shrink-0 items-center gap-1.5 border-b border-line bg-tint px-3 max-sm:hidden"><span className="size-2.5 rounded-full bg-[#ff5f57]"/><span className="size-2.5 rounded-full bg-[#febc2e]"/><span className="size-2.5 rounded-full bg-[#28c840]"/><span className="mx-auto max-w-72 min-w-0 flex-1 truncate rounded-md border border-line bg-canvas px-3 py-0.5 text-center text-xs text-sub">{look.title}</span><span className="w-10"/></div>}
      {header}
      <div data-screen className="min-h-0 flex-1 lg:overflow-y-auto lg:overscroll-contain">{body}</div>
      {footer}
    </div>
    {extra}
  </>
}
