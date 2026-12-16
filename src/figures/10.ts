/* Figure set for Week 10 — two-level IDS alignment.
   Hero: a 4x4 outer DP matrix over three predicted and three reference
   IDS strings, with a gap-weight slider and the optimal path highlighted.
   Supporting: a 4x4 inner Levenshtein grid for two worked token pairs. */

import { Plot } from './kernel'
import { figureClaim } from './claim'
import { mono, numParam, sans, strParam } from './plate'
import type { FigureCanvas, FigureParams, FigureSpec } from './types'

const r2 = (value: number): number => Math.round(value * 100) / 100

/* Inner level: plain Levenshtein distance over IDS tokens. */
const tokenEd = (a: string, b: string): number => {
  const m = a.length
  const n = b.length
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array<number>(n + 1).fill(0))
  for (let i = 1; i <= m; i += 1) dp[i]![0] = i
  for (let j = 1; j <= n; j += 1) dp[0]![j] = j
  for (let i = 1; i <= m; i += 1) {
    for (let j = 1; j <= n; j += 1) {
      const sub = (dp[i - 1]![j - 1] ?? 0) + (a[i - 1] === b[j - 1] ? 0 : 1)
      const del = (dp[i - 1]![j] ?? 0) + 1
      const ins = (dp[i]![j - 1] ?? 0) + 1
      dp[i]![j] = Math.min(sub, del, ins)
    }
  }
  return dp[m]![n] ?? 0
}

type OuterOp = Readonly<{ kind: 'diag' | 'up' | 'left'; i: number; j: number; ed: number }>

const outerDp = (P: ReadonlyArray<string>, G: ReadonlyArray<string>, gap: number) => {
  const m = P.length
  const n = G.length
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array<number>(n + 1).fill(0))
  const back: Array<Array<'diag' | 'up' | 'left' | null>> = Array.from({ length: m + 1 }, () =>
    Array<'diag' | 'up' | 'left' | null>(n + 1).fill(null),
  )
  for (let i = 1; i <= m; i += 1) {
    dp[i]![0] = r2((dp[i - 1]![0] ?? 0) + gap * P[i - 1]!.length)
    back[i]![0] = 'up'
  }
  for (let j = 1; j <= n; j += 1) {
    dp[0]![j] = r2((dp[0]![j - 1] ?? 0) + gap * G[j - 1]!.length)
    back[0]![j] = 'left'
  }
  for (let i = 1; i <= m; i += 1) {
    for (let j = 1; j <= n; j += 1) {
      const p = P[i - 1]!
      const g = G[j - 1]!
      const diag = r2((dp[i - 1]![j - 1] ?? 0) + tokenEd(p, g))
      const up = r2((dp[i - 1]![j] ?? 0) + gap * p.length)
      const left = r2((dp[i]![j - 1] ?? 0) + gap * g.length)
      let cost = diag
      let dir: 'diag' | 'up' | 'left' = 'diag'
      if (up < cost) {
        cost = up
        dir = 'up'
      }
      if (left < cost) {
        cost = left
        dir = 'left'
      }
      dp[i]![j] = cost
      back[i]![j] = dir
    }
  }

  let i = m
  let j = n
  const path: Array<readonly [number, number]> = [[i, j]]
  const ops: OuterOp[] = []
  while (i > 0 || j > 0) {
    const dir = i === 0 ? 'left' : j === 0 ? 'up' : (back[i]![j] ?? 'diag')
    if (dir === 'diag') {
      ops.push({ kind: 'diag', i, j, ed: tokenEd(P[i - 1]!, G[j - 1]!) })
      i -= 1
      j -= 1
    } else if (dir === 'up') {
      ops.push({ kind: 'up', i, j, ed: 0 })
      i -= 1
    } else {
      ops.push({ kind: 'left', i, j, ed: 0 })
      j -= 1
    }
    path.push([i, j])
  }
  ops.reverse()
  path.reverse()
  return { dp, path, ops, cost: dp[m]![n] ?? 0 }
}

