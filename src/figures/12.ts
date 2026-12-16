/* Figure set for Week 12 — pseudo-labeling I.
   Hero: four worked boxes with per-box losses and confidence weights, showing
   weighted contributions and the weighted vs unweighted totals. Supporting:
   the recognize, align, weight, fine-tune and re-infer loop. */

import { Plot } from './kernel'
import { figureClaim } from './claim'
import { hline, mono, mathText, numParam, sans } from './plate'
import { stageFigure } from './nom'
import type { FigureCanvas, FigureSpec } from './types'

type BoxRow = Readonly<{
  id: string
  loss: number
  sliderId?: string
  fallback: number
}>

const BOXES: ReadonlyArray<BoxRow> = [
  { id: 'A', loss: 2.0, sliderId: 'sA', fallback: 0.8 },
  { id: 'B', loss: 1.5, fallback: 0.5 },
  { id: 'C', loss: 3.0, sliderId: 'sC', fallback: 0.3 },
  { id: 'D', loss: 1.0, fallback: 1.0 },
]

const MAX_LOSS = 3.0

const fmt2 = (value: number): string => (Math.round(value * 100) / 100).toFixed(2)

const drawMeter = (
  g: FigureCanvas,
  x: number,
  y: number,
  w: number,
  h: number,
  fraction: number,
  color: string,
): void => {
  const ctx = g.ctx
  const f = Math.max(0, Math.min(1, fraction))
  ctx.save()
  ctx.fillStyle = Plot.COLOR.grid
  ctx.fillRect(x, y, w, h)
  if (f > 0) {
    ctx.fillStyle = color
    ctx.fillRect(x, y, Math.max(2, f * w), h)
  }
  ctx.strokeStyle = Plot.COLOR.rule
  ctx.lineWidth = Plot.LINE.hair
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1)
  ctx.restore()
}

