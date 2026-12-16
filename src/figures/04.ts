/* Figure set for Week 04 — detection II.
   Hero: a radio gallery of six detector box error modes on a five-glyph row.
   Supporting: four worked domain-adaptation metrics in tight and loose cases. */

import { Plot } from './kernel'
import { figureClaim } from './claim'
import { sans, strParam } from './plate'
import { barsFigure } from './archetypes'
import type { FigureSpec } from './types'

type Mode = 'clean' | 'missed' | 'spurious' | 'merged' | 'split' | 'loose'

const asMode = (value: string): Mode => {
  if (value === 'missed' || value === 'spurious' || value === 'merged' || value === 'split' || value === 'loose') {
    return value
  }
  return 'clean'
}

type ModeInfo = Readonly<{
  tag: string
  wideReadout: string
  narrowReadout: string
  line1Wide: string
  line1Narrow: string
  line2Wide: string
  line2Narrow: string
}>

const MODE_INFO: Readonly<Record<Mode, ModeInfo>> = {
  clean: {
    tag: '',
    wideReadout: '5 GT · 5 pred · 5 TP',
    narrowReadout: '5 TP · 0 FN',
    line1Wide: 'All five glyphs get one tight box each.',
    line1Narrow: 'All five glyphs get one tight box.',
    line2Wide: 'Every box matches its ground-truth glyph.',
    line2Narrow: 'Every box matches a glyph.',
  },
  missed: {
    tag: 'missed',
    wideReadout: '4 pred · 1 missed glyph to FN',
    narrowReadout: '1 missed · FN',
    line1Wide: 'The third glyph has no predicted box.',
    line1Narrow: 'One glyph has no predicted box.',
    line2Wide: 'Recall falls because an unmatched glyph is a false negative.',
    line2Narrow: 'Recall falls: the glyph is a FN.',
  },
  spurious: {
    tag: 'spurious',
    wideReadout: '6 pred · 1 extra box to FP',
    narrowReadout: '1 extra · FP',
    line1Wide: 'An extra box sits on empty space at the right.',
    line1Narrow: 'An extra box sits on empty space.',
    line2Wide: 'Precision drops because the extra box is a false positive.',
    line2Narrow: 'Precision drops: the box is a FP.',
  },
  merged: {
    tag: 'merged',
    wideReadout: '5 GT · 4 pred · 1 box spans 2 glyphs',
    narrowReadout: '1 box spans 2 glyphs',
    line1Wide: 'One prediction spans two neighbouring glyphs.',
    line1Narrow: 'One box spans two glyphs.',
    line2Wide: 'It can match at most one ground-truth glyph.',
    line2Narrow: 'It can match only one glyph.',
  },
  split: {
    tag: 'split',
    wideReadout: '5 GT · 6 pred · 1 glyph split',
    narrowReadout: '1 glyph split in 2',
    line1Wide: 'Two overlapping boxes cover one glyph.',
    line1Narrow: 'Two boxes cover one glyph.',
    line2Wide: 'The extra box is a false positive.',
    line2Narrow: 'The extra box is a false positive.',
  },
  loose: {
    tag: 'loose',
    wideReadout: 'IoU 0.64 · matched at 0.50',
    narrowReadout: 'IoU 0.64 · matched',
    line1Wide: 'One box is shifted and stretched past its glyph.',
    line1Narrow: 'One box is shifted and stretched.',
    line2Wide: 'Strict thresholds such as 0.75 reject this box.',
    line2Narrow: 'Strict thresholds reject it.',
  },
}

const GLYPHS: ReadonlyArray<ReadonlyArray<readonly [number, number, number, number]>> = [
  [
    [0.22, 0.25, 0.78, 0.25],
    [0.5, 0.25, 0.5, 0.78],
    [0.25, 0.55, 0.75, 0.55],
  ],
  [
    [0.25, 0.22, 0.75, 0.22],
    [0.25, 0.22, 0.25, 0.78],
    [0.25, 0.78, 0.75, 0.78],
    [0.75, 0.4, 0.75, 0.78],
  ],
  [
    [0.25, 0.25, 0.75, 0.25],
    [0.25, 0.25, 0.25, 0.5],
    [0.5, 0.25, 0.5, 0.78],
    [0.25, 0.78, 0.75, 0.78],
  ],
  [
    [0.3, 0.22, 0.3, 0.78],
    [0.3, 0.22, 0.78, 0.22],
    [0.3, 0.5, 0.72, 0.5],
    [0.7, 0.35, 0.7, 0.78],
  ],
  [
    [0.25, 0.3, 0.75, 0.3],
    [0.5, 0.22, 0.5, 0.78],
    [0.25, 0.58, 0.75, 0.58],
    [0.25, 0.78, 0.75, 0.78],
  ],
]

