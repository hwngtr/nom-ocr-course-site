/* Figure archetypes for the Nôm OCR reader.
 *
 * Every plate on the site is one of a small number of hand-drawn instruments:
 * a curve family, a bar comparison, an occupancy grid, a graph, a particle
 * cloud, a potential field, or a block diagram. Each archetype owns the layout,
 * the claim strip, the story strip hooks, the probe and the plate bounds; the
 * lecture supplies only the data and the words. Nothing here is generative:
 * the geometry is fixed code, the series functions are the lecture's model.
 */

import { Plot } from './kernel'
import type { Projection } from './kernel'
import { box, hline, sans } from './plate'
import type { FigureCanvas, FigureControl, FigureFrame, FigureParams, FigureSpec } from './types'

type Palette = 'system' | 'counter' | 'accent' | 'reference' | 'muted'

const colorOf = (role: Palette): string =>
  role === 'counter'
    ? Plot.COLOR.counter
    : role === 'accent'
      ? Plot.COLOR.accent
      : role === 'reference'
        ? Plot.COLOR.reference
        : role === 'muted'
          ? Plot.COLOR.muted
          : Plot.COLOR.system

const num = (p: FigureParams, key: string, fallback: number): number =>
  typeof p[key] === 'number' ? (p[key] as number) : fallback

const str = (p: FigureParams, key: string, fallback: string): string =>
  typeof p[key] === 'string' ? (p[key] as string) : fallback

const claim = (
  g: FigureCanvas,
  wide: string,
  narrow: string,
  readout: string,
  narrowReadout = readout,
): number => {
  const maxW = g.w - 32
  const raw = g.w < 520 ? narrow : wide
  let size = Plot.SIZE.claim
  let text = raw
  while (size > Plot.SIZE.min && Plot.measure(g.ctx, text, size, 600) > maxW) size -= 1
  text = Plot.ellipsis(g.ctx, text, maxW, size, 600)
  sans(g, text, g.w - 16, 16, 'right', Plot.COLOR.ink, size, 600, true)
  if (readout) {
    const muted = g.w < 520 ? narrowReadout : readout
    sans(g, Plot.ellipsis(g.ctx, muted, maxW, Plot.SIZE.tick, 500), g.w - 16, 34, 'right', Plot.COLOR.muted, Plot.SIZE.tick, 500)
  }
  return 48
}

const autoRange = (
  series: ReadonlyArray<{ fn: (x: number, params: FigureParams) => number }>,
  domain: readonly [number, number],
  params: FigureParams,
): readonly [number, number] => {
  let lo = Infinity
  let hi = -Infinity
  for (let i = 0; i <= 80; i += 1) {
    const x = domain[0] + ((domain[1] - domain[0]) * i) / 80
    for (const s of series) {
      const y = s.fn(x, params)
      if (!Number.isFinite(y)) continue
      lo = Math.min(lo, y)
      hi = Math.max(hi, y)
    }
  }
  if (!Number.isFinite(lo) || !Number.isFinite(hi)) return [0, 1]
  if (lo === hi) return [lo - 1, hi + 1]
  const pad = (hi - lo) * 0.12
  return [lo - pad, hi + pad]
}

/* ---------------------------------------------------------------------------
   Curve family
--------------------------------------------------------------------------- */

export type CurveSeries = Readonly<{
  label: string
  color: Palette
  fn: (x: number, params: FigureParams) => number
  dashed?: boolean
}>

