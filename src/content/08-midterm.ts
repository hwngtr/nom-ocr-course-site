import { Block, type Article } from './types'

export const midterm: Article = {
  slug: '08-rec-midterm',
  title: 'REC · 08 Midterm: The Detection and Recognition Checkpoint',
  subtitle:
    'Week 8 pauses the build for a team talk. Each team shows its detector, recognizer and decoder results, names its errors, and states a plan for alignment.',
  abstract:
    'Week 8 replaces the lab with 15-minute team presentations. The talk reports detection and recognition architecture choices, training metrics, error analysis, and a plan for Weeks 9 to 11. This report adds a six-stop checkpoint map and a worked error-accounting plate so the numbers stay consistent.',
  published: 'Dec 15, 2026',
  readMinutes: 8,
  badge: 'REC',
  authors: [
    {
      name: 'Nôm OCR companion',
      affiliation: 'Re-authored from the VGU Project WS26 course material',
    },
  ],
  heroFigure: {
    figureId: 'nom08-checkpoint-map',
    description:
      'A six-stop checkpoint map with a slider. Each stop names one part of the midterm talk, from Detector through Plan. Three lines below describe the job of the active stop. Move the slider or use the three frames to walk from detector results to the alignment plan.',
    caption:
      '**Figure 1 · The midterm checkpoint.** Six stops cover the talk: detector, recognizer, decoder, error gallery, demo and alignment plan. Detection and recognition results exist by Week 8, but alignment is still a plan. Move the slider to inspect each stop [^s08a].',
    band: 'page',
    radiusOntology: 'organic',
  },
  threadLabel:
    'Reading order · closes the REC track. The next report starts the ALIGN track with box-to-line assignment.',
  sections: [
    {
      id: 'checkpoint',
      title: 'A checkpoint, not an ending',
      blocks: [
        Block.Paragraph({
          text: 'Week 8 replaces the usual review and lab with team presentations [^s08a]. Each team has about 15 minutes to present, and questions follow the talk [^s08b]. The midterm carries 20 percent of the course grade [^s08c].',
        }),
        Block.Paragraph({
          text: 'The talk covers the detection and recognition stages only [^s08d]. Teams show architecture choices, training metrics and error analysis. They also explain how they will handle alignment in Weeks 9 to 11 [^s08d].',
        }),
        Block.Paragraph({
          text: 'Two tasks lead up to the session. Deliver the presentation, and submit the slides plus the current repository state before class [^s08b]. The submitted repository state lets the audience check what produced each number.',
        }),
      ],
    },
    {
      id: 'talk',
      title: 'What the talk must show',
      blocks: [
        Block.Paragraph({
          text: 'The presentation should cover four technical items. Show the detector and recognizer architecture choices and say why you picked them [^s08e]. Report training metrics: precision, recall, mAP and per-character accuracy [^s08d]. Then walk through the error analysis and close with the alignment plan [^s08e].',
        }),
        Block.Paragraph({
          text: 'Report detector metrics with their definitions. Precision counts the share of emitted boxes that match a character. Recall counts the share of characters that the detector found [^s08h].',
        }),
        Block.Math({
          tex: '\\operatorname{precision} = \\frac{TP}{TP + FP}, \\qquad \\operatorname{recall} = \\frac{TP}{TP + FN}.',
          display: true,
        }),
        Block.Paragraph({
          text: 'These two numbers trade off as the confidence cutoff moves [^s08h]. Report mean average precision as well. mAP50 is average precision at an IoU of 0.50. mAP50-95 averages that score over ten thresholds [^s08i].',
        }),
        Block.Paragraph({
          text: 'Per-character accuracy answers a third question. When the recognizer reads a crop, how often does its final character match the reference? Pair that number with a few inspected crops.',
        }),
        Block.Paragraph({
          text: 'The rules leave the slide template and rubric open [^s08f]. They ask for the current detection and recognition work, error analysis and readiness for alignment [^s08f].',
        }),
      ],
    },
    {
      id: 'membership',
      title: 'The team membership slide',
      blocks: [
        Block.Paragraph({
          text: 'The midterm rules require one membership slide. It lists every team member, that member\'s role, and a short description of their Weeks 1 to 7 contribution [^s08g]. Each listed member presents their own entry briefly [^s08g].',
        }),
        Block.Paragraph({
          text: 'Not every member has to present technical content [^s08g]. The membership slide still gives each person a clear slot in the talk. It also ties each contribution to a visible artifact in the repository.',
        }),
        Block.Callout({
          tone: 'Note',
          title: 'Keep a small evidence file',
          text: 'Before you build slides, list the artifact behind each claim. A metric needs its checkpoint, split and command. An error example needs its page path and box indices. An alignment plan needs the week that will test it.',
        }),
      ],
    },
    {
      id: 'errors',
      title: 'Error analysis you can defend',
      blocks: [
        Block.Paragraph({
          text: 'Error analysis turns a score into a next step. Detector errors fall into four groups: missed, duplicate, split and merged boxes [^s08j]. Each group changes what the recognizer sees and what alignment must fix later.',
        }),
        Block.Paragraph({
          text: 'Figure 2 gives a worked accounting rule on a page with 30 character slots. A merged pair spends two characters on one box. A split character spends one slot on two boxes.',
        }),
        Block.Figure({
          figureId: 'nom08-error-flow',
          description:
            'Four horizontal bars for usable, missed, merged and split boxes on a worked 30-character page. Three sliders set the miss, merge and split rates as percentages. The bars and the readout update with every change.',
          caption:
            '**Figure 2 · Worked box accounting.** Start with 30 character slots. The bars subtract missed characters, merged pairs and split characters, then add the extra boxes back. The counts are a worked model, not measured course results [^s08j].',
          band: 'outset',
          radiusOntology: 'container',
        }),
        Block.Math({
          tex: '\\text{usable} = N - \\text{missed} - 2 \\cdot \\text{merged} - \\text{split}.',
          display: true,
        }),
        Block.Paragraph({
          text: 'The bars in Figure 2 use worked rates, not measured results from your dataset. Apply the same accounting to your own counts before you quote a total. State the page count and the split behind each percentage.',
        }),
        Block.Paragraph({
          text: 'A merge removes a boundary that alignment needs. A split adds a box with no matching character. A missed box leaves a character in the line string with no partner.',
        }),
      ],
    },
    {
      id: 'plan',
      title: 'The alignment plan',
      blocks: [
        Block.Paragraph({
          text: 'The midterm asks for a plan for Weeks 9 to 11, not finished code [^s08k]. Feedback from the talk shapes those three weeks [^s08l]. A useful plan names the artifact that each week will produce.',
        }),
        Block.Paragraph({
          text: 'Week 9 assigns detected boxes to ground-truth lines. The centre of each box falls inside one line rectangle, and boxes sort within each line [^s08m]. The team tests the module on two hand-built synthetic pages before real data [^s08m].',
        }),
        Block.Paragraph({
          text: 'Week 10 adds the outer dynamic programme. A pair of box and character costs the inner edit distance between their IDS strings. Skipping a string costs a penalty proportional to its length, and backtracking recovers the pairs [^s08n].',
        }),
        Block.Paragraph({
          text: 'Week 11 scores each aligned pair with a graded confidence and compares it with a binary exact-match flag [^s08o]. That result feeds the pseudo-labeling work in Week 12.',
        }),
        Block.Callout({
          tone: 'Thread',
          title: 'Carry the evidence forward',
          text: 'Each stage now produces an artifact: boxes, IDS strings, ordered line groups, aligned pairs and scores. The final talk will compare those artifacts against the binary baseline.',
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
            'Your detector reports recall 0.90 and precision 0.95 on the test split. A teammate asks why recall matters more for alignment. Give a short answer.',
            'A page has 30 character slots. The detector misses 3 characters, merges 2 pairs and splits 2 characters. Compute the usable boxes and the total emitted boxes.',
            'The rules require one team-membership slide. Explain why each member presents their own entry. Then name two technical items the talk still needs.',
          ],
        }),
      ],
    },
  ],
  citations: [],
  footnotes: [
    { id: 's08a', text: 'Week 8 lab README, Session: this week replaces the review and lab format with team presentations of about 15 minutes plus Q&A per team.' },
    { id: 's08b', text: 'Midterm Presentation Rules, opening and closing paragraphs. Each team gives a 15-minute talk, and Q&A follows. Teams submit slides and current repository state before class.' },
    { id: 's08c', text: 'Week 8 lab README, Deliverable: the graded midterm presentation carries 20% of the course grade.' },
    { id: 's08d', text: 'Course README, Assessment: the midterm covers detection and recognition architecture choices, training metrics, error analysis, and the alignment-stage plan. Feedback shapes Weeks 9–11 work.' },
    { id: 's08e', text: 'Week 8 lab README, Content to cover: detection and recognition architecture choices, training metrics, error analysis, the alignment plan, and the team-membership slide.' },
    { id: 's08f', text: 'Midterm Presentation Rules, final paragraph. No slide template or point-by-point rubric is prescribed. The talk should communicate current detection and recognition work, error analysis, and readiness for alignment.' },
    { id: 's08g', text: 'Midterm Presentation Rules, second paragraph. One required team-membership slide lists each member\'s role and Weeks 1–7 contribution. Each listed member briefly presents their own entry, and not every member must present technical content.' },
    { id: 's08h', text: 'Week 3 lab README, Precision, recall, and average precision section: precision = TP/(TP+FP), recall = TP/(TP+FN), and the confidence cutoff trades recall against precision.' },
    { id: 's08i', text: 'Week 3 lab README, mAP50 and mAP50–95 section: mAP50 counts a match at IoU 0.50, and mAP50–95 averages ten thresholds from 0.50 to 0.95.' },
    { id: 's08j', text: 'Week 5 lab README, section 4: missed, duplicate, split, or merged detections make positional pairing unreliable, and sequence alignment addresses this challenge in Weeks 9–11.' },
    { id: 's08k', text: 'Week 8 lab README, Content to cover: plan for the alignment stage in Weeks 9–11.' },
    { id: 's08l', text: 'Course README, Assessment: feedback from the midterm presentation directly shapes each team\'s Weeks 9–11 work.' },
    { id: 's08m', text: 'Week 9 lab README, Tutorial steps 1 and 2. Define line regions and the centre-in-rectangle test. Then group boxes by line and sort within each line.' },
    { id: 's08n', text: 'Week 10 lab README, You implement. The outer DP is scored by inner IDS edit distance, with length-proportional gap costs and backtracking (Algorithm 1, Eq. 1).' },
    { id: 's08o', text: 'Week 11 lab README, You implement: the confidence score on top of the Week 10 alignment, and a binary-flag variant for the comparison.' },
  ],
  bibtex: '',
}