const opToken = (op: OuterOp): string => {
  if (op.kind === 'diag') return op.ed === 0 ? `p${op.i}=g${op.j}` : `p${op.i}~g${op.j}`
  if (op.kind === 'up') return `p${op.i}-`
  return `-g${op.j}`
}

const OUTER_P = ['a', 'ac', 'a'] as const
const OUTER_G = ['ac', 'ca', 'aa'] as const

const drawOuter = (g: FigureCanvas, params: FigureParams): void => {
  const narrow = g.w < 520
  const gap = Math.min(1.2, Math.max(0.2, r2(numParam(params, 'gap', 0.2))))
  const res = outerDp(OUTER_P, OUTER_G, gap)
  const top = figureClaim(
    g,
    'Gap weight moves the outer DP path',
    'Gap weight moves the path',
    `cost ${res.cost.toFixed(1)} · gap weight ${gap.toFixed(1)}`,
    `cost ${res.cost.toFixed(1)} · gap ${gap.toFixed(1)}`,
  )

  const labelW = narrow ? 48 : 52
  const tableW = narrow ? g.w - 32 : Math.min(g.w - 32, 360)
  const tableX = (g.w - tableW) / 2
  const cellsX = tableX + labelW
  const cellW = (tableW - labelW) / 4
  const cellH = narrow ? 30 : 36
  const gridTop = top + 26

  for (let j = 1; j <= 3; j += 1) {
    mono(
      g,
      `g${j} ${OUTER_G[j - 1]}`,
      cellsX + (j + 0.5) * cellW,
      gridTop - 11,
      'center',
      Plot.COLOR.muted,
      Plot.SIZE.tick,
    )
  }
  for (let i = 1; i <= 3; i += 1) {
    mono(
      g,
      `p${i} ${OUTER_P[i - 1]}`,
      cellsX - 6,
      gridTop + (i + 0.5) * cellH,
      'right',
      Plot.COLOR.muted,
      Plot.SIZE.tick,
    )
  }

  const pathSet = new Set(res.path.map(([i, j]) => `${i}:${j}`))
  for (let i = 0; i < 4; i += 1) {
    for (let j = 0; j < 4; j += 1) {
      const x = cellsX + j * cellW
      const y = gridTop + i * cellH
      const onPath = pathSet.has(`${i}:${j}`)
      const base = i === 0 || j === 0
      g.ctx.save()
      g.ctx.fillStyle = onPath ? Plot.tint(Plot.COLOR.accent, 0.35, 0.18) : Plot.COLOR.stage
      g.ctx.fillRect(x, y, cellW, cellH)
      g.ctx.strokeStyle = onPath ? Plot.COLOR.accent : Plot.COLOR.rule
      g.ctx.lineWidth = onPath ? Plot.LINE.data : Plot.LINE.hair
      g.ctx.strokeRect(x + 0.5, y + 0.5, cellW - 1, cellH - 1)
      g.ctx.restore()
      mono(
        g,
        (res.dp[i]![j] ?? 0).toFixed(1),
        x + cellW / 2,
        y + cellH / 2,
        'center',
        onPath || !base ? Plot.COLOR.ink : Plot.COLOR.muted,
        Plot.SIZE.tick,
        onPath,
      )
    }
  }

  const gridBottom = gridTop + 4 * cellH
  const summary = res.ops.map(opToken).join(' · ')
  sans(
    g,
    `Total cost ${res.cost.toFixed(1)} at gap weight ${gap.toFixed(1)}`,
    tableX,
    gridBottom + 20,
    'left',
    Plot.COLOR.ink,
    Plot.SIZE.tick,
    600,
  )
  sans(g, summary, tableX, gridBottom + 38, 'left', Plot.COLOR.ink, Plot.SIZE.tick, 500)
  sans(g, '= exact · ~ inner ED · - gap', tableX, gridBottom + 56, 'left', Plot.COLOR.muted, Plot.SIZE.tick, 500)
}

type InnerOp = Readonly<{ kind: 'match' | 'sub' | 'del' | 'ins'; from: string; to: string }>

