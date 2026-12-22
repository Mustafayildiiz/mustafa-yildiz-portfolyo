import type { Pair } from '../portfolio'

/** Sezgen's rules after the model: filtering, merging boxes, risk, and keeping one record per object. */
export type Risk = 'high' | 'medium' | 'low'
export type Kind = 'Bolt' | 'Nut' | 'Nail' | 'Wrench' | 'Rock' | 'SodaCan' | 'PlasticPart' | 'LuggageTag'
/** Real size in metres, and how well the made-up detector knows the class. */
export const kinds: Record<Kind, { label: Pair; risk: Risk; w: number; h: number; best: number }> = {
  Bolt: { label: ['Cıvata', 'Bolt'], risk: 'high', w: .1, h: .07, best: .94 },
  Nut: { label: ['Somun', 'Nut'], risk: 'high', w: .07, h: .06, best: .91 },
  Nail: { label: ['Çivi', 'Nail'], risk: 'high', w: .07, h: .045, best: .84 },
  Wrench: { label: ['İngiliz Anahtarı', 'Wrench'], risk: 'high', w: .24, h: .11, best: .97 },
  Rock: { label: ['Taş / Kaya', 'Rock'], risk: 'high', w: .16, h: .12, best: .93 },
  SodaCan: { label: ['Teneke Kutu', 'Soda can'], risk: 'medium', w: .15, h: .09, best: .95 },
  PlasticPart: { label: ['Plastik Parça', 'Plastic part'], risk: 'medium', w: .13, h: .08, best: .86 },
  LuggageTag: { label: ['Bagaj Etiketi', 'Luggage tag'], risk: 'low', w: .16, h: .08, best: .88 },
}
export const risks: Record<Risk, Pair> = { high: ['Yüksek', 'High'], medium: ['Orta', 'Medium'], low: ['Düşük', 'Low'] }

/** `y` is metres along the runway, `x` metres left or right of the camera. `mark` is a stain, not an object. */
export type Thing = { id: number; kind: Kind; x: number; y: number; mark?: boolean }
export type Settings = { conf: number; iou: number; alarm: number; deep: boolean }
export const defaults: Settings = { conf: .44, iou: .65, alarm: .85, deep: false }

export const view = { w: 640, h: 360, horizon: 96 }
export const fps = 15, frames = 360, metresPerFrame = .065, runway = 26
const focal = 900, cameraHeight = .62, farthest = 11, nearest = 2.3

export type Box = readonly [number, number, number, number]
/** Where a thing on the ground lands in the picture. */
export function project(thing: Thing, frame: number): { box: Box; distance: number } | null {
  const distance = thing.y - frame * metresPerFrame
  if (distance < nearest || distance > farthest) return null
  const { w, h } = kinds[thing.kind], scale = focal / distance
  const cx = view.w / 2 + thing.x * scale, ground = view.horizon + cameraHeight * scale
  const box = [cx - w * scale / 2, ground - h * scale, cx + w * scale / 2, ground] as const
  return box[0] >= 0 && box[2] <= view.w && box[3] <= view.h ? { box, distance } : null
}

export type Detection = { kind: Kind; confidence: number; box: Box; tile?: boolean }
/** A repeatable stand-in for model noise. */
const noise = (a: number, b: number) => { const value = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return (value - Math.floor(value)) - .5 }

/** Stands in for the model: small, far objects get a low confidence, and deep scan sees them larger. */
export function detect(things: readonly Thing[], frame: number, deep: boolean): Detection[] {
  const found: Detection[] = []
  for (const thing of things) {
    const seen = project(thing, frame)
    if (!seen) continue
    const [x1, y1, x2, y2] = seen.box, size = Math.sqrt((x2 - x1) * (y2 - y1)), { best } = kinds[thing.kind]
    const sure = (pixels: number, seed: number) => Math.max(.05, Math.min(.98, (thing.mark ? .4 : best) * (1 - Math.exp(-pixels / (thing.mark ? 6 : 11))) + noise(thing.id * 7 + seed, frame) * .012))
    found.push({ kind: thing.kind, box: seen.box, confidence: sure(size, 1) })
    if (deep) { const shift = size * .04; found.push({ kind: thing.kind, tile: true, box: [x1 - shift, y1 + shift / 2, x2 - shift / 2, y2 + shift / 2], confidence: sure(size * 1.9, 2) }) }
  }
  return found
}

