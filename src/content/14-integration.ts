import { Block, type Article } from './types'

export const integration: Article = {
  slug: '14-integration',
  title: 'ALIGN · 14 Integration: Noise and Robustness',
  subtitle:
    'A detector in the loop makes small box errors on every page. Week 14 measures how alignment holds up when those boxes vanish or multiply.',
  abstract:
    'Week 14 closes the loop between components. You inject controlled box noise into detector output, check the function on a 10-box list, and run it at 5% and 10%. You then compare binary-flag and graded alignment across document types and freeze the report for the final talk.',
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
    figureId: 'nom14-noise-inject',
    description:
      'A synthetic page with ten seeded character boxes. The slider sets the noise rate from 0 to 30 percent. The radio selects drop, duplicate, or both. Affected boxes follow a fixed seeded order, so the counts and the page update together.',
    caption:
      '**Figure 1 · A controlled box noise test.** Ten boxes stand in for one page of detector output. At 30 percent noise the function selects 3 seeded boxes to drop or duplicate. The lab asks for this 10-box check before any real run at 5 or 10 percent [^s14a].',
    band: 'page',
    radiusOntology: 'organic',
  },
  threadLabel:
    'Reading order · follows the metrics of Week 13. The next report turns these tables into the final talk and report.',
  sections: [
    {
      id: 'why-noise',
      title: 'Why inject noise at all',
      blocks: [
        Block.Paragraph({
          text: 'A detector rarely fails on a whole page. It drops one character box here, splits a glyph there, or fires twice on a dark stroke. Those small box errors reach the alignment stage unchanged.',
        }),
        Block.Paragraph({
          text: 'You cannot schedule real detector mistakes at a known rate. A noise-injection function gives you that control. It takes a clean box list and adds a measured amount of damage.',
        }),
        Block.Paragraph({
          text: 'The function is a test tool, not a training trick. It answers one question. Does alignment hold up when the boxes it receives are wrong in a known way?',
        }),
        Block.Paragraph({
          text: 'Week 14 uses this tool for two pieces of evidence. One is a robustness table at 5% and 10% box noise. The other is a per-document-type comparison of binary-flag and graded alignment [^s14e].',
        }),
        Block.Paragraph({
          text: 'The week reading returns to source paper §4.4.5 and §5 for the noise protocol and the paper limits [^s14b].',
        }),
        Block.Callout({
          tone: 'Note',
          title: 'Noise is a controlled test',
          text: 'Noise injection measures how the pipeline reacts to a known box error rate. It does not estimate the detector error rate on real pages. Keep those two claims apart in the final report.',
        }),
      ],
    },
    {
      id: 'mechanism',
      title: 'Drop, duplicate, or both',
      blocks: [
        Block.Paragraph({
          text: 'Let $r$ be the noise rate and $N$ the number of boxes. The function selects $k$ boxes from a fixed seeded order. The count rounds to the nearest whole box.',
        }),
        Block.Math({
          tex: 'k = \\operatorname{round}(rN), \\qquad N_{\\text{after}} = N - n_{\\text{drop}} + n_{\\text{dup}}.',
          display: true,
        }),
        Block.Paragraph({
          text: 'In drop mode every selected box leaves, so $N_{\\text{after}} = N - k$. In duplicate mode each selected box gains a copy, so $N_{\\text{after}} = N + k$. In both mode the seeded order alternates drop and duplicate, starting with drop.',
        }),
        Block.Paragraph({
          text: 'The seed matters for a test. The same seed and rate must select the same boxes on every run. Without that rule, a score change could come from a different draw.',
        }),
        Block.Table({
          headers: ['Noise rate', 'Boxes picked', 'After drop', 'After duplicate'],
          rows: [
            ['5%', '1', '9', '11'],
            ['10%', '1', '9', '11'],
            ['30%', '3', '7', '13'],
          ],
          caption:
            'Worked counts for a 10-box list with round-half-up selection. The last two columns give box counts after each single mode.',
        }),
      ],
    },
    {
      id: 'toy-check',
      title: 'Check the 10-box list first',
      blocks: [
        Block.Paragraph({
          text: 'Start with a list of 10 boxes whose indices you can read by eye. Set the rate to 30 percent and pick one mode. The selected set has 3 boxes, and you can name each one by hand.',
        }),
        Block.Paragraph({
          text: 'Check the count before you check the score. A drop run returns 7 boxes and a duplicate run returns 13. If your code returns another count, fix it before you touch real detections [^s14a].',
        }),
        Block.Paragraph({
          text: 'Run the same function on the team detection output at 5 percent and 10 percent. Keep the clean output as the reference row. Record the seed, the rate, the mode and the count for each run [^s14e].',
        }),
        Block.Paragraph({
          text: 'A rate of 5 percent on 10 boxes selects 1 box, because the count rounds up from 0.5. On a full page of 200 boxes it selects 10 boxes. The rate stays fixed while the list grows.',
        }),
      ],
    },
    {
      id: 'figure',
      title: 'What a worked model predicts',
      blocks: [
        Block.Figure({
          figureId: 'nom14-degradation',
          description:
            'A line chart of alignment score against detector noise rate from 0 to 0.30. A solid green graded curve falls slowly. A dashed red binary-flag curve falls faster. A slider changes the baseline gap, and the readout reports both scores at 10 percent noise.',
          caption:
            '**Figure 2 · A worked model of noise damage.** Both scores start at 0.95 with no noise. The binary flag loses an extra share as noise rises, set by the baseline gap slider. These curves are illustrative teaching numbers, not measured results from the course datasets [^s14b].',
          band: 'outset',
          radiusOntology: 'container',
        }),
        Block.Paragraph({
          text: 'The model carries one idea. A binary flag throws away every partial match, so it has less room to lose before coverage drops. A graded score keeps partial matches and counts each one at its weight.',
        }),
        Block.Paragraph({
          text: 'Do not read the curve as a paper result. It is a worked model with two smooth formulas. Your team table will hold real counts at 5 and 10 percent noise [^s14e].',
        }),
        Block.Paragraph({
          text: 'The gap between the two curves grows with the baseline gap slider. At a gap of 0.30 the binary flag reaches zero at 30 percent noise. A graded score still holds about 0.48 at that rate.',
        }),
      ],
    },
    {
      id: 'report',
      title: 'Per-document-type table and the dry run',
      blocks: [
        Block.Paragraph({
          text: 'The final task builds a table for every document type in the dataset. Each row compares binary-flag alignment with graded alignment on the same pages. Give the pair count, coverage and score for both variants [^s14c].',
        }),
        Block.List({
          ordered: false,
          items: [
            'Document type and page count.',
            'Binary-flag aligned pairs and score.',
            'Graded aligned pairs and weighted score.',
            'One sentence on the gap for that type.',
          ],
        }),
        Block.Paragraph({
          text: 'A single overall number hides the pattern. One type with clean print may look the same under both variants. A type with dense or faded strokes may show a clear gap.',
        }),
        Block.Paragraph({
          text: 'Sort the rows by document type and not by score. A small type can swing on a handful of pages. Report the page count beside every row so the reader can judge that risk.',
        }),
        Block.Paragraph({
          text: 'Finish the report tables and figures in Week 14. Then run the final talk once without stopping. A dry run shows which slide still needs a missing number [^s14d].',
        }),
        Block.Paragraph({
          text: 'Carry two limits into the write-up. Detector labels are unverified, and confidence is not accuracy. A clean per-type table earns more trust when the report names those limits.',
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
            'A page has 10 boxes and the noise function runs in both mode at 30 percent. The seeded order picks 3 boxes. Give the box count after injection and name the action on each selected box.',
            'A 10-box drop run at 5 percent returns 9 boxes. Explain why 1 box is the expected count and why a 10-box list cannot show a half-box change.',
            'Your graded score and your binary score match on a clean document type but differ on a dense page. Give one reason for each outcome and name the table row that should show it.',
          ],
        }),
      ],
    },
  ],
  citations: [],
  footnotes: [
    {
      id: 's14a',
      text: 'Week 14 lab README, Small experiment: on a synthetic list of 10 boxes, inject 30% noise and check the resulting count and affected boxes.',
    },
    {
      id: 's14b',
      text: 'Week 14 lab README, Reading: source paper §4.4.5 and §5 (Discussion).',
    },
    {
      id: 's14c',
      text: 'Week 14 lab README, Tutorial step 4: build the per-document-type table comparing binary-flag and graded alignment.',
    },
    {
      id: 's14d',
      text: 'Week 14 lab README, Tutorial step 5: finalize report tables and figures, then run a full dry-run of the final presentation.',
    },
    {
      id: 's14e',
      text: 'Week 14 lab README, Tutorial step 3: run the noise experiment at 5% and 10% on the team real detection output.',
    },
  ],
  bibtex: '',
}