export const curveFigure = (o: {
  id: string
  title: string
  summary: string
  xLabel: string
  yLabel: string
  xDomain: readonly [number, number]
  yDomain?: readonly [number, number] | 'auto'
  series: (params: FigureParams) => ReadonlyArray<CurveSeries>
  controls?: ReadonlyArray<FigureControl>
  frames?: ReadonlyArray<FigureFrame>
  height?: (w: number) => number
  probe?: (x: number, params: FigureParams) => string
  /* Opt into the host ambient loop (dashed series flow). Only specs whose
     series actually use dashed lines should set this. */
  ambient?: boolean
  annotate?: (g: FigureCanvas, p: Projection, params: FigureParams) => void
  readout?: (params: FigureParams) => Readonly<{ wide: string; narrow?: string }>
}): FigureSpec => ({
  id: o.id,
  title: o.title,
  summary: o.summary,
  controls: o.controls ?? [],
  frames: o.frames,
  height: o.height ?? ((w) => (w < 560 ? 300 : 320)),
  probe: Boolean(o.probe),
  ambientLoop: o.ambient === true,
  draw: (g, params, frame) => {
    const series = o.series(params)
    const yRange = o.yDomain === 'auto' || o.yDomain === undefined
      ? autoRange(series, o.xDomain, params)
      : o.yDomain
    const readout = o.readout ? o.readout(params) : { wide: '' }
    const top = claim(g, o.title, o.title, readout.wide, readout.narrow ?? readout.wide)

    const boxed = Plot.axes(g, {
      box: { x: 56, y: top + 10, w: g.w - 112, h: g.h - top - 62 },
      x: [o.xDomain[0], o.xDomain[1]],
      y: [yRange[0], yRange[1]],
      xLabel: g.w < 400 ? '' : o.xLabel,
      yLabel: g.w < 560 ? '' : o.yLabel,
      grid: true,
      fill: true,
      xTicks: 3,
      yTicks: 3,
    })

    series.forEach((s) => {
      g.ctx.save()
      /* Curves clip to the axes box: a hyperbola tail must never draw over
         the claim strip or out of the frame at extreme parameters. */
      g.ctx.beginPath()
      g.ctx.rect(boxed.box.x, boxed.box.y, boxed.box.w, boxed.box.h)
      g.ctx.clip()
      g.ctx.strokeStyle = colorOf(s.color)
      g.ctx.lineWidth = s.dashed ? Plot.LINE.hair : Plot.LINE.data
      if (s.dashed) {
        /* Demo-repo port: dashed counterlines flow with ambient time so the
           mechanism shows direction. Static under reduced motion (ambient 0). */
        g.ctx.setLineDash([2, 12])
        if (frame.ambient > 0) g.ctx.lineDashOffset = -frame.ambient * 42
      }
      g.ctx.beginPath()
      for (let i = 0; i <= 260; i += 1) {
        const x = o.xDomain[0] + ((o.xDomain[1] - o.xDomain[0]) * i) / 260
        const y = s.fn(x, params)
        if (!Number.isFinite(y)) continue
        const px = boxed.x(x)
        const py = boxed.y(y)
        if (i === 0) g.ctx.moveTo(px, py)
        else g.ctx.lineTo(px, py)
      }
      g.ctx.stroke()
      g.ctx.restore()
    })

    /* Inline legend, bottom-left inside the frame: no box, no swatches. */
    let legendY = boxed.box.y + boxed.box.h - 10
    series.forEach((s, index) => {
      const y = legendY - index * 18
      g.ctx.save()
      g.ctx.strokeStyle = colorOf(s.color)
      g.ctx.lineWidth = s.dashed ? Plot.LINE.hair : Plot.LINE.data
      if (s.dashed) {
        /* Demo-repo port: dashed counterlines flow with ambient time so the
           mechanism shows direction. Static under reduced motion (ambient 0). */
        g.ctx.setLineDash([2, 12])
        if (frame.ambient > 0) g.ctx.lineDashOffset = -frame.ambient * 42
      }
      g.ctx.beginPath()
      g.ctx.moveTo(boxed.box.x + 10, y)
      g.ctx.lineTo(boxed.box.x + 26, y)
      g.ctx.stroke()
      g.ctx.restore()
      sans(g, s.label, boxed.box.x + 32, y, 'left', Plot.COLOR.muted, Plot.SIZE.tick, 500, true)
    })
    legendY -= series.length * 18

    o.annotate?.(g, boxed, params)

    if (o.probe && frame.pointer.inside) {
      const x = boxed.invX(frame.pointer.x)
      if (x >= o.xDomain[0] && x <= o.xDomain[1]) {
        const px = boxed.x(x)
        g.ctx.save()
        g.ctx.strokeStyle = Plot.COLOR.ink
        g.ctx.globalAlpha = 0.45
        g.ctx.lineWidth = Plot.LINE.hair
        g.ctx.setLineDash([2, 4])
        g.ctx.beginPath()
        g.ctx.moveTo(px, boxed.box.y)
        g.ctx.lineTo(px, boxed.box.y + boxed.box.h)
        g.ctx.stroke()
        g.ctx.restore()
        const label = o.probe(x, params)
        if (label) {
          const lx = Math.min(g.w - 12, Math.max(boxed.box.x + 70, px + 60))
          sans(g, label, lx, boxed.box.y + 16, 'right', Plot.COLOR.ink, Plot.SIZE.tick, 600, true)
        }
      }
    }
  },
})

