import { Block, type Article } from './types'

export const pipelineGuide: Article = {
  slug: 'pipeline',
  title: 'Pipeline · From Page to Pseudo-Label',
  subtitle:
    'Eight stages turn a scanned page into weighted character labels. Each stage receives one artifact and leaves another. The week reports fill in the details.',
  abstract:
    'This guide gives the whole course one spine. It names the eight stages, the artifact each stage leaves, the week that owns it, and the failure that follows when a stage is missing. Use it before an oral review or when a weekly report feels isolated.',
  published: 'Dec 15, 2026',
  readMinutes: 7,
  badge: 'Guide',
  authors: [
    {
      name: 'Nôm OCR companion',
      affiliation: 'Unofficial study guide for the VGU Project WS26 course',
    },
  ],
  heroFigure: {
    figureId: 'guide-pipeline-artifacts',
    description:
      'An eight-stage pipeline grid with a slider. The active stage is highlighted, and three lines below name its input, its output and the week that owns it. The stages run from Page to Evaluate. Use the slider or the story frames to step through the pipeline.',
    caption:
      '**Figure 1 · The course pipeline with its artifacts.** Every stage receives an artifact and leaves a new one. The line under each stage names the input, the output and the week that owns it. The next figure shows what fails when a stage is skipped.',
    band: 'page',
    radiusOntology: 'organic',
  },
  threadLabel: 'Guide · start here. The weekly reports expand each stage in course order.',
  sections: [
    {
      id: 'overview',
      title: 'The system on one page',
      blocks: [
        Block.Paragraph({
          text: 'The course builds one document-AI pipeline for historical Hán-Nôm pages. The system finds character boxes, predicts an IDS sequence for each crop, and aligns those sequences with the line transcription. It then turns aligned pairs into weighted pseudo-labels and checks the result.',
        }),
        Block.Paragraph({
          text: 'The eight stages follow the data, not the calendar. A stage starts only when the previous stage leaves a usable artifact. The weekly reports follow the same order, so the week number tells you where a topic sits in the system [^g1].',
        }),
        Block.Paragraph({
          text: 'Two stages are easy to merge in speech and should stay separate. **Recognition** maps one crop to a sequence of IDS tokens. **Decoding** turns model scores into that sequence and then into candidate Unicode characters. Alignment starts only after both stages finish.',
        }),
        Block.Callout({
          tone: 'Note',
          title: 'Unofficial study guide',
          text: 'This page is an unofficial study aid. It summarizes the instructor handouts and does not replace them. If this page and a handout disagree, the handout wins.',
        }),
      ],
    },
    {
      id: 'stages',
      title: 'What each stage receives and leaves',
      blocks: [
        Block.Table({
          headers: ['Stage', 'It receives → it leaves', 'Week', 'If you skip it'],
          rows: [
            ['01 Page', 'Page scan and labels → checked sample', '01–02', 'No trusted input'],
            ['02 Detect', 'Page image → character boxes', '03–04', 'No crop exists'],
            ['03 IDS', 'Line text → expanded IDS tokens', '05', 'No structural target'],
            ['04 Decode', 'Crop → predicted IDS and candidates', '06–07', 'No prediction to align'],
            ['05 Align', 'Boxes, predictions, line text → pairs', '08–10', 'Zip breaks on one bad box'],
            ['06 Score', 'Aligned IDS pair → weight $s_i$', '11', 'No partial-match weight'],
            ['07 Train', 'Weighted labels → updated recognizer', '12–13', 'The loop stays open'],
            ['08 Evaluate', 'Holdout and noisy boxes → metrics', '14–15', 'No evidence of gain'],
          ],
          caption:
            'Worked summary of the course pipeline. Week numbers follow the course schedule. The last column names the first failure when a stage is missing.',
          band: 'outset',
        }),
        Block.Paragraph({
          text: 'Stage 6 uses the IDS edit distance to score an aligned pair. The graded score $s_i$ lies between zero and one. The binary baseline keeps a pair only when $b_i = 1$, which means the predicted IDS and the reference IDS match exactly.',
        }),
        Block.Paragraph({
          text: 'The Week 4 detector handoff is the contract between detection and recognition. It mirrors the page tree and keeps one label file per page, even for a page with no boxes. Recognition crops keep the page ID and box ID, but they carry no character identity [^g2].',
        }),
      ],
    },
    {
      id: 'why',
      title: 'Why the steps sit in this order',
      blocks: [
        Block.Paragraph({
          text: 'Each stage removes one kind of ambiguity. Detection answers where a glyph sits. Recognition answers which structure the crop shows. Alignment answers which character in the line text that crop matches. Confidence answers how much the match should count.',
        }),
        Block.Figure({
          figureId: 'guide-failure-chain',
          description:
            'A five-step failure chain with a slider. Step one is a missed or merged box. Step two is a wrong crop window. Step three is a drifted IDS output. Step four is a bad alignment pair. Step five is a wrong weight or score.',
          caption:
            '**Figure 2 · One bad box becomes a bad training label.** A detection error changes the crop. The crop changes the predicted IDS string. The wrong string can lead to a wrong pair, and a wrong pair can enter training with a weight. Each stage limits the damage that reaches the next one.',
          band: 'outset',
          radiusOntology: 'container',
        }),
        Block.Paragraph({
          text: 'Alignment exists because a line string and a box list are not parallel arrays. A missed, merged or split box shifts the order. Dynamic programming compares IDS content and recovers the correspondence from structure rather than list position.',
        }),
        Block.Paragraph({
          text: 'Confidence exists because exact IDS matches are rare. A binary rule drops a near match with one wrong token. A graded weight keeps that pair with a smaller pull on the loss. Weighted training then uses all pairs without treating each one as equally reliable.',
        }),
      ],
    },
    {
      id: 'ledger',
      title: 'The artifact ledger to keep',
      blocks: [
        Block.Paragraph({
          text: 'A reproducible pipeline keeps one artifact per stage. The ledger below lists what to keep and what to check before the next stage reads it. Keep private paths and team results out of the public report.',
        }),
        Block.Table({
          headers: ['Stage', 'Keep on disk', 'Check before use'],
          rows: [
            ['01 Page', 'Page triplets and sample manifest', 'Every file exists and matches its checksum'],
            ['02 Detect', 'Detector handoff with labels and manifest', 'One label file per page · page ID and box ID stay stable'],
            ['03 IDS', 'IDS converter output and crop manifest', 'Crops are unlabeled · box and crop coordinates exist'],
            ['04 Decode', 'Per-box IDS output with candidates', 'Winning direction, scores and candidate list recorded'],
            ['05 Align', 'Box-to-character pair tables', 'Skipped boxes and skipped characters stay visible'],
            ['06 Score', 'Graded label set and binary label set', 'Confidence value or binary flag stored per pair'],
            ['07 Train', 'Updated checkpoint and run log', 'Private config stays outside Git · CER and coverage logged'],
            ['08 Evaluate', 'Holdout metrics and noise tables', 'A person checked the holdout · noise rate recorded'],
          ],
          caption:
            'Generic artifact ledger for a team repository. The exact file format can vary. The check column names the evidence a reader should ask for.',
          band: 'outset',
        }),
      ],
    },
    {
      id: 'checkpoints',
      title: 'Two checkpoints and the next step',
      blocks: [
        Block.Paragraph({
          text: '**After Week 7** the first half is complete. The sample manifest is ready, a detector produces boxes, crops exist, and the recognizer and decoder produce predicted IDS strings. Character identities for boxes are still missing. [Week 07](#/07-rec-decoding) shows the full detector to decoder run.',
        }),
        Block.Paragraph({
          text: '**After Week 15** the loop is closed. Aligned pairs carry a weight, weighted training updates the recognizer, and a human-verified holdout measures error by confidence band. Noise tests at 5 and 10 percent show how the system reacts to box errors. [Week 15](#/15-align-final) collects the final claims.',
        }),
        Block.Paragraph({
          text: 'The midterm sits between those checkpoints. Use [Midterm Q&A](#/midterm-qa) to rehearse the five spoken prompts. Use the [Glossary](#/glossary) when a term needs a one-line reminder.',
        }),
      ],
    },
  ],
  citations: [],
  footnotes: [
    {
      id: 'g1',
      text: 'Course README, Weekly Task Details: the fifteen weeks move from orientation and foundations through detection, recognition, alignment, pseudo-labeling, metrics, robustness and the final report.',
    },
    {
      id: 'g2',
      text: 'Lab Data Contract, artifact rules: the Week 4 detector prediction tree mirrors the source page tree. Recognition crops keep detector box IDs without character identities.',
    },
  ],
  bibtex: '',
}
