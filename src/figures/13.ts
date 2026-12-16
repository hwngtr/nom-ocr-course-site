/* Figure set for Week 13 — pseudo-labeling II and evaluation metrics.
   Hero: worked string pairs over symbolic variant classes, comparing ordinary
   CER with the set-based modified CER. Supporting: precision and recall by
   confidence band from a fixed worked count table. */

import { Plot } from './kernel'
import { figureClaim } from './claim'
import { mono, mathText, sans, strParam } from './plate'
import { barsFigure } from './archetypes'
import type { FigureCanvas, FigureSpec } from './types'

type ColumnKind = 'exact' | 'variant' | 'edit' | 'gap'

type VariantColumn = Readonly<{ p: string; g: string; kind: ColumnKind }>

type VariantFixture = Readonly<{
  id: string
  cols: ReadonlyArray<VariantColumn>
}>

const VAR_FIXTURES: ReadonlyArray<VariantFixture> = [
  {
    id: 'exact',
    cols: [
      { p: 'A', g: 'A', kind: 'exact' },
      { p: 'B', g: 'B', kind: 'exact' },
      { p: 'C', g: 'C', kind: 'exact' },
    ],
  },
  {
    id: 'variant',
    cols: [
      { p: 'A′', g: 'A', kind: 'variant' },
      { p: 'B', g: 'B', kind: 'exact' },
      { p: 'C', g: 'C', kind: 'exact' },
    ],
  },
  {
    id: 'insert',
    cols: [
      { p: 'A′', g: 'A', kind: 'variant' },
      { p: 'B', g: 'B', kind: 'exact' },
      { p: '∅', g: 'B′', kind: 'gap' },
      { p: 'C', g: 'C', kind: 'exact' },
    ],
  },
]

const BAND_TABLE: ReadonlyArray<
  Readonly<{
    band: string
    precision: number
    recall: number
    precisionNote: string
    recallNote: string
  }>
> = [
  {
    band: 'Low',
    precision: 40,
    recall: 40,
    precisionNote: 'TP 4 FP 6 · s < 0.40',
    recallNote: 'TP 4 FN 6 · s < 0.40',
  },
  {
    band: 'Mid',
    precision: 75,
    recall: 60,
    precisionNote: 'TP 6 FP 2 · 0.40 ≤ s < 0.80',
    recallNote: 'TP 6 FN 4 · 0.40 ≤ s < 0.80',
  },
  {
    band: 'High',
    precision: 90,
    recall: 90,
    precisionNote: 'TP 9 FP 1 · s ≥ 0.80',
    recallNote: 'TP 9 FN 1 · s ≥ 0.80',
  },
]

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

const statusLabel = (kind: ColumnKind): string =>
  kind === 'exact' ? 'exact' : kind === 'variant' ? 'variant' : kind === 'edit' ? 'edit' : 'gap'

const statusColor = (kind: ColumnKind): string =>
  kind === 'exact'
    ? Plot.COLOR.system
    : kind === 'variant'
      ? Plot.COLOR.accent
      : Plot.COLOR.counter

