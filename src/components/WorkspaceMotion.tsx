import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type { CSSProperties, PointerEvent, ReactNode, RefObject } from 'react'
import type { Social } from '../portfolio'

let pointerMotion: MediaQueryList | undefined
function tracksPointer(event: PointerEvent<HTMLElement>) {
  return event.pointerType === 'mouse' && (pointerMotion ??= matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)')).matches
}

const clamp = (value: number) => Math.max(-1, Math.min(1, value))

const pointerFrames = new WeakMap<HTMLElement, { frame: number; x: number; y: number }>()
function batchPointer(node: HTMLElement, x: number, y: number, paint: (x: number, y: number) => void) {
  const pending = pointerFrames.get(node)
  if (pending) { pending.x = x; pending.y = y; return }
  const sample = { x, y, frame: requestAnimationFrame(() => {
    pointerFrames.delete(node)
    if (node.isConnected && pointerMotion?.matches) paint(sample.x, sample.y)
  }) }
  pointerFrames.set(node, sample)
}

function cancelPointerFrame(node: HTMLElement) {
  const pending = pointerFrames.get(node)
  if (pending) cancelAnimationFrame(pending.frame)
  pointerFrames.delete(node)
}

export const magnetic = {
  onPointerMove(event: PointerEvent<HTMLElement>) {
    if (!tracksPointer(event) || event.buttons) return
    const node = event.currentTarget
    batchPointer(node, event.clientX, event.clientY, (clientX, clientY) => {
      const box = node.getBoundingClientRect()
      if (!box.width || !box.height) return
      // Measure against the unshifted center, not the animated hitbox.
      const [offsetX, offsetY = 0] = getComputedStyle(node).translate.split(' ').map(value => parseFloat(value) || 0)
      const x = clamp(2 * (clientX - box.left + offsetX) / box.width - 1)
      const y = clamp(2 * (clientY - box.top + offsetY) / box.height - 1)
      node.style.setProperty('--pull-x', `${x * 7.5}px`)
      node.style.setProperty('--pull-y', `${y * 7.5}px`)
    })
  },
  onPointerLeave(event: PointerEvent<HTMLElement>) {
    cancelPointerFrame(event.currentTarget)
    event.currentTarget.style.removeProperty('--pull-x')
    event.currentTarget.style.removeProperty('--pull-y')
  },
}

export const glassTilt = {
  onPointerMove(event: PointerEvent<HTMLElement>) {
    if (!tracksPointer(event) || event.buttons) return
    const node = event.currentTarget
    batchPointer(node, event.clientX, event.clientY, (clientX, clientY) => {
      const box = node.getBoundingClientRect()
      if (!box.width || !box.height) return
      const x = clamp(2 * (clientX - box.left) / box.width - 1)
      const y = clamp(2 * (clientY - box.top) / box.height - 1)
      node.style.setProperty('--tilt-x', `${-y * 2.5}deg`)
      node.style.setProperty('--tilt-y', `${x * 2.5}deg`)
      node.style.setProperty('--glow-x', `${50 + x * 50}%`)
      node.style.setProperty('--glow-y', `${50 + y * 50}%`)
      if (!node.dataset.sheen) node.dataset.sheen = 'true'
    })
  },
  onPointerLeave(event: PointerEvent<HTMLElement>) {
    const node = event.currentTarget
    cancelPointerFrame(node)
    node.style.removeProperty('--tilt-x')
    node.style.removeProperty('--tilt-y')
    delete node.dataset.sheen
  },
}