const innerTable = (source: string, target: string) => {
  const m = source.length
  const n = target.length
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array<number>(n + 1).fill(0))
  const back: Array<Array<'diag' | 'up' | 'left' | null>> = Array.from({ length: m + 1 }, () =>
    Array<'diag' | 'up' | 'left' | null>(n + 1).fill(null),
  )
  for (let i = 1; i <= m; i += 1) {
    dp[i]![0] = i
    back[i]![0] = 'up'
  }
  for (let j = 1; j <= n; j += 1) {
    dp[0]![j] = j
    back[0]![j] = 'left'
  }
  for (let i = 1; i <= m; i += 1) {
    for (let j = 1; j <= n; j += 1) {
      const diag = (dp[i - 1]![j - 1] ?? 0) + (source[i - 1] === target[j - 1] ? 0 : 1)
      const up = (dp[i - 1]![j] ?? 0) + 1
      const left = (dp[i]![j - 1] ?? 0) + 1
      let cost = diag
      let dir: 'diag' | 'up' | 'left' = 'diag'
      if (up < cost) {
        cost = up
        dir = 'up'
      }
      if (left < cost) {
        cost = left
        dir = 'left'
      }
      dp[i]![j] = cost
      back[i]![j] = dir
    }
  }
  let i = m
  let j = n
  const path: Array<readonly [number, number]> = [[i, j]]
  const ops: InnerOp[] = []
  while (i > 0 || j > 0) {
    const dir = i === 0 ? 'left' : j === 0 ? 'up' : (back[i]![j] ?? 'diag')
    if (dir === 'diag') {
      const same = source[i - 1] === target[j - 1]
      ops.push({ kind: same ? 'match' : 'sub', from: source[i - 1] ?? '', to: target[j - 1] ?? '' })
      i -= 1
      j -= 1
    } else if (dir === 'up') {
      ops.push({ kind: 'del', from: source[i - 1] ?? '', to: '-' })
      i -= 1
    } else {
      ops.push({ kind: 'ins', from: '-', to: target[j - 1] ?? '' })
      j -= 1
    }
    path.push([i, j])
  }
  ops.reverse()
  path.reverse()
  return { dp, path, ops, ed: dp[m]![n] ?? 0 }
}

const innerOpText = (op: InnerOp): string => {
  if (op.kind === 'match') return `match ${op.from}`
  if (op.kind === 'sub') return `sub ${op.from}→${op.to}`
  if (op.kind === 'del') return `del ${op.from}`
  return `ins ${op.to}`
}

const INNER_PAIRS: ReadonlyArray<Readonly<{ key: string; source: string; target: string }>> = [
  { key: 'p1', source: 'abc', target: 'acb' },
  { key: 'p2', source: 'abc', target: 'bca' },
]

