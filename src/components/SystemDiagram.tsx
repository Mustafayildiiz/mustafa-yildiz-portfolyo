import { text } from '../portfolio'
import type { Language, Pair, SystemEdge, SystemNode } from '../portfolio'

type Point = [number, number]
type Side = 'left' | 'right' | 'top' | 'bottom'

const wide = { w: 138, h: 58, gapX: 92, gapY: 44, chars: 17, labelChars: 13 }
/** On a phone the same drawing runs from top to bottom. */
const tall = { w: 106, h: 60, gapX: 12, gapY: 54, chars: 14, labelChars: 15 }
const font = 13
const labelFont = 11.5

/** “Name · technology”: the part after the dot goes on its own, quieter lines. */
function nodeLines(label: string, limit: number) {
  return label.split(' · ').flatMap((part, i) => wrap(part, limit).map(line => ({ line, quiet: i > 0 })))
}

/** SVG text does not wrap, so long labels are split at the spaces. */
function wrap(value: string, limit: number) {
  const lines: string[] = []
  for (const word of value.split(' ')) {
    const last = lines.length - 1
    if (last >= 0 && `${lines[last]} ${word}`.length <= limit) lines[last] += ` ${word}`
    else lines.push(word)
  }
  return lines
}

/** A path through the points with rounded corners. */
function rounded(points: Point[]) {
  let path = `M${points[0]}`
  for (let i = 1; i < points.length - 1; i++) {
    const [x, y] = points[i]
    const toward = ([px, py]: Point): Point => {
      const length = Math.hypot(px - x, py - y) || 1
      const r = Math.min(8, length / 2)
      return [x + (px - x) / length * r, y + (py - y) / length * r]
    }
    path += `L${toward(points[i - 1])}Q${x},${y} ${toward(points[i + 1])}`
  }
  return `${path}L${points[points.length - 1]}`
}

function layout(nodes: readonly SystemNode[], edges: readonly SystemEdge[], vertical: boolean) {
  const columns = Math.max(...nodes.map(node => node.at[0])) + 1
  const size = vertical ? tall : { ...wide, gapX: columns > 4 ? 88 : 116 }
  const box = new Map(nodes.map(node => {
    const [col, row] = vertical ? [node.at[1], node.at[0]] : node.at
    return [node.id, { x: col * (size.w + size.gapX), y: row * (size.h + size.gapY), col, row }]
  }))
  const ends = edges.map(edge => {
    const a = box.get(edge.from)!, b = box.get(edge.to)!
    // The main direction wins: left to right on a wide screen, top to bottom on a phone.
    const along = vertical ? b.row - a.row : b.col - a.col
    const flat = along === 0
    const sideways = vertical ? flat : !flat
    const forward = sideways ? b.col > a.col : b.row > a.row
    const from: Side = sideways ? forward ? 'right' : 'left' : forward ? 'bottom' : 'top'
    const to: Side = sideways ? forward ? 'left' : 'right' : forward ? 'top' : 'bottom'
    return { from, to, sideways, forward, level: sideways ? a.row === b.row : a.col === b.col }
  })
  // Arrows that share a side of a box are spread along it, in the order of where they go.
  const port = (id: string, side: Side, index: number): { at: Point; alone: boolean } => {
    const { x, y } = box.get(id)!
    const flatSide = side === 'top' || side === 'bottom'
    const shared = edges.flatMap((edge, i) => [
      ...(edge.from === id && ends[i].from === side ? [{ i, other: box.get(edge.to)! }] : []),
      ...(edge.to === id && ends[i].to === side ? [{ i, other: box.get(edge.from)! }] : []),
    ]).sort((p, q) => flatSide ? p.other.x - q.other.x || p.i - q.i : p.other.y - q.other.y || p.i - q.i)
    const share = (shared.findIndex(item => item.i === index) + 1) / (shared.length + 1)
    return { at: flatSide ? [x + size.w * share, side === 'top' ? y : y + size.h] : [side === 'left' ? x : x + size.w, y + size.h * share], alone: shared.length === 1 }
  }
  const lines = edges.map((edge, i) => {
    const { from, to, sideways, forward, level } = ends[i]
    const start = port(edge.from, from, i), end = port(edge.to, to, i)
    const a = start.at, b = end.at
    // Boxes next to each other get a straight arrow when one of them has room to move its end.
    if (level && end.alone) b[sideways ? 1 : 0] = a[sideways ? 1 : 0]
    else if (level && start.alone) a[sideways ? 1 : 0] = b[sideways ? 1 : 0]
    const gap = (sideways ? size.gapX : size.gapY) / 2 * (forward ? 1 : -1)
    const axis = sideways ? 0 : 1
    const bend = edge.turn === 'early' ? a[axis] + gap : b[axis] - gap
    const straight = Math.abs(a[1 - axis] - b[1 - axis]) < 2
    const points: Point[] = straight ? [a, b] : sideways ? [a, [bend, a[1]], [bend, b[1]], b] : [a, [a[0], bend], [b[0], bend], b]
    // The label sits on the longest stretch that runs along the main direction.
    let best: [Point, Point] = [points[0], points[1]]
    points.slice(1).forEach((point, n) => {
      const previous = points[n]
      const length = Math.hypot(point[0] - previous[0], point[1] - previous[1])
      if (length > Math.hypot(best[1][0] - best[0][0], best[1][1] - best[0][1]) + 1) best = [previous, point]
    })
    // Side by side on a phone there is no room between the boxes, so the label drops to their lower edge.
    const drop = vertical && sideways ? size.h / 2 : 0
    return { path: rounded(points), label: [(best[0][0] + best[1][0]) / 2, (best[0][1] + best[1][1]) / 2 + drop] as Point }
  })
  const width = Math.max(...[...box.values()].map(item => item.x)) + size.w
  const height = Math.max(...[...box.values()].map(item => item.y)) + size.h
  return { size, box, lines, width, height }
}

