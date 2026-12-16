/* Figure set for Week 09 — boxes to lines.
   Hero: a synthetic page with two dashed line rectangles and five boxes.
   Supporting: four steps from centre test to logged decision. */

import { Plot } from './kernel'
import { figureClaim } from './claim'
import { box, numParam, sans } from './plate'
import { stageFigure } from './nom'
import type { FigureCanvas, FigureParams, FigureSpec } from './types'

type LineRect = Readonly<{ id: number; x0: number; x1: number; y0: number; y1: number }>
type PageBox = Readonly<{ id: number; x: number; y: number; cy: number }>

const LINES: ReadonlyArray<LineRect> = [
  { id: 1, x0: 0.08, x1: 0.92, y0: 0.12, y1: 0.37 },
  { id: 2, x0: 0.08, x1: 0.92, y0: 0.57, y1: 0.82 },
]

const BOXES: ReadonlyArray<Readonly<{ id: number; x: number; y: number }>> = [
  { id: 1, x: 0.28, y: 0.25 },
  { id: 2, x: 0.53, y: 0.25 },
  { id: 3, x: 0.78, y: 0.25 },
  { id: 4, x: 0.36, y: 0.7 },
  { id: 5, x: 0.64, y: 0.7 },
]

const HALF_W = 0.05
const HALF_H = 0.05

const insideRect = (x: number, y: number, rect: LineRect): boolean =>
  x >= rect.x0 && x <= rect.x1 && y >= rect.y0 && y <= rect.y1

const lineOf = (b: PageBox): LineRect | null => LINES.find((l) => insideRect(b.x, b.cy, l)) ?? null

const drawAssign = (g: FigureCanvas, params: FigureParams): void => {
  const narrow = g.w < 520
  const sel = Math.min(5, Math.max(1, Math.round(numParam(params, 'box', 3))))
  const dy = Math.min(0.2, Math.max(-0.2, numParam(params, 'dy', 0)))
  const boxes: ReadonlyArray<PageBox> = BOXES.map((b) => ({
    ...b,
    cy: b.y + (b.id === sel ? dy : 0),
  }))
  const selBox = boxes.find((b) => b.id === sel) ?? boxes[0]!
  const selLine = lineOf(selBox)

  const groups = LINES.map((line) => ({
    id: line.id,
    ids: boxes
      .filter((b) => lineOf(b)?.id === line.id)
      .sort((a, b) => a.x - b.x || a.id - b.id)
      .map((b) => b.id),
  }))
  const order = selLine
    ? (groups.find((gr) => gr.id === selLine.id)?.ids.indexOf(sel) ?? -1) + 1
    : 0
  const total = selLine ? (groups.find((gr) => gr.id === selLine.id)?.ids.length ?? 0) : 0

  const dyStr = `${dy >= 0 ? '+' : '-'}${Math.abs(dy).toFixed(2)}`
  const orderWide = selLine ? `line ${selLine.id} · order ${order} of ${total}` : 'no line · unplaced'
  const orderNarrow = selLine ? `L${selLine.id} · ${order}/${total}` : 'none'
  const top = figureClaim(
    g,
    'A centre test puts each box into one line',
    'Find the line for one box',
    `box ${sel} · dy ${dyStr} · ${orderWide}`,
    `B${sel} · dy ${dyStr} · ${orderNarrow}`,
  )

  const pageW = Math.min(g.w - 32, narrow ? g.w - 32 : 460)
  const pageX = (g.w - pageW) / 2
  const pageY = top + 8
  const pageH = g.h - pageY - 46
  const fx = (x: number): number => pageX + x * pageW
  const fy = (y: number): number => pageY + y * pageH
  box(g, pageX, pageY, pageW, pageH, Plot.COLOR.rule)

  LINES.forEach((line) => {
    const matched = selLine?.id === line.id
    const rx = fx(line.x0)
    const ry = fy(line.y0)
    const rw = (line.x1 - line.x0) * pageW
    const rh = (line.y1 - line.y0) * pageH
    g.ctx.save()
    if (matched) {
      g.ctx.fillStyle = Plot.tint(Plot.COLOR.system, 0.3, 0.1)
      g.ctx.fillRect(rx, ry, rw, rh)
    }
    g.ctx.strokeStyle = Plot.COLOR.system
    g.ctx.lineWidth = matched ? Plot.LINE.data : Plot.LINE.guide
    g.ctx.setLineDash([5, 4])
    g.ctx.strokeRect(rx, ry, rw, rh)
    g.ctx.restore()
    sans(g, `line ${line.id}`, fx(line.x0) + 5, fy(line.y0 + 0.04), 'left', Plot.COLOR.muted, Plot.SIZE.tick, 500)
  })

  boxes.forEach((b) => {
    const isSel = b.id === sel
    const line = lineOf(b)
    const tone = line ? Plot.COLOR.accent : Plot.COLOR.counter
    const x = fx(b.x - HALF_W)
    const y = fy(b.cy - HALF_H)
    const w = 2 * HALF_W * pageW
    const h = 2 * HALF_H * pageH
    g.ctx.save()
    if (isSel) {
      g.ctx.fillStyle = Plot.tint(tone, 0.35, 0.18)
      g.ctx.fillRect(x, y, w, h)
    }
    g.ctx.strokeStyle = isSel ? tone : line ? Plot.COLOR.ink : Plot.COLOR.muted
    g.ctx.lineWidth = isSel ? Plot.LINE.data : Plot.LINE.guide
    g.ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1)
    g.ctx.restore()
    sans(
      g,
      String(b.id),
      x + w / 2,
      y + h / 2,
      'center',
      isSel ? Plot.COLOR.ink : Plot.COLOR.muted,
      Plot.SIZE.tick,
      isSel ? 600 : 500,
    )
  })

  sans(g, `Box ${sel} · centre y ${selBox.cy.toFixed(2)} · dy ${dyStr}`, 16, g.h - 35, 'left', Plot.COLOR.muted, Plot.SIZE.tick, 500)
  const verdict = selLine ? `Line ${selLine.id} · order ${order} of ${total}` : 'No line holds this centre'
  sans(g, verdict, 16, g.h - 18, 'left', Plot.COLOR.ink, Plot.SIZE.tick, 600)
}

