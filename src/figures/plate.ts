/* Shared Distill.pub v2 canvas drawing primitives:
   - Claim strip, sans/serif/mono helpers, hairline boxes, arrows
   - Haloed leader lines (Study C M8: 3px white underlay + 1px core + target ring)
   - mathText canvas typesetter (never prints literal ^ or _) */

import { Plot } from './kernel'
import type { FigureCanvas, FigureParams } from './types'

export const numParam = (params: FigureParams, key: string, fallback: number): number => {
  const value = params[key]
  return typeof value === 'number' ? value : fallback
}

export const strParam = (params: FigureParams, key: string, fallback: string): string => {
  const value = params[key]
  return typeof value === 'string' ? value : fallback
}

type Align = 'left' | 'center' | 'right'

const fitText = (
  g: FigureCanvas,
  text: string,
  x: number,
  align: Align,
  size: number,
  weight: number,
  font: string,
): Readonly<{ text: string; x: number }> => {
  const edge = 8
  const avail = align === 'right' ? x - edge : align === 'center' ? g.w - edge * 2 : g.w - edge - x
  if (avail <= 0) return { text: '', x }
  const fitted = Plot.ellipsis(g.ctx, text, avail, size, weight, font)
  if (align !== 'center') return { text: fitted, x }
  const w = Plot.measure(g.ctx, fitted, size, weight, font)
  return { text: fitted, x: Math.min(Math.max(x, edge + w / 2), Math.max(edge + w / 2, g.w - edge - w / 2)) }
}

export const sans = (
  g: FigureCanvas,
  text: string,
  x: number,
  y: number,
  align: Align = 'left',
  color: string = Plot.COLOR.ink,
  size: number = Plot.SIZE.label,
  weight = 500,
  halo = false,
): void => {
  const fitted = fitText(g, text, x, align, size, weight, Plot.FONT)
  Plot.text(g.ctx, fitted.text, fitted.x, y, {
    size,
    weight,
    color,
    align,
    baseline: 'middle',
    font: Plot.FONT,
    halo,
  })
}


export const mono = (
  g: FigureCanvas,
  text: string,
  x: number,
  y: number,
  align: Align = 'left',
  color: string = Plot.COLOR.ink,
  size: number = Plot.SIZE.tick,
  halo = false,
): void => {
  const fitted = fitText(g, text, x, align, size, 400, Plot.MONO)
  Plot.text(g.ctx, fitted.text, fitted.x, y, {
    size,
    weight: 400,
    color,
    align,
    baseline: 'middle',
    font: Plot.MONO,
    halo,
  })
}

export const box = (
  g: FigureCanvas,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string = Plot.COLOR.rule,
  dashed = false,
): void => {
  const ctx = g.ctx
  ctx.save()
  ctx.strokeStyle = color
  ctx.lineWidth = Plot.LINE.hair
  if (dashed) ctx.setLineDash([4, 3])
  ctx.strokeRect(x, y, w, h)
  ctx.restore()
}

export const hline = (
  g: FigureCanvas,
  x0: number,
  x1: number,
  y: number,
  color: string = Plot.COLOR.rule,
): void => {
  const ctx = g.ctx
  ctx.save()
  ctx.strokeStyle = color
  ctx.lineWidth = Plot.LINE.hair
  ctx.beginPath()
  ctx.moveTo(x0, y)
  ctx.lineTo(x1, y)
  ctx.stroke()
  ctx.restore()
}

export const arrow = (
  g: FigureCanvas,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  color: string = Plot.COLOR.ink,
  dashed = false,
): void => {
  const ctx = g.ctx
  ctx.save()
  ctx.strokeStyle = color
  ctx.fillStyle = color
  ctx.lineWidth = Plot.LINE.guide
  if (dashed) ctx.setLineDash([5, 4])
  ctx.beginPath()
  ctx.moveTo(x0, y0)
  ctx.lineTo(x1, y1)
  ctx.stroke()
  ctx.setLineDash([])
  /* Explicit filled arrowhead triangle (Study C M8: zoom-invariant weight) */
  const angle = Math.atan2(y1 - y0, x1 - x0)
  const s = 7
  ctx.beginPath()
  ctx.moveTo(x1, y1)
  ctx.lineTo(x1 - s * Math.cos(angle - 0.38), y1 - s * Math.sin(angle - 0.38))
  ctx.lineTo(x1 - s * Math.cos(angle + 0.38), y1 - s * Math.sin(angle + 0.38))
  ctx.closePath()
  ctx.fill()
  ctx.restore()
}

/* Distill double-stroked haloed leader line + target ring (Study C M8: 03_momentum) */
export const haloedLeader = (
  g: FigureCanvas,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  targetRing = true,
): void => {
  const ctx = g.ctx
  ctx.save()
  ctx.strokeStyle = Plot.isDark() ? 'rgba(0,0,0,0.6)' : 'rgba(255,255,255,0.55)'
  ctx.lineWidth = Plot.LINE.halo
  ctx.beginPath()
  ctx.moveTo(x0, y0)
  ctx.lineTo(x1, y1)
  ctx.stroke()

  ctx.strokeStyle = Plot.isDark() ? 'rgba(241,239,232,0.45)' : 'rgba(0,0,0,0.35)'
  ctx.lineWidth = Plot.LINE.hair
  ctx.beginPath()
  ctx.moveTo(x0, y0)
  ctx.lineTo(x1, y1)
  ctx.stroke()

  if (targetRing) {
    ctx.strokeStyle = Plot.isDark() ? 'rgba(0,0,0,0.6)' : 'rgba(255,255,255,0.6)'
    ctx.lineWidth = 4
    ctx.beginPath()
    ctx.arc(x1, y1, 5, 0, Math.PI * 2)
    ctx.stroke()

    ctx.strokeStyle = Plot.isDark() ? 'rgba(241,239,232,0.8)' : 'rgba(0,0,0,0.75)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.arc(x1, y1, 5, 0, Math.PI * 2)
    ctx.stroke()
  }
  ctx.restore()
}

