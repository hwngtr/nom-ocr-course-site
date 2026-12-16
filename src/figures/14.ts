/* Figure set for Week 14 — integration and robustness.
   Hero: controlled box noise on a ten-box synthetic page.
   Supporting: a worked model of graded vs binary score against noise rate. */

import { Plot } from './kernel'
import { figureClaim } from './claim'
import { box, numParam, sans, strParam } from './plate'
import { curveFigure } from './archetypes'
import type { FigureSpec } from './types'

const NOISE_BOXES = 10
/* Fixed seeded order so the same rate always selects the same boxes. */
const SEED_ORDER: ReadonlyArray<number> = [3, 7, 0, 9, 5, 1, 8, 2, 6, 4]

const clamp = (value: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, value))

/* Worked model, not a measured dataset result. */
const gradedAt = (rate: number): number => Math.max(0, 0.95 - 1.4 * rate - 0.6 * rate * rate)

const binaryAt = (rate: number, gap: number): number =>
  Math.max(0, gradedAt(rate) - (0.4 + 4 * clamp(gap, 0, 0.3)) * rate)

export const figures14: ReadonlyArray<FigureSpec> = [
  {
    id: 'nom14-noise-inject',
    title: 'Box noise: drop, duplicate, or both',
    summary:
      'A synthetic page of ten seeded character boxes. Set the noise rate and pick drop, duplicate, or both. Affected boxes follow a fixed seeded order, so the count and the page agree at every setting.',
    controls: [
      {
        kind: 'Slider',
        id: 'noise',
        label: 'Noise rate',
        min: 0,
        max: 30,
        step: 5,
        value: 30,
        unit: '%',
      },
      {
        kind: 'Radio',
        name: 'mode',
        label: 'Noise mode',
        options: [
          { value: 'drop', label: 'Drop' },
          { value: 'duplicate', label: 'Duplicate' },
          { value: 'both', label: 'Both' },
        ],
      },
    ],
    frames: [
      {
        caption: 'Synthetic check: 30% noise on 10 boxes selects 3 boxes to drop.',
        t: 0,
        params: { noise: 30, mode: 'drop' },
      },
      {
        caption: 'Duplicate mode adds 3 copies, so 10 boxes become 13.',
        t: 0,
        params: { noise: 30, mode: 'duplicate' },
      },
      {
        caption: 'Both mode at 15% drops one box and duplicates another.',
        t: 0,
        params: { noise: 15, mode: 'both' },
      },
    ],
    height: (w) => (w < 560 ? 320 : 330),
    draw: (g, params) => {
      const narrow = g.w < 520
      const noisePct = clamp(Math.round(numParam(params, 'noise', 30)), 0, 30)
      const mode = strParam(params, 'mode', 'drop')
      const picked = clamp(Math.floor((noisePct / 100) * NOISE_BOXES + 0.5), 0, NOISE_BOXES)

      const actions = new Map<number, 'drop' | 'dup'>()
      for (let i = 0; i < picked; i += 1) {
        const boxIndex = SEED_ORDER[i]!
        const action: 'drop' | 'dup' =
          mode === 'duplicate' ? 'dup' : mode === 'both' ? (i % 2 === 0 ? 'drop' : 'dup') : 'drop'
        actions.set(boxIndex, action)
      }
      let dropped = 0
      let duplicated = 0
      actions.forEach((action) => {
        if (action === 'drop') dropped += 1
        else duplicated += 1
      })
      const after = NOISE_BOXES - dropped + duplicated

      const top = figureClaim(
        g,
        'Controlled noise drops or duplicates seeded boxes',
        'Noise moves boxes by a fixed seed',
        `${NOISE_BOXES} boxes · ${picked} affected · ${after} after noise`,
        `${NOISE_BOXES} → ${after} boxes`,
      )

      const pageW = Math.min(g.w - 32, 640)
      const pageX = Math.round((g.w - pageW) / 2)
      const pageY = top + 6
      const pageH = Math.max(150, g.h - pageY - 30)
      box(g, pageX, pageY, pageW, pageH, Plot.COLOR.rule)

      sans(
        g,
        narrow ? `seed 14 · ${NOISE_BOXES} boxes` : `synthetic page · ${NOISE_BOXES} seeded boxes · seed 14`,
        pageX + 10,
        pageY + 15,
        'left',
        Plot.COLOR.ink,
        Plot.SIZE.tick,
        600,
      )
      sans(
        g,
        narrow ? `after: ${after}` : `after noise: ${after} boxes`,
        pageX + pageW - 10,
        pageY + 15,
        'right',
        Plot.COLOR.muted,
        Plot.SIZE.tick,
        500,
      )

      const padX = narrow ? 12 : 24
      const cellsTop = pageY + 30
      const cellsBottom = pageY + pageH - 12
      const cellW = (pageW - padX * 2) / 5
      const rowH = (cellsBottom - cellsTop) / 2
      const bw = Math.min(48, Math.floor(cellW - 18))
      const bh = Math.min(36, Math.floor(rowH * 0.46))
      const dupDx = narrow ? 4 : 5
      const dupDy = -4

      for (let i = 0; i < NOISE_BOXES; i += 1) {
        const row = Math.floor(i / 5)
        const col = i % 5
        const cx = pageX + padX + (col + 0.5) * cellW
        const cy = cellsTop + (row + 0.5) * rowH
        const x = Math.round(cx - bw / 2)
        const y = Math.round(cy - bh / 2)
        const action = actions.get(i)

        if (action === 'dup') {
          g.ctx.save()
          g.ctx.fillStyle = Plot.tint(Plot.COLOR.accent, 0.35, 0.14)
          g.ctx.fillRect(x + dupDx, y + dupDy, bw, bh)
          g.ctx.restore()
          box(g, x + dupDx, y + dupDy, bw, bh, Plot.COLOR.accent)
          box(g, x, y, bw, bh, Plot.COLOR.ink)
        } else if (action === 'drop') {
          g.ctx.save()
          g.ctx.fillStyle = Plot.tint(Plot.COLOR.counter, 0.3, 0.12)
          g.ctx.fillRect(x, y, bw, bh)
          g.ctx.restore()
          g.ctx.save()
          g.ctx.strokeStyle = Plot.COLOR.counter
          g.ctx.lineWidth = Plot.LINE.guide
          g.ctx.setLineDash([4, 3])
          g.ctx.strokeRect(x + 0.5, y + 0.5, bw - 1, bh - 1)
          g.ctx.restore()
        } else {
          g.ctx.save()
          g.ctx.strokeStyle = Plot.COLOR.ink
          g.ctx.lineWidth = Plot.LINE.guide
          g.ctx.strokeRect(x + 0.5, y + 0.5, bw - 1, bh - 1)
          g.ctx.restore()
        }

        sans(
          g,
          String(i + 1),
          cx,
          cy + 0.5,
          'center',
          action === 'drop' ? Plot.COLOR.counter : Plot.COLOR.ink,
          Plot.SIZE.tick,
          500,
        )
      }

      const legend = narrow
        ? 'accent: duplicate · dashed red: drop'
        : 'solid: box kept · accent: duplicate added · dashed red: box dropped'
      sans(g, legend, pageX, g.h - 18, 'left', Plot.COLOR.muted, Plot.SIZE.tick, 500)
    },
  },
  curveFigure({
    id: 'nom14-degradation',
    title: 'Graded scores fall slower',
    summary:
      'A worked model of alignment score against detector noise rate. The graded curve falls slowly. The binary flag loses an extra share set by the baseline gap slider. Move the slider to compare. Numbers are illustrative, not measured results.',
    xLabel: 'Detector noise rate',
    yLabel: 'Alignment score',
    xDomain: [0, 0.3],
    yDomain: [0, 1],
    series: (params) => {
      const gap = clamp(numParam(params, 'gap', 0), 0, 0.3)
      return [
        {
          label: 'Graded score',
          color: 'system',
          fn: (x: number) => gradedAt(x),
        },
        {
          label: 'Binary flag',
          color: 'counter',
          dashed: true,
          fn: (x: number) => binaryAt(x, gap),
        },
      ]
    },
    controls: [
      {
        kind: 'Slider',
        id: 'gap',
        label: 'Baseline gap',
        min: 0,
        max: 0.3,
        step: 0.05,
        value: 0,
        unit: '',
      },
    ],
    frames: [
      {
        caption: 'No baseline gap: the binary flag falls only a little faster than the graded score.',
        t: 0,
        params: { gap: 0 },
      },
      {
        caption: 'At a gap of 0.15, the binary flag ends near 0.18 at 30% noise.',
        t: 0,
        params: { gap: 0.15 },
      },
      {
        caption: 'At a gap of 0.30, the binary flag reaches zero at 30% noise.',
        t: 0,
        params: { gap: 0.3 },
      },
    ],
    readout: (params) => {
      const gap = clamp(numParam(params, 'gap', 0), 0, 0.3)
      const graded = gradedAt(0.1).toFixed(2)
      const binary = binaryAt(0.1, gap).toFixed(2)
      return {
        wide: `worked model · at 10% noise: graded ${graded} vs binary ${binary}`,
        narrow: `10% noise: ${graded} vs ${binary}`,
      }
    },
  }),
]