export const figures13: ReadonlyArray<FigureSpec> = [
  {
    id: 'nom13-variant-cer',
    frames: [
      {
        caption: 'With no differing characters, ordinary CER and modified CER both equal 0.00.',
        t: 0,
        params: { pair: 'exact' },
      },
      {
        caption: 'A′ and A share one variant class. Ordinary CER is 1/3 and modified CER is 0/3.',
        t: 0,
        params: { pair: 'variant' },
      },
      {
        caption: 'One extra token of a variant class gives ordinary CER 2/4 and modified CER 1/4.',
        t: 0,
        params: { pair: 'insert' },
      },
    ],
    title: 'Variant sets lower the CER count',
    summary:
      'Pick a worked string pair over symbolic characters A, B and C. Each character stands for a variant class such as the set of A and A-prime. The plate marks exact matches, variant matches and edits, then compares ordinary CER with modified CER.',
    controls: [
      {
        kind: 'Radio',
        name: 'pair',
        label: 'Worked pair',
        options: [
          { value: 'exact', label: 'Exact match' },
          { value: 'variant', label: 'Variant swap' },
          { value: 'insert', label: 'Variant + gap' },
        ],
      },
    ],
    height: (w) => (w < 560 ? 300 : 300),
    draw: (g, params) => {
      const chosen = strParam(params, 'pair', 'variant')
      const fixture = VAR_FIXTURES.find((item) => item.id === chosen) ?? VAR_FIXTURES[1]!
      const narrow = g.w < 520
      const cols = fixture.cols
      const colCount = cols.length
      const lenRef = colCount
      const ordinaryEdits = cols.filter((col) => col.kind !== 'exact').length
      const modifiedEdits = cols.filter(
        (col) => col.kind === 'edit' || col.kind === 'gap',
      ).length
      const ordinaryCer = ordinaryEdits / lenRef
      const modifiedCer = modifiedEdits / lenRef
      const top = figureClaim(
        g,
        'Variant sets lower the CER count',
        'Variant sets cut CER',
        `ordinary ${ordinaryCer.toFixed(2)} · modified ${modifiedCer.toFixed(2)}`,
        `${ordinaryCer.toFixed(2)} vs ${modifiedCer.toFixed(2)}`,
      )

      if (narrow) {
        const startX = 34
        const endX = g.w - 14
        const colW = (endX - startX) / colCount
        const cellW = Math.min(40, colW - 8)
        const cellH = 28
        const predCenter = top + 22
        const refCenter = top + 54
        const statusY = top + 76

        sans(g, 'p', 14, predCenter, 'left', Plot.COLOR.muted, Plot.SIZE.tick, 500)
        sans(g, 'g', 14, refCenter, 'left', Plot.COLOR.muted, Plot.SIZE.tick, 500)

        for (let i = 0; i < colCount; i += 1) {
          const col = cols[i]!
          const cx = startX + (i + 0.5) * colW
          const x = cx - cellW / 2
          const predDashed = col.kind === 'gap'
          drawCell(
            g,
            x,
            predCenter - cellH / 2,
            cellW,
            cellH,
            col.p,
            statusColor(col.kind),
            col.kind === 'exact'
              ? Plot.tint(Plot.COLOR.system, 0.4, 0.16)
              : col.kind === 'variant'
                ? Plot.tint(Plot.COLOR.accent, 0.4, 0.16)
                : col.kind === 'edit'
                  ? Plot.tint(Plot.COLOR.counter, 0.4, 0.16)
                  : '',
            predDashed,
            predDashed ? Plot.COLOR.muted : Plot.COLOR.ink,
          )
          drawCell(
            g,
            x,
            refCenter - cellH / 2,
            cellW,
            cellH,
            col.g,
            statusColor(col.kind),
            col.kind === 'exact'
              ? Plot.tint(Plot.COLOR.system, 0.4, 0.16)
              : col.kind === 'variant'
                ? Plot.tint(Plot.COLOR.accent, 0.4, 0.16)
                : Plot.tint(Plot.COLOR.counter, 0.4, 0.16),
            false,
            Plot.COLOR.ink,
          )
          sans(g, statusLabel(col.kind), cx, statusY, 'center', statusColor(col.kind), Plot.SIZE.tick, 500)
        }

        mono(g, "sets {A,A′} {B,B′} {C,C′}", 14, top + 98, 'left', Plot.COLOR.muted, Plot.SIZE.tick)

        sans(g, 'ordinary CER', 14, top + 122, 'left', Plot.COLOR.ink, Plot.SIZE.tick, 500)
        mono(
          g,
          `${ordinaryEdits}/${lenRef} = ${ordinaryCer.toFixed(2)}`,
          g.w - 14,
          top + 122,
          'right',
          Plot.COLOR.ink,
          Plot.SIZE.tick,
        )
        drawBar(g, 14, top + 132, g.w - 28, 12, ordinaryCer, Plot.COLOR.counter)

        sans(g, 'modified CER', 14, top + 158, 'left', Plot.COLOR.ink, Plot.SIZE.tick, 500)
        mono(
          g,
          `${modifiedEdits}/${lenRef} = ${modifiedCer.toFixed(2)}`,
          g.w - 14,
          top + 158,
          'right',
          Plot.COLOR.ink,
          Plot.SIZE.tick,
        )
        drawBar(g, 14, top + 168, g.w - 28, 12, modifiedCer, Plot.COLOR.system)

        mono(
          g,
          `ED ${ordinaryEdits} → ${modifiedEdits} · |g| ${lenRef}`,
          14,
          top + 192,
          'left',
          Plot.COLOR.muted,
          Plot.SIZE.tick,
        )
        mathText(g, 'CER = ED / |g|', 14, top + 212, 'left', Plot.COLOR.muted, Plot.SIZE.tick)
      } else {
        const leftEnd = Math.round(g.w * 0.56)
        const startX = 88
        const colW = (leftEnd - startX) / colCount
        const cellW = Math.min(64, colW - 14)
        const cellH = 34
        const predCenter = top + 30
        const refCenter = top + 68
        const statusY = top + 100

        sans(g, 'predicted', 16, predCenter, 'left', Plot.COLOR.muted, Plot.SIZE.tick, 500)
        sans(g, 'reference', 16, refCenter, 'left', Plot.COLOR.muted, Plot.SIZE.tick, 500)

        for (let i = 0; i < colCount; i += 1) {
          const col = cols[i]!
          const cx = startX + (i + 0.5) * colW
          const x = cx - cellW / 2
          const predDashed = col.kind === 'gap'
          drawCell(
            g,
            x,
            predCenter - cellH / 2,
            cellW,
            cellH,
            col.p,
            statusColor(col.kind),
            col.kind === 'exact'
              ? Plot.tint(Plot.COLOR.system, 0.4, 0.16)
              : col.kind === 'variant'
                ? Plot.tint(Plot.COLOR.accent, 0.4, 0.16)
                : col.kind === 'edit'
                  ? Plot.tint(Plot.COLOR.counter, 0.4, 0.16)
                  : '',
            predDashed,
            predDashed ? Plot.COLOR.muted : Plot.COLOR.ink,
          )
          drawCell(
            g,
            x,
            refCenter - cellH / 2,
            cellW,
            cellH,
            col.g,
            statusColor(col.kind),
            col.kind === 'exact'
              ? Plot.tint(Plot.COLOR.system, 0.4, 0.16)
              : col.kind === 'variant'
                ? Plot.tint(Plot.COLOR.accent, 0.4, 0.16)
                : Plot.tint(Plot.COLOR.counter, 0.4, 0.16),
            false,
            Plot.COLOR.ink,
          )
          sans(g, statusLabel(col.kind), cx, statusY, 'center', statusColor(col.kind), Plot.SIZE.tick, 500)
        }

        const rightX = Math.round(g.w * 0.60)
        const rightEnd = g.w - 16
        const barW = rightEnd - rightX

        mathText(g, 'CER = ED / |g|', rightX, top + 16, 'left', Plot.COLOR.muted, Plot.SIZE.tick)

        sans(g, 'ordinary CER', rightX, top + 46, 'left', Plot.COLOR.ink, Plot.SIZE.tick, 500)
        mono(
          g,
          `${ordinaryEdits}/${lenRef} = ${ordinaryCer.toFixed(2)}`,
          rightEnd,
          top + 46,
          'right',
          Plot.COLOR.ink,
          Plot.SIZE.tick,
        )
        drawBar(g, rightX, top + 58, barW, 12, ordinaryCer, Plot.COLOR.counter)

        sans(g, 'modified CER', rightX, top + 90, 'left', Plot.COLOR.ink, Plot.SIZE.tick, 500)
        mono(
          g,
          `${modifiedEdits}/${lenRef} = ${modifiedCer.toFixed(2)}`,
          rightEnd,
          top + 90,
          'right',
          Plot.COLOR.ink,
          Plot.SIZE.tick,
        )
        drawBar(g, rightX, top + 102, barW, 12, modifiedCer, Plot.COLOR.system)

        mono(
          g,
          `ED ${ordinaryEdits} → ${modifiedEdits} · |g| ${lenRef}`,
          rightX,
          top + 134,
          'left',
          Plot.COLOR.muted,
          Plot.SIZE.tick,
        )

        mono(
          g,
          "variant classes  {A, A′}  {B, B′}  {C, C′}",
          16,
          top + 152,
          'left',
          Plot.COLOR.muted,
          Plot.SIZE.tick,
        )
        sans(
          g,
          'Real characters expand to Unicode variant sets.',
          16,
          top + 176,
          'left',
          Plot.COLOR.muted,
          Plot.SIZE.tick,
          500,
        )
      }
    },
  },
  barsFigure({
    id: 'nom13-band-pr',
    frames: [
      {
        caption: 'Both metrics rise across the low, mid and high bands in this worked count table.',
        t: 0,
        params: { metric: 'both' },
      },
      {
        caption: 'Precision alone shows how many accepted labels are correct in each band.',
        t: 0,
        params: { metric: 'precision' },
      },
      {
        caption: 'Recall alone shows how many true labels each band recovers.',
        t: 0,
        params: { metric: 'recall' },
      },
    ],
    title: 'Precision and recall by band',
    summary:
      'Precision and recall for the low, mid and high confidence bands come from a fixed worked count table. Toggle the metric to compare precision against recall, and read the counts behind each bar.',
    unit: '%',
    max: 100,
    controls: [
      {
        kind: 'Radio',
        name: 'metric',
        label: 'Metric shown',
        options: [
          { value: 'both', label: 'Both' },
          { value: 'precision', label: 'Precision' },
          { value: 'recall', label: 'Recall' },
        ],
      },
    ],
    height: (w) => (w < 560 ? 336 : 336),
    bars: (params) => {
      const metric = strParam(params, 'metric', 'both')
      const out: Array<{
        label: string
        value: number
        color: 'system' | 'accent'
        note: string
      }> = []
      for (const row of BAND_TABLE) {
        if (metric !== 'recall') {
          out.push({
            label: `${row.band} prec`,
            value: row.precision,
            color: 'system',
            note: row.precisionNote,
          })
        }
        if (metric !== 'precision') {
          out.push({
            label: `${row.band} rec`,
            value: row.recall,
            color: 'accent',
            note: row.recallNote,
          })
        }
      }
      return out
    },
    readout: () => ({
      wide: 'worked example · bands 0.40 and 0.80 (mid excludes 0.80)',
      narrow: 'worked example · 0.4/0.8',
    }),
  }),
]
