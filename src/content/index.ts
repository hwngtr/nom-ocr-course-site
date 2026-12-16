import { Array, Option, pipe } from 'effect'

import { pipelineGuide } from './pipeline'
import { orientation } from './01-orientation'
import { foundations } from './02-foundations'
import { detectionOne } from './03-detection'
import { detectionTwo } from './04-detection-errors'
import { recognitionIds } from './05-recognition-ids'
import { recognitionLogits } from './06-recognition-logits'
import { recognitionDecoding } from './07-recognition-decoding'
import { midterm } from './08-midterm'
import { alignmentLines } from './09-alignment-lines'
import { alignmentDp } from './10-alignment-dp'
import { alignmentConfidence } from './11-alignment-confidence'
import { pseudoLabeling } from './12-pseudo-labeling'
import { labelMetrics } from './13-label-metrics'
import { integration } from './14-integration'
import { finalRecap } from './15-final'
import { midtermQa } from './midterm-qa'
import { glossary } from './glossary'
import { aboutNote } from './about'
import type { Article } from './types'

/* Guide pages, then the weekly reports in course order, then About. */
export const allArticles: ReadonlyArray<Article> = [
  pipelineGuide,
  orientation,
  foundations,
  detectionOne,
  detectionTwo,
  recognitionIds,
  recognitionLogits,
  recognitionDecoding,
  midterm,
  alignmentLines,
  alignmentDp,
  alignmentConfidence,
  pseudoLabeling,
  labelMetrics,
  integration,
  finalRecap,
  midtermQa,
  glossary,
  aboutNote,
]

export const findArticle = (slug: string): Option.Option<Article> =>
  pipe(
    allArticles,
    Array.findFirst((article) => article.slug === slug),
  )

export type { Article } from './types'
