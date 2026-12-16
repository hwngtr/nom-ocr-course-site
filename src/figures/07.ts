/* Figure set for Week 07 — recognition III (bidirectional decoding and dedup).
   Hero: three tiny bidirectional fixture cases with tokens and scores.
   Supporting: lookup count after deduplication on a worked 40-box page. */

import { Plot } from './kernel'
import { figureClaim } from './claim'
import { barsFigure } from './archetypes'
import { box, hline, mathText, numParam, sans, strParam } from './plate'
import type { FigureSpec } from './types'

type Direction = Readonly<{
  tokens: ReadonlyArray<string>
  own: number
  cross: number
  score: number
}>

type DecodeCase = Readonly<{
  id: string
  l2r: Direction
  r2l: Direction
  winner: 'L2R' | 'R2L'
  tie: boolean
}>

const direction = (tokens: ReadonlyArray<string>, own: number, cross: number): Direction => ({
  tokens,
  own,
  cross,
  score: (own + cross) / Math.max(tokens.length, 1),
})

/* Fixture outcomes follow the Week 7 lab README table. Numeric own, cross and
   score values are a worked score model used to show the selection rule. */
const CASES: ReadonlyArray<DecodeCase> = [
  {
    id: 'r2l_wins',
    l2r: direction(['⿰', '木', '人', '人'], -1.68, -1.2),
    r2l: direction(['⿰', '木', '人'], -0.657, -0.9),
    winner: 'R2L',
    tie: false,
  },
  {
    id: 'l2r_wins',
    l2r: direction(['⿰', '木', '人'], -0.45, -0.6),
    r2l: direction(['木'], -0.7, -2.1),
    winner: 'L2R',
    tie: false,
  },
  {
    id: 'agree_tie_keeps_l2r',
    l2r: direction(['⿰', '木'], -0.8, -0.9),
    r2l: direction(['⿰', '木'], -0.9, -0.8),
    winner: 'L2R',
    tie: true,
  },
]

const caseOf = (id: string): DecodeCase => CASES.find((item) => item.id === id) ?? CASES[0]!

const brackets = (
  g: { ctx: CanvasRenderingContext2D },
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
): void => {
  const len = 10
  const ctx = g.ctx
  ctx.save()
  ctx.strokeStyle = color
  ctx.lineWidth = Plot.LINE.data
  ctx.beginPath()
  ctx.moveTo(x, y + len)
  ctx.lineTo(x, y)
  ctx.lineTo(x + len, y)
  ctx.moveTo(x + w - len, y)
  ctx.lineTo(x + w, y)
  ctx.lineTo(x + w, y + len)
  ctx.moveTo(x + w, y + h - len)
  ctx.lineTo(x + w, y + h)
  ctx.lineTo(x + w - len, y + h)
  ctx.moveTo(x + len, y + h)
  ctx.lineTo(x, y + h)
  ctx.lineTo(x, y + h - len)
  ctx.stroke()
  ctx.restore()
}

