/* Figure set for Week 02 — foundations.
   Hero: a filled Levenshtein table with a worked pair slider and a
   substitution-cost slider. Supporting: four string scores on a worked pair. */

import { Plot } from './kernel'
import { figureClaim } from './claim'
import { box, numParam, sans } from './plate'
import { barsFigure } from './archetypes'
import type { FigureSpec } from './types'

const clampInt = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, Math.round(value)))

const PAIRS = [
  { hyp: 'nôm', ref: 'nom' },
  { hyp: 'nhà', ref: 'nha' },
  { hyp: 'nước', ref: 'nuoc' },
  { hyp: 'sông', ref: 'song' },
] as const

type DpResult = Readonly<{
  table: ReadonlyArray<ReadonlyArray<number>>
  path: ReadonlySet<string>
  subs: number
  ins: number
  del: number
  distance: number
}>

const fillTable = (hyp: ReadonlyArray<string>, ref: ReadonlyArray<string>, subCost: number): DpResult => {
  const m = hyp.length
  const n = ref.length
  const table: Array<Array<number>> = Array.from({ length: m + 1 }, () => Array.from({ length: n + 1 }, () => 0))
  for (let i = 0; i <= m; i += 1) table[i]![0] = i
  for (let j = 0; j <= n; j += 1) table[0]![j] = j
  for (let i = 1; i <= m; i += 1) {
    for (let j = 1; j <= n; j += 1) {
      const same = hyp[i - 1] === ref[j - 1]
      const sub = table[i - 1]![j - 1]! + (same ? 0 : subCost)
      const del = table[i - 1]![j]! + 1
      const ins = table[i]![j - 1]! + 1
      table[i]![j] = Math.min(sub, del, ins)
    }
  }
  const path = new Set<string>()
  let i = m
  let j = n
  let subs = 0
  let ins = 0
  let delCount = 0
  path.add(`${i},${j}`)
  while (i > 0 || j > 0) {
    const cur = table[i]![j]!
    if (i > 0 && j > 0) {
      const same = hyp[i - 1] === ref[j - 1]
      const diagonal = table[i - 1]![j - 1]! + (same ? 0 : subCost)
      if (cur === diagonal) {
        if (!same) subs += 1
        i -= 1
        j -= 1
        path.add(`${i},${j}`)
        continue
      }
    }
    if (i > 0 && table[i - 1]![j]! + 1 === cur) {
      delCount += 1
      i -= 1
      path.add(`${i},${j}`)
      continue
    }
    if (j > 0 && table[i]![j - 1]! + 1 === cur) {
      ins += 1
      j -= 1
      path.add(`${i},${j}`)
      continue
    }
    break
  }
  return { table, path, subs, ins, del: delCount, distance: table[m]![n]! }
}

