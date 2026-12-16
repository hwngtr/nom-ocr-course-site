/* Figure set for Week 06 — recognition II (logits and next tokens).
   Hero: one tiny vocabulary across four decoder steps, with argmax highlighted.
   Supporting: two-token softmax curve, top-token probability against logit gap. */

import { Plot } from './kernel'
import { figureClaim } from './claim'
import { curveFigure } from './archetypes'
import { hline, numParam, sans } from './plate'
import type { FigureParams, FigureSpec } from './types'

type LogitRow = Readonly<{
  prefix: string
  logits: ReadonlyArray<number>
  argmax: number
}>

/* Logits follow the Week 7 lab README tiny decoding example, in vocabulary
   order [SOS, EOS, ⿰, 氵, 青]. Probabilities are computed by softmax below. */
const VOCAB: ReadonlyArray<string> = ['SOS', 'EOS', '⿰', '氵', '青']

const ROWS: ReadonlyArray<LogitRow> = [
  { prefix: '[SOS]', logits: [-3.0, -1.0, 4.2, 0.3, 0.1], argmax: 2 },
  { prefix: '[SOS ⿰]', logits: [-2.0, 0.4, -0.5, 3.8, 0.7], argmax: 3 },
  { prefix: '[SOS ⿰ 氵]', logits: [-1.5, 0.1, 0.2, -0.3, 4.0], argmax: 4 },
  { prefix: '[SOS ⿰ 氵 青]', logits: [-2.0, 5.1, 0.3, 0.1, -0.4], argmax: 1 },
]

const softmax = (logits: ReadonlyArray<number>): ReadonlyArray<number> => {
  const max = Math.max(...logits)
  const exps = logits.map((value) => Math.exp(value - max))
  const total = exps.reduce((sum, value) => sum + value, 0)
  return exps.map((value) => value / total)
}

const sigmoid = (value: number): number => 1 / (1 + Math.exp(-value))

const tempOf = (params: FigureParams): number => {
  const value = numParam(params, 'temp', 0.5)
  return Math.min(2.0, Math.max(0.5, value))
}

