import { Block, type Article } from './types'

export const midtermQa: Article = {
  slug: 'midterm-qa',
  title: 'Midterm Q&A · Five Questions to Rehearse',
  subtitle:
    'The midterm asks what the first seven weeks built, how the parts connect, why each step exists, and what comes next. Practice short answers that name concrete artifacts.',
  abstract:
    'This guide turns five midterm prompts into spoken answers. Each answer names the work from Weeks 1 to 7, the architecture behind it, and the path through Week 15. Links point to the weekly reports and figures that support each claim.',
  published: 'Dec 15, 2026',
  readMinutes: 6,
  badge: 'Q&A',
  authors: [
    {
      name: 'Nôm OCR companion',
      affiliation: 'Unofficial study guide for the VGU Project WS26 course',
    },
  ],
  heroFigure: {
    figureId: 'guide-week7-bridge',
    description:
      'An eight-stage bridge from the Week 7 handoff to the final report. The active stage is highlighted, and three lines below describe its input, its output and its week. The stages run from Week 7 through Midterm, Lines, DP align, Confidence, Train, Metrics and Report.',
    caption:
      '**Figure 1 · From the midterm to the final report.** The Week 7 handoff already has boxes, predicted IDS strings and candidate characters. It does not yet assign a character to each box. Weeks 8 to 15 add alignment, confidence, weighted training, metrics and robustness.',
    band: 'page',
    radiusOntology: 'organic',
  },
  threadLabel: 'Study guide · pair this page with the Pipeline guide and Weeks 07, 08 and 15.',
  sections: [
    {
      id: 'how',
      title: 'How to use this page',
      blocks: [
        Block.Paragraph({
          text: 'These five prompts come from a student note of a TA question list. Read the short answer for each prompt first. Then open one linked week or figure and point to the artifact that proves the claim.',
        }),
        Block.Callout({
          tone: 'Note',
          title: 'Not an official rubric',
          text: 'This page is an unofficial study aid prepared from student notes. Do not treat it as an official rubric or exam scope. Check the scope with the course staff before the midterm.',
        }),
      ],
    },
    {
      id: 'built',
      title: '1. What did we build in Weeks 1 to 7?',
      blocks: [
        Block.Paragraph({
          text: 'We built the first half of a Hán-Nôm OCR pipeline. We verified five page triplets and the workspace, then trained a single-class YOLO detector on character boxes. We mapped line text to expanded IDS tokens and exported unlabeled detector crops. Finally, we ran a two-direction greedy decoder on the crops and looked up Unicode candidates.',
        }),
        Block.Paragraph({
          text: 'The output is not a set of character labels tied to boxes. It is a set of boxes, crops, predicted IDS strings and candidate characters. The missing link is the correspondence between each box and a character in the line transcription. That gap is the subject of the second half.',
        }),
        Block.List({
          ordered: false,
          items: [
            'A checked five-page sample and manifest. See [Week 01](#/01-rec-orientation).',
            'A fine-tuned detector and a page tree of prediction labels. See [Week 04](#/04-rec-detection-2).',
            'An IDS converter, crop exporter and predicted IDS strings per box. See [Week 05](#/05-rec-ids) and [Week 07](#/07-rec-decoding).',
          ],
        }),
      ],
    },
    {
      id: 'architecture',
      title: '2. How does the architecture fit together?',
      blocks: [
        Block.Paragraph({
          text: 'The detector answers a geometric question. It finds a box for any glyph, so it needs one class instead of thousands. The recognizer answers a structural question. It reads one crop and predicts an IDS sequence, which describes the character as components and operators.',
        }),
        Block.Paragraph({
          text: 'The decoder turns a score matrix into a sequence. One decoder reads IDS tokens in both directions. Each direction proposes a sequence, and the decoder rescores both proposals and keeps the better one. A lookup step maps the winning IDS string to an ordered list of Unicode candidates.',
        }),
        Block.Paragraph({
          text: 'The later stages connect the output to the line text. Box-to-line assignment groups boxes by line. Two-level dynamic programming aligns the predicted IDS sequence with the reference IDS sequence. A graded score $s_i$ records how close the pair is, while the binary baseline $b_i$ keeps only exact matches. [Pipeline](#/pipeline) shows this flow on one page.',
        }),
      ],
    },
    {
      id: 'required',
      title: '3. Which steps are required?',
      blocks: [
        Block.Paragraph({
          text: 'The pipeline has eight ordered stages. Each stage takes the artifact from the stage before it. Name the artifact beside the step, because the artifact shows why the step cannot move.',
        }),
        Block.List({
          ordered: true,
          items: [
            'Prepare a checked page sample with line labels and box lists.',
            'Detect character boxes on each page.',
            'Convert text to expanded IDS tokens and build crops.',
            'Decode the recognizer scores into predicted IDS strings.',
            'Assign boxes to lines, then align boxes with line characters.',
            'Score each aligned pair with an IDS edit distance.',
            'Fine-tune the recognizer with confidence-weighted labels.',
            'Measure modified CER, band precision and recall, and robustness to box noise.',
          ],
        }),
      ],
    },
    {
      id: 'why',
      title: '4. Why do those steps exist?',
      blocks: [
        Block.Paragraph({
          text: 'Each step removes one ambiguity that the next step cannot handle. Detection gives a crop, so recognition has a fixed input size. IDS gives a shared structural vocabulary, so rare characters can share parts with common ones. Decoding turns raw scores into a valid sequence with a direction and a stop token.',
        }),
        Block.Paragraph({
          text: 'Alignment exists because a line transcription cannot be zipped with boxes. One missed or merged box shifts the list order. Dynamic programming compares content, so it can skip a box or a character and still recover the correspondence. The graded score exists because exact matches are rare. It keeps near matches at a lower weight instead of discarding them.',
        }),
        Block.Paragraph({
          text: 'The Figure 2 failure chain on [Pipeline](#/pipeline) shows what happens when one step is weak. A missed box becomes a wrong crop. A wrong crop becomes a weak IDS prediction. A weak prediction can lead to a bad pair and a wrong training weight. Each stage limits the errors that reach the next one.',
        }),
      ],
    },
    {
      id: 'next',
      title: '5. What will we do in Weeks 9 to 15?',
      blocks: [
        Block.Paragraph({
          text: 'Weeks 9 and 10 build the core alignment. First, assign each box to a line by its centre and sort boxes inside the line. Then align the predicted IDS strings with the reference IDS strings through a two-level dynamic programme. Week 11 adds the graded confidence score $s_i$ and a binary exact-match baseline.',
        }),
        Block.Paragraph({
          text: 'Week 12 closes the loop. The weighted loss multiplies each box loss by its aligned score, then a new pass re-infers, re-aligns and fine-tunes. Week 13 measures modified CER and precision and recall by confidence band on a human-verified holdout. Week 14 injects drops and duplicates at 5 and 10 percent to test robustness. Week 15 compares the graded method with the baseline and states the limits.',
        }),
        Block.Paragraph({
          text: 'Start with [Week 09](#/09-align-lines) for box-to-line assignment and [Week 10](#/10-align-dp) for the inner and outer cost model. End with [Week 15](#/15-align-final) for the full comparison and the report.',
        }),
      ],
    },
    {
      id: 'short',
      title: 'The 60-second answer',
      blocks: [
        Block.Paragraph({
          text: 'Weeks 1 to 7 gave us a page sample, a box detector, IDS tokenization and a two-direction decoder. Each part has one job. The detector finds where a glyph sits. The recognizer predicts its IDS structure. The decoder turns scores into a sequence. We do not yet know which line character belongs to each box. Weeks 9 to 15 add line assignment, two-level DP alignment, graded confidence, weighted training, metrics and robustness tests. That closes the loop from a page image to weighted character labels.',
        }),
      ],
    },
  ],
  citations: [],
  footnotes: [],
  bibtex: '',
}