const editMatrixFigure: FigureSpec = {
  id: 'nom02-edit-matrix',
  title: 'Edit distance fills a table cell by cell',
  summary:
    'A worked Levenshtein table for four short Nôm pairs. Move the pair slider to change the strings. Move the cost slider to set the substitution cost. The highlighted path backtracks from the last cell to the corner.',
  controls: [
    {
      kind: 'Slider',
      id: 'pair',
      label: 'Worked pair',
      min: 0,
      max: PAIRS.length - 1,
      step: 1,
      value: 0,
      unit: '',
    },
    {
      kind: 'Slider',
      id: 'cost',
      label: 'Substitution cost',
      min: 1,
      max: 2,
      step: 1,
      value: 1,
      unit: '',
    },
  ],
  frames: [
    { caption: 'The pair nôm and nom needs one substitution.', t: 0, params: { pair: 0, cost: 1 } },
    { caption: 'The pair nước and nuoc needs two substitutions.', t: 0, params: { pair: 2, cost: 1 } },
    { caption: 'At substitution cost 2, the same pair costs 4.', t: 0, params: { pair: 2, cost: 2 } },
  ],
  height: (w) => (w < 560 ? 330 : 320),
  draw: (g, params) => {
    const narrow = g.w < 520
    const pairIndex = clampInt(numParam(params, 'pair', 0), 0, PAIRS.length - 1)
    const subCost = clampInt(numParam(params, 'cost', 1), 1, 2)
    const pair = PAIRS[pairIndex]!
    const hypChars = Array.from(pair.hyp)
    const refChars = Array.from(pair.ref)
    const m = hypChars.length
    const n = refChars.length
    const dp = fillTable(hypChars, refChars, subCost)

    const top = figureClaim(
      g,
      'Edit distance fills a table cell by cell',
      'Edit distance in one table',
      `ED ${dp.distance} · ${pair.hyp} to ${pair.ref} · sub cost ${subCost}`,
      `ED ${dp.distance} · cost ${subCost} · ${pair.hyp} to ${pair.ref}`,
    )

    const cols = n + 1
    const rows = m + 1
    const labelW = 22
    const availW = g.w - 32 - labelW
    const y0 = top + 32
    const availH = Math.max(60, g.h - 38 - y0)
    const cell = Math.min(46, availW / cols, availH / rows)
    const tableW = cell * cols
    const x0 = 16 + labelW + Math.max(0, (availW - tableW) / 2)

    const headerY = top + 16
    for (let j = 0; j < n; j += 1) {
      sans(
        g,
        refChars[j]!,
        x0 + (j + 1 + 0.5) * cell,
        headerY,
        'center',
        Plot.COLOR.ink,
        Plot.SIZE.tick,
        600,
      )
    }
    for (let i = 0; i < m; i += 1) {
      sans(
        g,
        hypChars[i]!,
        x0 - 10,
        y0 + (i + 1 + 0.5) * cell,
        'right',
        Plot.COLOR.ink,
        Plot.SIZE.tick,
        600,
      )
    }

    for (let i = 0; i <= m; i += 1) {
      for (let j = 0; j <= n; j += 1) {
        const cx = x0 + j * cell
        const cy = y0 + i * cell
        const onPath = dp.path.has(`${i},${j}`)
        if (onPath) {
          g.ctx.save()
          g.ctx.fillStyle = Plot.tint(Plot.COLOR.accent, 0.35, 0.16)
          g.ctx.fillRect(cx + 0.5, cy + 0.5, cell - 1, cell - 1)
          g.ctx.strokeStyle = Plot.COLOR.accent
          g.ctx.lineWidth = Plot.LINE.guide
          g.ctx.strokeRect(cx + 0.5, cy + 0.5, cell - 1, cell - 1)
          g.ctx.restore()
        } else {
          box(g, cx, cy, cell, cell, Plot.COLOR.rule)
        }
        sans(
          g,
          String(dp.table[i]![j]!),
          cx + cell / 2,
          cy + cell / 2,
          'center',
          onPath ? Plot.COLOR.ink : Plot.COLOR.muted,
          Plot.SIZE.tick,
          onPath ? 600 : 500,
        )
      }
    }

    const bottomText = narrow
      ? `subst ${dp.subs} · ins ${dp.ins} · del ${dp.del} · cost ${subCost}`
      : `subst ${dp.subs} · ins ${dp.ins} · del ${dp.del} · substitution cost ${subCost}`
    sans(g, bottomText, 16, g.h - 20, 'left', Plot.COLOR.muted, Plot.SIZE.tick, 500)
  },
}

const SCORE_PAIRS = [
  { a: 'nước', b: 'nưcớ', h: 2, l: 2, o: 1, lcs: 3 },
  { a: 'học', b: 'ọch', h: 3, l: 2, o: 2, lcs: 2 },
  { a: 'sông', b: 'sogn', h: 3, l: 3, o: 2, lcs: 2 },
] as const

const scoreAt = (params: Readonly<Record<string, number | string>>) => {
  const index = clampInt(numParam(params, 'pair', 0), 0, SCORE_PAIRS.length - 1)
  return SCORE_PAIRS[index]!
}

const fourDistancesFigure: FigureSpec = barsFigure({
  id: 'nom02-four-distances',
  title: 'Four scores for one worked pair',
  summary:
    'Four bars compare Hamming, Levenshtein, OSA, and LCS on a worked string pair. Pick a pair with the slider. The values are illustrative and not dataset measurements.',
  max: 4,
  controls: [
    {
      kind: 'Slider',
      id: 'pair',
      label: 'Worked pair',
      min: 0,
      max: SCORE_PAIRS.length - 1,
      step: 1,
      value: 0,
      unit: '',
    },
  ],
  frames: [
    { caption: 'An adjacent swap: OSA reports 1, while Hamming and Levenshtein report 2.', t: 0, params: { pair: 0 } },
    { caption: 'A shifted string: Hamming reports 3 mismatches, while Levenshtein needs 2 edits.', t: 0, params: { pair: 1 } },
    { caption: 'Two changes: Hamming and Levenshtein report 3, OSA reports 2, and LCS reports 2 shared characters.', t: 0, params: { pair: 2 } },
  ],
  height: (w) => (w < 560 ? 300 : 296),
  bars: (params) => {
    const p = scoreAt(params)
    return [
      { label: 'Hamming', value: p.h, color: 'system', note: 'position mismatches' },
      { label: 'Levenshtein', value: p.l, color: 'accent', note: 'insert, delete, substitute' },
      { label: 'OSA', value: p.o, color: 'reference', note: 'adds adjacent swaps' },
      { label: 'LCS', value: p.lcs, color: 'muted', note: 'shared length, not distance' },
    ]
  },
  readout: (params) => {
    const p = scoreAt(params)
    return {
      wide: `${p.a} / ${p.b} · Hamming ${p.h}, Levenshtein ${p.l}, OSA ${p.o}, LCS ${p.lcs}`,
      narrow: `H ${p.h} · L ${p.l} · O ${p.o} · LCS ${p.lcs}`,
    }
  },
})

export const figures02: ReadonlyArray<FigureSpec> = [editMatrixFigure, fourDistancesFigure]
