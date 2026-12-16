import { Block, type Article } from './types'

export const labelMetrics: Article = {
  slug: '13-label-metrics',
  title: 'ALIGN · 13 Pseudo-Labeling II: Modified CER',
  subtitle:
    'Two strings can name the same Hán-Nôm character with different Unicode code points. Week 13 measures error with variant sets and reports precision and recall by confidence band.',
  abstract:
    'Week 13 adds two evaluation tools. Modified CER expands each character to its Unicode-variant set before it computes edit distance, so equivalent glyph variants count as matches. Confidence-band precision and recall show how reliable accepted labels are at low, middle and high scores. You check both metrics on small toy examples first, then build a small human-verified holdout with the provided review app. The reader works through symbolic variant classes and a fixed band table.',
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
    figureId: 'nom13-variant-cer',
    description:
      'A radio selects three worked string pairs over symbolic variant classes. The plate aligns each pair token by token and marks exact, variant and edit columns. It lists the variant classes and compares ordinary CER with modified CER using bars.',
    caption:
      '**Figure 1 · Variant sets change the edit count.** Pick a worked pair over symbolic characters A, B and C. Each character stands for a variant class such as {A, A′}. The columns show where ordinary matching calls an edit and set-based matching accepts a variant. Bars compare ordinary CER with modified CER [^s13a].',
    band: 'page',
    radiusOntology: 'organic',
  },
  threadLabel:
    'Reading order · evaluates the Week 12 loop. The next report tests the pipeline against detector segmentation noise.',
  sections: [
    {
      id: 'variants',
      title: 'When two characters are the same',
      blocks: [
        Block.Paragraph({
          text: 'A Hán-Nôm character can have more than one Unicode representation. Scribes and digitisation tools may pick different code points for the same glyph. Ordinary CER compares code points one by one. It counts those equivalent forms as substitutions [^s13a].',
        }),
        Block.Paragraph({
          text: 'Ordinary character error rate is the edit distance divided by the length of the reference string:',
        }),
        Block.Math({
          tex: '\\operatorname{CER}(p, g) = \\frac{\\operatorname{ED}(p, g)}{|g|}.',
          display: true,
        }),
        Block.Paragraph({
          text: 'Here $p$ is the predicted string and $g$ is the reference transcription. $\\operatorname{ED}$ is the Levenshtein edit distance and $|g|$ is the number of reference characters.',
        }),
        Block.Paragraph({
          text: 'Modified CER from §3.4 changes one step of that calculation. It first expands each character into its Unicode-variant set. The reader interprets this as a match when the two variant sets share at least one member [^s13a].',
        }),
        Block.Paragraph({
          text: 'This is set-based matching. Let $V(c)$ be the variant set of character $c$. A predicted character $p_k$ and a reference character $g_\\ell$ match when $V(p_k) \\cap V(g_\\ell) \\neq \\varnothing$. The surrounding dynamic programme stays the same.',
        }),
        Block.Paragraph({
          text: 'In code, the variant map is data. A real table lists the Unicode code points in each class. The worked examples in this report use symbolic letters so every count stays visible.',
        }),
      ],
    },
    {
      id: 'toy',
      title: 'Toy strings before the holdout',
      blocks: [
        Block.Paragraph({
          text: 'The lab asks for 2 or 3 short strings with at least one known Unicode-variant pair before you touch the holdout [^s13b]. Take the classes $\\{A, A\'\\}$, $\\{B, B\'\\}$ and $\\{C, C\'\\}$.',
        }),
        Block.Paragraph({
          text: 'First compare A B C with A B C. Both strings match at all 3 positions. Ordinary CER and modified CER are both $0/3 = 0.00$.',
        }),
        Block.Paragraph({
          text: 'Next compare A′ B C with A B C. Ordinary matching calls the first position a substitution, so CER is $1/3 = 0.33$. A′ and A share one class, so modified CER is $0/3 = 0.00$.',
        }),
        Block.Paragraph({
          text: 'Now add one reference token: compare A′ B C with A B B′ C. Ordinary matching needs 2 edits over a reference of length 4, so CER is $2/4 = 0.50$. Modified matching counts the missing B′ at position 3 as the single edit, so modified CER is $1/4 = 0.25$.',
        }),
        Block.Paragraph({
          text: 'The hero plate above lets you switch between these three pairs. Watch which columns turn from edits into variant matches.',
        }),
        Block.Paragraph({
          text: 'Run your implementation on the same pairs. If your code reports different fractions, inspect the variant map and the match test before you move on [^s13b].',
        }),
      ],
    },
    {
      id: 'bands',
      title: 'Precision and recall by confidence band',
      blocks: [
        Block.Paragraph({
          text: 'A confidence score sorts accepted labels by trust. A single overall metric averages over all scores. Confidence-band precision and recall split the aligned boxes into low, middle and high bands and score each band separately [^s13c].',
        }),
        Block.Paragraph({
          text: 'For a band $b$, precision is the share of accepted labels in that band that match the reference:',
        }),
        Block.Math({
          tex: 'P_b = \\frac{TP_b}{TP_b + FP_b}, \\qquad R_b = \\frac{TP_b}{TP_b + FN_b}.',
          display: true,
        }),
        Block.Paragraph({
          text: 'Here $TP_b$ counts accepted labels in the band that match the reference, $FP_b$ counts wrong accepted labels, and $FN_b$ counts true characters that the band missed. Use the same band edges across groups, such as scores below 0.40, 0.40 to 0.80, and 0.80 and above.',
        }),
        Block.Paragraph({
          text: 'The counts need a reference that you trust. The lab uses the annotation review app to build a small human-verified holdout [^s13d]. A person checks the character labels on those boxes. That makes the holdout a fair judge of the pseudo-labels.',
        }),
        Block.Figure({
          figureId: 'nom13-band-pr',
          description:
            'A bar plate with a radio selecting both metrics, precision only or recall only. Six bars show precision and recall for low, middle and high confidence bands from a fixed worked count table. Each bar carries its true-positive, false-positive or false-negative counts and the band range.',
          caption:
            '**Figure 2 · Precision and recall by confidence band.** The bars use a worked count table, not measured holdout results. Low counts are TP 4, FP 6, FN 6. Mid counts are TP 6, FP 2, FN 4. High counts are TP 9, FP 1, FN 1. Bands split at 0.40 and 0.80. Toggle the metric to compare precision against recall [^s13c].',
          band: 'outset',
          radiusOntology: 'container',
        }),
        Block.Paragraph({
          text: 'Check the worked table by hand. Low precision is $4/(4+6) = 40\\%$ and low recall is $4/(4+6) = 40\\%$. Mid precision is $6/(6+2) = 75\\%$ and mid recall is $6/(6+4) = 60\\%$. High precision is $9/(9+1) = 90\\%$ and high recall is $9/(9+1) = 90\\%$. In this table both metrics rise with the band.',
        }),
        Block.Paragraph({
          text: 'A low-precision band means many accepted labels are wrong. A low-recall band means many true characters are still missing. The two numbers answer different questions about the same band.',
        }),
      ],
    },
    {
      id: 'holdout',
      title: 'Build a small human-verified holdout',
      blocks: [
        Block.Paragraph({
          text: 'The starter kit gives you the annotation review app as it is. The lab does not ask you to build a web annotation tool [^s13d]. Use the app to review boxes from your own assigned subset.',
        }),
        Block.Paragraph({
          text: 'Keep the holdout small and checked. Each item needs an image crop, the line context and the accepted character label. Record the reviewer and the final label so another group member can audit the decision.',
        }),
        Block.Paragraph({
          text: 'Then compute both metrics on the holdout. Modified CER tells you how far predictions sit from verified strings under variant-aware editing. Band precision and recall tell you how much to trust low, middle and high confidence labels.',
        }),
        Block.Paragraph({
          text: 'Do not tune the holdout to make a result look good. Keep it fixed while you retrain. Otherwise the comparison across iterations stops being a fair test.',
        }),
        Block.Callout({
          tone: 'Note',
          title: 'Why the holdout matters',
          text: 'Pseudo-labels come from the model, so scoring against them repeats the model\'s own view. A human-verified holdout supplies an outside check. It turns self-training gains into claims you can defend.',
        }),
      ],
    },
    {
      id: 'iterations',
      title: 'Re-run the loop if time allows',
      blocks: [
        Block.Paragraph({
          text: 'The lab allows 1 or 2 more self-training iterations after the first evaluation [^s13d]. Each iteration repeats recognition, alignment, weighting and fine-tuning on the subset.',
        }),
        Block.Paragraph({
          text: 'Evaluate every iteration on the same holdout. Report modified CER and the band precision and recall together. The band table shows whether a gain helps the high band or lifts the low band.',
        }),
        Block.Paragraph({
          text: 'Compare the graded pipeline with the binary baseline from Week 11. The binary rule accepts fewer labels. Coverage can drop while band precision rises, so report both coverage and error together.',
        }),
        Block.Paragraph({
          text: 'The reading for this week is source paper §3.3–3.4 and §4.2–4.4.3 [^s13e]. Read the metric definitions beside your own counts. The formulas are short, and the data pipeline around them decides whether the numbers mean anything.',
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
            'Using classes {A, A′}, {B, B′} and {C, C′}, compare predicted A′ B′ C with reference A B C′. Compute ordinary CER and modified CER over the reference length of 3.',
            'A worked band has TP 8, FP 2 and FN 2. Compute its precision and recall as percentages.',
            'Your modified CER improves from 0.30 to 0.25 after two iterations, but high-band precision falls from 0.90 to 0.80. Explain how both results can happen and what you would inspect on the holdout.',
          ],
        }),
      ],
    },
  ],
  citations: [],
  footnotes: [
    {
      id: 's13a',
      text: 'Week 13 lab README, "You implement": the modified CER metric (§3.4) expands each character to its Unicode-variant set before computing edit distance. The Course README, Week 13 block repeats the same requirement.',
    },
    {
      id: 's13b',
      text: 'Week 13 lab README, "Small experiment" and tutorial step 1. Hand-compute modified CER on 2–3 short strings with at least one known Unicode-variant pair. Check the result against the implementation before the real holdout.',
    },
    {
      id: 's13c',
      text: 'Week 13 lab README, "You implement" and tutorial step 3: the confidence-band precision/recall computation, hand-verified on a 10-item toy confusion table before the real holdout.',
    },
    {
      id: 's13d',
      text: 'Week 13 lab README, "Starter kit", tutorial steps 4–5 and tasks. The starter kit gives the annotation review app as-is. Build a small human-verified holdout for the subset and compute both metrics on it. Run 1–2 more self-training iterations if time allows.',
    },
    {
      id: 's13e',
      text: 'Course README, Week 13 reading: source paper §3.3–3.4 and §4.2–4.4.3 (re-read).',
    },
  ],
  bibtex: '',
}
