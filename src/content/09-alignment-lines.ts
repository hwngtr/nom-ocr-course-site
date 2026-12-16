import { Block, type Article } from './types'

export const alignmentLines: Article = {
  slug: '09-align-lines',
  title: 'ALIGN · 09 Alignment I: Boxes to Lines',
  subtitle:
    'Alignment starts with a smaller question. Which line does each detected box belong to, and where does that box sit inside the line?',
  abstract:
    'Week 9 turns an unordered set of boxes into ordered line groups. You implement the centre-in-rectangle test, group boxes by line, and sort within each line. Two hand-built synthetic pages act as the first test before real boxes and ground-truth lines. This report adds a worked page with two lines and five boxes, plus a boundary checklist.',
  published: 'Dec 15, 2026',
  readMinutes: 8,
  badge: 'ALIGN',
  authors: [
    {
      name: 'Nôm OCR companion',
      affiliation: 'Re-authored from the VGU Project WS26 course material',
    },
  ],
  heroFigure: {
    figureId: 'nom09-line-assign',
    description:
      'A synthetic page with two dashed line rectangles and five numbered boxes. One slider selects a box, and a second slider shifts its centre up or down. The readout names whether the centre is inside line 1 or line 2, and it gives the box order within that line.',
    caption:
      '**Figure 1 · A worked page for the centre test.** Line 1 holds boxes 1, 2 and 3, and line 2 holds boxes 4 and 5. Move the selected box across a line edge to see when the assignment changes. The test reads the box centre only [^s09d].',
    band: 'page',
    radiusOntology: 'organic',
  },
  threadLabel:
    'Reading order · opens the ALIGN track. The next report uses these ordered line groups as input to two-level DP alignment.',
  sections: [
    {
      id: 'lines',
      title: 'From boxes to line groups',
      blocks: [
        Block.Paragraph({
          text: 'Detection returns an unordered list of character boxes. Line labels supply quadrilaterals with one transcription each, but no box identities [^s09a]. Week 9 starts correspondence recovery at the line level.',
        }),
        Block.Paragraph({
          text: 'The reading is Nguyen et al. on automated character-level annotation, Section 3.2 [^s09b]. The lab gives no starter kit here [^s09c]. You write the assignment module from the paper description alone.',
        }),
        Block.Paragraph({
          text: 'This stage does not decide which character a box shows. It decides the line that owns the box and the order of boxes inside that line. Week 10 consumes those ordered groups for IDS alignment.',
        }),
      ],
    },
    {
      id: 'centre',
      title: 'The centre test',
      blocks: [
        Block.Paragraph({
          text: 'Each line label defines a region on the page. On the worked page of Figure 1, two axis-aligned rectangles stand for two lines. The test uses only the centre point of each box, not its corners [^s09d].',
        }),
        Block.Paragraph({
          text: 'A box belongs to a line when its centre lies inside that line rectangle. Write the centre as $(c_x, c_y)$ and the rectangle edges as $x_{\\min}, x_{\\max}, y_{\\min}, y_{\\max}$. Then the test is a pair of interval checks:',
        }),
        Block.Math({
          tex: '\\operatorname{inside}(b, R) = \\big[ x_{\\min}(R) \\le c_x(b) \\le x_{\\max}(R) \\big] \\land \\big[ y_{\\min}(R) \\le c_y(b) \\le y_{\\max}(R) \\big].',
          display: true,
        }),
        Block.Paragraph({
          text: 'The worked page treats both bounds as inclusive. A centre on the line edge counts as inside. Strict bounds would reject that same box, so the team must choose one rule and write it down.',
        }),
        Block.Paragraph({
          text: 'Real line labels hold quadrilaterals rather than simple rectangles. Decide how your module turns a quadrilateral into a region before you run it on real pages. Write that choice beside the test.',
        }),
      ],
    },
    {
      id: 'order',
      title: 'Group by line, then sort',
      blocks: [
        Block.Paragraph({
          text: 'The grouping loop is short. For each box, test its centre against every line rectangle and assign it to the matching line [^s09e]. A box that falls in no rectangle needs an explicit decision.',
        }),
        Block.Paragraph({
          text: 'Inside one line, the transcription is a string in reading order. Your module therefore sorts the grouped boxes into the order that the script reads [^s09e]. For the left-to-right synthetic page here, sorting by the centre x coordinate gives that order.',
        }),
        Block.Paragraph({
          text: 'Each box now has a line index and a within-line rank. Save both values with the page path and the box row. Later stages can then point back to the exact detection that produced a label.',
        }),
        Block.Figure({
          figureId: 'nom09-boundary-cases',
          description:
            'A four-step walkthrough with a slider. The steps are Centre test, Sort in line, Boundary tie and Log decision. Three lines below the step grid describe the job and the rule to record at that step.',
          caption:
            '**Figure 2 · From centre test to logged rule.** The assignment module has four jobs: test a centre, sort inside a line, settle boundary ties, and record the decisions. Weeks 9 and 10 depend on each recorded rule [^s09e].',
          band: 'outset',
          radiusOntology: 'container',
        }),
      ],
    },
    {
      id: 'synthetic',
      title: 'Two pages by hand',
      blocks: [
        Block.Paragraph({
          text: 'Build two synthetic pages before you touch real data. Give each page 2 or 3 line rectangles and a handful of boxes [^s09f]. You know by hand which line owns each box and where it ranks inside that line.',
        }),
        Block.Paragraph({
          text: 'Run your module on both pages and compare every assignment with your hand answer. Fix mismatches before you run the module on the team\'s real detected boxes and ground-truth lines [^s09h]. The worked page in Figure 1 gives you a starting point with two lines and five boxes.',
        }),
        Block.Paragraph({
          text: 'Synthetic pages test the logic of the centre test and the sort. They do not test detector noise. Real boxes include missed, merged, split and duplicate detections, and your edge-case notes should say how the module handles them [^s09g].',
        }),
      ],
    },
    {
      id: 'edges',
      title: 'Write down the edge cases',
      blocks: [
        Block.Paragraph({
          text: 'The lab asks for 2 or 3 edge cases and the decision you made for each [^s09f]. The line boundary is the obvious first case. Others include a box centre that falls in no line or in two overlapping lines.',
        }),
        Block.Paragraph({
          text: 'A decision is useful when the next reader can apply it without guessing. Name the rule, give one example box and state the expected output. Then add a small test that locks the rule in place.',
        }),
        Block.Paragraph({
          text: 'Week 10 consumes these ordered line groups. Extra or missing boxes become gaps in the outer alignment. A clean grouping step keeps that search small and keeps the errors easy to read.',
        }),
        Block.Callout({
          tone: 'Note',
          title: 'Boundary choices are part of the result',
          text: 'Two teams can both pass the synthetic pages and still disagree on a boundary box. That disagreement changes the line group and later the alignment. Record the rule beside the code so the comparison stays fair.',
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
            'A box centre sits at y 0.370. Line 1 has bottom edge y 0.370. Does an inclusive test assign the box to line 1? What changes under a strict test?',
            'Two line rectangles share an edge. A box centre lands on that shared edge. List two possible rules for assigning the box and give one consequence of each rule.',
            'A page has three boxes on line 1 at x 0.20, 0.55 and 0.40. Write the within-line order your ascending-x sort returns. Then name one script for which that order would be wrong.',
          ],
        }),
      ],
    },
  ],
  citations: [],
  footnotes: [
    { id: 's09a', text: 'Week 5 lab README, section 4. A line label pairs a polygon with the whole line transcription, not with an individual character box.' },
    { id: 's09b', text: 'Week 9 lab README, Reading. Nguyen et al., Automated Character-Level Annotation for Historical Nom Documents via an Iterative Self-updating Radical-Based Recognizer, ICDAR 2026. The lab points to source paper section 3.2.' },
    { id: 's09c', text: 'Week 9 lab README, Starter kit: none given, because box-to-line assignment is core to the task. Teams implement it from the paper description alone.' },
    { id: 's09d', text: 'Week 9 lab README, Tutorial step 1: define the line regions and the centre-in-rectangle test.' },
    { id: 's09e', text: 'Week 9 lab README, Tutorial step 2: group boxes by line and sort within each line in reading order for the script.' },
    { id: 's09f', text: 'Week 9 lab README, Small experiment and Tutorial step 5. Build 2 synthetic pages by hand with a few boxes and 2–3 lines. Know each box assignment before you run the function. Write 2–3 edge cases and your decisions, such as a box on a line boundary.' },
    { id: 's09g', text: 'Week 5 lab README, section 4: missed, duplicate, split, or merged detections make positional pairing unreliable.' },
    { id: 's09h', text: 'Week 9 lab README, Deliverable: a box-to-line assignment module tested on synthetic pages, then run on real data.' },
  ],
  bibtex: '',
}
