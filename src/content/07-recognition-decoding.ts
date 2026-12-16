import { Block, type Article } from './types'

export const recognitionDecoding: Article = {
  slug: '07-rec-decoding',
  title: 'REC · 07 Recognition III: Bidirectional Decoding',
  subtitle:
    'A greedy decoder turns per-step scores into one IDS sequence. A second direction gives a second hypothesis. Re-scoring decides which sequence to trust and which Unicode candidates to return.',
  abstract:
    'Week 7 builds the decoder that Week 6 previewed. You run greedy decoding from SOS to EOS, run the same model right-to-left from EOS to SOS, and rescore both hypotheses with the opposite direction. You then deduplicate sequences, map each unique IDS to every matching Unicode character, and run the full page pipeline. The reader adds a three-case decoder comparison and a worked deduplication bar chart.',
  published: 'Dec 15, 2026',
  readMinutes: 10,
  badge: 'REC',
  authors: [
    {
      name: 'Nôm OCR companion',
      affiliation: 'Re-authored from the VGU Project WS26 course material',
    },
  ],
  heroFigure: {
    figureId: 'nom07-bidir-decode',
    description:
      'Three fixture cases compare L2R and R2L hypotheses over the tokens ⿰, 木 and 人. A radio switches between r2l_wins, l2r_wins and agree_tie_keeps_l2r. Each direction card shows the emitted tokens plus own, cross and length-normalized score. An accent bracket marks the winner, and the tie case keeps L2R.',
    caption:
      '**Figure 1 · Two hypotheses, one score rule.** Token outcomes follow the Week 7 fixtures: a repeated L2R token, an early R2L stop, and an exact tie. The numeric own, cross and score values are a worked model that shows the selection rule with $\\alpha = 1.0$. Exact ties keep L2R [^s07b] [^s07c].',
    band: 'page',
    radiusOntology: 'organic',
  },
  threadLabel:
    'Reading order · starts after the logit rows. The next report measures the detector and recognizer together at the midterm checkpoint.',
  sections: [
    {
      id: 'greedy',
      title: 'Greedy decoding in one direction',
      blocks: [
        Block.Paragraph({
          text: 'Start with prefix [SOS]. At each step call next_token_logits for the crop and the current prefix, take the argmax token, and append it [^s07a].',
        }),
        Block.Paragraph({
          text: 'Stop when the argmax token is EOS or when the emitted count reaches max_length. Never emit SOS or EOS as IDS tokens. Both special tokens only guide the decoder [^s07a].',
        }),
        Block.Paragraph({
          text: 'In the tiny lab example the rows choose ⿰, then 氵, then 青, then EOS. Emitted tokens are [2, 3, 4], and the joined IDS is ⿰氵青 [^s07d].',
        }),
        Block.Paragraph({
          text: 'The decoder also records own for each hypothesis. own sums the log-softmax probability of every chosen token, including the stop token when the model picks it [^s07a].',
        }),
        Block.Paragraph({
          text: 'Use the four greedy fixtures to test edge cases. They cover a normal EOS stop, immediate EOS, repeated emitted tokens, and a sequence that hits max_length without EOS [^s07a].',
        }),
      ],
    },
    {
      id: 'both-ways',
      title: 'Read the IDS from the other end',
      blocks: [
        Block.Paragraph({
          text: 'BTTR uses one decoder that learns to read IDS sequences front to back and back to front. A prefix starting with eos_idx makes the model read right-to-left [^s07b].',
        }),
        Block.Paragraph({
          text: 'In that direction the model predicts the last IDS token first. It stops when it chooses sos_idx. Reverse the emitted tokens so the hypothesis appears in natural IDS order [^s07b].',
        }),
        Block.Paragraph({
          text: 'Structure operators sit at the front of an IDS. A left-to-right run predicts an operator early. A right-to-left run meets it last [^s07b].',
        }),
        Block.Paragraph({
          text: 'The two directions make different mistakes. One can repeat a token, and the other can stop too early. Direction comparison turns that difference into evidence [^s07c].',
        }),
        Block.Paragraph({
          text: "A hypothesis needs a score from both directions. own comes from the run that produced it. cross scores the same tokens in the opposite direction with teacher forcing, including that direction's stop token [^s07b].",
        }),
      ],
    },
    {
      id: 'choose',
      title: 'Rescore and choose a winner',
      blocks: [
        Block.Paragraph({
          text: 'One teacher-forced forward pass gives every cross term at once. Take the hypothesis ⿰木人. Its cross score reads 人 after EOS, then 木 after EOS 人, then ⿰ after three tokens, then SOS. One forward pass supplies all four terms [^s07b].',
        }),
        Block.Paragraph({
          text: 'The final score normalizes the sum by length:',
        }),
        Block.Math({
          tex: '\\operatorname{score}(y) = \\frac{\\operatorname{own}(y) + \\operatorname{cross}(y)}{\\max(|y|, 1)^{\\alpha}}, \\qquad \\alpha = 1.0.',
          display: true,
        }),
        Block.Paragraph({
          text: 'A higher score wins. When two scores are exactly equal, the rule keeps the left-to-right result [^s07b].',
        }),
        Block.Paragraph({
          text: 'When both directions emit the same tokens, their scores tie in exact arithmetic. Each side equals the sum of both direction log-probabilities divided by length. GPU rounding can label either side as the winner, so count those crops as agreement [^s07b].',
        }),
        Block.Paragraph({
          text: 'Work through r2l_wins by hand. Its right-to-left own score is log(0.8 × 0.8 × 0.9 × 0.9), which equals -0.657. Figure 1 uses a worked score model around three of the four fixture outcomes [^s07c].',
        }),
        Block.Paragraph({
          text: 'Length normalization has a sharp edge. A long, confident repeat can beat a shorter target sequence. The r2l_max_length fixture shows this case: right-to-left fills max_length with 人人人 and still wins [^s07c].',
        }),
        Block.Paragraph({
          text: 'The lookup step shows a related ambiguity. In the reference notebook, 說說說 and 來來 each map to several characters. One IDS does not imply one Unicode character [^s07c].',
        }),
      ],
    },
    {
      id: 'dedup',
      title: 'Deduplicate before lookup',
      blocks: [
        Block.Paragraph({
          text: 'Join the emitted tokens into an IDS string, then look it up in the reverse expanded-IDS map. Keep the whole ordered candidate list and preserve it in the output [^s07e].',
        }),
        Block.Paragraph({
          text: 'If no direct Unicode match exists, keep the sequence and record an empty candidate list. An unmatched IDS is still useful evidence [^s07e].',
        }),
        Block.Paragraph({
          text: 'A single page often repeats the same token sequence across many boxes. Deduplicate before the lookup so each unique sequence runs once. Then map the result back to every box that produced it [^s07e].',
        }),
        Block.Figure({
          figureId: 'nom07-dedup',
          description:
            'A bar chart on a worked page of 40 boxes shows total boxes, unique sequences and saved lookups. A slider changes the repeat rate from 0 to 80 percent.',
          caption:
            '**Figure 2 · One lookup per unique sequence.** This is a worked model of 40 detector boxes. At a 40 percent repeat rate, 24 unique sequences cover all 40 boxes and save 16 lookups. The count of saved lookups is the gap between the first bar and the second [^s07e].',
          band: 'outset',
          radiusOntology: 'container',
        }),
      ],
    },
    {
      id: 'pipeline',
      title: 'Run the page and record the evidence',
      blocks: [
        Block.Paragraph({
          text: 'The Week 4 prediction manifest is the input contract for the full run. Every source page needs a record, including pages with no boxes [^s07e].',
        }),
        Block.Paragraph({
          text: "Each output row records page_id, box_id, normalized and pixel boxes, detector confidence and the winning direction. It also stores both directions' token IDs and scores, the chosen IDS string and Unicode candidates [^s07e].",
        }),
        Block.Paragraph({
          text: 'Batch many crops per forward pass instead of decoding one crop at a time. The reference notebook does this in bidirectional_greedy [^s07e].',
        }),
        Block.Paragraph({
          text: "Check your decoder against Dr. Cuong's evaluate.ipynb on its crops. The notebook is the behavioural reference for tokens and step tables [^s07b].",
        }),
        Block.Paragraph({
          text: 'The optional ablation compares left-to-right only, right-to-left only and bidirectional decoders. Report how often the directions agree, how often each wins on disagreement, agreement with beam search, and the share of outputs with no Unicode candidate [^s07f].',
        }),
        Block.Paragraph({
          text: 'These crops lack character labels. Present decoder differences as evidence about behaviour, not as accuracy numbers [^s07f].',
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
            'A left-to-right hypothesis has 4 tokens and score -0.72. A right-to-left hypothesis has 3 tokens and own plus cross equal to -1.557. Compute both scores with alpha = 1.0 and state the winner.',
            'Both directions emit ⿰木 and score the same value on a GPU run. Which direction does the tie rule keep, and how should you report this crop in an ablation?',
            'A page has 40 boxes, and 30 of them share 10 unique sequences. The other 10 boxes have distinct sequences. How many lookups does deduplication save?',
          ],
        }),
      ],
    },
  ],
  citations: [],
  footnotes: [
    {
      id: 's07a',
      text: 'Week 7 lab README, Step 1. Start with sos_idx, call next_token_logits, take the argmax token, stop at eos_idx or max_length, and never emit SOS or EOS. Record own including the chosen stop token. Check the four greedy fixtures for normal EOS, immediate EOS, repeated tokens and max-length stops.',
    },
    {
      id: 's07b',
      text: 'Week 7 lab README, Step 2: the same decoder reads right-to-left when the prefix starts with eos_idx and stops when it chooses sos_idx. Reverse R2L tokens and compute cross with one teacher-forced pass including that direction stop token. Score each hypothesis as (own + cross) / max(len(tokens), 1) ** alpha with alpha = 1.0, and keep L2R on an exact tie.',
    },
    {
      id: 's07c',
      text: 'Week 7 lab README, Bidirectional fixtures. r2l_wins repeats a token on the L2R side while R2L returns ⿰木人 and wins. Its expected R2L own is log(0.8 × 0.8 × 0.9 × 0.9) = -0.657. l2r_wins has R2L stop early at 木. agree_tie_keeps_l2r ties and keeps L2R. r2l_max_length fills max_length with 人人人 and wins after length normalization.',
    },
    {
      id: 's07d',
      text: 'Week 7 lab README, Step 1 Tiny decoding example. SOS = 0, EOS = 1, token IDs 2 = ⿰, 3 = 氵, 4 = 青. The example lists four logit rows and emits tokens [2, 3, 4], which join to ⿰氵青.',
    },
    {
      id: 's07e',
      text: 'Week 7 lab README, IDS composition and output contract. Join tokens into an IDS string and look it up in the reverse expanded-IDS mapping. Keep the whole candidate list and keep unmatched sequences with an empty list. Deduplicate before lookup, record both directions and scores, use the Week 4 manifest, and batch crops.',
    },
    {
      id: 's07f',
      text: 'Week 7 lab README, Optional ablation. Compare left-to-right only, right-to-left only and bidirectional decoders for agreement, wins on disagreement, agreement with beam search model.beam_search, and outputs with no Unicode candidate. Crops have no character labels, so report behaviour rather than accuracy.',
    },
  ],
  bibtex: '',
}