export const figures06: ReadonlyArray<FigureSpec> = [
  {
    id: 'nom06-logits-step',
    title: 'One logit row becomes next-token probabilities',
    summary:
      'Step through four decoder rows over a five-token vocabulary. Each column shows one logit, the softmax probability, and the token index that argmax selects.',
    controls: [
      {
        kind: 'Slider',
        id: 'step',
        label: 'Decode step',
        min: 1,
        max: 4,
        step: 1,
        value: 1,
        unit: '',
      },
    ],
    frames: [
      {
        caption: 'Step 1: prefix [SOS] scores ⿰ highest at 4.2, so softmax gives it about 0.96.',
        t: 0,
        params: { step: 1 },
      },
      {
        caption: 'Step 2: after appending ⿰, the next row puts 氵 on top with a logit of 3.8.',
        t: 0,
        params: { step: 2 },
      },
      {
        caption: 'Step 4: with the IDS prefix complete, EOS wins with a logit of 5.1 and probability 0.98.',
        t: 0,
        params: { step: 4 },
      },
    ],
    height: (w) => (w < 560 ? 326 : 334),
    draw: (g, params) => {
      const step = Math.min(4, Math.max(1, Math.round(numParam(params, 'step', 1))))
      const row = ROWS[step - 1]!
      const probs = softmax(row.logits)
      const top = figureClaim(
        g,
        'Softmax turns one logit row into token probabilities',
        'From logits to token probabilities',
        `step ${step}/4 · argmax ${VOCAB[row.argmax]} · p ${probs[row.argmax]!.toFixed(2)} · shape [batch, step, vocab]`,
        `step ${step}/4 · ${VOCAB[row.argmax]} · p ${probs[row.argmax]!.toFixed(2)}`,
      )
      const x0 = 16
      const x1 = g.w - 16
      const innerW = x1 - x0
      const colW = innerW / VOCAB.length
      const headerY = top + 16
      sans(g, `prefix ${row.prefix}`, x0, headerY, 'left', Plot.COLOR.ink, 12, 600)
      sans(g, `argmax ${VOCAB[row.argmax]}`, x1, headerY, 'right', Plot.COLOR.accent, 12, 600)

      const plotTop = top + 36
      const plotBottom = plotTop + 152
      const yMax = 6
      const yMin = -4
      const yOf = (value: number): number => plotTop + ((yMax - value) / (yMax - yMin)) * (plotBottom - plotTop)
      const baseline = yOf(0)
      const valueY = plotBottom + 16
      const tokenY = plotBottom + 36
      const probY = plotBottom + 56

      hline(g, x0, x1, baseline, Plot.COLOR.rule)

      VOCAB.forEach((token, index) => {
        const cx = x0 + (index + 0.5) * colW
        const isTop = index === row.argmax
        if (isTop) {
          g.ctx.save()
          g.ctx.fillStyle = Plot.tint(Plot.COLOR.accent, 0.2, 0.07)
          g.ctx.fillRect(cx - colW * 0.42, plotTop - 2, colW * 0.84, plotBottom - plotTop + 4)
          g.ctx.strokeStyle = Plot.COLOR.accent
          g.ctx.lineWidth = Plot.LINE.guide
          g.ctx.strokeRect(cx - colW * 0.42, plotTop - 2, colW * 0.84, plotBottom - plotTop + 4)
          g.ctx.restore()
        }
        const value = row.logits[index]!
        const yv = yOf(value)
        const barW = Math.min(38, colW * 0.46)
        g.ctx.save()
        g.ctx.fillStyle = isTop ? Plot.COLOR.accent : Plot.tint(Plot.COLOR.muted, 0.45, 0.42)
        if (value >= 0) {
          g.ctx.fillRect(cx - barW / 2, yv, barW, Math.max(1, baseline - yv))
        } else {
          g.ctx.fillRect(cx - barW / 2, baseline, barW, Math.max(1, yv - baseline))
        }
        g.ctx.restore()

        sans(g, value.toFixed(1), cx, valueY, 'center', isTop ? Plot.COLOR.accent : Plot.COLOR.muted, 12, isTop ? 600 : 500)
        sans(g, token, cx, tokenY, 'center', isTop ? Plot.COLOR.ink : Plot.COLOR.muted, 13, isTop ? 600 : 500)
        sans(
          g,
          probs[index]!.toFixed(2),
          cx,
          probY,
          'center',
          isTop ? Plot.COLOR.ink : Plot.COLOR.tick,
          12,
          isTop ? 600 : 400,
        )
      })

    },
  },
  curveFigure({
    id: 'nom06-softmax-gap',
    title: 'Top-token probability vs logit gap',
    summary:
      'A two-token worked model: one token leads by a logit gap, and softmax turns that gap into the top probability. Lower temperature sharpens the curve.',
    xLabel: '',
    yLabel: '',
    xDomain: [0, 8],
    yDomain: [0, 1.08],
    controls: [
      {
        kind: 'Slider',
        id: 'temp',
        label: 'Temperature',
        min: 0.5,
        max: 2.0,
        step: 0.1,
        value: 0.5,
        unit: '',
      },
    ],
    frames: [
      { caption: 'Temperature 0.5: a gap of 2 already pushes the top probability above 0.98.', t: 0, params: { temp: 0.5 } },
      { caption: 'Temperature 1.0: the top probability at gap 4 is 1 / (1 + exp(-4)) = 0.982.', t: 0, params: { temp: 1.0 } },
      { caption: 'Temperature 2.0: the curve flattens and the same gap gives a smaller top probability.', t: 0, params: { temp: 2.0 } },
    ],
    height: (w) => (w < 560 ? 300 : 320),
    series: (params) => {
      const temp = tempOf(params)
      return [
        {
          label: `T = ${temp.toFixed(1)}`,
          color: 'system',
          fn: (x) => sigmoid(x / temp),
        },
      ]
    },
    readout: (params) => {
      const temp = tempOf(params)
      const p4 = sigmoid(4 / temp)
      return {
        wide: `2-token model · gap 4.0 · p ${p4.toFixed(3)} · T ${temp.toFixed(1)}`,
        narrow: `2-token · T ${temp.toFixed(1)} · p ${p4.toFixed(2)}`,
      }
    },
    probe: (x, params) => `gap ${x.toFixed(1)} · p ${sigmoid(x / tempOf(params)).toFixed(3)}`,
    annotate: (g, p, params) => {
      const temp = tempOf(params)
      const prob = sigmoid(4 / temp)
      const px = p.x(4)
      const py = p.y(prob)
      g.ctx.save()
      g.ctx.fillStyle = Plot.COLOR.accent
      g.ctx.beginPath()
      g.ctx.arc(px, py, 4, 0, Math.PI * 2)
      g.ctx.fill()
      g.ctx.restore()
      sans(g, `gap 4: p ${prob.toFixed(2)}`, px + 9, py + 15, 'left', Plot.COLOR.ink, 12, 600, true)
    },
  }),
]