const ERROR_MODES: ReadonlyArray<Readonly<{ value: Mode; label: string }>> = [
  { value: 'clean', label: 'Clean' },
  { value: 'missed', label: 'Missed' },
  { value: 'spurious', label: 'Spurious' },
  { value: 'merged', label: 'Merged' },
  { value: 'split', label: 'Split' },
  { value: 'loose', label: 'Loose' },
]

const errorGalleryFigure: FigureSpec = {
  id: 'nom04-error-gallery',
  title: 'Six ways a detector box can fail',
  summary:
    'A row of five glyph slots with ground-truth boxes and predicted boxes. Pick one of six states with the radio: clean, missed, spurious, merged, split, or loose. Each state highlights the affected prediction and explains the metric cost.',
  controls: [
    {
      kind: 'Radio',
      name: 'mode',
      label: 'Error mode',
      options: ERROR_MODES,
    },
  ],
  frames: [
    {
      caption: 'Clean case: five glyphs, five tight predicted boxes, and five matches.',
      t: 0,
      params: { mode: 'clean' },
    },
    {
      caption: 'A missed glyph leaves a ground-truth box with no prediction, so recall falls.',
      t: 0,
      params: { mode: 'missed' },
    },
    {
      caption: 'A merged box covers two glyphs and can match at most one of them.',
      t: 0,
      params: { mode: 'merged' },
    },
    {
      caption: 'A loose box keeps partial overlap and lowers strict localization scores.',
      t: 0,
      params: { mode: 'loose' },
    },
  ],
  height: (w) => (w < 560 ? 300 : 320),
  draw: (g, params) => {
    const narrow = g.w < 520
    const mode = asMode(strParam(params, 'mode', 'clean'))
    const info = MODE_INFO[mode]
    const top = figureClaim(
      g,
      'Six ways a detector box can fail',
      'Six detector box errors',
      info.wideReadout,
      info.narrowReadout,
    )

    const slotW = Math.min(narrow ? 48 : 92, (g.w - 32) / 6)
    const totalW = slotW * 6
    const startX = (g.w - totalW) / 2
    const glyphW = slotW - (narrow ? 18 : 20)
    const boxH = narrow ? 42 : 60
    const boxY = top + 32
    const slotLeft = (index: number): number => startX + index * slotW
    const glyphLeft = (index: number): number => slotLeft(index) + (slotW - glyphW) / 2
    const glyphCenter = (index: number): number => slotLeft(index) + slotW / 2

    const strokePred = (x: number, y: number, w: number, h: number, color: string): void => {
      g.ctx.save()
      g.ctx.strokeStyle = color
      g.ctx.lineWidth = Plot.LINE.data
      g.ctx.strokeRect(x, y, w, h)
      g.ctx.restore()
    }

    g.ctx.save()
    g.ctx.strokeStyle = Plot.COLOR.tick
    g.ctx.lineWidth = 1.2
    g.ctx.lineCap = 'round'
    for (let i = 0; i < 5; i += 1) {
      const gx = glyphLeft(i)
      const gy = boxY
      const segments = GLYPHS[i % GLYPHS.length]!
      g.ctx.beginPath()
      for (const [x0, y0, x1, y1] of segments) {
        g.ctx.moveTo(gx + x0 * glyphW, gy + y0 * boxH)
        g.ctx.lineTo(gx + x1 * glyphW, gy + y1 * boxH)
      }
      g.ctx.stroke()
    }
    g.ctx.restore()

    g.ctx.save()
    g.ctx.strokeStyle = Plot.COLOR.system
    g.ctx.lineWidth = Plot.LINE.guide
    g.ctx.setLineDash([4, 3])
    for (let i = 0; i < 5; i += 1) {
      g.ctx.strokeRect(glyphLeft(i) - 2, boxY - 2, glyphW + 4, boxH + 4)
    }
    g.ctx.restore()

    let tagX = 0
    let showTag = info.tag.length > 0

    for (let i = 0; i < 5; i += 1) {
      const skip =
        (mode === 'missed' && i === 2) ||
        (mode === 'merged' && (i === 2 || i === 3)) ||
        (mode === 'split' && i === 2) ||
        (mode === 'loose' && i === 2)
      if (!skip) {
        strokePred(glyphLeft(i), boxY, glyphW, boxH, Plot.COLOR.ink)
      }
    }

    if (mode === 'spurious') {
      const x = glyphLeft(5)
      strokePred(x, boxY, glyphW, boxH, Plot.COLOR.counter)
      tagX = glyphCenter(5)
    } else if (mode === 'missed') {
      tagX = glyphCenter(2)
    } else if (mode === 'merged') {
      const x0 = glyphLeft(2)
      const x1 = glyphLeft(3) + glyphW
      strokePred(x0, boxY, x1 - x0, boxH, Plot.COLOR.counter)
      tagX = (x0 + x1) / 2
    } else if (mode === 'split') {
      const x = glyphLeft(2)
      const halfW = glyphW * 0.58
      strokePred(x, boxY, halfW, boxH, Plot.COLOR.counter)
      strokePred(x + glyphW * 0.42, boxY, halfW, boxH, Plot.COLOR.counter)
      tagX = glyphCenter(2)
    } else if (mode === 'loose') {
      const w = glyphW * 1.12
      const h = boxH * 1.12
      strokePred(glyphLeft(2) + glyphW * 0.12, boxY - boxH * 0.08, w, h, Plot.COLOR.counter)
      tagX = glyphCenter(2)
    } else {
      showTag = false
    }

    if (showTag) {
      const tw = Plot.measure(g.ctx, info.tag, Plot.SIZE.tick, 600)
      const tx = Math.min(g.w - 14 - tw / 2, Math.max(14 + tw / 2, tagX))
      sans(g, info.tag, tx, boxY - 16, 'center', Plot.COLOR.counter, Plot.SIZE.tick, 600, true)
    }

    const line1 = narrow ? info.line1Narrow : info.line1Wide
    const line2 = narrow ? info.line2Narrow : info.line2Wide
    const tone = mode === 'clean' ? Plot.COLOR.system : Plot.COLOR.counter
    const y1 = boxY + boxH + (narrow ? 28 : 30)
    sans(g, line1, 16, y1, 'left', Plot.COLOR.ink, Plot.SIZE.label, 500)
    sans(g, line2, 16, y1 + 22, 'left', tone, Plot.SIZE.tick, 500)
    sans(
      g,
      narrow ? 'dashed: ground truth · solid: prediction' : 'dashed green: ground-truth box · solid: predicted box',
      16,
      g.h - 22,
      'left',
      Plot.COLOR.muted,
      Plot.SIZE.tick,
      500,
    )
  },
}

