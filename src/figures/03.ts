/* Figure set for Week 03 — detection I.
   Hero: two 100 by 100 boxes with a shifted prediction, an IoU gauge, and a
   0.50 threshold test. Supporting: precision, recall, and F1 bars from counts. */

import { Plot } from './kernel'
import { figureClaim } from './claim'
import { box, numParam, sans } from './plate'
import { barsFigure } from './archetypes'
import type { FigureParams, FigureSpec } from './types'

const THRESHOLD = 0.5

const clamp = (value: number, min: number, max: number): number => Math.min(max, Math.max(min, value))
const clampInt = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, Math.round(value)))

const overlapOf = (dx: number, dy: number) => {
  const iw = Math.max(0, 100 - Math.abs(dx))
  const ih = Math.max(0, 100 - Math.abs(dy))
  const inter = iw * ih
  const union = 20000 - inter
  return { inter, union, iou: union > 0 ? inter / union : 0 }
}

const drawStage = (g: Parameters<FigureSpec['draw']>[0], stageX: number, stageY: number, size: number, dx: number, dy: number): void => {
  const k = size / 200
  const gw = 100 * k
  const gx = stageX + 50 * k
  const gy = stageY + 50 * k
  const px = gx + dx * k
  const py = gy + dy * k
  box(g, stageX, stageY, size, size, Plot.COLOR.rule)

  const ix0 = Math.max(gx, px)
  const ix1 = Math.min(gx + gw, px + gw)
  const iy0 = Math.max(gy, py)
  const iy1 = Math.min(gy + gw, py + gw)
  if (ix1 > ix0 && iy1 > iy0) {
    g.ctx.save()
    g.ctx.fillStyle = Plot.tint(Plot.COLOR.reference, 0.3, 0.18)
    g.ctx.fillRect(ix0, iy0, ix1 - ix0, iy1 - iy0)
    g.ctx.restore()
  }

  g.ctx.save()
  g.ctx.strokeStyle = Plot.COLOR.system
  g.ctx.lineWidth = Plot.LINE.data
  g.ctx.strokeRect(gx, gy, gw, gw)
  g.ctx.strokeStyle = Plot.COLOR.counter
  g.ctx.strokeRect(px, py, gw, gw)
  g.ctx.restore()

  sans(g, 'G', gx + 7, gy + gw - 11, 'left', Plot.COLOR.system, Plot.SIZE.tick, 600, true)
  sans(g, 'P', px + gw - 7, py + 11, 'right', Plot.COLOR.counter, Plot.SIZE.tick, 600, true)
}

const drawGauge = (
  g: Parameters<FigureSpec['draw']>[0],
  x0: number,
  x1: number,
  y: number,
  iou: number,
  color: string,
  tickLabel: string | null,
  endLabels: boolean,
): void => {
  const barW = x1 - x0
  g.ctx.save()
  g.ctx.fillStyle = Plot.COLOR.grid
  g.ctx.fillRect(x0, y - 4, barW, 8)
  g.ctx.fillStyle = color
  g.ctx.fillRect(x0, y - 4, Math.max(0, iou * barW), 8)
  g.ctx.strokeStyle = Plot.COLOR.ink
  g.ctx.lineWidth = Plot.LINE.guide
  const tx = x0 + THRESHOLD * barW
  g.ctx.beginPath()
  g.ctx.moveTo(tx, y - 10)
  g.ctx.lineTo(tx, y + 10)
  g.ctx.stroke()
  g.ctx.restore()

  if (tickLabel) {
    sans(g, tickLabel, tx, y - 22, 'center', Plot.COLOR.ink, Plot.SIZE.tick, 600)
  }
  if (endLabels) {
    sans(g, '0', x0, y + 20, 'left', Plot.COLOR.muted, Plot.SIZE.tick, 500)
    sans(g, '0.50', tx, y + 20, 'center', Plot.COLOR.muted, Plot.SIZE.tick, 500)
    sans(g, '1', x1, y + 20, 'right', Plot.COLOR.muted, Plot.SIZE.tick, 500)
  }
}

