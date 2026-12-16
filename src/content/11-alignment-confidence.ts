import { Block, type Article } from './types'

export const alignmentConfidence: Article = {
  slug: '11-align-confidence',
  title: 'ALIGN · 11 Alignment III: Graded Confidence',
  subtitle:
    'An exact IDS match is rare on real pages. Week 11 turns the inner edit distance into a weight between 0 and 1 and keeps a binary baseline for comparison.',
  abstract:
    'Week 11 adds the graded confidence score to the alignment output. You compute the score from the inner IDS edit distance and both string lengths. Then you add a binary rule that accepts only exact matches. The lab asks you to derive the score by hand, run both variants on your assigned subset, and plot the score distribution. The reader works through four IDS pairs and a threshold experiment on a fixed worked list.',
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
    figureId: 'nom11-confidence',
    description:
      'A worked alignment of two IDS strings with a radio for four pairs. Columns mark exact token matches, substitutions and an insertion. Readouts show the edit distance, both string lengths, the denominator, the graded score s_i with a bar, and the binary flag. Story frames step through an exact match, one substitution and one insertion.',
    caption:
      '**Figure 1 · A score for every aligned pair.** Pick a worked pair of IDS strings to see the token alignment, the inner edit distance and both string lengths. The bar shows $s_i$ from Eq. 2, and the badge shows what a binary exact-match rule does with the same pair [^s11a].',
    band: 'page',
    radiusOntology: 'organic',
  },
  threadLabel:
    'Reading order · follows Week 10 alignment. The next report spends these weights in a confidence-weighted training loop.',
  sections: [
    {
      id: 'gap',
      title: 'A score, not just a yes',
      blocks: [
        Block.Paragraph({
          text: 'Week 10 returns an alignment between predicted IDS strings and the reference IDS strings of a line. Each aligned pair comes with an inner edit distance. A recognizer rarely reproduces every IDS token on a real page [^s11a].',
        }),
        Block.Paragraph({
          text: 'A binary rule would ask one question. Do the two strings match exactly? A single wrong component makes the answer no, so the box receives no label at all.',
        }),
        Block.Paragraph({
          text: 'The graded score asks a softer question. How close are the two strings? It turns the inner edit distance into a number between 0 and 1:',
        }),
        Block.Math({
          tex: 's_i = 1 - \\frac{\\operatorname{ED}(p_i, g_j)}{\\max(|p_i|, |g_j|)}.',
          display: true,
        }),
        Block.Paragraph({
          text: 'Here $p_i$ is the predicted IDS string for box $i$, and $g_j$ is the reference IDS string for aligned character $j$. $\\operatorname{ED}$ is the Levenshtein edit distance over IDS tokens. The denominator takes the longer of the two strings [^s11a].',
        }),
        Block.Paragraph({
          text: 'The score equals 1 only when the two strings match token for token. The score falls as the edit count grows. A longer pair receives the same edit count at a smaller penalty.',
        }),
      ],
    },
    {
      id: 'binary',
      title: 'Two ways to accept a pair',
      blocks: [
        Block.Paragraph({
          text: 'The lab implements both rules on top of the same Week 10 alignment. The graded rule keeps every aligned pair and stores its score $s_i$. The binary rule stores 1 for an exact match and 0 for every other pair [^s11a].',
        }),
        Block.Paragraph({
          text: 'The binary flag exists as a baseline for the Table 2 comparison in the paper. It answers a practical question. How much does the graded score add over an exact-match filter [^s11d]?',
        }),
        Block.Callout({
          tone: 'Note',
          title: 'Why keep a partial match',
          text: 'A predicted IDS with one wrong component still describes a real glyph. A weight between 0 and 1 keeps that box in the training data. A binary rule drops the box and loses the character position.',
        }),
        Block.Paragraph({
          text: 'A zero score has a use too. The graded form still records the correspondence. A later training pass can ignore the pair by its weight instead of changing the alignment.',
        }),
      ],
    },
    {
      id: 'hand',
      title: 'Work four pairs by hand',
      blocks: [
        Block.Paragraph({
          text: 'Start with a pair where both strings have length 3. Let $p_i$ be ⿰木人 and let $g_j$ be ⿰木木. The first two tokens match and the last token differs, so the edit distance is 1.',
        }),
        Block.Paragraph({
          text: 'Both strings have length 3. The score is $1 - 1/3 = 0.67$. The binary flag is 0 because the strings differ in one token.',
        }),
        Block.List({
          ordered: false,
          items: [
            'Predicted ⿰木木 against reference ⿰木木: edit distance 0, both lengths 3, so $s_i = 1 - 0/3 = 1.00$ and the binary flag is 1.',
            'Predicted ⿰木人 against reference ⿰木木: edit distance 1, both lengths 3, so $s_i = 1 - 1/3 = 0.67$ and the binary flag is 0.',
            'Predicted ⿰木人 against reference ⿰人木: edit distance 2, both lengths 3, so $s_i = 1 - 2/3 = 0.33$ and the binary flag is 0.',
            'Predicted ⿰木木 against reference ⿰木木木: edit distance 1, lengths 3 and 4, so $s_i = 1 - 1/4 = 0.75$ and the binary flag is 0.',
          ],
        }),
        Block.Paragraph({
          text: 'The insertion case shows why the denominator uses the longer string. The edge adds one token. The maximum edit count for those lengths is 4, so the score stays at 0.75.',
        }),
        Block.Paragraph({
          text: 'The lab asks you to hand-compute 3 or 4 pairs from the Week 10 toy example before you trust your code. Check every number against the program output. Fix any mismatch before you run the full subset [^s11b].',
        }),
      ],
    },
    {
      id: 'subset',
      title: 'Run both rules on your subset',
      blocks: [
        Block.Paragraph({
          text: 'Run the graded rule and the binary rule on the full assigned subset. Save both label sets so each result traces back to the same alignment run [^s11c].',
        }),
        Block.Paragraph({
          text: 'Then plot the distribution of $s_i$ across the subset. Exact pairs pile up at 1. Near matches form the rest of the histogram between 0 and 1.',
        }),
        Block.Paragraph({
          text: 'The plot describes your own data. The lab sets no target shape and no expected mean. Read the plot to see how much traffic the binary rule discards [^s11c].',
        }),
        Block.Paragraph({
          text: 'A pile of scores just below 1 points to systematic recognizer slips. A long tail near 0 points to weak boxes or bad pairings. Both patterns give you a concrete next check.',
        }),
      ],
    },
    {
      id: 'threshold',
      title: 'Turn scores into accepted labels',
      blocks: [
        Block.Paragraph({
          text: 'A score becomes a decision when you choose a threshold $t$. The graded rule accepts a pair when $s_i \\ge t$. The binary rule accepts a pair only when the strings match exactly.',
        }),
        Block.Figure({
          figureId: 'nom11-threshold',
          description:
            'A bar plate with a threshold slider from 0 to 1 in steps of 0.05. Four bars count graded accepts, binary accepts, graded rejects and binary rejects over a fixed worked list of ten pairs with known scores. Slider moves update the graded counts and the readout.',
          caption:
            '**Figure 2 · A threshold turns scores into accepted labels.** The ten pairs in this plate are a worked list, not measured subset results. The slider sets the acceptance threshold for the graded rule, while the binary rule accepts only the two exact matches at every threshold [^s11c].',
          band: 'outset',
          radiusOntology: 'container',
        }),
        Block.Paragraph({
          text: 'The worked list holds ten scores: 1.00 twice, then 0.75, 0.67, 0.50 twice, 0.33, 0.25, 0.20 and 0.00. At threshold 0.50, six pairs pass the graded rule and two pass the binary rule.',
        }),
        Block.Paragraph({
          text: 'Lower the threshold and graded coverage rises. Raise it to 1.00 and the graded rule collapses onto the binary rule. That comparison shows the coverage the exact-match baseline gives up [^s11d].',
        }),
        Block.Paragraph({
          text: 'Save the threshold with the label set. Week 12 uses these weights in the loss, and Week 13 reports precision and recall by confidence band.',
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
            'A predicted IDS has length 5 and the reference IDS has length 4. The inner edit distance is 2. Compute $s_i$ and state the binary flag. Then explain which length enters the denominator.',
            'Two pairs both have edit distance 1. Pair A has lengths 3 and 3, while pair B has lengths 3 and 5. Which pair earns the higher $s_i$? Give both scores.',
            'Your graded list accepts 6 of 10 worked pairs at threshold 0.50. A teammate proposes threshold 0.70. Use the worked scores in this report to count the new accepts and name the pairs you lose.',
          ],
        }),
      ],
    },
  ],
  citations: [],
  footnotes: [
    {
      id: 's11a',
      text: 'Week 11 lab README, "You implement": add the confidence score s_i = 1 − ED(p_i, g_j) / max(|p_i|, |g_j|) (Eq. 2) on top of the Week 10 alignment, and add a binary-flag variant that accepts only exact matches.',
    },
    {
      id: 's11b',
      text: 'Week 11 lab README, "Small experiment" and tutorial step 1. Hand-compute s_i for 3–4 aligned pairs from the Week 10 toy example. Check that the code output matches.',
    },
    {
      id: 's11c',
      text: 'Week 11 lab README, tutorial steps 4–5 and tasks. Run both variants on the team\'s full assigned subset and save both label sets. Plot the distribution of s_i values across the subset.',
    },
    {
      id: 's11d',
      text: 'Course README, Week 11: the binary-flag variant supports the Table 2 comparison, and the deliverable is the confidence-weighted alignment plus the binary-flag baseline.',
    },
  ],
  bibtex: '',
}
