import { Block, type Article } from './types'

export const finalRecap: Article = {
  slug: '15-align-final',
  title: 'ALIGN · 15 Final: The Full Pipeline and Its Tradeoffs',
  subtitle:
    'The final session asks one team to tell the whole story. A page enters the system and a weighted character label leaves it, with every stage and every limit in view.',
  abstract:
    'Week 15 converts the pipeline into a final talk and report. You present the eight stages and compare graded alignment with the binary-flag baseline on CER, coverage and confidence bands. You also state what noise testing showed. The written report and code repository carry the same claims, and the open limits close the course.',
  published: 'Dec 15, 2026',
  readMinutes: 9,
  badge: 'ALIGN',
  authors: [
    {
      name: 'Nôm OCR companion',
      affiliation: 'Re-authored from the VGU Project WS26 course material',
    },
  ],
  heroFigure: {
    figureId: 'nom15-pipeline-recap',
    description:
      'An eight-stage pipeline grid from Page to Evaluate, with a slider and three story frames. The active stage is highlighted. Three lines name its job and the artifact it hands to the next stage.',
    caption:
      '**Figure 1 · Eight stages, eight artifacts.** The final talk walks through every stage from Page to Evaluate. Each stage has one job and leaves one artifact that the next stage reads. Use the slider or the frames to rehearse the order [^s15a].',
    band: 'page',
    radiusOntology: 'organic',
  },
  threadLabel:
    'Reading order · closes the ALIGN track. The full course map lives in About this reader.',
  sections: [
    {
      id: 'talk',
      title: 'What the final session asks',
      blocks: [
        Block.Paragraph({
          text: 'Week 15 replaces the review and lab with team presentations. Each team receives about 20 minutes, then questions and a demo. The session carries 60 percent of the course grade [^s15a].',
        }),
        Block.Paragraph({
          text: 'The talk covers four items. It presents the full pipeline, the comparison with the binary-flag baseline, the robustness findings and the lessons the team learned [^s15b].',
        }),
        Block.Paragraph({
          text: 'Two files travel with the talk. One is the written report. The other is the code repository that produced every number in it [^s15h].',
        }),
        Block.Table({
          headers: ['Assessment', 'Weight'],
          rows: [
            ['Midterm presentation', '20%'],
            ['Final presentation', '60%'],
            ['Code and report', '10%'],
            ['Review session', '10%'],
          ],
          caption: 'Course assessment weights from the course README [^s15c].',
        }),
        Block.Paragraph({
          text: 'The weights show where effort pays. The final presentation holds 60 percent, so the report and the talk must agree on every number. The review session adds 10 percent for steady weekly work.',
        }),
        Block.Callout({
          tone: 'Note',
          title: 'Rehearse with the artifacts',
          text: 'A final demo fails when a stage needs a file nobody copied. Run the presentation from the submitted repository state, not from a private notebook. Keep the report tables and the slides on the same commit.',
        }),
      ],
    },
    {
      id: 'recap',
      title: 'The pipeline in eight stages',
      blocks: [
        Block.Paragraph({
          text: 'The pipeline starts with a page image and its line labels. Detection produces boxes, recognition turns each crop into an IDS string, and alignment pairs boxes with characters.',
        }),
        Block.Paragraph({
          text: 'Scoring assigns each aligned pair a weight. Training uses those weights in a fine-tuning loop. Evaluation measures the result on a holdout that a person checked [^s15d].',
        }),
        Block.Paragraph({
          text: 'The IDS representation carries the structure of a character. It splits a glyph into components and operators instead of one class per character. Rare characters can share parts with common ones.',
        }),
        Block.Paragraph({
          text: 'Graded alignment does not change the detector or the recognizer. It changes which pairs count in training and how much each pair contributes. The gain comes from better use of the same boxes.',
        }),
        Block.Paragraph({
          text: 'Evaluation uses modified CER. It expands each character into a set of Unicode variants before it computes edit distance. Two spellings of the same glyph then count as one match.',
        }),
      ],
    },
    {
      id: 'baseline',
      title: 'Results against the binary-flag baseline',
      blocks: [
        Block.Paragraph({
          text: 'The baseline keeps a pair only when the predicted IDS equals the reference IDS. The graded method keeps partial matches with weights between zero and one. Compare both on the same pages and the same holdout [^s15e].',
        }),
        Block.Paragraph({
          text: 'For a threshold $t$, coverage counts the share of aligned pairs that pass the cut.',
        }),
        Block.Math({
          tex: '\\operatorname{coverage}(t) = \\frac{1}{N}\\sum_{i=1}^{N} \\mathbf{1}\\!\\left[s_i \\ge t\\right], \\qquad b_i = \\mathbf{1}\\!\\left[s_i = 1\\right].',
          display: true,
        }),
        Block.Paragraph({
          text: 'The symbol $b_i$ is the binary flag. A flag of one means an exact IDS match. The graded score $s_i$ also reaches one on an exact match, so both variants agree there.',
        }),
        Block.Paragraph({
          text: 'At a high threshold the graded curve falls toward the exact-match share. The binary flag stays at that share for every threshold, so it cannot trade coverage for purity.',
        }),
        Block.Paragraph({
          text: 'CER measures how many characters the recognizer misreads on the holdout. Report CER for the fine-tuned recognizer and for the baseline run. Report coverage beside CER, because a method can lower error by accepting fewer pages.',
        }),
        Block.Paragraph({
          text: 'Precision and recall by confidence band show where the errors sit. A strong high band does not excuse a weak low band. The bands show whether confidence ranks pairs well enough for review.',
        }),
        Block.Figure({
          figureId: 'nom15-tradeoff',
          description:
            'A line chart of accepted share against confidence threshold from 0 to 1. A solid green graded curve falls from 1.0 to the exact-match share. A dashed red binary-flag curve sits flat at the exact-match share for every threshold. Two sliders set the threshold and the exact-match share, and three frames show low, mid and high thresholds.',
          caption:
            '**Figure 2 · Coverage against a confidence threshold.** The graded score keeps partial matches above a chosen threshold. The binary flag accepts only exact matches, so it stays at the exact-match share for every threshold. The curves form a worked model, not measured results from the holdout [^s15e].',
          band: 'outset',
          radiusOntology: 'container',
        }),
        Block.Paragraph({
          text: 'Use the figure as a template for your own curve. Replace the exact-match share with your measured share. Replace the smooth curve with the sorted distribution of your own $s_i$ values.',
        }),
        Block.Paragraph({
          text: 'The gap between the curves is the room that graded confidence adds. On a clean document type that gap may be small. On a mixed type with many near matches it can grow [^s15f].',
        }),
      ],
    },
    {
      id: 'limits',
      title: 'Limits the report must state',
      blocks: [
        Block.Paragraph({
          text: 'Detector labels in the shared sample come from a pretrained model. They stay unverified and do not count as ground truth. A detector error that reaches training can look like a label, so report what you checked.',
        }),
        Block.Paragraph({
          text: 'Self-training can amplify errors. A wrong pseudo-label with high confidence moves the recognizer further from the reference. Each extra round adds another chance for that loop to grow.',
        }),
        Block.Paragraph({
          text: 'Confidence is not accuracy. A high score means the predicted IDS sits near the reference IDS. It does not prove the crop or the line text is right.',
        }),
        Block.Paragraph({
          text: 'Document types differ in layout, stroke density and print quality. A per-type table can show a gain in one folder and a loss in another. The report should name those differences instead of averaging them away.',
        }),
        Block.Paragraph({
          text: 'The paper runs 6 self-training rounds. The course compresses that loop to 1 or 2 rounds given the available time. Report the round count next to every result [^s15g].',
        }),
      ],
    },
    {
      id: 'close',
      title: 'What carries past the course',
      blocks: [
        Block.Paragraph({
          text: 'The final deliverable is a set of claims that another person can check. Each claim points to an artifact, a metric and a script that made it. That habit matters more than any single score.',
        }),
        Block.Paragraph({
          text: 'The pipeline moves from boxes to lines to IDS strings to weighted labels. Every stage keeps its output on disk. When a final number looks wrong, you can walk back one artifact at a time.',
        }),
        Block.Paragraph({
          text: 'A strong final talk names one thing that failed and what the team did about it. A clean run with no error analysis invites the first question from the room.',
        }),
        Block.Paragraph({
          text: 'Hand in the written report and the code repository as one package [^s15h]. A reader who clones the repository should find the commands behind every table in the talk.',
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
            'The final talk has 20 minutes and four required topics. Allocate minutes to the pipeline, the baseline comparison, robustness and lessons learned. Name the topic that deserves the most time and give one reason.',
            'A team reports lower CER after weighted training and also lower coverage. Explain why those two numbers must appear together and which curve in Figure 2 shows the tradeoff.',
            'A student claims that a confidence score of 0.95 proves the labels are right. Give two reasons that claim fails from the limits section.',
          ],
        }),
      ],
    },
  ],
  citations: [],
  footnotes: [
    {
      id: 's15a',
      text: 'Week 15 lab README, Session: final team presentations of about 20 minutes with Q&A and demo replace the review and lab. Deliverable: final presentation (graded, 60% of the course grade) plus report and repository.',
    },
    {
      id: 's15b',
      text: 'Week 15 lab README, Content to cover: full pipeline, results vs. the binary-flag baseline (CER, coverage, precision/recall by confidence band), robustness findings, lessons learned.',
    },
    {
      id: 's15c',
      text: 'Course README, Assessment Two Presentations, Weighting: midterm presentation 20%, final presentation 60%, code/report 10%, review session 10%.',
    },
    {
      id: 's15d',
      text: 'Course README, Weekly Task Details Week 13: modified CER and confidence-band precision/recall on a human-verified holdout.',
    },
    {
      id: 's15e',
      text: 'Course README, Weekly Task Details Week 11: the graded confidence score and the binary-flag baseline both run on the whole dataset.',
    },
    {
      id: 's15f',
      text: 'Week 14 lab README, Goals and Tutorial step 4: per-document-type comparison of binary-flag and graded alignment.',
    },
    {
      id: 's15g',
      text: 'Course README, Assumptions and Next Steps: the paper runs 6 self-training rounds. Weeks 12 and 13 compress this to 1 or 2 rounds given time constraints.',
    },
    {
      id: 's15h',
      text: 'Week 15 lab README, Tasks: deliver the final presentation, then submit the written report and the code repository.',
    },
  ],
  bibtex: '',
}
