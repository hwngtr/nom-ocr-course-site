import { Block, type Article } from './types'

export const detectionTwo: Article = {
  slug: '04-rec-detection-2',
  title: 'REC · 04 Detection II: Adaptation and Error Modes',
  subtitle:
    'Fine-tuning moves a detector from one collection to another. Week 4 covers one-class relabeling, held-out splits, and the error inspection that explains metric changes.',
  abstract:
    'Week 4 adapts the Week 3 detector to a small Nôm collection called Nakagawa. Teams rebuild the labels as one class, fine-tune from the Week 3 checkpoint, and compare both checkpoints on one external NomNaOCR test set. The report explains the split rules, the prediction handoff, and six box error modes.',
  published: 'Dec 15, 2026',
  readMinutes: 9,
  badge: 'REC',
  authors: [
    {
      name: 'Nôm OCR companion',
      affiliation: 'Re-authored from the VGU Project WS26 course material',
    },
  ],
  heroFigure: {
    figureId: 'nom04-error-gallery',
    description:
      'A row of five glyph slots with ground-truth boxes in dashed green and predicted boxes in solid strokes. A radio selects one of six states: clean, missed, spurious, merged, split, or loose. The selected error mode highlights the affected prediction and shows two lines of explanation.',
    caption:
      '**Figure 1 · Six ways a detector box can fail.** Dashed green boxes mark ground truth, and solid boxes mark predictions. The radio switches between a clean line, a missed glyph, a spurious box, a merged pair, a split glyph, and a loose box. Each mode changes the box geometry and the line of explanation below it [^s04g].',
    band: 'page',
    radiusOntology: 'organic',
  },
  threadLabel:
    'Next up · recognition. Week 5 turns the Week 4 detection crops into IDS strings, but it cannot assign line characters to boxes without alignment.',
  sections: [
    {
      id: 'one-class',
      title: 'Identities become one class',
      blocks: [
        Block.Paragraph({
          text: 'Nakagawa labels start with a character identity [^s04a]. The detector does not predict that identity. It predicts only where a character sits.',
        }),
        Block.Paragraph({
          text: 'The Week 4 helper rewrites the first field of every non-empty label row to class 0. The four normalized box coordinates stay unchanged [^s04a]. For example, a row starting with identity 13030 keeps its four decimals and gains a leading zero.',
        }),
        Block.Paragraph({
          text: 'The dataset view declares one class named character with ID 0. Keep the new view inside the lab workspace. The shared source stays read-only.',
        }),
        Block.Paragraph({
          text: 'Check three source rows against their converted copies [^s04j]. Each image needs a matching label file, and no page may appear in two splits. Write a short README or manifest with the source path, split counts, and build command.',
        }),
      ],
    },
    {
      id: 'splits',
      title: 'Keep the supplied splits',
      blocks: [
        Block.Paragraph({
          text: 'The supplied train, validation, and test files are the authoritative split manifests [^s04b]. Each row lists an image path. The manifests use Windows separators, so convert each backslash to a forward slash before use.',
        }),
        Block.Paragraph({
          text: 'Preserve the listed split. Do not shuffle pages or move examples between files. A page that leaks across splits makes the test score unreliable.',
        }),
        Block.Paragraph({
          text: 'The external NomNaOCR archive is separate from Nakagawa [^s04d]. Prepare it once with the supplied helper. The helper keeps each archive partition in its relative path, so equal filenames cannot collide.',
        }),
        Block.Paragraph({
          text: 'The external set is a fixed evaluation target. Never use it for early stopping or hyperparameter selection [^s04d]. It is also not the line-transcription corpus used in the Week 5 IDS audit.',
        }),
      ],
    },
    {
      id: 'finetune',
      title: 'Fine-tune from the Week 3 checkpoint',
      blocks: [
        Block.Paragraph({
          text: 'Fine-tuning starts from the Week 3 best.pt checkpoint [^s04c]. Do not start from a checkpoint selected on MTH1000 results [^s04i]. The Week 3 handoff includes both best.pt and last.pt for this reason.',
        }),
        Block.Paragraph({
          text: 'Train only on the Nakagawa training split. Use the Nakagawa validation split for early stopping and checkpoint selection [^s04c]. Keep the Nakagawa test split for a single held-out evaluation.',
        }),
        Block.Paragraph({
          text: 'Write the job yourself and submit it with sbatch. Log the resource request, exact command, and any non-default hyperparameter. Send all artifacts to the group workspace, not the shared data area.',
        }),
        Block.Paragraph({
          text: 'After the run, inspect the log, results table, curves, best.pt, and last.pt. Choose the checkpoint from validation evidence only.',
        }),
      ],
    },
    {
      id: 'external',
      title: 'Compare both checkpoints on one target',
      blocks: [
        Block.Paragraph({
          text: 'Week 4 evaluates two checkpoints on identical NomNaOCR data and settings [^s04f]. One checkpoint comes from Week 3 and the other from Week 4. Both result files must use the same external test view.',
        }),
        Block.Paragraph({
          text: 'The comparison asks whether Nôm fine-tuning changed precision, recall or strict localization quality [^s04f]. Report all three changes. Do not select either model from these external results.',
        }),
        Block.Paragraph({
          text: 'The same evaluation run also creates the predictions/week04-nomnaocr handoff [^s04e]. Its label tree mirrors the source image tree exactly. A page with no detection still produces an empty label file. The manifest records every processed page, model, and setting.',
        }),
        Block.Paragraph({
          text: 'Later recognition labs use page_id and zero-based box order as box_id [^s04k]. Keep the handoff structure exact.',
        }),
      ],
    },
    {
      id: 'errors',
      title: 'Read metrics and inspect boxes',
      blocks: [
        Block.Paragraph({
          text: 'Use the Week 3 metric definitions for every new result [^s04f]. Precision, $TP/(TP+FP)$, tells you how many predicted boxes match a glyph. Recall, $TP/(TP+FN)$, tells you how many glyphs receive a match. mAP50 and mAP50-95 show how localization quality changes under stricter overlap thresholds.',
        }),
        Block.Math({
          tex: 'mAP_{50:95} = \\frac{1}{10}\\sum_{k=0}^{9} AP_{0.50 + 0.05k}.',
          display: true,
        }),
        Block.Paragraph({
          text: 'A Nôm-specific error list helps explain a metric shift [^s04g]. Inspect missed and poorly localized characters. Look for tiny glyphs, touching neighbours, faint ink, damaged strokes and page edges.',
        }),
        Block.Paragraph({
          text: 'The lab README lists reference values for a detector: precision 0.9875, recall 0.9922, mAP50 0.9867, and mAP50-95 0.9674 [^s04h]. Treat those values as reference only. Data versions, splits, preprocessing, training and evaluator settings vary. Do not tune your team toward those numbers.',
        }),
        Block.Figure({
          figureId: 'nom04-domain-metrics',
          description:
            'Four bars show precision, recall, mAP50, and mAP50-95 for a worked detector. A radio switches between tight and loose boxes. Counts stay fixed while strict localization scores change.',
          caption:
            '**Figure 2 · Worked detector metrics, not measured results.** The bars use an illustrative model with 47 matched boxes, 3 extra boxes, and 5 missed glyphs. Precision is 0.94 and recall is 0.90. The loose-box case keeps the counts and drops mAP50-95 from 0.72 to 0.51 [^s04f].',
          band: 'outset',
          radiusOntology: 'container',
        }),
        Block.Paragraph({
          text: 'Keep qualitative evidence beside the numbers. Save a few overlay examples of missed or loose glyphs for the midterm report. That evidence makes the metric discussion concrete.',
        }),
      ],
    },
    {
      id: 'check',
      title: 'Check yourself',
      blocks: [
        Block.Callout({
          tone: 'Note',
          title: 'Written for this reader',
          text: 'These three questions were written for this companion. They are not official exam questions.',
        }),
        Block.List({
          ordered: true,
          items: [
            'A Nakagawa label row starts with character identity 13030 and four normalized coordinates. What changes for the one-class detector, and what stays the same?',
            'The fine-tuned checkpoint has lower precision on NomNaOCR than the Week 3 checkpoint. Name two error types you would inspect in overlay images and explain how each one lowers precision.',
            'The lab README lists precision 0.9875 and mAP50 0.9867 as reference values. Why should your team avoid tuning hyperparameters to match them?',
          ],
        }),
      ],
    },
  ],
  citations: [],
  footnotes: [
    {
      id: 's04a',
      text: 'Week 4 lab README, section 2: Nakagawa labels start with a character identity, and every non-empty row becomes class 0 with four coordinates unchanged.',
    },
    {
      id: 's04b',
      text: 'Week 4 lab README, section 2: train.txt, val.txt, and test.txt are authoritative split manifests, and Windows-style separators become forward slashes.',
    },
    {
      id: 's04c',
      text: 'Week 4 lab README, section 3: start from the Week 3 best.pt and use Nakagawa validation for early stopping and checkpoint selection. Keep Nakagawa test for evaluation only.',
    },
    {
      id: 's04d',
      text: 'Week 4 lab README, section 4: the Roboflow archive becomes one external NomNaOCR test view. The helper keeps the archive partition in each relative path, and the set is a fixed evaluation target.',
    },
    {
      id: 's04e',
      text: 'Lab Data Contract, artifact rules: the Week 4 handoff mirrors the source image tree and includes an empty label file for every no-detection page. A manifest records every processed page, model, and setting.',
    },
    {
      id: 's04f',
      text: 'Week 4 lab README, section 5: use the Week 3 metric definitions and compare both checkpoints on identical NomNaOCR data and settings.',
    },
    {
      id: 's04g',
      text: 'Week 4 lab README, section 5: inspect missed or poorly localized characters, such as small glyphs, touching characters, low contrast, damage, or page edges.',
    },
    {
      id: 's04h',
      text: 'Week 4 lab README, section 5: the reference values are Precision 0.9875, Recall 0.9922, mAP50 0.9867, and mAP50-95 0.9674. They are reference only, not a reproduction target.',
    },
    {
      id: 's04i',
      text: 'Week 4 lab README, section 1: do not substitute a checkpoint selected using MTH1000 test results.',
    },
    {
      id: 's04j',
      text: 'Week 4 lab README, section 2: inspect three source rows against their copies and match every image to a label. Record the source path, split counts, and build command.',
    },
    {
      id: 's04k',
      text: 'Lab Data Contract, artifact rules: recognition code uses page_id and zero-based row order as box_id.',
    },
  ],
  bibtex: '',
}
