import { Block, type Article } from './types'

export const glossary: Article = {
  slug: 'glossary',
  title: 'Glossary · Terms in the Pipeline',
  subtitle:
    'Short definitions for the terms used across the weekly reports. Each entry keeps the meaning used in this reader and names the week where the term first matters.',
  abstract:
    'A working glossary for the course. It covers the two annotation levels, the IDS representation, the decoding and alignment terms, and the metrics used to judge the pipeline. Each entry is one sentence or two, so it works as a quick lookup during review.',
  published: 'Dec 15, 2026',
  readMinutes: 5,
  badge: 'Glossary',
  authors: [
    {
      name: 'Nôm OCR companion',
      affiliation: 'Unofficial study guide for the VGU Project WS26 course',
    },
  ],
  heroFigure: {
    figureId: 'nom01-two-annotations',
    description:
      'A schematic page with two dashed line polygons holding six solid character boxes. A radio switches between both layers, line labels only, and box labels only. The figure shows that line text and character boxes sit on separate layers with no identity link.',
    caption:
      '**Figure 1 · Two annotation layers.** Line labels hold a polygon and a transcription. Detection labels hold boxes without character identities. Most later terms describe how the pipeline joins these two layers.',
    band: 'page',
    radiusOntology: 'organic',
  },
  threadLabel: 'Reference · return to the week where each term first appears.',
  sections: [
    {
      id: 'annotation',
      title: 'Annotation and data',
      blocks: [
        Block.Paragraph({
          text: 'The entries below follow the two annotation layers and the data rules that keep a sample reproducible. Open the linked week for the full explanation.',
        }),
        Block.List({
          ordered: false,
          items: [
            '**Page triplet** — one page image with its line label file and its detection label file at matching relative paths. See [Week 01](#/01-rec-orientation).',
            '**Line label** — a polygon around one text line with the full line transcription. It does not identify individual character boxes.',
            '**Detection label** — a normalized box around one character position. In the shared sample it comes from a pretrained model, so it is reference output, not verified truth.',
            '**Sample manifest** — a file that lists the selected pages and a checksum for every image and label. It makes the sample reproducible.',
            '**Single-class detector** — a detector trained with one class for every glyph. It learns where a character sits, not which character it is.',
            '**Crop window** — a square image around one detector box, scaled by 1.2 and clipped to the page edge. The crop keeps the page ID and box ID, but no character label.',
            '**Box-to-line assignment** — the rule that groups boxes by line, usually by a centre-in-rectangle test, and sorts them inside each line. See [Week 09](#/09-align-lines).',
          ],
        }),
      ],
    },
    {
      id: 'recognition',
      title: 'Recognition and decoding',
      blocks: [
        Block.List({
          ordered: false,
          items: [
            '**IDS (Ideographic Description Sequence)** — a prefix expression that writes a character as components and spatial operators. It is a text-level representation, not a visual segmentation of the image.',
            '**IDC operator** — an Ideographic Description Character that states a spatial relation. Binary examples are ⿰ for left-right and ⿱ for above-below.',
            '**Expanded IDS** — the recursive form of an IDS string where decomposable components are replaced by their own decompositions. It is the recognizer target.',
            '**BTTR** — the encoder-decoder recognizer family used in the course. One decoder learns to read IDS sequences from the front and from the back.',
            '**Logit** — an unnormalized score for one vocabulary token at one decoder step. Softmax turns a row of logits into probabilities.',
            '**Greedy decoding** — a loop that picks the top token at each step and appends it to the prefix. It stops at the end token or a length limit. See [Week 06](#/06-rec-logits) and [Week 07](#/07-rec-decoding).',
            '**Bidirectional decoding** — a method that decodes both directions, rescores each hypothesis in the opposite direction, and keeps the better score.',
            '**Deduplication** — decoding each unique token sequence once, then copying the result to every box with the same sequence.',
            '**IDS-to-Unicode candidate lookup** — the reverse step that maps one IDS string to an ordered list of possible characters. Some IDS strings map to several candidates.',
          ],
        }),
      ],
    },
    {
      id: 'alignment',
      title: 'Alignment, confidence and metrics',
      blocks: [
        Block.List({
          ordered: false,
          items: [
            '**Inner edit distance** — the Levenshtein distance between two IDS token strings. It scores one candidate box-character pair.',
            '**Outer dynamic programming** — the table that aligns the ordered box sequence with the ordered reference character sequence. Diagonal steps pair items, and gap steps skip one item with a length-based cost.',
            '**Confidence score** — the graded weight $s_i = 1 - \\operatorname{ED}(p_i, g_j) / \\max(|p_i|, |g_j|)$ for an aligned pair. It lies between zero and one. See [Week 11](#/11-align-confidence).',
            '**Binary flag** — the baseline value $b_i = 1$ when the predicted IDS and reference IDS match exactly, and zero otherwise.',
            '**Pseudo-label** — a character label produced by the pipeline rather than by a person. Its confidence decides how much it contributes to training.',
            '**Weighted loss** — a loss that multiplies each box loss by its confidence, such as $\\sum_i s_i \\ell_i$. See [Week 12](#/12-label-training).',
            '**Modified CER** — a character error rate that expands each character to its Unicode variant set before it counts edits. See [Week 13](#/13-label-metrics).',
            '**Confidence band** — a score range such as low, middle or high. Precision and recall inside each band show whether the score ranks labels well.',
            '**Noise injection** — a test that drops or duplicates a controlled share of boxes. The course runs it at 5 and 10 percent. See [Week 14](#/14-integration).',
            '**IoU** — intersection over union, the overlap area divided by the combined area of two boxes. It decides whether a predicted box matches a reference box.',
            '**mAP50 and mAP50-95** — average precision at an IoU threshold of 0.50, and the mean of average precision across ten thresholds from 0.50 to 0.95.',
            '**Human-verified holdout** — a small set of boxes that a person checked. It gives an honest check on pseudo-label quality.',
          ],
        }),
      ],
    },
  ],
  citations: [],
  footnotes: [],
  bibtex: '',
}