const iouBoxesFigure: FigureSpec = {
  id: 'nom03-iou-boxes',
  title: 'IoU turns box overlap into a match test',
  summary:
    'A ground-truth box and a shifted prediction box on a square stage. Move the x and y sliders to shift the prediction. The gauge and readout compare IoU with the 0.50 match threshold.',
  controls: [
    {
      kind: 'Slider',
      id: 'dx',
      label: 'Shift x',
      min: -50,
      max: 50,
      step: 5,
      value: 0,
      unit: 'px',
    },
    {
      kind: 'Slider',
      id: 'dy',
      label: 'Shift y',
      min: -50,
      max: 50,
      step: 5,
      value: 0,
      unit: 'px',
    },
  ],
  frames: [
    { caption: 'The two boxes coincide, so IoU is 1.00 and the match passes.', t: 0, params: { dx: 0, dy: 0 } },
    { caption: 'A shift of 15 pixels gives IoU 0.74, still above 0.50.', t: 0, params: { dx: 15, dy: 0 } },
    { caption: 'A shift of 30 by 20 pixels drops IoU to 0.39, below 0.50.', t: 0, params: { dx: 30, dy: 20 } },
  ],
  height: (w) => (w < 560 ? 336 : 320),
  draw: (g, params) => {
    const narrow = g.w < 520
    const dx = clamp(numParam(params, 'dx', 0), -50, 50)
    const dy = clamp(numParam(params, 'dy', 0), -50, 50)
    const { inter, union, iou } = overlapOf(dx, dy)
    const tp = iou >= THRESHOLD
    const tone = tp ? Plot.COLOR.system : Plot.COLOR.counter
    const top = figureClaim(
      g,
      'IoU turns box overlap into a match test',
      'Overlap decides a match',
      `IoU ${iou.toFixed(3)} · ${tp ? 'TP' : 'FP'} at threshold 0.50`,
      `IoU ${iou.toFixed(2)} · ${tp ? 'TP' : 'FP'}`,
    )

    if (narrow) {
      const size = Math.min(156, g.w - 64)
      const stageX = (g.w - size) / 2
      const stageY = top + 10
      drawStage(g, stageX, stageY, size, dx, dy)

      const rowA = stageY + size + 22
      sans(g, `IoU ${iou.toFixed(3)}`, 16, rowA, 'left', Plot.COLOR.ink, Plot.SIZE.label, 600)
      sans(
        g,
        `${tp ? 'TP' : 'FP'} · ${tp ? 'at or above 0.50' : 'below 0.50'}`,
        g.w - 16,
        rowA,
        'right',
        tone,
        Plot.SIZE.tick,
        600,
      )

      const gaugeY = rowA + 28
      drawGauge(g, 16, g.w - 16, gaugeY, iou, tone, null, true)
      sans(
        g,
        `IoU = ${inter} / ${union}`,
        16,
        gaugeY + 42,
        'left',
        Plot.COLOR.muted,
        Plot.SIZE.tick,
        500,
      )
      return
    }

    const leftW = Math.min(360, Math.max(210, g.w * 0.36))
    const size = Math.min(leftW - 12, g.h - top - 64)
    const stageX = 16 + (leftW - size) / 2
    const stageY = top + 12
    drawStage(g, stageX, stageY, size, dx, dy)

    const legendY = Math.min(g.h - 26, stageY + size + 24)
    sans(
      g,
      'G truth · P prediction',
      16 + leftW / 2,
      legendY,
      'center',
      Plot.COLOR.muted,
      Plot.SIZE.tick,
      500,
    )

    const panelX = 16 + leftW + 16
    const panelRight = g.w - 16
    const yA = top + 26
    sans(g, 'IoU', panelX, yA, 'left', Plot.COLOR.muted, Plot.SIZE.tick, 500)
    sans(g, iou.toFixed(3), panelX + 34, yA, 'left', Plot.COLOR.ink, 22, 600)
    sans(
      g,
      tp ? 'TP · IoU ≥ 0.50' : 'FP · IoU < 0.50',
      panelX + 118,
      yA,
      'left',
      tone,
      Plot.SIZE.tick,
      600,
    )
    sans(
      g,
      `intersection ${inter} · union ${union}`,
      panelX,
      yA + 32,
      'left',
      Plot.COLOR.muted,
      Plot.SIZE.tick,
      500,
    )

    const gaugeY = yA + 72
    drawGauge(g, panelX, panelRight, gaugeY, iou, tone, 'τ = 0.50', true)

    sans(
      g,
      `IoU = ${inter} / ${union} = ${iou.toFixed(3)}`,
      panelX,
      gaugeY + 46,
      'left',
      Plot.COLOR.muted,
      Plot.SIZE.tick,
      500,
    )
    sans(g, 'TP when IoU ≥ 0.50.', panelX, gaugeY + 76, 'left', Plot.COLOR.ink, Plot.SIZE.tick, 500)
    sans(g, 'FP when IoU < 0.50 or no match.', panelX, gaugeY + 96, 'left', Plot.COLOR.muted, Plot.SIZE.tick, 500)
    sans(g, 'Unmatched ground truth is FN.', panelX, gaugeY + 116, 'left', Plot.COLOR.muted, Plot.SIZE.tick, 500)
  },
}