const domainMetricsFigure: FigureSpec = barsFigure({
  id: 'nom04-domain-metrics',
  title: 'Worked detector metrics',
  summary:
    'Four bars show precision, recall, mAP50, and mAP50-95 for an illustrative adapted detector. A radio switches between tight and loose boxes. The values are worked model figures, not measured course results.',
  unit: '%',
  max: 100,
  controls: [
    {
      kind: 'Radio',
      name: 'case',
      label: 'Box quality',
      options: [
        { value: 'tight', label: 'Tight boxes' },
        { value: 'loose', label: 'Loose boxes' },
      ],
    },
  ],
  frames: [
    {
      caption: 'Tight boxes: precision 94 percent, recall 90 percent, and mAP50 93 percent.',
      t: 0,
      params: { case: 'tight' },
    },
    {
      caption: 'Loose boxes: the counts stay fixed while mAP50-95 drops from 72 to 51 percent.',
      t: 0,
      params: { case: 'loose' },
    },
    {
      caption: 'Loose boxes are still a worked model, not measured course results.',
      t: 0,
      params: { case: 'loose' },
    },
  ],
  height: (w) => (w < 560 ? 300 : 310),
  bars: (params) => {
    const loose = strParam(params, 'case', 'tight') === 'loose'
    return [
      { label: 'Precision', value: 94, color: 'system', note: '47 TP / 50 predicted' },
      { label: 'Recall', value: 90, color: 'accent', note: '47 TP / 52 glyphs' },
      {
        label: 'mAP50',
        value: loose ? 86 : 93,
        color: 'reference',
        note: loose ? 'AP at IoU 0.50: 0.86' : 'AP at IoU 0.50: 0.93',
      },
      {
        label: 'mAP50-95',
        value: loose ? 51 : 72,
        color: loose ? 'counter' : 'system',
        note: loose ? 'strict mean falls to 0.51' : 'mean of 10 thresholds: 0.72',
      },
    ]
  },
  readout: (params) => {
    const loose = strParam(params, 'case', 'tight') === 'loose'
    return {
      wide: loose ? 'Worked model · loose boxes · not measured' : 'Worked model · tight boxes · not measured',
      narrow: loose ? 'Worked model, loose boxes' : 'Worked model, tight boxes',
    }
  },
})

export const figures04: ReadonlyArray<FigureSpec> = [errorGalleryFigure, domainMetricsFigure]