export function SidebarNavigation({ current, label, children }: { current: string; label: string; children: ReactNode }) {
  const nav = useRef<HTMLElement>(null)
  const active = useRef<HTMLDivElement>(null)
  const hover = useRef<HTMLDivElement>(null)
  const hovered = useRef<HTMLElement | null>(null)
  function place(pill: HTMLElement | null, row: HTMLElement | null) {
    if (!pill) return
    if (row?.offsetHeight) {
      const center = row.offsetTop + row.offsetHeight / 2
      const y = `${center}px`
      const height = `${row.offsetHeight}px`
      if (pill.style.getPropertyValue('--pill-y') !== y) pill.style.setProperty('--pill-y', y)
      if (pill.style.getPropertyValue('--pill-height') !== height) pill.style.setProperty('--pill-height', height)
      if (!pill.dataset.visible) pill.dataset.visible = 'true'
    } else if (pill.dataset.visible) delete pill.dataset.visible
  }
  useLayoutEffect(() => {
    const node = nav.current
    if (!node) return
    const measure = () => {
      place(active.current, node.querySelector('[data-nav-row][aria-current="page"]'))
      place(hover.current, hovered.current)
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(node)
    const dialog = node.closest('dialog')
    dialog?.addEventListener('toggle', measure)
    return () => {
      observer.disconnect()
      dialog?.removeEventListener('toggle', measure)
      if (hovered.current) cancelPointerFrame(hovered.current)
    }
  }, [current])
  function clearHover() {
    if (hovered.current) cancelPointerFrame(hovered.current)
    hovered.current = null
    place(hover.current, null)
  }
  return <nav ref={nav} aria-label={label} className="relative isolate" onPointerLeave={clearHover}
    onPointerMove={event => {
      if (!tracksPointer(event)) return
      const row = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-nav-row]') : null
      if (!row) { if (hovered.current) clearHover(); return }
      if (row !== hovered.current) {
        if (hovered.current) cancelPointerFrame(hovered.current)
        hovered.current = row
        place(hover.current, row)
      }
      batchPointer(row, event.clientX, event.clientY, (x, y) => {
        const rect = row.getBoundingClientRect()
        row.style.setProperty('--edge-x', `${x - rect.left}px`)
        row.style.setProperty('--edge-y', `${y - rect.top}px`)
      })
    }}>
    <div ref={active} aria-hidden="true" className="sidebar-pill sidebar-pill-active"/>
    <div ref={hover} aria-hidden="true" className="sidebar-pill sidebar-pill-hover"/>
    {children}
  </nav>
}

export function Floating({ id, anchor, open, variant, children }: {
  id: string
  anchor: RefObject<HTMLElement | null>
  open: boolean
  variant: 'actions' | 'slash' | 'quick'
  children: ReactNode
}) {
  const [bounds, setBounds] = useState<CSSProperties>()
  const panel = useRef<HTMLDivElement>(null)
  const positioned = !!bounds
  useLayoutEffect(() => {
    if (positioned && open && variant !== 'slash') panel.current?.querySelector('button')?.focus({ preventScroll: true })
  }, [positioned, open, variant])
  useLayoutEffect(() => {
    if (!open || !anchor.current) return
    const node = anchor.current
    const quick = variant === 'quick'
    const place = () => {
      const rect = node.getBoundingClientRect()
      const viewport = window.visualViewport
      const top = viewport?.offsetTop ?? 0
      const left = viewport?.offsetLeft ?? 0
      const width = viewport?.width ?? document.documentElement.clientWidth
      const height = viewport?.height ?? window.innerHeight
      const available = Math.max(0, width - 24)
      const panelWidth = Math.min(variant === 'slash' ? 452 : quick ? 248 : 332, available, variant === 'slash' ? rect.width : Infinity)
      const x = Math.min(left + width - 12 - panelWidth, Math.max(left + 12, quick ? rect.right - panelWidth : variant === 'slash' ? rect.left : rect.left - 1))
      const start = quick ? rect.top : rect.top - 8
      setBounds({ left: x, top: start, width: panelWidth, maxHeight: quick ? top + height - start - 12 : Math.max(60, start - top - 12) })
    }
    place()
    const observer = new ResizeObserver(place)
    observer.observe(node)
    const workspace = node.closest('[data-workspace]')
    if (workspace) observer.observe(workspace)
    window.addEventListener('scroll', place, true)
    window.addEventListener('resize', place)
    window.visualViewport?.addEventListener('resize', place)
    window.visualViewport?.addEventListener('scroll', place)
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', place, true)
      window.removeEventListener('resize', place)
      window.visualViewport?.removeEventListener('resize', place)
      window.visualViewport?.removeEventListener('scroll', place)
    }
  }, [anchor, open, variant])
  if (!bounds) return null
  return createPortal(<div ref={panel} id={id} data-popover data-open={open} data-morph={variant} inert={!open} aria-hidden={!open} style={bounds}
    className="glass floated-panel fixed z-50 overflow-y-auto overscroll-contain rounded-2xl text-ink [--glass:var(--panel-glass)]">{children}</div>, document.body)
}