export const figures12: ReadonlyArray<FigureSpec> = [
  {
    id: 'nom12-weighted-loss',
    frames: [
      {
        caption: 'Boxes A and C start at confidence 0.80 and 0.30. Weighted loss is 4.25 against 7.50 unweighted.',
        t: 0,
        params: { sA: 0.8, sC: 0.3 },
      },
      {
        caption: 'At confidence 1.00 for both sliders, weighted loss is 6.75; box B still contributes half its loss.',
        t: 0,
        params: { sA: 1, sC: 1 },
      },
      {
        caption: 'At confidence 0 for both sliders, boxes B and D still contribute, so weighted loss is 1.75.',
        t: 0,
        params: { sA: 0, sC: 0 },
      },
    ],
    title: 'Confidence weights scale each box loss',
    summary:
      'Four worked boxes carry a per-box loss. Two sliders change the confidence of boxes A and C. Each row shows the weighted contribution, and two summary bars compare weighted loss with the unweighted total.',
    controls: [
      {
        kind: 'Slider',
        id: 'sA',
        label: 'Box A confidence',
        min: 0,
        max: 1,
        step: 0.05,
        value: 0.8,
        unit: '',
      },
      {
        kind: 'Slider',
        id: 'sC',
        label: 'Box C confidence',
        min: 0,
        max: 1,
        step: 0.05,
        value: 0.3,
        unit: '',
      },
    ],
    height: (w) => (w < 520 ? 290 : 310),
    draw: (g, params) => {
      const narrow = g.w < 520
      const rows = BOXES.map((entry) => {
        const s = entry.sliderId
          ? numParam(params, entry.sliderId, entry.fallback)
          : entry.fallback
        return {
          id: entry.id,
          loss: entry.loss,
          s,
          contribution: s * entry.loss,
        }
      })
      const weighted = rows.reduce((sum, row) => sum + row.contribution, 0)
      const unweighted = rows.reduce((sum, row) => sum + row.loss, 0)
      const delta = unweighted - weighted
      const percent = Math.round((delta / unweighted) * 100)
      const top = figureClaim(
        g,
        'Confidence weights scale each box loss',
        'Each box counts by its weight',
        `weighted ${fmt2(weighted)} · unweighted ${fmt2(unweighted)}`,
        `${fmt2(weighted)} vs ${fmt2(unweighted)}`,
      )

      const avail = g.w - 32
      const boxX = narrow ? 14 : 16
      const colS = narrow ? 56 : 16 + avail * 0.12
      const colL = narrow ? 98 : 16 + avail * 0.34
      const colW = narrow ? 136 : 16 + avail * 0.54
      const barX = narrow ? 176 : 16 + avail * 0.74
      const barEnd = narrow ? g.w - 14 : g.w - 16
      const headerY = narrow ? top + 10 : top + 12
      const rowStart = narrow ? top + 34 : top + 36
      const rowGap = narrow ? 30 : 36

      if (narrow) {
        sans(g, 'box', boxX, headerY, 'left', Plot.COLOR.muted, Plot.SIZE.tick, 500)
        mono(g, 's', colS, headerY, 'left', Plot.COLOR.muted, Plot.SIZE.tick)
        sans(g, 'loss', colL, headerY, 'left', Plot.COLOR.muted, Plot.SIZE.tick, 500)
        mono(g, 's×L', colW, headerY, 'left', Plot.COLOR.muted, Plot.SIZE.tick)
      } else {
        sans(g, 'box', boxX, headerY, 'left', Plot.COLOR.muted, Plot.SIZE.tick, 500)
        mathText(g, 's_i', colS, headerY, 'left', Plot.COLOR.muted, Plot.SIZE.tick)
        sans(g, 'per-box loss', colL, headerY, 'left', Plot.COLOR.muted, Plot.SIZE.tick, 500)
        mathText(g, 's_i × loss', colW, headerY, 'left', Plot.COLOR.muted, Plot.SIZE.tick)
        sans(g, 'contribution', barX, headerY, 'left', Plot.COLOR.muted, Plot.SIZE.tick, 500)
      }

      rows.forEach((row, index) => {
        const cy = rowStart + index * rowGap
        sans(g, `Box ${row.id}`, boxX, cy, 'left', Plot.COLOR.ink, Plot.SIZE.tick, 500)
        mono(g, row.s.toFixed(2), colS, cy, 'left', Plot.COLOR.ink, Plot.SIZE.tick)
        mono(g, row.loss.toFixed(1), colL, cy, 'left', Plot.COLOR.ink, Plot.SIZE.tick)
        mono(
          g,
          fmt2(row.contribution),
          colW,
          cy,
          'left',
          row.s > 0 ? Plot.COLOR.system : Plot.COLOR.muted,
          Plot.SIZE.tick,
        )
        const barH = 10
        drawMeter(g, barX, cy - barH / 2, barEnd - barX, barH, row.contribution / MAX_LOSS, Plot.COLOR.system)
      })

      const lastRow = rowStart + (rows.length - 1) * rowGap
      const dividerY = narrow ? lastRow + 20 : lastRow + 20
      hline(g, boxX, g.w - (narrow ? 14 : 16), dividerY, Plot.COLOR.rule)

      const totalX = narrow ? 14 : 16
      const totalBarX = narrow ? 96 : 104
      const totalBarEnd = narrow ? g.w - 54 : g.w - 64
      const valueX = narrow ? g.w - 14 : g.w - 16
      const weightedY = dividerY + (narrow ? 18 : 18)
      const unweightedY = weightedY + 22
      const noteY = unweightedY + (narrow ? 22 : 24)

      sans(g, 'weighted', totalX, weightedY, 'left', Plot.COLOR.ink, Plot.SIZE.tick, 500)
      drawMeter(
        g,
        totalBarX,
        weightedY - 6,
        totalBarEnd - totalBarX,
        12,
        weighted / unweighted,
        Plot.COLOR.system,
      )
      mono(
        g,
        fmt2(weighted),
        valueX,
        weightedY,
        'right',
        Plot.COLOR.system,
        Plot.SIZE.tick,
      )

      sans(g, 'unweighted', totalX, unweightedY, 'left', Plot.COLOR.ink, Plot.SIZE.tick, 500)
      drawMeter(
        g,
        totalBarX,
        unweightedY - 6,
        totalBarEnd - totalBarX,
        12,
        1,
        Plot.COLOR.reference,
      )
      mono(g, fmt2(unweighted), valueX, unweightedY, 'right', Plot.COLOR.ink, Plot.SIZE.tick)

      sans(
        g,
        narrow
          ? `${fmt2(delta)} below unweighted`
          : `${fmt2(delta)} below unweighted total · ${percent}% lower`,
        totalX,
        noteY,
        'left',
        Plot.COLOR.muted,
        Plot.SIZE.tick,
        500,
      )
    },
  },
  stageFigure({
    id: 'nom12-loop',
    title: 'One self-training loop, five steps',
    narrowTitle: 'The self-training loop',
    summary:
      'Recognition, alignment, weighting and fine-tuning form one pass over the subset. Re-inference closes the loop with fresh predictions for the next pass. Step through the loop to see what each stage consumes.',
    stageLabel: 'Loop step',
    stages: [
      {
        short: 'Recognize',
        detail: [
          'Predict an IDS string for each box.',
          'Use the current recognizer checkpoint.',
          'Later rounds start from the updated model.',
        ],
      },
      {
        short: 'Align',
        detail: [
          'DP matches boxes to line characters.',
          'Score each pair with IDS edit distance.',
          'Longer IDS strings set the denominator.',
        ],
      },
      {
        short: 'Weight',
        detail: [
          'Map each edit distance to a weight.',
          'Binary flags keep only exact matches.',
          'Graded weights keep near matches too.',
        ],
      },
      {
        short: 'Fine-tune',
        detail: [
          'Multiply each box loss by its confidence.',
          'Sum the weighted losses for the batch.',
          'Confident boxes pull the gradient more.',
        ],
      },
      {
        short: 'Re-infer',
        detail: [
          'Score the same boxes with the new model.',
          'Re-align and recompute every confidence.',
          'Log CER and coverage before and after.',
        ],
      },
    ],
    frames: [
      {
        caption: 'Recognition starts each round. Every box gets an IDS prediction from the current checkpoint.',
        t: 0,
        params: { stage: 1 },
      },
      {
        caption: 'Weighting turns edit distance into a confidence. Confident pairs pull the loss harder than weak ones.',
        t: 0,
        params: { stage: 3 },
      },
      {
        caption: 'Re-inference closes the round. Re-align the new predictions and log CER and coverage before and after.',
        t: 0,
        params: { stage: 5 },
      },
    ],
  }),
]