export const figures07: ReadonlyArray<FigureSpec> = [
  {
    id: 'nom07-bidir-decode',
    title: 'Score both directions and keep the higher one',
    summary:
      'Pick a bidirectional fixture case to compare left-to-right and right-to-left hypotheses. Each card lists the emitted tokens plus own, cross and length-normalized score.',
    controls: [
      {
        kind: 'Radio',
        name: 'fixture',
        label: 'Fixture case',
        options: [
          { value: 'r2l_wins', label: 'R2L wins' },
          { value: 'l2r_wins', label: 'L2R wins' },
          { value: 'agree_tie_keeps_l2r', label: 'Tie keeps L2R' },
        ],
      },
    ],
    frames: [
      {
        caption: 'r2l_wins: L2R repeats a token as ⿰木人人. R2L emits ⿰木人 and wins after length normalization.',
        t: 0,
        params: { fixture: 'r2l_wins' },
      },
      {
        caption: 'l2r_wins: R2L stops early at 木. Its cross score is poor, so L2R wins.',
        t: 0,
        params: { fixture: 'l2r_wins' },
      },
      {
        caption: 'agree_tie_keeps_l2r: both directions emit ⿰木 and score -0.85, so the tie keeps L2R.',
        t: 0,
        params: { fixture: 'agree_tie_keeps_l2r' },
      },
    ],
    height: (w) => (w < 560 ? 344 : 340),
    draw: (g, params) => {
      const item = caseOf(strParam(params, 'fixture', 'r2l_wins'))
      const narrow = g.w < 520
      const winnerDir = item.winner === 'L2R' ? item.l2r : item.r2l
      const winnerText = item.tie ? 'tie keeps L2R' : `${item.winner} wins`
      const top = figureClaim(
        g,
        'Bidirectional decoding keeps the higher re-scored hypothesis',
        'Keep the higher re-scored score',
        `${item.id} · ${winnerText} · score ${winnerDir.score.toFixed(2)}`,
        `${winnerText} · ${winnerDir.score.toFixed(2)}`,
      )
      const x0 = 16
      const x1 = g.w - 16
      const headerY = top + 16
      sans(g, `fixture: ${item.id}`, x0, headerY, 'left', Plot.COLOR.muted, 12, 500)
      if (!narrow) {
        sans(g, 'alpha = 1.0 · higher score wins', x1, headerY, 'right', Plot.COLOR.muted, 12, 500)
      }

      const drawCard = (
        x: number,
        y: number,
        w: number,
        h: number,
        heading: string,
        dir: Direction,
        isWinner: boolean,
        badge: string,
      ): void => {
        box(g, x, y, w, h, Plot.COLOR.rule)
        if (isWinner) brackets(g, x - 2, y - 2, w + 4, h + 4, Plot.COLOR.accent)
        const headerOffset = narrow ? 16 : 18
        const tokenOffset = narrow ? 40 : 48
        const labelOffset = narrow ? 62 : 82
        const valueOffset = narrow ? 77 : 102
        const chipW = narrow ? 30 : 34
        const chipH = narrow ? 24 : 26
        const chipGap = narrow ? 5 : 6
        const chipStart = x + 12

        sans(g, heading, x + 12, y + headerOffset, 'left', isWinner ? Plot.COLOR.ink : Plot.COLOR.muted, 12, 600)
        if (badge) {
          sans(
            g,
            badge,
            x + w - 12,
            y + headerOffset,
            'right',
            isWinner ? Plot.COLOR.accent : Plot.COLOR.muted,
            12,
            600,
          )
        }
        dir.tokens.forEach((token, index) => {
          const cx = chipStart + index * (chipW + chipGap)
          box(g, cx, y + tokenOffset - chipH / 2, chipW, chipH, Plot.COLOR.rule)
          sans(g, token, cx + chipW / 2, y + tokenOffset, 'center', Plot.COLOR.ink, narrow ? 14 : 15, 600)
        })

        const metrics: ReadonlyArray<readonly [string, string, string]> = [
          ['own', dir.own.toFixed(2), isWinner ? Plot.COLOR.ink : Plot.COLOR.muted],
          ['cross', dir.cross.toFixed(2), isWinner ? Plot.COLOR.ink : Plot.COLOR.muted],
          ['score', dir.score.toFixed(2), isWinner ? Plot.COLOR.accent : Plot.COLOR.muted],
        ]
        metrics.forEach((metric, index) => {
          const cx = x + w * ((index * 2 + 1) / 6)
          sans(g, metric[0], cx, y + labelOffset, 'center', Plot.COLOR.muted, 12, 500)
          sans(g, metric[1], cx, y + valueOffset, 'center', metric[2], narrow ? 12 : 13, index === 2 ? 600 : 500)
        })
      }

      if (narrow) {
        const cardW = x1 - x0
        const cardH = 86
        const y1 = top + 28
        const y2 = y1 + cardH + 6
        const l2rBadge = item.tie ? 'tie keeps L2R' : item.winner === 'L2R' ? 'winner' : ''
        const r2lBadge = item.tie ? '' : item.winner === 'R2L' ? 'winner' : ''
        drawCard(x0, y1, cardW, cardH, 'L2R →', item.l2r, item.winner === 'L2R', l2rBadge)
        drawCard(x0, y2, cardW, cardH, 'R2L ←', item.r2l, item.winner === 'R2L', r2lBadge)
        const formulaY = y2 + cardH + 22
        mathText(g, 'score = (own + cross) / len^1', x0, formulaY, 'left', Plot.COLOR.ink, 12, Plot.MONO, 600)
        sans(g, 'own: own way · cross: other way', x0, formulaY + 20, 'left', Plot.COLOR.muted, 12, 500)
        sans(g, 'worked · alpha 1.0 · tie keeps L2R', x0, formulaY + 38, 'left', Plot.COLOR.muted, 12, 500)
      } else {
        const gap = 18
        const cardW = (x1 - x0 - gap) / 2
        const cardY = top + 28
        const cardH = 120
        const l2rBadge = item.tie ? 'tie keeps L2R' : item.winner === 'L2R' ? 'winner' : ''
        const r2lBadge = item.tie ? '' : item.winner === 'R2L' ? 'winner' : ''
        drawCard(x0, cardY, cardW, cardH, 'L2R →', item.l2r, item.winner === 'L2R', l2rBadge)
        drawCard(x0 + cardW + gap, cardY, cardW, cardH, 'R2L ←', item.r2l, item.winner === 'R2L', r2lBadge)
        hline(g, x0, x1, cardY + cardH + 12, Plot.COLOR.grid)
        mathText(g, 'score = (own + cross) / len^1', x0, cardY + cardH + 36, 'left', Plot.COLOR.ink, 13, Plot.MONO, 600)
        sans(g, "own: log-probability in the run's own direction.", x0, cardY + cardH + 64, 'left', Plot.COLOR.muted, 12, 500)
        sans(g, 'cross: same tokens scored in the other direction.', x0, cardY + cardH + 86, 'left', Plot.COLOR.muted, 12, 500)
        sans(
          g,
          'Worked scores. alpha = 1.0. Higher score wins, ties keep L2R.',
          x0,
          cardY + cardH + 108,
          'left',
          Plot.COLOR.muted,
          12,
          500,
        )
      }
    },
  },
  barsFigure({
    id: 'nom07-dedup',
    title: 'Dedup: a worked model of 40 boxes',
    summary:
      'Move the repeat rate to see how many detector boxes share an IDS sequence. Each unique sequence needs one lookup, and the rest are saved.',
    max: 40,
    controls: [
      {
        kind: 'Slider',
        id: 'repeat',
        label: 'Repeat rate',
        min: 0,
        max: 80,
        step: 5,
        value: 40,
        unit: '%',
      },
    ],
    frames: [
      {
        caption: 'Repeat rate 40%: 24 unique sequences cover 40 boxes, so 16 lookups disappear.',
        t: 0,
        params: { repeat: 40 },
      },
      {
        caption: 'Repeat rate 0%: all 40 boxes carry different sequences, so the page needs 40 lookups.',
        t: 0,
        params: { repeat: 0 },
      },
      {
        caption: 'Repeat rate 80%: 8 unique sequences cover 40 boxes, so 32 lookups disappear.',
        t: 0,
        params: { repeat: 80 },
      },
    ],
    height: (w) => (w < 560 ? 210 : 220),
    bars: (params) => {
      const repeat = Math.min(80, Math.max(0, numParam(params, 'repeat', 40))) / 100
      const total = 40
      const unique = Math.max(1, Math.round(total * (1 - repeat)))
      return [
        { label: 'Boxes', value: total, color: 'reference' },
        { label: 'Unique seqs', value: unique, color: 'system' },
        { label: 'Saved', value: total - unique, color: 'accent' },
      ]
    },
    readout: (params) => {
      const repeat = Math.min(80, Math.max(0, numParam(params, 'repeat', 40))) / 100
      const total = 40
      const unique = Math.max(1, Math.round(total * (1 - repeat)))
      return {
        wide: `${total} boxes · ${unique} unique seqs · ${total - unique} lookups saved · worked model`,
        narrow: `40 → ${unique} · ${total - unique} saved`,
      }
    },
  }),
]
