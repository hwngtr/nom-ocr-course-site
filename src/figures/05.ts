/* Figure set for Week 05 — recognition I (IDS trees and crop windows).
   Hero: direct versus expanded IDS for 休好字明林.
   Supporting: crop expansion around one detector box, clipped to the page. */

import { Plot } from './kernel'
import { figureClaim } from './claim'
import { box, hline, numParam, sans, strParam } from './plate'
import type { FigureSpec } from './types'

type IdsEntry = Readonly<{
  ch: string
  op: string
  opName: string
  parts: ReadonlyArray<string>
  direct: string
  tokens: ReadonlyArray<string>
}>

const IDS_ENTRIES: ReadonlyArray<IdsEntry> = [
  { ch: '休', op: '⿰', opName: 'left-right', parts: ['亻', '木'], direct: '⿰亻木', tokens: ['⿰', '亻', '木'] },
  { ch: '好', op: '⿰', opName: 'left-right', parts: ['女', '子'], direct: '⿰女子', tokens: ['⿰', '女', '子'] },
  { ch: '字', op: '⿱', opName: 'above-below', parts: ['宀', '子'], direct: '⿱宀子', tokens: ['⿱', '宀', '子'] },
  { ch: '明', op: '⿰', opName: 'left-right', parts: ['日', '月'], direct: '⿰日月', tokens: ['⿰', '日', '月'] },
  { ch: '林', op: '⿰', opName: 'left-right', parts: ['木', '木'], direct: '⿰木木', tokens: ['⿰', '木', '木'] },
]

const entryOf = (ch: string): IdsEntry => IDS_ENTRIES.find((entry) => entry.ch === ch) ?? IDS_ENTRIES[0]!

/* Worked page in abstract pixel units: 780 x 1000, aspect ratio 0.78. */
const PAGE_PX_W = 780
const PAGE_PX_H = 1000
const BOX_CX = 677
const BOX_CY = 430
const BOX_W = 96
const BOX_H = 140

