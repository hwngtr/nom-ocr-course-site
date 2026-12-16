import { Block, type Article } from './types'

export const pseudoLabeling: Article = {
  slug: '12-label-training',
  title: 'ALIGN · 12 Pseudo-Labeling I: Weighted Training',
  subtitle:
    'A confident pseudo-label should count more than a weak one. Week 12 puts the score from Week 11 inside the training loss and closes the loop with re-inference.',
  abstract:
    'Week 12 wires the confidence score into fine-tuning. The loss multiplies each per-box loss by its aligned score, so weak labels pull the gradient less. You test the arithmetic on a five-example synthetic mini-batch, then run one recognize, align, weight and fine-tune iteration on your subset. You log CER and labeled coverage before and after. The reader shows the weighted loss on four worked boxes and the five steps of the loop.',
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
    figureId: 'nom12-weighted-loss',
    description:
      'Four worked boxes carry a per-box loss and a confidence score. Two sliders change the confidence of boxes A and C. Each row shows the score, the per-box loss and the weighted contribution as a bar. Two summary bars compare the weighted total with the unweighted total.',
    caption:
      '**Figure 1 · Each box pulls the loss by its confidence.** Four worked boxes carry a per-box loss and a confidence $s_i$. Move the two sliders to change the confidences of boxes A and C. The fill shows the weighted contribution $s_i$ times the per-box loss, and the bottom bars compare the weighted total with the unweighted total [^s12a].',
    band: 'page',
    radiusOntology: 'organic',
  },
  threadLabel:
    'Reading order · uses the Week 11 scores. The next report builds a human-verified holdout to judge the retrained model.',
  sections: [
    {
      id: 'problem',
      title: 'Scores must reach the gradient',
      blocks: [
        Block.Paragraph({
          text: 'Week 11 gives each aligned pair a score between 0 and 1. A training script can ignore that score. The starter skeleton for Week 12 loads data and saves checkpoints, but its loss is a stub [^s12a].',
        }),
        Block.Paragraph({
          text: 'A plain loss treats every pseudo-label as equally true. A pair with score 0.95 and a pair with score 0.20 push the weights by the same amount. The noisy pair can steer the update as hard as the clean one.',
        }),
        Block.Paragraph({
          text: 'The weighted loss removes that tie. Each box keeps its own loss, and the aligned score multiplies it:',
        }),
        Block.Math({
          tex: '\\mathcal{L} = \\sum_i s_i \\cdot \\ell_i.',
          display: true,
        }),
        Block.Paragraph({
          text: 'Here $s_i$ is the confidence of box $i$ and $\\ell_i$ is the per-box loss from the recognizer on that box. A score of 0 switches the box off. A score of 1 gives the box its full loss [^s12a].',
        }),
      ],
    },
    {
      id: 'loss',
      title: 'What the weight does',
      blocks: [
        Block.Paragraph({
          text: 'The weighted loss equals the unweighted sum when every score is 1. Lower scores shrink the total and the gradient that flows from each box. The ranking of boxes by loss can stay the same while their influence changes.',
        }),
        Block.Paragraph({
          text: 'The gradient with respect to the box loss also carries $s_i$. A confident box with a large error produces a large update. A weak box with the same error produces a smaller update [^s12a].',
        }),
        Block.Callout({
          tone: 'Note',
          title: 'A weight, not a filter',
          text: 'The graded loss keeps every aligned box and scales its contribution by $s_i$. A hard threshold throws weak boxes away before training. The weighted form still records those boxes and lets the score control their pull.',
        }),
        Block.Paragraph({
          text: 'Keep the unweighted total in your logs as a reference. It tells you whether a drop in weighted loss comes from better predictions or from lower scores on the same boxes.',
        }),
        Block.Paragraph({
          text: 'Recompute the scores after each new alignment. A fixed weight table from an old prediction pass can drift away from the current model.',
        }),
      ],
    },
    {
      id: 'toy',
      title: 'Verify on a five-example mini-batch',
      blocks: [
        Block.Paragraph({
          text: 'The lab starts with a synthetic mini-batch of 5 examples and hand-picked scores [^s12c]. These numbers are a worked test, not a result from the course dataset.',
        }),
        Block.Paragraph({
          text: 'Choose five boxes with scores 0.90, 0.50, 0.25, 1.00 and 0.00. Give their per-box losses as 2.0, 1.0, 4.0, 0.5 and 3.0.',
        }),
        Block.List({
          ordered: false,
          items: [
            'Box 1: $0.90 \\times 2.0 = 1.80$.',
            'Box 2: $0.50 \\times 1.0 = 0.50$.',
            'Box 3: $0.25 \\times 4.0 = 1.00$.',
            'Box 4: $1.00 \\times 0.5 = 0.50$.',
            'Box 5: $0.00 \\times 3.0 = 0.00$.',
          ],
        }),
        Block.Paragraph({
          text: 'Add the contributions to form a weighted loss of $3.80$. The unweighted losses add to $10.50$. The zero-score box contributes nothing even though its loss is the second largest in the batch.',
        }),
        Block.Paragraph({
          text: 'Compute that total by hand before you call the loss function. Then compare the program output with your number. The lab treats this check as the gate before real fine-tuning [^s12c].',
        }),
      ],
    },
    {
      id: 'loop',
      title: 'Close the loop with re-inference',
      blocks: [
        Block.Paragraph({
          text: 'One iteration runs a full cycle over the subset. Recognition predicts an IDS string for each box. Alignment matches those boxes to line characters. Weighting computes a score for each aligned pair. Fine-tuning updates the recognizer with the weighted loss.',
        }),
        Block.Figure({
          figureId: 'nom12-loop',
          description:
            'A five-stage loop diagram with a step slider. The stages are Recognize, Align, Weight, Fine-tune and Re-infer. Three detail lines below the grid describe the active step. Story frames jump to recognition, weighting and re-inference.',
          caption:
            '**Figure 2 · The self-training loop has five steps.** Recognition, alignment, weighting and fine-tuning form one pass. Re-inference closes the loop and feeds the next pass with fresh predictions. Step through the loop to see what each stage consumes and what it logs [^s12b].',
          band: 'outset',
          radiusOntology: 'container',
        }),
        Block.Paragraph({
          text: 'Re-inference makes the loop a cycle. Run the updated recognizer on the same boxes. Alignment can then change, because the predicted strings changed. Scores follow from the new alignment, so the next pass trains on fresher labels [^s12b].',
        }),
        Block.Callout({
          tone: 'Caution',
          title: 'Self-training can amplify mistakes',
          text: 'A wrong prediction with a high score can enter the training set with a large weight. The next pass may repeat that same mistake with more confidence. Inspect high-weight, high-loss boxes between iterations [^s12e].',
        }),
      ],
    },
    {
      id: 'logs',
      title: 'Log CER and labeled coverage',
      blocks: [
        Block.Paragraph({
          text: 'Measure two numbers before and after the iteration. CER records character errors on the evaluation text. Labeled coverage records the share of boxes that receive a usable label under your acceptance rule [^s12d].',
        }),
        Block.Paragraph({
          text: 'Write down the rule you use for coverage. For example, count aligned boxes with $s_i \\ge 0.50$ and divide by all detected boxes. A different threshold changes the coverage number, so report the threshold with it.',
        }),
        Block.Paragraph({
          text: 'Read both numbers together. A CER drop with falling coverage can mean the model dropped its hardest boxes. A coverage rise with flat CER can mean the new labels add volume without better recognition.',
        }),
        Block.Paragraph({
          text: 'The lab asks for one real iteration on the team subset [^s12b]. The synthetic mini-batch checks your loss function. The before-and-after logs show how the loop behaves on real pages.',
        }),
        Block.Paragraph({
          text: 'Do not treat the training labels as a test set. Week 13 builds a small human-verified holdout. That holdout measures the model on labels that self-training did not create [^s12f].',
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
            'Five boxes have scores 0.8, 0.4, 0.0, 1.0 and 0.5 with per-box losses 1.0, 2.0, 5.0, 0.5 and 2.0. Compute the weighted loss and the unweighted total.',
            'A box has a large per-box loss but confidence 0.10. Explain what the weighted loss does to its gradient and why the score might be low.',
            'Suppose one iteration lowers CER from 0.30 to 0.24 while labeled coverage falls from 0.60 to 0.45. Give two explanations and name one extra log you would inspect.',
          ],
        }),
      ],
    },
  ],
  citations: [],
  footnotes: [
    {
      id: 's12a',
      text: 'Week 12 lab README, "You implement": a confidence-weighted loss loss = sum(s_i * per_box_loss_i) and the retrain / re-infer / re-align iteration loop. The starter skeleton supplies data loading and checkpointing with a stub loss.',
    },
    {
      id: 's12b',
      text: 'Week 12 lab README, "Goals" and tutorial steps 3–4. Wire the weighted loss into the fine-tuning skeleton (recognize → align → weight → fine-tune). Run one real iteration on the team subset.',
    },
    {
      id: 's12c',
      text: 'Week 12 lab README, "Small experiment" and tutorial steps 1–2. On a 5-example synthetic mini-batch with hand-picked s_i values, compute the expected weighted loss by hand. Test that the code matches before real fine-tuning.',
    },
    {
      id: 's12d',
      text: 'Week 12 lab README, tutorial step 5 and tasks: log CER and labeled coverage before and after the iteration.',
    },
    {
      id: 's12e',
      text: 'Course reading guide, "Days 11–12" exercise and final synthesis checklist: explain how self-training can amplify detector or recognizer errors.',
    },
    {
      id: 's12f',
      text: 'Week 13 lab README, "Goals" and tutorial step 4: use the annotation review app to build a small human-verified holdout and evaluate on it.',
    },
  ],
  bibtex: '',
}