export function HoldLink({ item, hint, keyboardHint, onPreview, onWindow, className, children }: {
  item: Social
  hint: string
  keyboardHint: string
  onPreview: (item: Social, trigger: HTMLElement) => void
  onWindow: (item: Social, trigger: HTMLElement) => void
  className: string
  children: ReactNode
}) {
  const [phase, setPhase] = useState<'idle' | 'holding' | 'done'>('idle')
  const timer = useRef<number>(0)
  const rebound = useRef<number>(0)
  const pointer = useRef<{ id: number; x: number; y: number } | null>(null)
  const gesture = useRef<AbortController | null>(null)
  const suppress = useRef(false)
  useEffect(() => () => { gesture.current?.abort(); clearTimeout(timer.current); clearTimeout(rebound.current) }, [])
  function cancel(blockClick = false) {
    if (!pointer.current) return
    pointer.current = null
    gesture.current?.abort()
    gesture.current = null
    clearTimeout(timer.current)
    if (blockClick) suppress.current = true
    setPhase('idle')
  }
  return <span className="group/hint relative inline-flex min-w-0">
    <a href={item.url} target="_blank" rel="noreferrer" draggable={false} aria-label={item.name} aria-description={keyboardHint} aria-keyshortcuts="Space" data-hold={phase}
      className={`hold-link magnetic relative touch-pan-y select-none overflow-hidden ${className}`}
      onPointerDown={event => {
        if (pointer.current || !event.isPrimary || event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
        suppress.current = false
        clearTimeout(rebound.current)
        pointer.current = { id: event.pointerId, x: event.clientX, y: event.clientY }
        const trigger = event.currentTarget
        const controller = new AbortController()
        gesture.current = controller
        const options = { capture: true, passive: true, signal: controller.signal }
        window.addEventListener('pointerup', up => {
          if (pointer.current?.id !== up.pointerId) return
          const hit = document.elementFromPoint(up.clientX, up.clientY)
          cancel(!trigger.contains(hit))
        }, options)
        window.addEventListener('pointercancel', end => { if (pointer.current?.id === end.pointerId) cancel(true) }, options)
        // Capture also sees blur from elements; pressing the link moves focus here and must not cancel the hold.
        window.addEventListener('blur', blur => { if (blur.target === window) cancel(true) }, options)
        setPhase('holding')
        timer.current = window.setTimeout(() => {
          pointer.current = null
          controller.abort()
          gesture.current = null
          suppress.current = true
          setPhase('done')
          onWindow(item, trigger)
          rebound.current = window.setTimeout(() => setPhase('idle'), 320)
        }, 550)
      }}
      onPointerMove={event => {
        magnetic.onPointerMove(event)
        const start = pointer.current
        if (start && start.id === event.pointerId && Math.hypot(start.x - event.clientX, start.y - event.clientY) > 12) cancel(true)
      }}
      onPointerLeave={event => { magnetic.onPointerLeave(event); if (pointer.current?.id === event.pointerId) cancel(true) }}
      onPointerCancel={magnetic.onPointerLeave}
      onContextMenu={event => { if (pointer.current || suppress.current) event.preventDefault() }}
      onClick={event => {
        if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
        event.preventDefault()
        if (suppress.current && event.detail !== 0) { suppress.current = false; return }
        onPreview(item, event.currentTarget)
      }}
      onKeyDown={event => {
        if (event.key !== ' ' || event.repeat) return
        event.preventDefault()
        onWindow(item, event.currentTarget)
      }}>
      <span aria-hidden="true" className="hold-meter pointer-events-none absolute inset-0 origin-left bg-current"/>
      <span className="magnetic-content relative inline-flex items-center gap-2">{children}</span>
    </a>
    <span aria-hidden="true" className="pointer-events-none absolute top-full left-1/2 z-30 mt-1.5 w-max max-w-[min(85vw,230px)] -translate-x-1/2 rounded-lg border border-line bg-side px-2 py-1 text-center text-sm text-sub opacity-0 shadow-sm transition-opacity duration-[220ms] ease-glide [@media(hover:hover)]:group-hover/hint:opacity-100 group-focus-within/hint:opacity-100">{hint}</span>
  </span>
}
