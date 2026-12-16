import { Block, type Article } from './types'

export const recognitionLogits: Article = {
  slug: '06-rec-logits',
  title: 'REC · 06 Recognition II: Logits and Next Tokens',
  subtitle:
    'A recognizer does not output a character all at once. It scores every vocabulary token at each step. Logits expose those scores before any decoding choice.',
  abstract:
    'Week 6 opens the recognizer before decoding. You trace one logit row through softmax and argmax, see how the prefix changes the next scores, and follow the crop handoff from Week 4. The reader adds a four-step worked row and a two-token softmax curve with a temperature slider.',
  published: 'Dec 15, 2026',
  readMinutes: 9,
  badge: 'REC',
  authors: [
    {
      name: 'Nôm OCR companion',
      affiliation: 'Re-authored from the VGU Project WS26 course material',
    },
  ],
  heroFigure: {
    figureId: 'nom06-logits-step',
    description:
      'A five-token vocabulary shows SOS, EOS, ⿰, 氵 and 青 across four decoder steps. A slider selects the step. Each column draws the logit bar, the softmax probability and the token label, and an accent frame marks the argmax token. Story frames jump to steps 1, 2 and 4.',
    caption:
      '**Figure 1 · One logit row at a time.** The four rows come from the tiny decoding example in the Week 7 lab. At each prefix the model returns five logits in vocabulary order. Softmax turns that row into probabilities, and argmax picks the largest logit. The accent frame marks the token that greedy decoding would append [^s06a] [^s06d].',
    band: 'page',
    radiusOntology: 'organic',
  },
  threadLabel:
    'Reading order · starts after Week 5 IDS tokens. The next report turns these per-step choices into a decoder and scores both reading directions.',
  sections: [
    {
      id: 'inside',
      title: 'Before the decoder chooses',
      blocks: [
        Block.Paragraph({
          text: 'Week 5 produced expanded IDS tokens for each crop. Week 6 looks at the model that scores those tokens. The lab does not ask you to train the recognizer itself [^s06a].',
        }),
        Block.Paragraph({
          text: 'The supplied recognizer is LitBTTR, a transformer model from the nom-ids project. The course adapter takes crops and prefixes and returns next-token logits [^s06a].',
        }),
        Block.Paragraph({
          text: 'A logit is an unnormalized score for one vocabulary token at one decoder step. High logits mean the model favors that token. Logits are not probabilities and need not sum to one [^s06a].',
        }),
        Block.Paragraph({
          text: 'The adapter returns a tensor shaped [batch, step, vocabulary]. One batch row holds one crop, and one step row holds one score per vocabulary entry [^s06a].',
        }),
      ],
    },
    {
      id: 'softmax',
      title: 'Softmax and argmax',
      blocks: [
        Block.Paragraph({
          text: 'Softmax turns one logit row into a probability distribution. It exponentiates each score and divides by the sum over the vocabulary:',
        }),
        Block.Math({
          tex: 'p_{t,k} = \\frac{\\exp(z_{t,k})}{\\sum_{j=1}^{V} \\exp(z_{t,j})}, \\qquad \\hat{k}_t = \\arg\\max_k z_{t,k}.',
          display: true,
        }),
        Block.Paragraph({
          text: 'The index with the largest logit is the argmax. Softmax keeps that ordering, so argmax on logits and argmax on probabilities agree [^s06a].',
        }),
        Block.Paragraph({
          text: 'The vocabulary order matters. vocab_ids.txt fixes the row order, so one index can mean a different token in another checkpoint. Load the file without reordering it [^s06b].',
        }),
        Block.Paragraph({
          text: 'The lab starts with hand-crafted arrays before any checkpoint runs. You compute the argmax and softmax by hand, then check the notebook [^s06c].',
        }),
        Block.Figure({
          figureId: 'nom06-softmax-gap',
          description:
            'A curve plots the top-token probability against the logit gap in a two-token model. A temperature slider moves the curve between a sharp rise near zero and a smooth rise across the plot. A marker reads the probability at a gap of 4.',
          caption:
            '**Figure 2 · The softmax gap in a two-token model.** If one token leads by a gap $g$ at temperature $T$, its top probability is $1/(1+\\exp(-g/T))$. The curve is a worked model with two tokens and a fixed runner-up. Lower temperature sharpens the curve, so a small gap already yields a high top probability [^s06a].',
          band: 'outset',
          radiusOntology: 'container',
        }),
      ],
    },
    {
      id: 'worked',
      title: 'A four-step worked row',
      blocks: [
        Block.Paragraph({
          text: 'The tiny vocabulary in Figure 1 uses five tokens. SOS starts a sequence, EOS stops it, and ⿰, 氵 and 青 are ordinary IDS tokens [^s06d].',
        }),
        Block.Paragraph({
          text: 'At prefix [SOS] the logits are -3.0, -1.0, 4.2, 0.3 and 0.1. The token ⿰ has the top logit, and softmax gives it probability 0.96 [^s06d].',
        }),
        Block.Paragraph({
          text: 'The prefix changes at every step. After appending ⿰, the top score moves to 氵 at 3.8. After 氵, 青 leads at 4.0. After 青, EOS leads at 5.1 [^s06d].',
        }),
        Block.Paragraph({
          text: 'Those numbers are a worked example, not a measurement on course data. They show how one prefix selects the next row [^s06d].',
        }),
      ],
    },
    {
      id: 'prefix',
      title: 'The prefix selects the row',
      blocks: [
        Block.Paragraph({
          text: 'A recognizer conditions on the prefix it receives. Feed a different prefix and the next-token logits change. A decoder must therefore feed each chosen token back into the model [^s06a].',
        }),
        Block.Paragraph({
          text: "A teacher-forced forward pass scores many steps in one call. Each step row sees the reference prefix from the input, not the model's own earlier choices [^s06c].",
        }),
        Block.Paragraph({
          text: 'So independent argmax over a teacher-forced tensor is not yet a decoder. It never appends its chosen token, never stops at EOS, and never enforces max_length [^s06c] [^s06d].',
        }),
        Block.Paragraph({
          text: 'The first prefix token also selects a reading direction. The authors trained LitBTTR on IDS sequences in both directions. A prefix starting with sos_idx predicts from the front, and one starting with eos_idx predicts from the back [^s06e]. In the full decoder, the front run stops on eos_idx and the back run stops on sos_idx [^s06f].',
        }),
        Block.Aside({
          text: 'The Week 6 deliverable stays descriptive. Record the top tokens for each inspected crop, and leave full sequence decoding to Week 7.',
        }),
      ],
    },
    {
      id: 'handoff',
      title: 'From crops to a top-token report',
      blocks: [
        Block.Paragraph({
          text: 'The crop stage keeps every detector row traceable. Each record carries box_id, class ID, optional confidence, normalized box, pixel box, expanded crop box and crop path [^s06b].',
        }),
        Block.Paragraph({
          text: 'The crop is a centered square with side 1.2 times the longer box side. The exporter clips it to the page boundary, so edge crops can shrink or lose their square shape [^s06b].',
        }),
        Block.Paragraph({
          text: 'The provided checkpoint lives in shared storage and is read-only. Copy it to your team workspace and compare checksums before use. Point paths.recognizer_checkpoint at that private copy [^s06b].',
        }),
        Block.Paragraph({
          text: 'Run the forward adapter on the Chinese and Nôm crops, then on one page of the Week 4 handoff. Record the input, prefix, top-k tokens, logits and probabilities [^s06c].',
        }),
        Block.Paragraph({
          text: 'Write a JSONL top-token report with page_id, box_id and the candidate tokens you inspected. Treat these rows as observations of model behaviour, not an accuracy claim [^s06c].',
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
            'A five-token row has logits [0, 0, 2, 0, 0]. Compute the softmax probability of the top token. State the argmax index and explain why softmax leaves that index unchanged.',
            'A teacher-forced tensor holds four step rows for one crop. Give two reasons why taking argmax on each row at once does not produce a valid decoded sequence.',
            'The same recognizer runs with a prefix starting at sos_idx and with one starting at eos_idx. Which end of the IDS does each direction predict first? Which special token stops each direction?',
          ],
        }),
      ],
    },
  ],
  citations: [],
  footnotes: [
    {
      id: 's06a',
      text: 'Week 6 lab README, What is a logit?: at decoder step t the recognizer gives every vocabulary token an unnormalized logit. The adapter returns logits shaped [batch, step, vocabulary], softmax turns one row into probabilities, and argmax chooses the largest logit.',
    },
    {
      id: 's06b',
      text: 'Week 6 lab README, Starter kit and Crop-output contract. The recognition environment clones nom-ids at commit 64be114 and copies the shared checkpoint with matching hashes. Load vocab_ids.txt without reordering. Record box_id, class, confidence, boxes and crop path.',
    },
    {
      id: 's06c',
      text: 'Week 6 lab README, Guided work. Start with hand-crafted arrays, compute argmax and softmax by hand, and inspect Chinese and Nôm crops with recorded input and top-k tokens. Write a JSONL top-token report with page_id and box_id.',
    },
    {
      id: 's06d',
      text: 'Week 7 lab README, Step 1 Tiny decoding example. The vocabulary is [SOS, EOS, ⿰, 氵, 青] with token IDs 0 to 4, and Figure 1 uses its four worked logit rows.',
    },
    {
      id: 's06e',
      text: 'Week 6 lab README, Guided work step 6: run the forward adapter once with a prefix starting with eos_idx instead of sos_idx. LitBTTR reads IDS sequences in both directions, and the first token selects the direction.',
    },
    {
      id: 's06f',
      text: 'Week 7 lab README, Step 1 and Step 2: left-to-right greedy decoding stops when it selects eos_idx, while right-to-left decoding stops when it selects sos_idx.',
    },
  ],
  bibtex: '',
}
