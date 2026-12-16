/* Figure set for Week 01 — orientation.
   Hero: the eight-stage pipeline. Supporting: the two annotation levels that
   sit on every page and the identity gap between them. */

import { Plot } from './kernel'
import { figureClaim } from './claim'
import { box, strParam } from './plate'
import { stageFigure } from './nom'
import { sans } from './plate'
import type { FigureSpec } from './types'

export const figures01: ReadonlyArray<FigureSpec> = [
  stageFigure({
    id: 'nom01-pipeline-overview',
    title: 'One page becomes training data in eight stages',
    narrowTitle: 'Eight stages, one page',
    summary:
      'The course pipeline moves from a scanned page to character-level pseudo ground truth. Pick a stage to see its job and where it sits between the page and the evaluation.',
    stageLabel: 'Pipeline stage',
    height: (w) => (w < 560 ? 336 : 300),
    stages: [
      {
        short: 'Page',
        detail: [
          'A scan arrives with line polygons and transcriptions.',
          'Line labels describe where a line sits and what it says.',
          'Character boxes are separate and carry no identity.',
        ],
      },
      {
        short: 'Detect',
        detail: [
          'A single-class YOLO detector finds character boxes.',
          'One class answers where a glyph is, not which glyph it is.',
          'Missed, merged, split and spurious boxes all happen here.',
        ],
      },
      {
        short: 'IDS',
        detail: [
          'Each character maps to an IDS string of components.',
          'Operators such as ⿰ and ⿱ describe spatial structure.',
          'Expanded IDS strings become the recognizer target.',
        ],
      },
      {
        short: 'Decode',
        detail: [
          'The recognizer scores the next token at every step.',
          'Left-to-right and right-to-left greedy runs are rescored.',
          'The winner maps back to ordered Unicode candidates.',
        ],
      },
      {
        short: 'Align',
        detail: [
          'Detected boxes are grouped into lines by their centres.',
          'Outer dynamic programming matches boxes to line characters.',
          'Backtracking recovers the box-to-character map.',
        ],
      },
      {
        short: 'Score',
        detail: [
          'IDS edit distance turns a match into a graded confidence.',
          'Score = 1 − ED / longer IDS length.',
          'A binary exact-match flag serves as the baseline.',
        ],
      },
      {
        short: 'Train',
        detail: [
          'Each pseudo-label contributes in proportion to its confidence.',
          'Recognize, align, weight and fine-tune form one loop.',
          'Low-confidence labels pull the loss less than confident ones.',
        ],
      },
      {
        short: 'Evaluate',
        detail: [
          'Modified CER treats Unicode variants as equivalent.',
          'Precision and recall are reported by confidence band.',
          'Noise injection at 5 and 10 percent tests robustness.',
        ],
      },
    ],
    frames: [
      {
        caption: 'The page holds two annotation levels, but no link between a box and a character.',
        t: 0,
        params: { stage: 1 },
      },
      {
        caption: 'Recognition turns a crop into an IDS sequence, one token at a time.',
        t: 0,
        params: { stage: 3 },
      },
      {
        caption: 'Alignment and confidence turn matching IDS strings into weighted training labels.',
        t: 0,
        params: { stage: 6 },
      },
    ],
  }),
  {
    id: 'nom01-two-annotations',
    frames: [
      { caption: 'Both layers: line polygons with transcriptions, and character boxes without identities.', t: 0, params: { layer: 'both' } },
      { caption: 'Line labels only: a quadrilateral and the text for the whole line.', t: 0, params: { layer: 'lines' } },
      { caption: 'Detection labels only: boxes, no character identity.', t: 0, params: { layer: 'boxes' } },
    ],
    title: 'Two label levels, and the identity gap',
    summary:
      'A page carries line polygons with transcriptions and character-position boxes without identities. Toggle the two layers to see why pairing a line string with boxes by position is unsafe.',
    controls: [
      {
        kind: 'Radio',
        name: 'layer',
        label: 'Visible layer',
        options: [
          { value: 'both', label: 'Both' },
          { value: 'lines', label: 'Line labels' },
          { value: 'boxes', label: 'Box labels' },
        ],
      },
    ],
    height: (w) => (w < 560 ? 300 : 310),
    draw: (g, params) => {
      const layer = strParam(params, 'layer', 'both')
      const narrow = g.w < 520
      const top = figureClaim(
        g,
        'Two label levels, and the identity gap',
        'Two label levels, one gap',
        '2 lines · 6 boxes · 0 identities',
        '2 lines · 6 boxes',
      )
      const pageX = 16
      const pageY = top + 10
      const pageW = g.w - 32
      const pageH = Math.max(112, g.h - pageY - 42)
      box(g, pageX, pageY, pageW, pageH, Plot.COLOR.rule)

      const showLines = layer === 'both' || layer === 'lines'
      const showBoxes = layer === 'both' || layer === 'boxes'

      const lines = [
        { y: pageY + pageH * 0.14, h: pageH * 0.27 },
        { y: pageY + pageH * 0.55, h: pageH * 0.27 },
      ]
      lines.forEach((line, lineIndex) => {
        const lineX = pageX + pageW * 0.1
        const lineW = pageW * 0.8
        if (showLines) {
          g.ctx.save()
          g.ctx.strokeStyle = Plot.COLOR.system
          g.ctx.lineWidth = Plot.LINE.guide
          g.ctx.setLineDash([5, 4])
          g.ctx.strokeRect(lineX, line.y, lineW, line.h)
          g.ctx.restore()
        }
        if (showBoxes) {
          const bw = Math.min(44, lineW * 0.18)
          const bh = Math.min(34, line.h * 0.58)
          const by = line.y + (line.h - bh) / 2
          for (let i = 0; i < 3; i += 1) {
            const bx = lineX + lineW * 0.1 + i * lineW * 0.27
            g.ctx.save()
            g.ctx.strokeStyle = Plot.COLOR.ink
            g.ctx.lineWidth = Plot.LINE.data
            g.ctx.strokeRect(bx, by, bw, bh)
            g.ctx.restore()
            sans(
              g,
              String(lineIndex * 3 + i + 1),
              bx + bw / 2,
              by + bh / 2,
              'center',
              Plot.COLOR.muted,
              Plot.SIZE.tick,
              500,
            )
          }
        }
      })

      const legend = narrow
        ? 'dashed: line + text · solid: box only'
        : 'dashed green: line polygon + transcription · solid: character box, no identity'
      sans(g, legend, 16, g.h - 20, 'left', Plot.COLOR.muted, Plot.SIZE.tick, 500)
    },
  },
]