export function overlap(a: Box, b: Box) {
  const w = Math.min(a[2], b[2]) - Math.max(a[0], b[0]), h = Math.min(a[3], b[3]) - Math.max(a[1], b[1])
  if (w <= 0 || h <= 0) return { iou: 0, inside: 0 }
  const both = w * h, one = (a[2] - a[0]) * (a[3] - a[1]), two = (b[2] - b[0]) * (b[3] - b[1])
  return { iou: both / (one + two - both), inside: both / Math.min(one, two) }
}

/** Drops weak boxes, then keeps only the surest one where boxes cover each other. */
export function clean(boxes: readonly Detection[], conf: number, iou: number): Detection[] {
  const kept: Detection[] = []
  for (const box of boxes.filter(item => item.confidence >= conf).sort((a, b) => b.confidence - a.confidence)) {
    if (kept.every(other => { const { iou: covered, inside } = overlap(box.box, other.box); return covered < iou && inside < .85 })) kept.push(box)
  }
  return kept
}

export const sectorOf = (box: Box) => (box[0] + box[2]) / 2 / view.w < .5 ? 'Pist 12L' : 'Pist 12R'
export type Entry = { id: number; first: number; frame: number; seen: number; detection: Detection }

/** Follows each object over the frames, so one bolt seen in 60 frames is one entry with its surest frame. */
export function track(things: readonly Thing[], settings: Settings, from: number, to: number): Entry[] {
  const tracks: (Entry & { box: Box; last: number })[] = []
  const gap = Math.max(30, fps * 2)
  for (let frame = from; frame <= to; frame++) {
    for (const found of clean(detect(things, frame, settings.deep), settings.conf, settings.iou)) {
      let match: typeof tracks[number] | undefined, best = .3
      for (const item of tracks) {
        if (item.detection.kind !== found.kind || frame - item.last > gap) continue
        const { iou } = overlap(item.box, found.box)
        if (iou >= best) { best = iou; match = item }
      }
      if (!match) { tracks.push({ id: tracks.length + 1, first: frame, frame, seen: 1, detection: found, box: found.box, last: frame }); continue }
      match.box = found.box; match.last = frame; match.seen++
      if (found.confidence > match.detection.confidence) { match.detection = found; match.frame = frame }
    }
  }
  return tracks.map(({ id, first, frame, seen, detection }) => ({ id, first, frame, seen, detection }))
}

export const clock = (frame: number) => `00:${String(Math.floor(frame / fps)).padStart(2, '0')}.${Math.floor(frame % fps * 10 / fps)}`

/** The same columns as Sezgen's own CSV report. */
export function toCsv(entries: readonly Entry[], deep: boolean) {
  const cell = (value: string | number) => /[",\n]/.test(String(value)) ? `"${String(value).replace(/"/g, '""')}"` : String(value)
  const head = ['Video Süresi', 'Kare No', 'Sınıf (Model)', 'Cisim Türü (TR)', 'Pist Bölgesi', 'Güven Skoru (%)', 'Risk Seviyesi', 'Koordinatlar [x1, y1, x2, y2]', 'Tarama Modu']
  const rows = entries.map(({ frame, detection: { kind, confidence, box } }) => [clock(frame), frame, kind, kinds[kind].label[0], sectorOf(box), (confidence * 100).toFixed(1), risks[kinds[kind].risk][0], `[${box.map(Math.round).join(', ')}]`, deep ? 'Derin Tarama' : 'Canlı Akış'])
  return '\ufeff' + [head, ...rows].map(row => row.map(cell).join(',')).join('\r\n')
}