export const figures09: ReadonlyArray<FigureSpec> = [
  {
    id: 'nom09-line-assign',
    title: 'Two lines, five boxes, one centre test',
    summary:
      'Move one box centre inside a synthetic page with two dashed line rectangles. The readout names the line that contains the centre and the box rank within that line. A second slider shifts the centre across a line edge.',
    controls: [
      {
        kind: 'Slider',
        id: 'box',
        label: 'Selected box',
        min: 1,
        max: 5,
        step: 1,
        value: 3,
        unit: '',
      },
      {
        kind: 'Slider',
        id: 'dy',
        label: 'Shift centre dy',
        min: -0.2,
        max: 0.2,
        step: 0.02,
        value: 0,
        unit: '',
      },
    ],
    frames: [
      {
        caption: 'Box 3 sits inside line 1. Its centre x places it third among the three boxes on that line.',
        t: 0,
        params: { box: 3, dy: 0 },
      },
      {
        caption: 'At dy +0.12 the centre reaches the bottom edge of line 1. The inclusive test keeps the box on line 1.',
        t: 0,
        params: { box: 3, dy: 0.12 },
      },
      {
        caption: 'At dy +0.20 the centre leaves line 1 and lands in empty space between the two lines.',
        t: 0,
        params: { box: 3, dy: 0.2 },
      },
    ],
    height: (w) => (w < 560 ? 344 : 332),
    draw: drawAssign,
  },
  stageFigure({
    id: 'nom09-boundary-cases',
    title: 'Four steps from centre test to logged rule',
    narrowTitle: 'From centre test to logged rule',
    summary:
      'Box-to-line assignment is a short pipeline of its own. Test the centre, group and sort, settle boundary ties, then record the rule your code follows.',
    stageLabel: 'Step',
    stages: [
      {
        short: 'Centre test',
        detail: [
          'Find the centre of one box.',
          'Test it against each line region.',
          'Treat every edge as inclusive.',
        ],
      },
      {
        short: 'Sort in line',
        detail: [
          'Group boxes by matching line.',
          'Sort them left to right here.',
          'Save each order as an index.',
        ],
      },
      {
        short: 'Boundary tie',
        detail: [
          'A centre can land on an edge.',
          'Pick one rule and keep it.',
          'Write the rule beside the code.',
        ],
      },
      {
        short: 'Log decision',
        detail: [
          'Write down 2 or 3 edge cases.',
          'Cover boundary and no-line cases.',
          'Run the module on real boxes next.',
        ],
      },
    ],
    frames: [
      {
        caption: 'The centre test turns an unordered box into a candidate member of one line rectangle.',
        t: 0,
        params: { stage: 1 },
      },
      {
        caption: 'Sorting inside the line turns a group of boxes into the order of the line transcription.',
        t: 0,
        params: { stage: 2 },
      },
      {
        caption: 'Boundary decisions belong in the repository, next to the code and its synthetic tests.',
        t: 0,
        params: { stage: 3 },
      },
    ],
  }),
]
