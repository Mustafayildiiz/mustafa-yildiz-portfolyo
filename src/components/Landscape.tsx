import { useEffect, useRef } from 'react'

const pointerQuery = '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)'
const photoClass = 'absolute inset-0 block h-full w-full object-cover object-[center_28%] [&[hidden]]:hidden'
const clamp = (value: number) => Math.max(-1, Math.min(1, value))

export default function Landscape({ ambient = false }: { ambient?: boolean }) {
  const photo = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const layer = photo.current
    const workspace = layer?.closest<HTMLElement>('[data-workspace]')
    if (ambient || !layer || !workspace) return
    const preference = matchMedia(pointerQuery)
    let frame = 0, stamp = 0, x = 0, y = 0, targetX = 0, targetY = 0
    let pointer: { x: number; y: number } | null = null
    function animate(now: number) {
      if (pointer && workspace) {
        const box = workspace.getBoundingClientRect()
        targetX = box.width ? 10 * clamp(1 - 2 * (pointer.x - box.left) / box.width) : 0
        targetY = box.height ? 10 * clamp(1 - 2 * (pointer.y - box.top) / box.height) : 0
        pointer = null
      }
      const damping = 1 - Math.exp(-Math.min(40, stamp ? now - stamp : 16) / 105)
      stamp = now
      x += (targetX - x) * damping
      y += (targetY - y) * damping
      const settled = Math.hypot(targetX - x, targetY - y) < .025
      layer?.style.setProperty('transform', `translate3d(${settled ? targetX : x}px, ${settled ? targetY : y}px, 0)`)
      frame = settled ? 0 : requestAnimationFrame(animate)
      if (settled) stamp = 0
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(animate)
    }
    function move(event: PointerEvent) {
      if (event.pointerType !== 'mouse') return
      pointer = { x: event.clientX, y: event.clientY }
      schedule()
    }
    function leave() { pointer = null; targetX = targetY = 0; schedule() }
    function reset() {
      cancelAnimationFrame(frame)
      frame = stamp = x = y = targetX = targetY = 0
      pointer = null
      layer?.style.removeProperty('transform')
    }
    let listeners: AbortController | undefined
    function sync() {
      listeners?.abort()
      listeners = undefined
      reset()
      if (!preference.matches || !workspace) return
      listeners = new AbortController()
      const options = { passive: true, signal: listeners.signal }
      workspace.addEventListener('pointermove', move, options)
      workspace.addEventListener('pointerleave', leave, options)
      window.addEventListener('blur', reset, options)
    }
    sync()
    preference.addEventListener('change', sync)
    return () => {
      listeners?.abort()
      preference.removeEventListener('change', sync)
      reset()
    }
  }, [ambient])
  return <div aria-hidden="true" data-landscape data-ambient={ambient} className="landscape-layer pointer-events-none fixed inset-0 z-0 overflow-hidden bg-canvas">
    <div className="landscape-mask absolute inset-0">
      <div ref={photo} className="landscape-motion absolute -inset-[36px] h-[calc(100%+72px)] w-[calc(100%+72px)]">
        <img src="/portfolio/golden-twilight.webp" alt="" decoding="async" draggable={false} fetchPriority="high" className={photoClass} onError={event => { event.currentTarget.hidden = true }}/>
        <img src="/portfolio/alpine-day.webp" alt="" decoding="async" draggable={false} className={`landscape-day ${photoClass}`} onError={event => { event.currentTarget.hidden = true }}/>
      </div>
    </div>
  </div>
}