const drawInner = (g: FigureCanvas, params: FigureParams): void => {
  const narrow = g.w < 520
  const key = strParam(params, 'pair', 'p1')
  const pair = INNER_PAIRS.find((p) => p.key === key) ?? INNER_PAIRS[0]!
  const res = innerTable(pair.source, pair.target)
  const top = figureClaim(
    g,
    'Inner edit distance scores two IDS strings',
    'Inner edit distance in a grid',
    `ED ${res.ed} · ${pair.source} → ${pair.target}`,
    `ED ${res.ed} · ${pair.source}→${pair.target}`,
  )

  const rows = pair.source.length + 1
  const cols = pair.target.length + 1
  const labelW = narrow ? 32 : 36
  const tableW = narrow ? g.w - 32 : Math.min(g.w - 32, 380)
  const tableX = (g.w - tableW) / 2
  const cellsX = tableX + labelW
  const cellW = (tableW - labelW) / cols
  const cellH = narrow ? 30 : 34
  const headY = top + 22
  const cellsY = top + 36

  mono(g, 'ED', tableX + labelW / 2, headY, 'center', Plot.COLOR.muted, Plot.SIZE.tick)
  for (let j = 1; j < cols; j += 1) {
    mono(
      g,
      pair.target[j - 1] ?? '',
      cellsX + (j + 0.5) * cellW,
      headY,
      'center',
      Plot.COLOR.ink,
      Plot.SIZE.tick,
    )
  }
  for (let i = 1; i < rows; i += 1) {
    mono(
      g,
      pair.source[i - 1] ?? '',
      tableX + labelW / 2,
      cellsY + (i + 0.5) * cellH,
      'center',
      Plot.COLOR.ink,
      Plot.SIZE.tick,
    )
  }

  const pathSet = new Set(res.path.map(([i, j]) => `${i}:${j}`))
  for (let i = 0; i < rows; i += 1) {
    for (let j = 0; j < cols; j += 1) {
      const x = cellsX + j * cellW
      const y = cellsY + i * cellH
      const onPath = pathSet.has(`${i}:${j}`)
      g.ctx.save()
      g.ctx.fillStyle = onPath ? Plot.tint(Plot.COLOR.accent, 0.35, 0.18) : Plot.COLOR.stage
      g.ctx.fillRect(x, y, cellW, cellH)
      g.ctx.strokeStyle = onPath ? Plot.COLOR.accent : Plot.COLOR.rule
      g.ctx.lineWidth = onPath ? Plot.LINE.data : Plot.LINE.hair
      g.ctx.strokeRect(x + 0.5, y + 0.5, cellW - 1, cellH - 1)
      g.ctx.restore()
      mono(
        g,
        String(res.dp[i]![j] ?? 0),
        x + cellW / 2,
        y + cellH / 2,
        'center',
        onPath ? Plot.COLOR.ink : Plot.COLOR.muted,
        Plot.SIZE.tick,
        onPath,
      )
    }
  }

  const bottom = cellsY + rows * cellH
  const summary = res.ops.map(innerOpText).join(' · ')
  sans(
    g,
    `pred ${pair.source} vs ref ${pair.target} · ED = ${res.ed}`,
    tableX,
    bottom + 20,
    'left',
    Plot.COLOR.ink,
    Plot.SIZE.tick,
    600,
  )
  sans(g, summary, tableX, bottom + 38, 'left', Plot.COLOR.ink, Plot.SIZE.tick, 500)
}

export const figures10: ReadonlyArray<FigureSpec> = [
  {
    id: 'nom10-dp-matrix',
    title: 'Outer DP alignment and the gap weight',
    summary:
      'Outer dynamic programming aligns three predicted IDS strings with three reference IDS strings. The slider changes the gap weight, and the highlighted cells mark the cheapest path. Letters stand for worked IDS tokens.',
    controls: [
      {
        kind: 'Slider',
        id: 'gap',
        label: 'Gap weight λ',
        min: 0.2,
        max: 1.2,
        step: 0.1,
        value: 0.2,
        unit: '',
      },
    ],
    frames: [
      {
        caption: 'At gap weight 0.2, gaps cost little. The path skips p1, g2, g3 and p3 and keeps only the exact match.',
        t: 0,
        params: { gap: 0.2 },
      },
      {
        caption: 'At gap weight 0.6, the path skips p1 and g2, keeps the exact match, and pairs p3 with g3.',
        t: 0,
        params: { gap: 0.6 },
      },
      {
        caption: 'At gap weight 1.2, every box pairs with a character and inner edit distance sets each cost.',
        t: 0,
        params: { gap: 1.2 },
      },
    ],
    height: (w) => (w < 560 ? 300 : 310),
    draw: drawOuter,
  },
  {
    id: 'nom10-inner-edit',
    title: 'Inner edit distance on two worked pairs',
    summary:
      'Levenshtein edit distance on two short worked token pairs. A radio switches the pair. The highlighted cells show one cheapest path and the readout gives the inner distance.',
    controls: [
      {
        kind: 'Radio',
        name: 'pair',
        label: 'Worked pair',
        options: [
          { value: 'p1', label: 'abc vs acb' },
          { value: 'p2', label: 'abc vs bca' },
        ],
      },
    ],
    frames: [
      {
        caption: 'Pair one aligns abc with acb along the diagonal and pays two substitutions for ED 2.',
        t: 0,
        params: { pair: 'p1' },
      },
      {
        caption: 'Pair two deletes the leading a and inserts it at the end for ED 2.',
        t: 0,
        params: { pair: 'p2' },
      },
    ],
    height: () => 300,
    draw: drawInner,
  },
]
