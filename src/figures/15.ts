/* Figure set for Week 15 — final recap and tradeoffs.
   Hero: eight-stage pipeline with one artifact per stage.
   Supporting: a worked model of accepted coverage against confidence threshold. */

import { Plot } from './kernel'
import { stageFigure } from './nom'
import { curveFigure } from './archetypes'
import { numParam } from './plate'
import type { FigureParams, FigureSpec } from './types'

const clamp = (value: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, value))

/* Worked model, not a measured holdout result. */
const exactShare = (params: FigureParams): number => clamp(numParam(params, 'exact', 0.45), 0.2, 0.7)

const gradedCoverage = (threshold: number, params: FigureParams): number => {
  const share = exactShare(params)
  const t = clamp(threshold, 0, 1)
  return share + (1 - share) * Math.pow(1 - t, 1.3)
}

const binaryCoverage = (_threshold: number, params: FigureParams): number => exactShare(params)

export const figures15: ReadonlyArray<FigureSpec> = [
  stageFigure({
    id: 'nom15-pipeline-recap',
    title: 'Eight stages, one artifact each',
    narrowTitle: 'Eight stages, one artifact each',
    summary:
      'The full course pipeline in eight stages, from Page to Evaluate. Move the slider or step through the frames to see the job and the artifact of each stage. The final talk walks this order once.',
    stageLabel: 'Pipeline stage',
    height: (w) => (w < 560 ? 336 : 300),
    stages: [
      {
        short: 'Page',
        detail: [
          'A scan with line polygons and text.',
          'Each file is pinned by checksum.',
          'Artifact: page triplet manifest.',
        ],
      },
      {
        short: 'Detect',
        detail: [
          'A single-class detector finds boxes.',
          'Each box has a position, not a name.',
          'Artifact: per-page box list.',
        ],
      },
      {
        short: 'IDS',
        detail: [
          'Characters expand into IDS tokens.',
          'Rare glyphs share common parts.',
          'Artifact: IDS string per character.',
        ],
      },
      {
        short: 'Decode',
        detail: [
          'Bidirectional decoding picks tokens.',
          'Logits become one IDS string per box.',
          'Artifact: decoded IDS per box.',
        ],
      },
      {
        short: 'Align',
        detail: [
          'Centre tests group boxes into lines.',
          'Two-level DP matches boxes to text.',
          'Artifact: box-to-character map.',
        ],
      },
      {
        short: 'Score',
        detail: [
          'Edit distance yields a graded score.',
          'A binary flag keeps exact matches.',
          'Artifact: scored pair table.',
        ],
      },
      {
        short: 'Train',
        detail: [
          'Confidence weights each box loss.',
          'Fine-tuning repeats infer and align.',
          'Artifact: fine-tuned recognizer.',
        ],
      },
      {
        short: 'Evaluate',
        detail: [
          'Modified CER scores the holdout.',
          'Metrics split by confidence band.',
          'Artifact: report tables and plots.',
        ],
      },
    ],
    frames: [
      {
        caption: 'Page, Detect, and Decode turn a scan into IDS strings.',
        t: 0,
        params: { stage: 3 },
      },
      {
        caption: 'Align, Score, and Train turn boxes and text into weighted labels.',
        t: 0,
        params: { stage: 6 },
      },
      {
        caption: 'Evaluate checks the fine-tuned recognizer on a human holdout.',
        t: 0,
        params: { stage: 8 },
      },
    ],
  }),
  curveFigure({
    id: 'nom15-tradeoff',
    title: 'Graded scores keep more pairs',
    summary:
      'A worked model of accepted share against a confidence threshold. Graded scores keep partial matches above the threshold. The binary flag accepts only exact matches, so its coverage stays at the exact-match share at every threshold. Numbers are illustrative, not measured results.',
    xLabel: 'Confidence threshold',
    yLabel: 'Accepted share',
    xDomain: [0, 1],
    yDomain: [0, 1],
    series: (params) => [
      {
        label: 'Graded score',
        color: 'system',
        fn: (x: number, p: FigureParams) => gradedCoverage(x, p),
      },
      {
        label: 'Binary flag',
        color: 'counter',
        dashed: true,
        fn: (x: number, p: FigureParams) => binaryCoverage(x, p),
      },
    ],
    controls: [
      {
        kind: 'Slider',
        id: 'cut',
        label: 'Confidence threshold',
        min: 0,
        max: 1,
        step: 0.05,
        value: 0.15,
        unit: '',
      },
      {
        kind: 'Slider',
        id: 'exact',
        label: 'Exact-match share',
        min: 0.2,
        max: 0.7,
        step: 0.05,
        value: 0.45,
        unit: '',
      },
    ],
    frames: [
      {
        caption: 'Low threshold 0.15: graded keeps most aligned pairs, including partial matches.',
        t: 0,
        params: { cut: 0.15, exact: 0.45 },
      },
      {
        caption: 'Mid threshold 0.50: graded keeps fewer pairs, while binary coverage stays flat.',
        t: 0,
        params: { cut: 0.5, exact: 0.45 },
      },
      {
        caption: 'High threshold 0.85: graded coverage falls toward the exact-match share.',
        t: 0,
        params: { cut: 0.85, exact: 0.45 },
      },
    ],
    readout: (params) => {
      const cut = clamp(numParam(params, 'cut', 0.15), 0, 1)
      const graded = gradedCoverage(cut, params)
      const binary = binaryCoverage(cut, params)
      return {
        wide: `worked model · threshold ${cut.toFixed(2)}: graded ${graded.toFixed(2)} vs binary ${binary.toFixed(2)}`,
        narrow: `t ${cut.toFixed(2)} · ${graded.toFixed(2)} vs ${binary.toFixed(2)}`,
      }
    },
    annotate: (g, p, params) => {
      const cut = clamp(numParam(params, 'cut', 0.15), 0, 1)
      const x = p.x(cut)
      const yBinary = p.y(binaryCoverage(cut, params))
      const yGraded = p.y(gradedCoverage(cut, params))
      g.ctx.save()
      g.ctx.strokeStyle = Plot.COLOR.accent
      g.ctx.lineWidth = Plot.LINE.data
      g.ctx.beginPath()
      g.ctx.moveTo(x, yBinary)
      g.ctx.lineTo(x, yGraded)
      g.ctx.stroke()
      g.ctx.restore()
      const dot = (y: number, color: string): void => {
        g.ctx.save()
        g.ctx.fillStyle = Plot.COLOR.stage
        g.ctx.beginPath()
        g.ctx.arc(x, y, 4, 0, Math.PI * 2)
        g.ctx.fill()
        g.ctx.fillStyle = color
        g.ctx.beginPath()
        g.ctx.arc(x, y, 2.5, 0, Math.PI * 2)
        g.ctx.fill()
        g.ctx.restore()
      }
      dot(yBinary, Plot.COLOR.counter)
      dot(yGraded, Plot.COLOR.system)
    },
    height: (w) => (w < 560 ? 300 : 320),
  }),
]