/* ---------------------------------------------------------------------------
   Bar comparison
--------------------------------------------------------------------------- */

export type BarDatum = Readonly<{
  label: string
  value: number
  color?: Palette
  note?: string
}>

export const barsFigure = (o: {
  id: string
  title: string
  summary: string
  unit?: string
  max?: number
  bars: (params: FigureParams) => ReadonlyArray<BarDatum>
  controls?: ReadonlyArray<FigureControl>
  frames?: ReadonlyArray<FigureFrame>
  height?: (w: number) => number
  readout?: (params: FigureParams) => Readonly<{ wide: string; narrow?: string }>
}): FigureSpec => ({
  id: o.id,
  title: o.title,
  summary: o.summary,
  controls: o.controls ?? [],
  frames: o.frames,
  height: o.height ?? ((w) => (w < 560 ? 260 : 280)),
  draw: (g, params) => {
    const bars = o.bars(params)
    const readout = o.readout ? o.readout(params) : { wide: '' }
    const top = claim(g, o.title, o.title, readout.wide, readout.narrow ?? readout.wide)
    const max = o.max ?? Math.max(1, ...bars.map((b) => Math.abs(b.value))) * 1.1
    const hasNotes = bars.some((b) => b.note)
    const rowH = Math.max(30, Math.min(hasNotes ? 42 : 34, (g.h - top - 30) / Math.max(1, bars.length)))
    const labelW = Math.min(220, Math.max(90, g.w * 0.34))
    const x0 = 16
    const x1 = g.w - 16
    const barX = x0 + labelW
    const barW = x1 - barX - 54

    bars.forEach((rawBar, index) => {
      /* Negative bars are an unwanted state (scores clamped at the source in
         some figures, computed in others): a bar never draws below zero. */
      const bar = { ...rawBar, value: Math.max(0, rawBar.value) }
      const y = top + 12 + index * rowH
      sans(g, Plot.ellipsis(g.ctx, bar.label, labelW - 8, Plot.SIZE.tick, 500), x0, y + rowH / 2, 'left', Plot.COLOR.ink, Plot.SIZE.tick, 500)
      g.ctx.save()
      g.ctx.fillStyle = Plot.COLOR.grid
      g.ctx.fillRect(barX, y + rowH / 2 - 5, barW, 10)
      g.ctx.fillStyle = colorOf(bar.color ?? 'system')
      const w = Math.max(2, (Math.abs(bar.value) / max) * barW)
      g.ctx.fillRect(barX, y + rowH / 2 - 5, w, 10)
      g.ctx.restore()
      const text = `${bar.value.toFixed(bar.value < 10 && bar.value % 1 !== 0 ? 1 : 0)}${o.unit ?? ''}`
      sans(g, text, x1, y + rowH / 2, 'right', Plot.COLOR.ink, Plot.SIZE.tick, 600)
      if (bar.note) sans(g, Plot.ellipsis(g.ctx, bar.note, g.w - 32 - x0, Plot.SIZE.tick, 500), x0, y + rowH / 2 + 16, 'left', Plot.COLOR.muted, Plot.SIZE.tick, 500)
    })
  },
})

/* ---------------------------------------------------------------------------
   Occupancy grid
--------------------------------------------------------------------------- */

export type Segment = Readonly<{ x0: number; y0: number; x1: number; y1: number }>