const countsOf = (params: FigureParams) => {
  const tp = clampInt(numParam(params, 'tp', 8), 0, 20)
  const fp = clampInt(numParam(params, 'fp', 2), 0, 20)
  const fn = clampInt(numParam(params, 'fn', 3), 0, 20)
  const precision = tp + fp > 0 ? tp / (tp + fp) : 0
  const recall = tp + fn > 0 ? tp / (tp + fn) : 0
  const denom = 2 * tp + fp + fn
  const f1 = denom > 0 ? (2 * tp) / denom : 0
  return { tp, fp, fn, precision, recall, f1 }
}

const metricPrFigure: FigureSpec = barsFigure({
  id: 'nom03-metric-pr',
  title: 'Precision, recall, and F1',
  summary:
    'Three bars show precision, recall, and F1 from true positive, false positive, and false negative counts. Move the sliders to see precision and recall trade off.',
  max: 1,
  controls: [
    { kind: 'Slider', id: 'tp', label: 'True positives (TP)', min: 0, max: 20, step: 1, value: 8, unit: '' },
    { kind: 'Slider', id: 'fp', label: 'False positives (FP)', min: 0, max: 20, step: 1, value: 2, unit: '' },
    { kind: 'Slider', id: 'fn', label: 'False negatives (FN)', min: 0, max: 20, step: 1, value: 3, unit: '' },
  ],
  frames: [
    { caption: 'Eight matched boxes, two extra boxes, and three missed glyphs.', t: 0, params: { tp: 8, fp: 2, fn: 3 } },
    { caption: 'More detections raise recall and lower precision.', t: 0, params: { tp: 8, fp: 5, fn: 1 } },
    { caption: 'A strict cutoff raises precision and lowers recall.', t: 0, params: { tp: 6, fp: 1, fn: 5 } },
  ],
  height: (w) => (w < 560 ? 270 : 280),
  bars: (params) => {
    const c = countsOf(params)
    return [
      { label: 'Precision', value: c.precision, color: 'system' },
      { label: 'Recall', value: c.recall, color: 'accent' },
      { label: 'F1', value: c.f1, color: 'reference' },
    ]
  },
  readout: (params) => {
    const c = countsOf(params)
    const text = `P ${c.precision.toFixed(2)} · R ${c.recall.toFixed(2)} · F1 ${c.f1.toFixed(2)}`
    return { wide: text, narrow: text }
  },
})

export const figures03: ReadonlyArray<FigureSpec> = [iouBoxesFigure, metricPrFigure]
