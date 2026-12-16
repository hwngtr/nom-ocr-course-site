/* Shared, bounds-safe plate factories for the Nôm OCR reader.
   Every label goes through plate.ts sans/mono or Plot.text, so the bounds
   collector sees all ink. Figures that need their own drawing can still use
   the same helpers directly. */

import { Plot } from './kernel'
import { figureClaim } from './claim'
import { box, numParam, sans } from './plate'
import type { FigureSpec } from './types'

export type StageItem = Readonly<{
  short: string
  detail: ReadonlyArray<string>
}>

const pad2 = (value: number): string => String(value).padStart(2, '0')

const wrapLines = (
  g: { ctx: CanvasRenderingContext2D; w: number },
  text: string,
  maxWidth: number,
  size: number,
  weight: number,
  maxLines: number,
): ReadonlyArray<string> => {
  const words = text.split(/\s+/)
  const lines: Array<string> = []
  let line = ''
  for (const word of words) {
    const candidate = line.length === 0 ? word : `${line} ${word}`
    if (Plot.measure(g.ctx, candidate, size, weight) > maxWidth && line.length > 0) {
      lines.push(line)
      line = word
    } else {
      line = candidate
    }
  }
  if (line.length > 0) lines.push(line)
  if (lines.length <= maxLines) return lines
  const kept = lines.slice(0, maxLines)
  kept[maxLines - 1] = Plot.ellipsis(g.ctx, `${kept[maxLines - 1]} ${lines.slice(maxLines).join(' ')}`, maxWidth, size, weight)
  return kept
}

const gridLayout = (g: { w: number }, top: number, cols: number, rowH: number, gap: number) => {
  const x0 = 16
  const cellW = (g.w - 32 - gap * (cols - 1)) / cols
  return { x0, cellW, rowH, gap, top }
}

/* ---------------------------------------------------------------------------
   Interactive stage grid: one active step, detail lines below.

   Used for pipeline maps, checkpoints, loops and recaps. The slider names the
   active stage; story frames can step through the stages via params.stage.
--------------------------------------------------------------------------- */

export const stageFigure = (o: {
  id: string
  title: string
  narrowTitle?: string
  summary: string
  stageLabel?: string
  stages: ReadonlyArray<StageItem>
  frames?: FigureSpec['frames']
  height?: (w: number) => number
}): FigureSpec => {
  const firstStage = o.frames?.[0]?.params?.stage
  const initialStage =
    typeof firstStage === 'number' ? Math.min(o.stages.length, Math.max(1, Math.round(firstStage))) : 1
  return {
  id: o.id,
  title: o.title,
  summary: o.summary,
  controls: [
    {
      kind: 'Slider',
      id: 'stage',
      label: o.stageLabel ?? 'Stage',
      min: 1,
      max: o.stages.length,
      step: 1,
      value: initialStage,
      unit: '',
    },
  ],
  frames: o.frames,
  height: o.height ?? ((w) => (w < 560 ? 336 : 244)),
  draw: (g, params) => {
    const n = o.stages.length
    const narrow = g.w < 520
    const active = Math.min(n, Math.max(1, Math.round(numParam(params, 'stage', initialStage))))
    const current = o.stages[active - 1]!
    const top = figureClaim(
      g,
      o.title,
      o.narrowTitle ?? o.title,
      `stage ${active} / ${n}`,
      `${active}/${n}`,
    )
    const cols = narrow ? 2 : n <= 4 ? n : n <= 8 ? 4 : 5
    const gap = narrow ? 6 : 8
    const rowH = narrow ? 30 : 32
    const rows = Math.ceil(n / cols)
    const gridTop = top + 6
    const { x0, cellW } = gridLayout(g, gridTop, cols, rowH, gap)

    o.stages.forEach((stage, index) => {
      const row = Math.floor(index / cols)
      const col = index % cols
      const x = x0 + col * (cellW + gap)
      const y = gridTop + row * (rowH + gap)
      const isActive = index === active - 1
      g.ctx.save()
      if (isActive) {
        g.ctx.fillStyle = Plot.tint(Plot.COLOR.accent, 0.35, 0.14)
        g.ctx.fillRect(x, y, cellW, rowH)
        g.ctx.strokeStyle = Plot.COLOR.accent
        g.ctx.lineWidth = Plot.LINE.data
        g.ctx.strokeRect(x + 0.5, y + 0.5, cellW - 1, rowH - 1)
      } else {
        g.ctx.fillStyle = Plot.COLOR.stage
        g.ctx.fillRect(x, y, cellW, rowH)
        g.ctx.strokeStyle = Plot.COLOR.rule
        g.ctx.lineWidth = Plot.LINE.hair
        g.ctx.strokeRect(x + 0.5, y + 0.5, cellW - 1, rowH - 1)
      }
      g.ctx.restore()
      sans(
        g,
        `${pad2(index + 1)} ${stage.short}`,
        x + 8,
        y + rowH / 2,
        'left',
        isActive ? Plot.COLOR.ink : Plot.COLOR.muted,
        Plot.SIZE.tick,
        isActive ? 600 : 500,
      )
    })

    const gridBottom = gridTop + rows * rowH + (rows - 1) * gap
    const lineH = narrow ? 15 : 18
    const size = narrow ? Plot.SIZE.tick : Plot.SIZE.label
    const wrapped: Array<Readonly<{ text: string; first: boolean }>> = []
    current.detail.slice(0, 3).forEach((line, index) => {
      const parts = narrow
        ? wrapLines(g, line, g.w - 32, Plot.SIZE.tick, index === 0 ? 600 : 500, 2)
        : [line]
      parts.forEach((part, partIndex) => {
        if (wrapped.length < 6) wrapped.push({ text: part, first: index === 0 && partIndex === 0 })
      })
    })
    const startY = Math.min(g.h - 20 - (wrapped.length - 1) * lineH, gridBottom + 16)
    wrapped.forEach((line, index) => {
      sans(
        g,
        line.text,
        16,
        startY + index * lineH,
        'left',
        line.first ? Plot.COLOR.ink : Plot.COLOR.muted,
        line.first ? size : narrow ? Plot.SIZE.tick : Plot.SIZE.tick,
        line.first ? 600 : 500,
      )
    })
  },
  }
}