export const gridFigure = (o: {
  id: string
  title: string
  summary: string
  scene: ReadonlyArray<Segment>
  room: Readonly<{ w: number; h: number }>
  cell: FigureControl & { kind: 'Slider' }
  frames?: ReadonlyArray<FigureFrame>
  height?: (w: number) => number
}): FigureSpec => ({
  id: o.id,
  title: o.title,
  summary: o.summary,
  controls: [o.cell],
  frames: o.frames,
  height: o.height ?? ((w) => (w < 560 ? 300 : 324)),
  probe: true,
  draw: (g, params, frame) => {
    const cell = num(params, o.cell.id, o.cell.value)
    const room = o.room
    const points: Array<readonly [number, number]> = []
    for (const seg of o.scene) {
      const len = Math.hypot(seg.x1 - seg.x0, seg.y1 - seg.y0)
      const n = Math.max(2, Math.ceil(len / 0.02))
      for (let i = 0; i <= n; i += 1) {
        points.push([seg.x0 + ((seg.x1 - seg.x0) * i) / n, seg.y0 + ((seg.y1 - seg.y0) * i) / n])
      }
    }
    const occupied = new Set<string>()
    for (const [x, y] of points) {
      const cx = Math.floor(Math.min(room.w - 1e-6, Math.max(0, x)) / cell)
      const cy = Math.floor(Math.min(room.h - 1e-6, Math.max(0, y)) / cell)
      occupied.add(`${cx}:${cy}`)
    }
    const top = claim(
      g,
      o.title,
      o.title,
      `${occupied.size} cells · offset ≤ ${(cell * 0.7071).toFixed(2)} m`,
      `${occupied.size} cells`,
    )
    const pad = 16
    const availW = g.w - pad * 2
    const availH = g.h - top - 42
    const scale = Math.min(availW / room.w, availH / room.h)
    const drawW = room.w * scale
    const drawH = room.h * scale
    const ox = pad + (availW - drawW) / 2
    const oy = top + (availH - drawH) / 2
    const px = (x: number): number => ox + x * scale
    const py = (y: number): number => oy + drawH - y * scale
    const cols = Math.round(room.w / cell)
    const rows = Math.round(room.h / cell)
    const cw = drawW / cols
    const ch = drawH / rows

    occupied.forEach((key) => {
      const [cxs, cys] = key.split(':')
      const cx = Number(cxs)
      const cy = Number(cys)
      g.ctx.save()
      g.ctx.fillStyle = Plot.tint(Plot.COLOR.system, 0.3, 0.28)
      g.ctx.fillRect(px(cx * cell) + 0.4, py((cy + 1) * cell) + 0.4, cw - 0.8, ch - 0.8)
      g.ctx.restore()
    })

    g.ctx.save()
    g.ctx.strokeStyle = Plot.tint(Plot.COLOR.reference, 0.4, 0.32)
    g.ctx.lineWidth = Plot.LINE.hair
    g.ctx.beginPath()
    for (const seg of o.scene) {
      g.ctx.moveTo(px(seg.x0), py(seg.y0))
      g.ctx.lineTo(px(seg.x1), py(seg.y1))
    }
    g.ctx.stroke()
    g.ctx.restore()

    hline(g, px(0), px(room.w), py(0) + 12, Plot.COLOR.rule)
    sans(g, `${room.w} m`, px(room.w / 2), py(0) + 22, 'center', Plot.COLOR.tick, Plot.SIZE.tick, 500)

    if (frame.pointer.inside) {
      const gx = Math.floor((frame.pointer.x - ox) / (scale * cell))
      const gy = Math.floor((room.h - (frame.pointer.y - oy) / scale) / cell)
      if (gx >= 0 && gy >= 0 && gx < cols && gy < rows) {
        g.ctx.save()
        g.ctx.strokeStyle = Plot.COLOR.ink
        g.ctx.lineWidth = Plot.LINE.guide
        g.ctx.strokeRect(px(gx * cell) + 0.5, py((gy + 1) * cell) + 0.5, cw - 1, ch - 1)
        g.ctx.restore()
        sans(
          g,
          `cell ${gx},${gy} · ${occupied.has(`${gx}:${gy}`) ? 'occupied' : 'free'}`,
          Math.min(g.w - 10, px(gx * cell) + cw + 10),
          Math.max(top + 10, py((gy + 1) * cell) - 8),
          'left',
          Plot.COLOR.ink,
          Plot.SIZE.tick,
          600,
          true,
        )
      }
    }
  },
})