export const figures05: ReadonlyArray<FigureSpec> = [
  {
    id: 'nom05-ids-tree',
    title: 'One operator, two components, one IDS tree',
    summary:
      'Pick a character to compare its direct IDS with its expanded token sequence and tree. In these five cases every child is terminal, so expansion stops after the first split.',
    controls: [
      {
        kind: 'Radio',
        name: 'char',
        label: 'Character',
        options: IDS_ENTRIES.map((entry) => ({ value: entry.ch, label: entry.ch })),
      },
    ],
    frames: [
      {
        caption: '休: the direct IDS is ⿰亻木. Both components are terminal, so the expanded tokens match.',
        t: 0,
        params: { char: '休' },
      },
      {
        caption: '明: the operator ⿰ places 日 on the left and 月 on the right.',
        t: 0,
        params: { char: '明' },
      },
      {
        caption: '林: the same operator ⿰ combines two copies of 木.',
        t: 0,
        params: { char: '林' },
      },
    ],
    height: (w) => (w < 560 ? 340 : 340),
    draw: (g, params) => {
      const info = entryOf(strParam(params, 'char', '休'))
      const narrow = g.w < 520
      const top = figureClaim(
        g,
        'An IDS tree reads one operator, then its components',
        'IDS: operator first, then parts',
        `${info.ch} · direct = expanded · 3 tokens`,
        `${info.ch} · 3 tokens`,
      )
      const x0 = 16
      const x1 = g.w - 16
      const contentW = g.w - 32
      const glyphSize = narrow ? 64 : 84
      const glyphX = x0
      const glyphY = top + 8
      box(g, glyphX, glyphY, glyphSize, glyphSize, Plot.COLOR.rule)
      sans(g, info.ch, glyphX + glyphSize / 2, glyphY + glyphSize / 2, 'center', Plot.COLOR.ink, narrow ? 30 : 42, 600)

      /* Tree region to the right of the glyph box. */
      const treeX = glyphX + glyphSize + (narrow ? 18 : 28)
      const treeRight = narrow ? x1 : x0 + contentW * 0.58
      const centerX = (treeX + treeRight) / 2
      const rootW = narrow ? 42 : 46
      const rootH = narrow ? 26 : 28
      const rootY = top + 8
      const childW = narrow ? 64 : 78
      const childH = narrow ? 30 : 34
      const childGap = narrow ? 14 : 24
      const childY = rootY + rootH + (narrow ? 20 : 24)
      const total = childW * 2 + childGap
      const childStart = centerX - total / 2

      g.ctx.save()
      g.ctx.strokeStyle = Plot.COLOR.rule
      g.ctx.lineWidth = Plot.LINE.guide
      for (let i = 0; i < 2; i += 1) {
        const cx = childStart + i * (childW + childGap) + childW / 2
        g.ctx.beginPath()
        g.ctx.moveTo(centerX, rootY + rootH)
        g.ctx.lineTo(cx, childY)
        g.ctx.stroke()
      }
      g.ctx.restore()

      box(g, centerX - rootW / 2, rootY, rootW, rootH, Plot.COLOR.accent)
      sans(g, info.op, centerX, rootY + rootH / 2, 'center', Plot.COLOR.accent, narrow ? 15 : 16, 600)
      info.parts.forEach((part, index) => {
        const bx = childStart + index * (childW + childGap)
        box(g, bx, childY, childW, childH, Plot.COLOR.rule)
        sans(g, part, bx + childW / 2, childY + childH / 2, 'center', Plot.COLOR.ink, narrow ? 15 : 16, 600)
      })

      const large = !narrow && g.w >= 760
      if (large) {
        const fx = treeRight + 24
        sans(g, `operator ${info.op}: ${info.opName}`, fx, top + 20, 'left', Plot.COLOR.muted, 12, 500)
        sans(g, `${info.tokens.length} tokens · depth 1`, fx, top + 44, 'left', Plot.COLOR.muted, 12, 500)
        sans(g, 'all children terminal', fx, top + 68, 'left', Plot.COLOR.muted, 12, 500)
      }

      /* Direct form and expanded token sequence. */
      const labelW = narrow ? 88 : 132
      const directY = narrow ? top + 132 : top + 148
      const expandedY = narrow ? top + 166 : top + 182
      sans(g, 'Direct IDS', x0, directY, 'left', Plot.COLOR.muted, 12, 500)
      sans(g, info.direct, x0 + labelW, directY, 'left', Plot.COLOR.ink, narrow ? 18 : 20, 600)

      const chipW = narrow ? 32 : 36
      const chipH = narrow ? 26 : 28
      const chipGap = narrow ? 4 : 6
      sans(g, narrow ? 'Expanded' : 'Expanded tokens', x0, expandedY, 'left', Plot.COLOR.muted, 12, 500)
      info.tokens.forEach((token, index) => {
        const cx = x0 + labelW + index * (chipW + chipGap)
        box(g, cx, expandedY - chipH / 2, chipW, chipH, index === 0 ? Plot.COLOR.accent : Plot.COLOR.rule)
        sans(
          g,
          token,
          cx + chipW / 2,
          expandedY,
          'center',
          index === 0 ? Plot.COLOR.accent : Plot.COLOR.ink,
          narrow ? 15 : 16,
          600,
        )
      })

      /* Rule line between the visual form and the token rows. */
      hline(g, x0, x1, narrow ? top + 116 : top + 128, Plot.COLOR.grid)

      if (large) {
        sans(
          g,
          'Direct and expanded match here. Every child is terminal, so recursion stops.',
          x0,
          top + 224,
          'left',
          Plot.COLOR.ink,
          13,
          500,
        )
        sans(
          g,
          `operator ${info.op} · ${info.opName} · depth 1`,
          x0,
          top + 250,
          'left',
          Plot.COLOR.muted,
          12,
          500,
        )
      } else if (narrow) {
        sans(g, 'Direct and expanded match.', x0, top + 208, 'left', Plot.COLOR.ink, 12, 500)
        sans(g, 'Every child is terminal.', x0, top + 226, 'left', Plot.COLOR.ink, 12, 500)
        sans(g, `operator ${info.op} · ${info.opName} · depth 1`, x0, top + 250, 'left', Plot.COLOR.muted, 12, 500)
      } else {
        sans(g, 'Direct and expanded match here.', x0, top + 224, 'left', Plot.COLOR.ink, 13, 500)
        sans(g, 'Every child is terminal, so recursion stops.', x0, top + 246, 'left', Plot.COLOR.ink, 13, 500)
        sans(g, `operator ${info.op} · ${info.opName} · depth 1`, x0, top + 272, 'left', Plot.COLOR.muted, 12, 500)
      }
    },
  },
  {
    id: 'nom05-crop-window',
    title: 'Crop expansion stays inside the page boundary',
    summary:
      'One detector box expands into a centered square crop. Move the scale from 1.0 to 1.6 to see the crop grow and then clip against the page edge.',
    controls: [
      {
        kind: 'Slider',
        id: 'scale',
        label: 'Crop scale',
        min: 1.0,
        max: 1.6,
        step: 0.1,
        value: 1.0,
        unit: '×',
      },
    ],
    frames: [
      {
        caption: 'Scale 1.0: the square crop side equals the box height and the crop stays inside the page.',
        t: 0,
        params: { scale: 1.0 },
      },
      {
        caption: 'Scale 1.2: the lab setting. The crop adds context around the box and still fits.',
        t: 0,
        params: { scale: 1.2 },
      },
      {
        caption: 'Scale 1.6: the crop reaches past the page edge, so the exporter cuts it at the boundary.',
        t: 0,
        params: { scale: 1.6 },
      },
    ],
    height: (w) => (w < 560 ? 344 : 324),
    draw: (g, params) => {
      const scale = Math.min(1.6, Math.max(1.0, numParam(params, 'scale', 1.0)))
      const narrow = g.w < 520
      const sidePx = BOX_H * scale
      const cropLeft = BOX_CX - sidePx / 2
      const cropTop = BOX_CY - sidePx / 2
      const cropRight = BOX_CX + sidePx / 2
      const clippedRight = Math.max(0, cropRight - PAGE_PX_W)
      const clippedLeft = Math.max(0, -cropLeft)
      const clippedTop = Math.max(0, -cropTop)
      const clippedBottom = Math.max(0, cropTop + sidePx - PAGE_PX_H)
      const clipped = clippedRight + clippedLeft + clippedTop + clippedBottom
      const top = figureClaim(
        g,
        'Crop expansion stays inside the page boundary',
        'Crop clipped to the page',
        `scale ${scale.toFixed(1)}× · crop ${Math.round(sidePx)} px · clip ${Math.round(clipped)} px`,
        `${scale.toFixed(1)}× · crop ${Math.round(sidePx)} · clip ${Math.round(clipped)}`,
      )

      const pageW = narrow ? 128 : 178
      const pageH = (pageW / PAGE_PX_W) * PAGE_PX_H
      const clusterW = pageW + 24 + 240
      const pageX = narrow ? 16 : Math.max(16, (g.w - clusterW) / 2)
      const pageY = top + 10
      const k = pageW / PAGE_PX_W
      const toX = (v: number): number => pageX + v * k
      const toY = (v: number): number => pageY + v * k

      /* Page ground and a few faint text rules. */
      g.ctx.save()
      g.ctx.fillStyle = Plot.tint(Plot.COLOR.reference, 0.05, 0.035)
      g.ctx.fillRect(pageX, pageY, pageW, pageH)
      g.ctx.restore()
      box(g, pageX, pageY, pageW, pageH, Plot.COLOR.rule)

      /* Detector box. */
      const bx = toX(BOX_CX - BOX_W / 2)
      const by = toY(BOX_CY - BOX_H / 2)
      const bw = BOX_W * k
      const bh = BOX_H * k
      g.ctx.save()
      g.ctx.fillStyle = Plot.tint(Plot.COLOR.reference, 0.3, 0.1)
      g.ctx.fillRect(bx, by, bw, bh)
      g.ctx.strokeStyle = Plot.COLOR.reference
      g.ctx.lineWidth = Plot.LINE.data
      g.ctx.strokeRect(bx, by, bw, bh)
      g.ctx.restore()

      /* Kept crop: clipped to the page rectangle. */
      const cx = toX(cropLeft)
      const cy = toY(cropTop)
      const cw = sidePx * k
      g.ctx.save()
      g.ctx.beginPath()
      g.ctx.rect(pageX, pageY, pageW, pageH)
      g.ctx.clip()
      g.ctx.fillStyle = Plot.tint(Plot.COLOR.accent, 0.35, 0.14)
      g.ctx.fillRect(cx, cy, cw, cw)
      g.ctx.strokeStyle = Plot.COLOR.accent
      g.ctx.lineWidth = Plot.LINE.data
      g.ctx.strokeRect(cx, cy, cw, cw)
      g.ctx.restore()

      /* Nominal crop outline, dashed, shows the part beyond the page edge. */
      g.ctx.save()
      g.ctx.strokeStyle = Plot.COLOR.counter
      g.ctx.lineWidth = Plot.LINE.hair
      g.ctx.setLineDash([4, 3])
      g.ctx.strokeRect(cx, cy, cw, cw)
      g.ctx.restore()

      const x0 = 16
      const x1 = g.w - 16
      const legendSwatch = (sx: number, sy: number, color: string, dashed: boolean): void => {
        g.ctx.save()
        g.ctx.strokeStyle = color
        g.ctx.lineWidth = Plot.LINE.data
        if (dashed) g.ctx.setLineDash([4, 3])
        g.ctx.beginPath()
        g.ctx.moveTo(sx, sy)
        g.ctx.lineTo(sx + 14, sy)
        g.ctx.stroke()
        g.ctx.restore()
      }

      if (narrow) {
        /* Compact layout: three metric cells and two notes below the page. */
        const cellW = (x1 - x0) / 3
        const rows: ReadonlyArray<readonly [string, string, string]> = [
          ['box', `${BOX_W} x ${BOX_H}`, Plot.COLOR.ink],
          ['crop', `${Math.round(sidePx)} x ${Math.round(sidePx)}`, Plot.COLOR.ink],
          ['clipped', `${Math.round(clipped)} px`, clipped >= 1 ? Plot.COLOR.counter : Plot.COLOR.muted],
        ]
        rows.forEach((row, index) => {
          const cx = x0 + (index + 0.5) * cellW
          sans(g, row[0], cx, 238, 'center', Plot.COLOR.muted, 12, 500)
          sans(g, row[1], cx, 256, 'center', row[2], 12, 600)
        })
        hline(g, x0, x1, 270, Plot.COLOR.grid)
        sans(g, 'side = scale × longer box side', x0, 285, 'left', Plot.COLOR.muted, 12, 500)
        sans(g, 'clip cuts at the page edge', x0, 303, 'left', Plot.COLOR.muted, 12, 500)
        const legendY = 322
        const groups: ReadonlyArray<readonly [number, string, string, boolean]> = [
          [x0, 'box', Plot.COLOR.reference, false],
          [x0 + 74, 'crop', Plot.COLOR.accent, false],
          [x0 + 156, 'cut', Plot.COLOR.counter, true],
        ]
        groups.forEach((group) => {
          legendSwatch(group[0], legendY, group[2], group[3])
          sans(g, group[1], group[0] + 20, legendY, 'left', Plot.COLOR.muted, 12, 500)
        })
      } else {
        /* Wide layout: metrics panel to the right of the page. */
        const panelX = pageX + pageW + 24
        const panelRight = panelX + 240
        const rows: ReadonlyArray<readonly [string, string, string]> = [
          ['box', `${BOX_W} x ${BOX_H} px`, Plot.COLOR.ink],
          ['crop', `${Math.round(sidePx)} x ${Math.round(sidePx)} px`, Plot.COLOR.ink],
          ['clipped', `${Math.round(clipped)} px`, clipped >= 1 ? Plot.COLOR.counter : Plot.COLOR.muted],
        ]
        rows.forEach((row, index) => {
          const ry = pageY + 14 + index * 26
          sans(g, row[0], panelX, ry, 'left', Plot.COLOR.muted, 12, 500)
          sans(g, row[1], panelRight, ry, 'right', row[2], 12, 600)
        })
        hline(g, panelX, panelRight, pageY + 82, Plot.COLOR.grid)
        sans(g, 'side = scale × longer box side', panelX, pageY + 102, 'left', Plot.COLOR.muted, 12, 500)
        sans(g, 'clip cuts at the page edge', panelX, pageY + 124, 'left', Plot.COLOR.muted, 12, 500)
        legendSwatch(pageX, g.h - 22, Plot.COLOR.reference, false)
        sans(g, 'box', pageX + 20, g.h - 22, 'left', Plot.COLOR.muted, 12, 500)
        legendSwatch(pageX + 62, g.h - 22, Plot.COLOR.accent, false)
        sans(g, 'crop kept', pageX + 82, g.h - 22, 'left', Plot.COLOR.muted, 12, 500)
        legendSwatch(pageX + 174, g.h - 22, Plot.COLOR.counter, true)
        sans(g, 'cut at edge', pageX + 194, g.h - 22, 'left', Plot.COLOR.muted, 12, 500)
      }
    },
  },
]