/* Inline 3x14px vertical swatch bar (Study C M8: eliminates boxed legends) */

/* Canvas math typesetter: renders ^ and _ as true superscripts/subscripts. */
type MathRun = Readonly<{ text: string; kind: 'base' | 'sup' | 'sub' }>

const GREEK = /[\u0370-\u03FF]/
const ALNUM = /[A-Za-z0-9]/

const parseMathRuns = (text: string): ReadonlyArray<MathRun> => {
  const runs: Array<MathRun> = []
  let base = ''
  const flushBase = (): void => {
    if (base.length > 0) {
      runs.push({ text: base, kind: 'base' })
      base = ''
    }
  }
  let i = 0
  while (i < text.length) {
    const ch = text[i]!
    if (ch !== '^' && ch !== '_') {
      base += ch
      i++
      continue
    }
    const kind = ch === '^' ? 'sup' : 'sub'
    flushBase()
    i++
    if (text[i] === '{') {
      const end = text.indexOf('}', i)
      const stop = end === -1 ? text.length : end
      runs.push({ text: text.slice(i + 1, stop), kind })
      i = end === -1 ? text.length : end + 1
      continue
    }
    let run = ''
    if (text[i] === '-') {
      run += '-'
      i++
    }
    while (i < text.length && ALNUM.test(text[i]!)) {
      run += text[i]!
      i++
    }
    while (i < text.length && GREEK.test(text[i]!)) {
      run += text[i]!
      i++
    }
    if (run.length === 0 && i < text.length) {
      run = text[i]!
      i++
    }
    runs.push({ text: run, kind })
  }
  flushBase()
  return runs
}

export const mathText = (
  g: FigureCanvas,
  text: string,
  x: number,
  y: number,
  align: Align = 'left',
  color: string = Plot.COLOR.ink,
  size: number = Plot.SIZE.tick,
  font: string = Plot.MONO,
  weight = 400,
): void => {
  const ctx = g.ctx
  const edge = 8
  const avail =
    align === 'right' ? x - edge : align === 'center' ? g.w - edge * 2 : g.w - edge - x
  const fittedText = avail > 0 ? Plot.ellipsis(ctx, text, avail, size, weight, font) : ''
  const runs = parseMathRuns(fittedText)
  const supSize = size * 0.72
  const widths = runs.map((run) => {
    ctx.save()
    ctx.font = `${weight} ${run.kind === 'base' ? size : supSize}px ${font}`
    const width = ctx.measureText(run.text).width
    ctx.restore()
    return width
  })
  const total = widths.reduce((a, b) => a + b, 0)
  let cursor =
    align === 'right'
      ? x - total
      : align === 'center'
        ? Math.min(Math.max(x - total / 2, edge), Math.max(edge, g.w - edge - total))
        : x
  const baseBaseline = y + size * 0.35
  ctx.save()
  ctx.fillStyle = color
  /* Same rule as Plot.text: light ink over coloured ground adds light
     (plus-lighter), dark ink stays source-over. */
  ctx.globalCompositeOperation = Plot.isLightInk(color) ? 'lighter' : 'source-over'
  ctx.textAlign = 'left'
  ctx.textBaseline = 'alphabetic'
  runs.forEach((run, index) => {
    const runSize = run.kind === 'base' ? size : supSize
    ctx.font = `${weight} ${runSize}px ${font}`
    const baseline =
      run.kind === 'sup'
        ? baseBaseline - size * 0.48
        : run.kind === 'sub'
          ? baseBaseline + size * 0.18
          : baseBaseline
    ctx.fillText(run.text, cursor, baseline)
    cursor += widths[index]!
  })
  ctx.restore()
}

/* Consistent top claim strip on every interactive figure. Returns start Y (48).
   The sentence is measured and fitted: a claim that does not fit is stepped
   down to the minimum size and then ellipsised, never drawn off the plate. */
export const claimStrip = (g: FigureCanvas, claim: string, readout: string): number => {
  const maxW = g.w - 32
  let size = Plot.SIZE.claim
  let text = claim
  while (size > Plot.SIZE.min && Plot.measure(g.ctx, text, size, 600) > maxW) size -= 1
  text = Plot.ellipsis(g.ctx, text, maxW, size, 600)
  sans(g, text, g.w - 16, 16, 'right', Plot.COLOR.ink, size, 600)
  if (readout) {
    const fitted = Plot.ellipsis(g.ctx, readout, maxW, Plot.SIZE.tick, 400)
    mono(g, fitted, g.w - 16, 34, 'right', Plot.COLOR.muted)
  }
  return 48
}