/* ---------------------------------------------------------------------------
   Particle cloud (2-D)
--------------------------------------------------------------------------- */

const pseudo = (i: number, salt: number): number => {
  const v = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453
  return v - Math.floor(v)
}
const gauss = (i: number, salt: number): number => {
  const u1 = Math.max(1e-6, pseudo(i, salt))
  const u2 = pseudo(i, salt + 1)
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2)
}

export const particleFigure = (o: {
  id: string
  title: string
  summary: string
  count: FigureControl & { kind: 'Slider' }
  spread: FigureControl & { kind: 'Slider' }
  frames?: ReadonlyArray<FigureFrame>
  height?: (w: number) => number
  center?: (params: FigureParams) => readonly [number, number]
  readout?: (params: FigureParams) => Readonly<{ wide: string; narrow?: string }>
}): FigureSpec => ({
  id: o.id,
  title: o.title,
  summary: o.summary,
  controls: [o.count, o.spread],
  frames: o.frames,
  height: o.height ?? ((w) => (w < 560 ? 300 : 320)),
  draw: (g, params, _frame) => {
    const n = Math.round(num(params, o.count.id, o.count.value))
    const spread = num(params, o.spread.id, o.spread.value)
    const [cxu, cyu] = o.center ? o.center(params) : [0.5, 0.5]
    const readout = o.readout ? o.readout(params) : { wide: `${n} particles` }
    const top = claim(g, o.title, o.title, readout.wide, readout.narrow ?? readout.wide)
    const pad = 18
    const w = g.w - pad * 2
    const h = g.h - top - 34
    const ox = pad
    const oy = top + 6
    const cx = ox + cxu * w
    const cy = oy + cyu * h

    g.ctx.save()
    g.ctx.fillStyle = Plot.tint(Plot.COLOR.system, 0.04, 0.03)
    g.ctx.fillRect(ox, oy, w, h)
    g.ctx.restore()
    box(g, ox, oy, w, h, Plot.COLOR.rule)

    for (let i = 0; i < n; i += 1) {
      const x = cx + gauss(i, 1) * spread * w * 0.22
      const y = cy + gauss(i, 2) * spread * h * 0.22
      const inside = x > ox + 4 && x < ox + w - 4 && y > oy + 4 && y < oy + h - 4
      if (!inside) continue
      g.ctx.save()
      g.ctx.fillStyle = Plot.tint(Plot.COLOR.system, 0.4, 0.55)
      g.ctx.beginPath()
      g.ctx.arc(x, y, 2.4, 0, Math.PI * 2)
      g.ctx.fill()
      g.ctx.restore()
    }

    /* Static estimate marker ring: the crosshair marks the estimate; a
       breathing radius was decoration with no purpose (remove-animations). */
    g.ctx.save()
    g.ctx.strokeStyle = Plot.COLOR.ink
    g.ctx.lineWidth = Plot.LINE.data
    g.ctx.beginPath()
    g.ctx.moveTo(cx - 7, cy - 7)
    g.ctx.lineTo(cx + 7, cy + 7)
    g.ctx.moveTo(cx + 7, cy - 7)
    g.ctx.lineTo(cx - 7, cy + 7)
    g.ctx.stroke()
    g.ctx.restore()
    g.ctx.save()
    g.ctx.strokeStyle = Plot.tint(Plot.COLOR.ink, 0.5, 0.5)
    g.ctx.lineWidth = Plot.LINE.hair
    g.ctx.beginPath()
    g.ctx.arc(cx, cy, 8.5, 0, Math.PI * 2)
    g.ctx.stroke()
    g.ctx.restore()
    sans(g, 'estimate', cx + 10, cy - 10, 'left', Plot.COLOR.ink, Plot.SIZE.tick, 600, true)
  },
})

/* Re-export helpers used by bespoke lecture figures. */
export { claim as figureClaim, colorOf, gauss as gaussianSample, pseudo as pseudoRandom, num as numParam, str as strParam }
