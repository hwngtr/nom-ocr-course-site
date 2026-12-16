/* Figure set for Week 11 — alignment confidence.
   Hero: worked IDS pairs with token alignment, inner edit distance, graded
   score s_i and the binary exact-match flag. Supporting: accepted counts for
   both rules as the acceptance threshold moves over a fixed worked list. */

import { Plot } from './kernel'
import { figureClaim } from './claim'
import { mono, mathText, numParam, sans, strParam } from './plate'
import { barsFigure } from './archetypes'
import type { FigureCanvas, FigureSpec } from './types'

type ColumnKind = 'match' | 'sub' | 'ins'

type ConfidenceFixture = Readonly<{
  id: string
  pred: ReadonlyArray<string>
  ref: ReadonlyArray<string>
  kinds: ReadonlyArray<ColumnKind>
}>

const CONF_FIXTURES: ReadonlyArray<ConfidenceFixture> = [
  {
    id: 'exact',
    pred: ['⿰', '木', '木'],
    ref: ['⿰', '木', '木'],
    kinds: ['match', 'match', 'match'],
  },
  {
    id: 'sub',
    pred: ['⿰', '木', '人'],
    ref: ['⿰', '木', '木'],
    kinds: ['match', 'match', 'sub'],
  },
  {
    id: 'swap',
    pred: ['⿰', '木', '人'],
    ref: ['⿰', '人', '木'],
    kinds: ['match', 'sub', 'sub'],
  },
  {
    id: 'ins',
    pred: ['⿰', '木', '木'],
    ref: ['⿰', '木', '木', '木'],
    kinds: ['match', 'match', 'match', 'ins'],
  },
]

const BAR_FIXTURES: ReadonlyArray<number> = [1, 1, 0.75, 0.67, 0.5, 0.5, 0.33, 0.25, 0.2, 0]

const acceptedGraded = (threshold: number): number =>
  BAR_FIXTURES.filter((score) => score + 1e-9 >= threshold).length

const drawBar = (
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

const drawCell = (
  g: FigureCanvas,
  x: number,
  y: number,
  w: number,
  h: number,
  token: string,
  stroke: string,
  fill: string,
  dashed: boolean,
  textColor: string,
): void => {
  const ctx = g.ctx
  ctx.save()
  if (fill) {
    ctx.fillStyle = fill
    ctx.fillRect(x, y, w, h)
  }
  ctx.strokeStyle = stroke
  ctx.lineWidth = Plot.LINE.guide
  if (dashed) ctx.setLineDash([4, 3])
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1)
  ctx.restore()
  sans(g, token, x + w / 2, y + h / 2, 'center', textColor, 15, 600)
}

