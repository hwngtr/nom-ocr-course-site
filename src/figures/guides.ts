/* Figures for the three guide pages: Pipeline, Midterm Q&A and Glossary.
   Reused weekly figures stay in their week files. */

import { Plot } from './kernel'
import { figureClaim } from './claim'
import { box, numParam, sans } from './plate'
import { stageFigure } from './nom'
import type { FigureSpec } from './types'

const FAILURE_STEPS: ReadonlyArray<Readonly<{ title: string; detail: string }>> = [
  { title: 'Missed or merged box', detail: 'A glyph is lost or boxes merge.' },
  { title: 'Wrong crop window', detail: 'Recognition reads wrong pixels.' },
  { title: 'Drifted IDS output', detail: 'Predicted IDS drifts from text.' },
  { title: 'Bad alignment pair', detail: 'DP pairs wrong tokens or gaps.' },
  { title: 'Wrong weight or score', detail: 'A weak label reaches training.' },
]

const failureChain: FigureSpec = {
  id: 'guide-failure-chain',
  title: 'One bad box can spoil the final label',
  summary:
    'A worked chain of five failures. Move the step slider to follow how a missed or merged box becomes a wrong training label and a wrong final number.',
  controls: [
    {
      kind: 'Slider',
      id: 'step',
      label: 'Failure step',
      min: 1,
      max: FAILURE_STEPS.length,
      step: 1,
      value: 1,
      unit: '',
    },
  ],
  frames: [
    {
      caption: 'Step 1: a missed or merged box removes the crop that recognition needs.',
      t: 0,
      params: { step: 1 },
    },
    {
      caption: 'Step 3: the recognizer returns an IDS string that drifts from the line text.',
      t: 0,
      params: { step: 3 },
    },
    {
      caption: 'Step 5: a weak pseudo-label can enter training and the final score.',
      t: 0,
      params: { step: 5 },
    },
  ],
  height: (w) => (w < 560 ? 330 : 310),
  draw: (g, params) => {
    const active = Math.min(
      FAILURE_STEPS.length,
      Math.max(1, Math.round(numParam(params, 'step', 1))),
    )
    const top = figureClaim(
      g,
      'One bad box can spoil the final label',
      'One bad box, five failures',
      `step ${active} / 5`,
      `${active}/5`,
    )
    const gap = 6
    const rowH = Math.min(46, (g.h - top - 20 - gap * 4) / 5)
    const x0 = 16
    const rowW = g.w - 32
    const y0 = top + 6

    g.ctx.save()
    g.ctx.strokeStyle = Plot.COLOR.rule
    g.ctx.lineWidth = Plot.LINE.hair
    g.ctx.beginPath()
    g.ctx.moveTo(x0 + 18, y0 + rowH)
    g.ctx.lineTo(x0 + 18, y0 + 4 * (rowH + gap))
    g.ctx.stroke()
    g.ctx.restore()

    FAILURE_STEPS.forEach((step, index) => {
      const y = y0 + index * (rowH + gap)
      const isActive = index === active - 1
      g.ctx.save()
      g.ctx.fillStyle = isActive
        ? Plot.tint(Plot.COLOR.accent, 0.35, 0.12)
        : Plot.COLOR.stage
      g.ctx.fillRect(x0, y, rowW, rowH)
      g.ctx.restore()
      box(g, x0, y, rowW, rowH, isActive ? Plot.COLOR.accent : Plot.COLOR.rule)
      sans(
        g,
        `${String(index + 1).padStart(2, '0')}  ${step.title}`,
        x0 + 10,
        y + rowH * 0.34,
        'left',
        isActive ? Plot.COLOR.ink : Plot.COLOR.muted,
        Plot.SIZE.tick,
        isActive ? 600 : 500,
      )
      sans(
        g,
        step.detail,
        x0 + 10,
        y + rowH * 0.72,
        'left',
        isActive ? Plot.COLOR.muted : Plot.COLOR.tick,
        Plot.SIZE.tick,
        500,
      )
    })
  },
}