function Drawing({ nodes, edges, language, vertical, id }: { nodes: readonly SystemNode[]; edges: readonly SystemEdge[]; language: Language; vertical: boolean; id: string }) {
  const { size, box, lines, width, height } = layout(nodes, edges, vertical)
  const mark = `${id}-${vertical ? 'tall' : 'wide'}`
  return <svg aria-hidden="true" viewBox={`-8 -8 ${width + 16} ${height + 16}`} className={`mx-auto h-auto w-full font-sans ${vertical ? 'md:hidden' : 'hidden md:block'}`} style={{ maxWidth: (width + 16) * (vertical ? 1.15 : 1.2) }}>
    <defs><marker id={mark} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,.5 8,4 0,7.5Z" className="fill-(--sub)"/></marker></defs>
    {edges.map((edge, i) => <path key={`${edge.from}-${edge.to}`} d={lines[i].path} fill="none" strokeWidth="1.3" strokeDasharray={edge.dashed ? '4 4' : undefined} markerEnd={`url(#${mark})`} markerStart={edge.both ? `url(#${mark})` : undefined} className="stroke-(--sub)"/>)}
    {nodes.map(node => {
      const { x, y } = box.get(node.id)!
      const label = nodeLines(text(language, node.label), size.chars)
      const top = y + size.h / 2 - (label.length - 1) * 8 + (node.shape === 'db' ? 5 : 0)
      return <g key={node.id}>
        {node.shape === 'db'
          ? <><path d={`M${x},${y + 7}v${size.h - 14}a${size.w / 2},7 0 0 0 ${size.w},0v${14 - size.h}`} className="fill-(--diagram-node) stroke-(--diagram-edge)"/><ellipse cx={x + size.w / 2} cy={y + 7} rx={size.w / 2} ry="7" className="fill-(--diagram-node) stroke-(--diagram-edge)"/></>
          : <rect x={x} y={y} width={size.w} height={size.h} rx="8" strokeDasharray={node.shape === 'outside' ? '5 4' : undefined} className="fill-(--diagram-node) stroke-(--diagram-edge)"/>}
        <text textAnchor="middle" fontSize={font} fontWeight="500" className="fill-(--ink)">{label.map(({ line, quiet }, i) => <tspan key={i} x={x + size.w / 2} y={top + i * 16} dominantBaseline="central" fontSize={quiet ? labelFont : undefined} className={quiet ? 'fill-(--sub)' : undefined}>{line}</tspan>)}</text>
      </g>
    })}
    {edges.map((edge, i) => {
      if (!edge.label) return null
      const [x, y] = lines[i].label
      const label = wrap(text(language, edge.label), size.labelChars)
      const w = Math.max(...label.map(line => line.length + line.replace(/[^A-ZÇĞİÖŞÜ]/g, '').length * .35)) * 6.1 + 9, h = label.length * 14 + 3
      return <g key={`${edge.from}-${edge.to}-label`}>
        <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx="4" className="fill-(--diagram-label)"/>
        <text textAnchor="middle" fontSize={labelFont} className="fill-(--ink)">{label.map((line, n) => <tspan key={n} x={x} y={y + (n - (label.length - 1) / 2) * 14} dominantBaseline="central">{line}</tspan>)}</text>
      </g>
    })}
  </svg>
}

/** The parts of a project and what travels between them, drawn as boxes and arrows. */
export function SystemDiagram({ id, nodes, edges, language, title }: { id: string; nodes: readonly SystemNode[]; edges: readonly SystemEdge[]; language: Language; title: Pair }) {
  const name = (key: string) => text(language, nodes.find(node => node.id === key)!.label)
  return <figure aria-label={text(language, title)}>
    <Drawing id={id} nodes={nodes} edges={edges} language={language} vertical={false}/>
    <Drawing id={id} nodes={nodes} edges={edges} language={language} vertical/>
    <ul className="sr-only">{edges.map(edge => <li key={`${edge.from}-${edge.to}`}>{name(edge.from)} {edge.both ? '↔' : '→'} {name(edge.to)}{edge.label ? `: ${text(language, edge.label)}` : ''}</li>)}</ul>
  </figure>
}