export const figures11: ReadonlyArray<FigureSpec> = [
  {
    id: 'nom11-confidence',
    frames: [
      {
        caption: 'An exact IDS match gives s = 1.00. Both the graded score and the binary flag accept the pair.',
        t: 0,
        params: { pair: 'exact' },
      },
      {
        caption: 'One substituted token gives ED 1 over length 3. The graded score is 0.67 and the binary flag is 0.',
        t: 0,
        params: { pair: 'sub' },
      },
      {
        caption: 'One inserted token lowers the score to 1 - 1/4 = 0.75, because the longer string sets the denominator.',
        t: 0,
        params: { pair: 'ins' },
      },
    ],
    title: 'Graded confidence keeps near IDS matches',
    summary:
      'Pick a worked pair of IDS strings to see the token alignment, the inner edit distance and both lengths. The plate computes s_i from Eq. 2 and compares it with the binary exact-match flag.',
    controls: [
      {
        kind: 'Radio',
        name: 'pair',
        label: 'Aligned pair',
        options: [
          { value: 'exact', label: 'Exact match' },
          { value: 'sub', label: 'One substitution' },
          { value: 'swap', label: 'Two substitutions' },
          { value: 'ins', label: 'One insertion' },
        ],
      },
    ],
    height: (w) => (w < 560 ? 320 : 300),
    draw: (g, params) => {
      const chosen = strParam(params, 'pair', 'sub')
      const fixture =
        CONF_FIXTURES.find((item) => item.id === chosen) ?? CONF_FIXTURES[1]!
      const narrow = g.w < 520
      const colCount = fixture.kinds.length
      const edits = fixture.kinds.filter((kind) => kind !== 'match').length
      const lenPred = fixture.pred.length
      const lenRef = fixture.ref.length
      const maxLen = Math.max(lenPred, lenRef)
      const score = 1 - edits / maxLen
      const binary = edits === 0 ? 1 : 0
      const scoreText = score.toFixed(2)
      const top = figureClaim(
        g,
        'Graded confidence keeps near IDS matches',
        'Graded keeps near matches',
        `graded ${scoreText} · binary ${binary}`,
        `${scoreText} · binary ${binary}`,
      )

      const statusOf = (kind: ColumnKind): string =>
        kind === 'match' ? 'match' : kind === 'sub' ? 'diff' : 'insert'

      if (narrow) {
        const startX = 46
        const endX = g.w - 14
        const colW = (endX - startX) / colCount
        const cellW = Math.min(42, colW - 8)
        const cellH = 28
        const predCenter = top + 22
        const refCenter = top + 54
        const statusY = top + 76

        sans(g, 'pred', 14, predCenter, 'left', Plot.COLOR.muted, Plot.SIZE.tick, 500)
        sans(g, 'ref', 14, refCenter, 'left', Plot.COLOR.muted, Plot.SIZE.tick, 500)

        for (let i = 0; i < colCount; i += 1) {
          const kind = fixture.kinds[i]!
          const cx = startX + (i + 0.5) * colW
          const x = cx - cellW / 2
          const predToken = kind === 'ins' ? '∅' : fixture.pred[i]!
          const refToken = fixture.ref[i]!
          const predStroke =
            kind === 'match'
              ? Plot.COLOR.system
              : kind === 'sub'
                ? Plot.COLOR.counter
                : Plot.COLOR.muted
          const predFill =
            kind === 'match'
              ? Plot.tint(Plot.COLOR.system, 0.4, 0.16)
              : kind === 'sub'
                ? Plot.tint(Plot.COLOR.counter, 0.4, 0.16)
                : ''
          drawCell(
            g,
            x,
            predCenter - cellH / 2,
            cellW,
            cellH,
            predToken,
            predStroke,
            predFill,
            kind === 'ins',
            kind === 'ins' ? Plot.COLOR.muted : Plot.COLOR.ink,
          )
          drawCell(
            g,
            x,
            refCenter - cellH / 2,
            cellW,
            cellH,
            refToken,
            kind === 'match' ? Plot.COLOR.system : Plot.COLOR.counter,
            kind === 'match'
              ? Plot.tint(Plot.COLOR.system, 0.4, 0.16)
              : Plot.tint(Plot.COLOR.counter, 0.4, 0.16),
            false,
            Plot.COLOR.ink,
          )
          sans(
            g,
            statusOf(kind),
            cx,
            statusY,
            'center',
            kind === 'match' ? Plot.COLOR.system : Plot.COLOR.counter,
            Plot.SIZE.tick,
            500,
          )
        }

        mathText(g, 's_i = 1 - ED / max(|p|, |g|)', 14, top + 100, 'left', Plot.COLOR.muted, Plot.SIZE.tick)
        mathText(
          g,
          `s_i = 1 - ${edits}/${maxLen} = ${scoreText}`,
          14,
          top + 122,
          'left',
          Plot.COLOR.ink,
          Plot.SIZE.label,
          Plot.MONO,
          600,
        )
        mono(
          g,
          `ED ${edits} · |p| ${lenPred} · |g| ${lenRef} · max ${maxLen}`,
          14,
          top + 142,
          'left',
          Plot.COLOR.muted,
          Plot.SIZE.tick,
        )
        mathText(g, 'graded s_i', 14, top + 166, 'left', Plot.COLOR.ink, Plot.SIZE.tick)
        drawBar(g, 14, top + 176, g.w - 28, 12, score, Plot.COLOR.system)
        mono(g, '0', 14, top + 198, 'left', Plot.COLOR.muted, Plot.SIZE.tick)
        mono(g, '1', g.w - 14, top + 198, 'right', Plot.COLOR.muted, Plot.SIZE.tick)
        sans(
          g,
          `binary flag ${binary} · ${binary === 1 ? 'accept' : 'reject'}`,
          14,
          top + 218,
          'left',
          binary === 1 ? Plot.COLOR.system : Plot.COLOR.counter,
          Plot.SIZE.label,
          600,
        )
      } else {
        const leftEnd = Math.round(g.w * 0.56)
        const startX = 88
        const colW = (leftEnd - startX) / colCount
        const cellW = Math.min(64, colW - 14)
        const cellH = 34
        const predCenter = top + 26
        const refCenter = top + 64
        const statusY = top + 94

        sans(g, 'predicted', 16, predCenter, 'left', Plot.COLOR.muted, Plot.SIZE.tick, 500)
        sans(g, 'reference', 16, refCenter, 'left', Plot.COLOR.muted, Plot.SIZE.tick, 500)

        for (let i = 0; i < colCount; i += 1) {
          const kind = fixture.kinds[i]!
          const cx = startX + (i + 0.5) * colW
          const x = cx - cellW / 2
          const predToken = kind === 'ins' ? '∅' : fixture.pred[i]!
          const refToken = fixture.ref[i]!
          const predStroke =
            kind === 'match'
              ? Plot.COLOR.system
              : kind === 'sub'
                ? Plot.COLOR.counter
                : Plot.COLOR.muted
          const predFill =
            kind === 'match'
              ? Plot.tint(Plot.COLOR.system, 0.4, 0.16)
              : kind === 'sub'
                ? Plot.tint(Plot.COLOR.counter, 0.4, 0.16)
                : ''
          drawCell(
            g,
            x,
            predCenter - cellH / 2,
            cellW,
            cellH,
            predToken,
            predStroke,
            predFill,
            kind === 'ins',
            kind === 'ins' ? Plot.COLOR.muted : Plot.COLOR.ink,
          )
          drawCell(
            g,
            x,
            refCenter - cellH / 2,
            cellW,
            cellH,
            refToken,
            kind === 'match' ? Plot.COLOR.system : Plot.COLOR.counter,
            kind === 'match'
              ? Plot.tint(Plot.COLOR.system, 0.4, 0.16)
              : Plot.tint(Plot.COLOR.counter, 0.4, 0.16),
            false,
            Plot.COLOR.ink,
          )
          sans(
            g,
            statusOf(kind),
            cx,
            statusY,
            'center',
            kind === 'match' ? Plot.COLOR.system : Plot.COLOR.counter,
            Plot.SIZE.tick,
            500,
          )
        }

        const rightX = Math.round(g.w * 0.60)
        const rightEnd = g.w - 16
        const barW = rightEnd - rightX
        const formula =
          g.w >= 860
            ? 's_i = 1 - ED(p_i, g_j) / max(|p_i|, |g_j|)'
            : 's_i = 1 - ED / max(|p|, |g|)'
        mathText(g, formula, rightX, top + 16, 'left', Plot.COLOR.muted, Plot.SIZE.tick)
        mathText(
          g,
          `s_i = 1 - ${edits}/${maxLen}`,
          rightX,
          top + 42,
          'left',
          Plot.COLOR.ink,
          Plot.SIZE.label,
          Plot.MONO,
          600,
        )
        mathText(
          g,
          `= ${scoreText}`,
          rightX,
          top + 68,
          'left',
          Plot.COLOR.ink,
          20,
          Plot.MONO,
          600,
        )
        mono(
          g,
          g.w >= 760
            ? `ED ${edits} · |p| ${lenPred} · |g| ${lenRef} · max ${maxLen}`
            : `ED ${edits} · |p| ${lenPred} · |g| ${lenRef}`,
          rightX,
          top + 98,
          'left',
          Plot.COLOR.muted,
          Plot.SIZE.tick,
        )
        mathText(g, 'graded s_i', rightX, top + 118, 'left', Plot.COLOR.ink, Plot.SIZE.tick)
        drawBar(g, rightX, top + 128, barW, 16, score, Plot.COLOR.system)
        mono(g, '0', rightX, top + 156, 'left', Plot.COLOR.muted, Plot.SIZE.tick)
        mono(g, '1', rightEnd, top + 156, 'right', Plot.COLOR.muted, Plot.SIZE.tick)
        sans(
          g,
          `binary flag ${binary} · ${binary === 1 ? 'accept' : 'reject'}`,
          rightX,
          top + 178,
          'left',
          binary === 1 ? Plot.COLOR.system : Plot.COLOR.counter,
          Plot.SIZE.label,
          600,
        )
        sans(
          g,
          'Binary flag 1 on exact match · graded weight is the score',
          16,
          g.h - 22,
          'left',
          Plot.COLOR.muted,
          Plot.SIZE.tick,
          500,
        )
      }
    },
  },
  barsFigure({
    id: 'nom11-threshold',
    frames: [
      {
        caption: 'At threshold 0.50, graded accepts 6 pairs and binary still accepts 2.',
        t: 0,
        params: { threshold: 0.5 },
      },
      {
        caption: 'At threshold 0.00, graded accepts all 10 worked pairs and binary accepts the 2 exact matches.',
        t: 0,
        params: { threshold: 0 },
      },
      {
        caption: 'At threshold 1.00, graded accepts only the 2 exact matches, so it matches binary.',
        t: 0,
        params: { threshold: 1 },
      },
    ],
    title: 'Threshold: graded vs binary',
    summary:
      'A fixed worked list of 10 pairs has known confidence values. Move the threshold to count how many pairs the graded rule accepts. The binary rule accepts the two exact matches at every threshold.',
    max: 10,
    controls: [
      {
        kind: 'Slider',
        id: 'threshold',
        label: 'Confidence threshold',
        min: 0,
        max: 1,
        step: 0.05,
        value: 0.5,
        unit: '',
      },
    ],
    height: (w) => (w < 560 ? 286 : 246),
    bars: (params) => {
      const threshold = numParam(params, 'threshold', 0.5)
      const graded = acceptedGraded(threshold)
      const total = BAR_FIXTURES.length
      return [
        {
          label: 'Graded keep',
          value: graded,
          color: 'system',
          note: `s ≥ ${threshold.toFixed(2)}`,
        },
        {
          label: 'Binary keep',
          value: 2,
          color: 'accent',
          note: 's = 1 only',
        },
        {
          label: 'Graded drop',
          value: total - graded,
          color: 'counter',
          note: `s < ${threshold.toFixed(2)}`,
        },
        {
          label: 'Binary drop',
          value: total - 2,
          color: 'muted',
          note: 'all other pairs',
        },
      ]
    },
    readout: (params) => {
      const threshold = numParam(params, 'threshold', 0.5)
      const graded = acceptedGraded(threshold)
      return {
        wide: `threshold ${threshold.toFixed(2)} · graded ${graded} · binary 2 · 10 worked pairs`,
        narrow: `t ${threshold.toFixed(2)} · graded ${graded} · binary 2`,
      }
    },
  }),
]
