/* The About note figure: all fifteen weeks on one map, grouped by the two
   stages used in the index filter. */

import { courseMapFigure } from './nom'
import type { FigureSpec } from './types'

export const aboutMap: FigureSpec = courseMapFigure({
  id: 'about-course-map',
  title: 'Fifteen weeks, one pipeline',
  narrowTitle: 'Fifteen weeks, one pipeline',
  summary:
    'A grid of the fifteen weekly reports. Move the week slider to see each week title and the artifact it produces.',
  weeks: [
    { short: 'Orient', detail: ['Week 01 · Orientation', 'Five page triplets and a working Slurm workspace.', 'Artifact: verified sample manifest.'] },
    { short: 'Found', detail: ['Week 02 · Foundations', 'Line supervision, dataset audit and four edit distances.', 'Artifact: readiness notebook.'] },
    { short: 'Detect 1', detail: ['Week 03 · Detection I', 'Single-class YOLO, dataset splits, IoU and mAP.', 'Artifact: MTH1200 detector.'] },
    { short: 'Detect 2', detail: ['Week 04 · Detection II', 'Nakagawa fine-tuning, NomNaOCR comparison, error modes.', 'Artifact: adapted detector and handoff.'] },
    { short: 'IDS', detail: ['Week 05 · Recognition I', 'IDS operators, expanded forms and vocabulary coverage.', 'Artifact: converter and unlabeled crops.'] },
    { short: 'Logits', detail: ['Week 06 · Recognition II', 'Forward pass, logits, softmax and top-token reports.', 'Artifact: logits notebook and report.'] },
    { short: 'Decode', detail: ['Week 07 · Recognition III', 'Left-to-right and bidirectional decoding, deduplication.', 'Artifact: decoder and combined demo.'] },
    { short: 'Midterm', detail: ['Week 08 · Midterm', 'Detection and recognition results, errors and alignment plan.', 'Artifact: graded midterm presentation.'] },
    { short: 'Lines', detail: ['Week 09 · Alignment I', 'Centre-in-rectangle box-to-line assignment and sorting.', 'Artifact: box-to-line module.'] },
    { short: 'DP', detail: ['Week 10 · Alignment II', 'Two-level IDS dynamic programming and backtracking.', 'Artifact: verified DP alignment.'] },
    { short: 'Score', detail: ['Week 11 · Alignment III', 'Confidence score, binary baseline and score distribution.', 'Artifact: two label sets.'] },
    { short: 'Train', detail: ['Week 12 · Pseudo-Labeling I', 'Confidence-weighted loss and one self-training iteration.', 'Artifact: fine-tuning loop.'] },
    { short: 'CER', detail: ['Week 13 · Pseudo-Labeling II', 'Modified CER, confidence-band metrics, verified holdout.', 'Artifact: metrics on holdout.'] },
    { short: 'Noise', detail: ['Week 14 · Integration', 'Box drop and duplicate injection at 5 and 10 percent.', 'Artifact: robustness tables.'] },
    { short: 'Final', detail: ['Week 15 · Final', 'Full pipeline, baseline comparison, limits and report.', 'Artifact: final talk and repository.'] },
  ],
  frames: [
    { caption: 'Weeks 1 to 8 build detection and recognition.', t: 0, params: { week: 1 } },
    { caption: 'Weeks 9 and 10 turn boxes and line text into an alignment.', t: 0, params: { week: 10 } },
    { caption: 'Weeks 12 to 15 train on weighted labels and test robustness.', t: 0, params: { week: 14 } },
  ],
})