const pipelineArtifacts = stageFigure({
  id: 'guide-pipeline-artifacts',
  title: 'Eight stages, eight artifacts',
  narrowTitle: 'Eight stages, eight artifacts',
  summary:
    'The course pipeline from page to evaluation. Pick a stage to see its input, its output and the week that owns it.',
  stageLabel: 'Pipeline stage',
  height: (w) => (w < 560 ? 336 : 300),
  stages: [
    {
      short: 'Page',
      detail: [
        'Input: a page scan and line polygons.',
        'Output: a five-page sample and manifest.',
        'Weeks 01–02 · checks files before use.',
      ],
    },
    {
      short: 'Detect',
      detail: [
        'Input: page image · output: glyph boxes.',
        'Boxes carry no character identity.',
        'Weeks 03–04 · skip it: no crop exists.',
      ],
    },
    {
      short: 'IDS',
      detail: [
        'Input: line text · output: IDS tokens.',
        'Expanded IDS gives every token a target.',
        'Week 05 · skip it: no structural target.',
      ],
    },
    {
      short: 'Decode',
      detail: [
        'Input: crop · output: predicted IDS.',
        'Front and back runs are rescored.',
        'Weeks 06–07 · skip it: no prediction.',
      ],
    },
    {
      short: 'Align',
      detail: [
        'Input: boxes, IDS predictions and line text.',
        'Output: box-to-character pairs.',
        'Weeks 08–10 · skip it: zip breaks.',
      ],
    },
    {
      short: 'Score',
      detail: [
        'Input: an aligned IDS pair.',
        'Output: a weight between zero and one.',
        'Week 11 · skip it: no partial weight.',
      ],
    },
    {
      short: 'Train',
      detail: [
        'Input: weighted pseudo-labels.',
        'Output: a fine-tuned recognizer.',
        'Weeks 12–13 · skip it: loop stays open.',
      ],
    },
    {
      short: 'Evaluate',
      detail: [
        'Input: a holdout and noisy boxes.',
        'Output: modified CER and band P/R.',
        'Weeks 14–15 · skip it: no evidence.',
      ],
    },
  ],
  frames: [
    {
      caption: 'Weeks 01 and 02 fix the page record and the files that prove it.',
      t: 0,
      params: { stage: 1 },
    },
    {
      caption: 'Weeks 05 to 07 turn crops into predicted IDS sequences.',
      t: 0,
      params: { stage: 4 },
    },
    {
      caption: 'Weeks 11 to 15 turn aligned pairs into weighted labels and evidence.',
      t: 0,
      params: { stage: 6 },
    },
  ],
})

const week7Bridge = stageFigure({
  id: 'guide-week7-bridge',
  title: 'From the Week 7 handoff to the final report',
  narrowTitle: 'Week 7 to final report',
  summary:
    'The midterm sits between two halves of the course. Step through the stages to see what Week 7 leaves behind and what Weeks 8 to 15 add.',
  stageLabel: 'Bridge stage',
  height: (w) => (w < 560 ? 336 : 300),
  stages: [
    {
      short: 'Week 7',
      detail: [
        'Output: boxes, IDS predictions and candidates.',
        'No character identity is assigned yet.',
        'This is the starting point for Week 8.',
      ],
    },
    {
      short: 'Midterm',
      detail: [
        'Week 08 · present detection and recognition.',
        'Name error modes and the alignment plan.',
        'Output: a concrete plan for lines and DP.',
      ],
    },
    {
      short: 'Lines',
      detail: [
        'Week 09 · centre-in-rectangle test.',
        'Group boxes by line and sort them.',
        'Output: an ordered box list per line.',
      ],
    },
    {
      short: 'DP align',
      detail: [
        'Week 10 · inner IDS edit distance.',
        'Outer DP adds length-based gaps.',
        'Output: box-to-character pairs.',
      ],
    },
    {
      short: 'Confidence',
      detail: [
        'Week 11 · grade each aligned pair.',
        'Exact match is the binary baseline.',
        'Output: graded and binary label sets.',
      ],
    },
    {
      short: 'Train',
      detail: [
        'Week 12 · weight each loss by its score.',
        'Run recognize, align, weight, fine-tune.',
        'Output: one updated recognizer.',
      ],
    },
    {
      short: 'Metrics',
      detail: [
        'Week 13 · modified CER and band P/R.',
        'Use a human-verified holdout.',
        'Output: error by confidence band.',
      ],
    },
    {
      short: 'Report',
      detail: [
        'Week 14 · noise at 5 and 10 percent.',
        'Week 15 · compare with the binary baseline.',
        'Output: report, repository and talk.',
      ],
    },
  ],
  frames: [
    {
      caption: 'Week 7 ends with crops and predicted IDS strings, not with character labels.',
      t: 0,
      params: { stage: 1 },
    },
    {
      caption: 'Weeks 09 to 11 turn line text and IDS strings into graded pairs.',
      t: 0,
      params: { stage: 4 },
    },
    {
      caption: 'Weeks 12 to 15 close the loop with training, metrics and robustness.',
      t: 0,
      params: { stage: 6 },
    },
  ],
})

export const figuresGuides: ReadonlyArray<FigureSpec> = [
  pipelineArtifacts,
  week7Bridge,
  failureChain,
]
