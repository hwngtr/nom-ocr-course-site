import { Block, type Article } from './types'

export const alignmentDp: Article = {
  slug: '10-align-dp',
  title: 'ALIGN · 10 Alignment II: Two-Level DP',
  subtitle:
    'A line group gives boxes in order, and a line string gives characters in order. The two sequences rarely match in length, so alignment needs a cost model with two levels.',
  abstract:
    'Week 10 implements the paper Algorithm 1. An outer dynamic programme aligns boxes to characters, and an inner edit distance scores each IDS pair. Length-proportional gap costs handle missing or extra boxes, and backtracking returns the correspondence map. This report works a five-box example by hand and adds two plates: an outer cost matrix and an inner edit-distance grid.',
  published: 'Dec 15, 2026',
  readMinutes: 10,
  badge: 'ALIGN',
  authors: [
    {
      name: 'Nôm OCR companion',
      affiliation: 'Re-authored from the VGU Project WS26 course material',
    },
  ],
  heroFigure: {
    figureId: 'nom10-dp-matrix',
    description:
      'A four-by-four dynamic-programming table for three predicted IDS strings and three reference IDS strings. A slider changes the gap weight. The highlighted cells mark the cheapest path, and three readout lines give the total cost, the step list and the symbol key.',
    caption:
      '**Figure 1 · Outer DP under a changing gap weight.** Cells hold the cheapest cost for each box prefix and character prefix. At a low gap weight the path skips four strings and keeps one exact match. At a high gap weight all three diagonal pairs win [^s10a].',
    band: 'page',
    radiusOntology: 'organic',
  },
  threadLabel:
    'Reading order · follows Week 9 box grouping. The next report turns each aligned pair into a graded confidence score.',
  sections: [
    {
      id: 'two-levels',
      title: 'Two sequences, two levels',
      blocks: [
        Block.Paragraph({
          text: 'Week 9 hands you ordered boxes for each line. Each box has a predicted IDS string $p_i$. The line transcription gives one reference IDS string $g_j$ per character. The aligner pairs the two sequences without changing their order.',
        }),
        Block.Paragraph({
          text: 'The paper solves this with a two-level dynamic programme [^s10a]. The inner level measures the token edit distance between two IDS strings. The outer level chooses an order-preserving path through the box sequence and the character sequence.',
        }),
        Block.Paragraph({
          text: 'The starter kit gives a function stub with the paper signature and a plain Levenshtein utility [^s10b]. Implement the edit distance function first if your team does not have it yet. Then build the outer table, the backtracking pass and the correspondence map.',
        }),
      ],
    },
    {
      id: 'inner',
      title: 'Inner level: edit distance',
      blocks: [
        Block.Paragraph({
          text: 'The inner distance is plain Levenshtein distance over IDS tokens. Tokens include IDS operators and their component characters. One substitution, insertion or deletion costs 1 token. The inner table fills row by row from the empty prefixes:',
        }),
        Block.Math({
          tex: 'D_{\\mathrm{in}}(a,b)[i,j] = \\min \\big( D_{\\mathrm{in}}[i-1,j-1] + \\mathbf{1}[a_i \\ne b_j],\\quad  D_{\\mathrm{in}}[i-1,j] + 1,\\quad  D_{\\mathrm{in}}[i,j-1] + 1 \\big).',
          display: true,
        }),
        Block.Paragraph({
          text: 'The base cases set $D_{\\mathrm{in}}[i,0] = i$ and $D_{\\mathrm{in}}[0,j] = j$. The cell at the bottom right gives $\\operatorname{ED}(p_i, g_j)$ for the outer table. A value of 0 means the two IDS strings match token for token.',
        }),
        Block.Figure({
          figureId: 'nom10-inner-edit',
          description:
            'A four-by-four inner edit-distance matrix for two worked token pairs. A radio switches between the pairs abc versus acb and abc versus bca. The highlighted cells show one cheapest path, and two readout lines give the distance and the edit steps.',
          caption:
            '**Figure 2 · Inner edit distance on worked pairs.** Each letter stands for one IDS token, so the strings stay short enough to check by hand. The first pair pays two substitutions for ED 2. The second pair pays one deletion and one insertion for ED 2 [^s10b].',
          band: 'outset',
          radiusOntology: 'container',
        }),
        Block.Paragraph({
          text: 'Figure 2 shows two worked pairs over the letters a, b and c. Treat each letter as one IDS token or operator, not as a real character. The first pair aligns by two substitutions and the second by one deletion and one insertion.',
        }),
        Block.Paragraph({
          text: 'Implement the edit distance function and test it on short strings with known answers. Check an exact match, one insertion, one deletion, one substitution and the empty string. These cases catch base-row and base-column mistakes early.',
        }),
      ],
    },
    {
      id: 'outer',
      title: 'Outer level: characters against boxes',
      blocks: [
        Block.Paragraph({
          text: 'The outer table has one row per predicted box and one column per reference character. A diagonal step pairs box $i$ with character $j$ and pays the inner distance $\\operatorname{ED}(p_i, g_j)$ [^s10a].',
        }),
        Block.Paragraph({
          text: 'A vertical step leaves box $i$ unpaired. A horizontal step leaves character $j$ unpaired. The lab calls these gap costs length-proportional, so a longer IDS string costs more to skip [^s10c]. The worked model writes them with a weight $\\lambda$:',
        }),
        Block.Math({
          tex: 'D[i,j] = \\min \\big( D[i-1,j-1] + \\operatorname{ED}(p_i, g_j),\\quad  D[i-1,j] + \\lambda\\,|p_i|,\\quad  D[i,j-1] + \\lambda\\,|g_j| \\big).',
          display: true,
        }),
        Block.Paragraph({
          text: 'The first column and first row hold gap costs. For example, $D[i,0] = \\lambda \\sum_{k=1}^{i} |p_k|$. The bottom-right value $D[m,n]$ is the cheapest total cost for the line.',
        }),
        Block.Paragraph({
          text: 'The weight $\\lambda$ sets how much the aligner fears a gap. A large weight pushes it to pair every box with a character. A small weight lets it skip a box or character for little cost. The slider uses $\\lambda$ as a worked knob on the recurrence from Algorithm 1 and Equation 1 [^s10a].',
        }),
        Block.Paragraph({
          text: 'Figure 1 shows the outer table for the first three boxes and characters of the hand example below. Move the gap weight and watch the highlighted path change. At $\\lambda = 0.2$ the path skips four strings and keeps one exact match. At $\\lambda = 1.2$ all three diagonal pairs win.',
        }),
        Block.Paragraph({
          text: 'Figure 1 also lists the path in short tokens. A dash marks a gap, an equals sign marks an exact IDS match, and a tilde marks a pair with positive inner distance.',
        }),
      ],
    },
    {
      id: 'hand',
      title: 'A five-box example by hand',
      blocks: [
        Block.Paragraph({
          text: 'The lab asks for a toy example with 5 or 6 predicted boxes and 5 or 6 reference characters [^s10d]. Here is a worked example with 5 boxes. Each letter stands for one IDS token, so a string like ac has length 2.',
        }),
        Block.Paragraph({
          text: 'Take predicted strings $p = [a, ac, a, b, ca]$ and reference strings $g = [ac, ca, aa, b, a]$. Set the gap weight to $\\lambda = 0.6$. Skipping p1 or p3 then costs 0.6, while skipping p2 or p5 costs 1.2.',
        }),
        Block.Paragraph({
          text: 'First compute the inner distance for each box against each character. The table below holds the hand-computed outer costs. Row 0 and column 0 follow the gap rule.',
        }),
        Block.Table({
          headers: ['D', 'g1 ac', 'g2 ca', 'g3 aa', 'g4 b', 'g5 a'],
          rows: [
            ['0 empty', '0.0', '1.2', '2.4', '3.6', '4.2', '4.8'],
            ['p1 a', '0.6', '1.0', '2.2', '3.4', '4.0', '4.2'],
            ['p2 ac', '1.8', '0.6', '1.8', '3.0', '3.6', '4.2'],
            ['p3 a', '2.4', '1.2', '1.6', '2.8', '3.4', '3.6'],
            ['p4 b', '3.0', '1.8', '2.2', '3.4', '2.8', '3.4'],
            ['p5 ca', '4.2', '3.0', '1.8', '3.0', '3.6', '3.8'],
          ],
          caption:
            'Worked outer cost table for λ = 0.6. Row 0 and column 0 follow the length-proportional gap rule. The bottom-right cell holds the optimal total cost of 3.8.',
          band: 'outset',
        }),
        Block.Paragraph({
          text: 'Trace back from the bottom-right cell with value 3.8. A diagonal step costs $\\operatorname{ED}(p_i, g_j)$, a vertical step costs $0.6 |p_i|$, and a horizontal step costs $0.6 |g_j|$. Resolve ties toward the diagonal so the hand trace and the code agree. The traceback yields six steps:',
        }),
        Block.List({
          ordered: true,
          items: [
            'Skip p1: gap cost 0.6, running cost 0.6.',
            'Pair p2 with g1: ED(ac, ac) = 0, running cost 0.6.',
            'Skip g2: gap cost 0.6 * 2 = 1.2, running cost 1.8.',
            'Pair p3 with g3: ED(a, aa) = 1, running cost 2.8.',
            'Pair p4 with g4: ED(b, b) = 0, running cost 2.8.',
            'Pair p5 with g5: ED(ca, a) = 1, running cost 3.8.',
          ],
        }),
        Block.Paragraph({
          text: 'The total cost is 3.8 with four paired boxes and two skipped strings. Check every cell of your code against the table before you trust the alignment [^s10d].',
        }),
        Block.Callout({
          tone: 'Note',
          title: 'A gap is not a label',
          text: 'A box or character left on a gap receives no pair in the correspondence map. The gap still pays its cost in the total. Do not turn a gap into a fake match with an empty IDS string.',
        }),
      ],
    },
    {
      id: 'backtrack',
      title: 'Backtracking and the two-level split',
      blocks: [
        Block.Paragraph({
          text: 'Backtracking walks from the bottom-right cell to the top-left cell. At each cell it follows the choice that produced the stored cost. A diagonal move records one box-character pair. A vertical or horizontal move records one gap [^s10e].',
        }),
        Block.Paragraph({
          text: 'The correspondence map contains only the diagonal pairs. A pair carries the two indices and the inner distance. Week 11 adds the graded score $s_i$ on top of those pairs, then compares it with a binary exact-match flag [^s10f].',
        }),
        Block.Paragraph({
          text: 'Keep the two levels separate in your code and notes. The inner level compares two IDS token strings and returns a distance. The outer level compares two sequences of strings and returns a path and a cost.',
        }),
        Block.Paragraph({
          text: 'The lab deliverable is the alignment implementation plus a hand-checked toy example [^s10e]. Document the cost model in your own words, then show where the outer and inner tables meet. A reader should see which function calls which and what each one returns.',
        }),
        Block.Callout({
          tone: 'Thread',
          title: 'What Week 11 adds',
          text: 'Week 10 stops at pairs and inner distances. Week 11 turns each paired inner distance into a confidence between 0 and 1 and keeps exact matches as the baseline.',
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
            'Take a predicted IDS ab and a reference IDS ca. Compute the inner edit distance by hand. Then say whether the pair is an exact match and which alignment step it takes in the outer table.',
            'In the five-box example, gap weight λ rises from 0.6 to 1.2. Explain why skipping a two-token string costs more and how that changes the chosen path.',
            'Your edit distance function returns 1 for strings abc and acb. Explain why plain Levenshtein should return 2, and name the operation that would reduce the score to 1.',
          ],
        }),
      ],
    },
  ],
  citations: [],
  footnotes: [
    { id: 's10a', text: 'Week 10 lab README, You implement. The outer character-to-character alignment is scored by inner IDS edit distance. It uses length-proportional gap costs and backtracking for the correspondence map (Algorithm 1, Eq. 1).' },
    { id: 's10b', text: 'Week 10 lab README, Starter kit: a function stub with the paper signature and docstring, plus a plain Levenshtein edit_distance utility.' },
    { id: 's10c', text: 'Week 10 lab README, Tutorial step 3: implement the outer DP table with gap costs proportional to length.' },
    { id: 's10d', text: 'Week 10 lab README, Small experiment. Use a hand-built toy example with 5–6 predicted boxes and 5–6 ground-truth characters. Compute the DP table and correspondence by hand before you run the code.' },
    { id: 's10e', text: 'Week 10 lab README, Tutorial steps 4 to 6. Implement backtracking, compare with the hand-computed table, and write the two-level cost model in your own words.' },
    { id: 's10f', text: 'Week 11 lab README, You implement: the confidence score on top of the Week 10 alignment, and a binary-flag variant that accepts only exact matches.' },
  ],
  bibtex: '',
}