/* ---------------------------------------------------------------------------
   Fifteen-week course map for the About note.
--------------------------------------------------------------------------- */

export const courseMapFigure = (o: {
  id: string
  title: string
  narrowTitle?: string
  summary: string
  weeks: ReadonlyArray<StageItem>
  frames?: FigureSpec['frames']
}): FigureSpec => {
  const firstWeek = o.frames?.[0]?.params?.week
  const initialWeek =
    typeof firstWeek === 'number' ? Math.min(o.weeks.length, Math.max(1, Math.round(firstWeek))) : 1
  return {
  id: o.id,
  title: o.title,
  summary: o.summary,
  controls: [
    {
      kind: 'Slider',
      id: 'week',
      label: 'Week',
      min: 1,
      max: o.weeks.length,
      step: 1,
      value: initialWeek,
      unit: '',
    },
  ],
  frames: o.frames,
  height: (w) => (w < 560 ? 328 : 264),
  draw: (g, params) => {
    const n = o.weeks.length
    const narrow = g.w < 520
    const active = Math.min(n, Math.max(1, Math.round(numParam(params, 'week', initialWeek))))
    const current = o.weeks[active - 1]!
    const top = figureClaim(g, o.title, o.narrowTitle ?? o.title, `week ${pad2(active)} / ${n}`, `${pad2(active)}/${n}`)
    const cols = narrow ? 3 : 5
    const gap = narrow ? 6 : 8
    const rowH = narrow ? 26 : 28
    const rows = Math.ceil(n / cols)
    const gridTop = top + 6
    const { x0, cellW } = gridLayout(g, gridTop, cols, rowH, gap)
    o.weeks.forEach((week, index) => {
      const row = Math.floor(index / cols)
      const col = index % cols
      const x = x0 + col * (cellW + gap)
      const y = gridTop + row * (rowH + gap)
      const isActive = index === active - 1
      g.ctx.save()
      if (isActive) {
        g.ctx.fillStyle = Plot.tint(Plot.COLOR.accent, 0.35, 0.14)
        g.ctx.fillRect(x, y, cellW, rowH)
        g.ctx.strokeStyle = Plot.COLOR.accent
        g.ctx.lineWidth = Plot.LINE.data
        g.ctx.strokeRect(x + 0.5, y + 0.5, cellW - 1, rowH - 1)
      } else {
        g.ctx.fillStyle = Plot.COLOR.stage
        g.ctx.fillRect(x, y, cellW, rowH)
        g.ctx.strokeStyle = Plot.COLOR.rule
        g.ctx.lineWidth = Plot.LINE.hair
        g.ctx.strokeRect(x + 0.5, y + 0.5, cellW - 1, rowH - 1)
      }
      g.ctx.restore()
      sans(
        g,
        `${pad2(index + 1)} ${week.short}`,
        x + 7,
        y + rowH / 2,
        'left',
        isActive ? Plot.COLOR.ink : Plot.COLOR.muted,
        Plot.SIZE.tick,
        isActive ? 600 : 500,
      )
    })
    const gridBottom = gridTop + rows * rowH + (rows - 1) * gap
    const lineH = narrow ? 15 : 18
    const wrapped: Array<Readonly<{ text: string; first: boolean }>> = []
    current.detail.slice(0, 3).forEach((line, index) => {
      const parts = narrow
        ? wrapLines(g, line, g.w - 32, Plot.SIZE.tick, index === 0 ? 600 : 500, 2)
        : [line]
      parts.forEach((part, partIndex) => {
        if (wrapped.length < 6) wrapped.push({ text: part, first: index === 0 && partIndex === 0 })
      })
    })
    const startY = Math.min(g.h - 20 - (wrapped.length - 1) * lineH, gridBottom + 14)
    wrapped.forEach((line, index) => {
      sans(
        g,
        line.text,
        16,
        startY + index * lineH,
        'left',
        line.first ? Plot.COLOR.ink : Plot.COLOR.muted,
        line.first && !narrow ? Plot.SIZE.label : Plot.SIZE.tick,
        line.first ? 600 : 500,
      )
    })
  },
  }
}

/* Small shared helper for outline-only callouts in bespoke plates. */
export const outlineBox = (
  g: { ctx: CanvasRenderingContext2D },
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
  filled = false,
): void => {
  g.ctx.save()
  if (filled) {
    g.ctx.fillStyle = Plot.tint(color, 0.3, 0.14)
    g.ctx.fillRect(x, y, w, h)
  }
  g.ctx.strokeStyle = color
  g.ctx.lineWidth = Plot.LINE.guide
  g.ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1)
  g.ctx.restore()
}

export { box }
