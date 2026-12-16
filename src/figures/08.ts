/* Figure set for Week 08 — the midterm checkpoint.
   Hero: six stops a midterm talk must cover. Supporting: worked box
   accounting from miss, merge and split rates on a 30-character page. */

import { numParam } from './plate'
import { barsFigure } from './archetypes'
import { stageFigure } from './nom'
import type { FigureSpec } from './types'

const PAGE_CHARACTERS = 30

const countErrors = (params: Readonly<Record<string, number | string>>) => {
  const missRate = numParam(params, 'miss', 0) / 100
  const mergeRate = numParam(params, 'merge', 0) / 100
  const splitRate = numParam(params, 'split', 0) / 100
  const missed = Math.round(PAGE_CHARACTERS * missRate)
  const merged = Math.round(PAGE_CHARACTERS * mergeRate)
  const split = Math.round(PAGE_CHARACTERS * splitRate)
  const usable = Math.max(0, PAGE_CHARACTERS - missed - 2 * merged - split)
  const boxes = usable + merged + 2 * split
  return { missed, merged, split, usable, boxes }
}

export const figures08: ReadonlyArray<FigureSpec> = [
  stageFigure({
    id: 'nom08-checkpoint-map',
    title: 'Six checkpoints for the midterm talk',
    narrowTitle: 'Six midterm checkpoints',
    summary:
      'A midterm covers detection, recognition, error analysis and the alignment plan. Step through the six topics that the talk and demo must cover.',
    stageLabel: 'Talk topic',
    height: (w) => (w < 560 ? 336 : 300),
    stages: [
      {
        short: 'Detector',
        detail: [
          'One class finds character boxes.',
          'Report P/R, mAP50, mAP50-95.',
          'Compare checkpoints on one split.',
        ],
      },
      {
        short: 'Recognizer',
        detail: [
          'BTTR reads crops as IDS tokens.',
          'Decode left to right and back.',
          'Re-score both runs and pick one.',
        ],
      },
      {
        short: 'Decoder',
        detail: [
          'Emit IDS tokens until EOS.',
          'Re-scoring picks the better run.',
          'Lookup maps IDS to Unicode forms.',
        ],
      },
      {
        short: 'Errors',
        detail: [
          'Show missed, merged, split boxes.',
          'Explain what each error breaks.',
          'Use counts from your predictions.',
        ],
      },
      {
        short: 'Demo',
        detail: [
          'Run one page from image to IDS.',
          'Show boxes, tokens and candidates.',
          'Keep the demo short and clear.',
        ],
      },
      {
        short: 'Plan',
        detail: [
          'Group boxes into lines by centre.',
          'Align IDS strings with DP.',
          'Score pairs with graded weights.',
        ],
      },
    ],
    frames: [
      {
        caption: 'The detector and recognizer now have results, metrics and named error modes.',
        t: 0,
        params: { stage: 1 },
      },
      {
        caption: 'Error analysis links each failure mode to the boxes that alignment will receive.',
        t: 0,
        params: { stage: 4 },
      },
      {
        caption: 'The talk closes with a concrete plan for box grouping, DP alignment and confidence.',
        t: 0,
        params: { stage: 6 },
      },
    ],
  }),
  barsFigure({
    id: 'nom08-error-flow',
    title: 'Box errors on a 30-char page',
    summary:
      'Set miss, merge and split rates on a worked 30-character page. Bars show usable, missed, merged and split boxes. The counts are worked numbers, not measured results.',
    max: PAGE_CHARACTERS,
    controls: [
      {
        kind: 'Slider',
        id: 'miss',
        label: 'Missed characters',
        min: 0,
        max: 30,
        step: 5,
        value: 0,
        unit: '%',
      },
      {
        kind: 'Slider',
        id: 'merge',
        label: 'Merged character pairs',
        min: 0,
        max: 20,
        step: 5,
        value: 0,
        unit: '%',
      },
      {
        kind: 'Slider',
        id: 'split',
        label: 'Split characters',
        min: 0,
        max: 10,
        step: 5,
        value: 0,
        unit: '%',
      },
    ],
    frames: [
      {
        caption: 'No errors: 30 character slots become 30 usable boxes.',
        t: 0,
        params: { miss: 0, merge: 0, split: 0 },
      },
      {
        caption: 'Ten percent missed and five percent merged leave 23 usable boxes.',
        t: 0,
        params: { miss: 10, merge: 5, split: 0 },
      },
      {
        caption: 'Ten percent across all three errors leaves 18 usable boxes.',
        t: 0,
        params: { miss: 10, merge: 10, split: 10 },
      },
    ],
    height: (w) => (w < 560 ? 264 : 276),
    bars: (params) => {
      const c = countErrors(params)
      return [
        { label: 'Usable boxes', value: c.usable, color: 'system' },
        { label: 'Missed chars', value: c.missed, color: 'counter' },
        { label: 'Merged boxes', value: c.merged, color: 'counter' },
        { label: 'Split boxes', value: 2 * c.split, color: 'counter' },
      ]
    },
    readout: (params) => {
      const c = countErrors(params)
      return {
        wide: `30 chars -> ${c.usable} usable, ${c.boxes} boxes total`,
        narrow: `${c.usable} usable, ${c.boxes} boxes`,
      }
    },
  }),
]
