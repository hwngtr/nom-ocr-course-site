import { Block, type Article } from './types'

export const detectionOne: Article = {
  slug: '03-rec-detection-1',
  title: 'REC · 03 Detection I: Boxes, Classes, and IoU',
  subtitle:
    'A detector answers one narrow question. Week 3 covers the data format, the IoU test, and the metrics that tell us whether the boxes match real characters.',
  abstract:
    'Week 3 turns a raw annotation sample into a YOLO training set. Teams convert pixel boxes to normalized rows, write Slurm jobs, and train YOLO11n on MTH1200. This report explains the single-class choice, the IoU matching rule, and the path from precision and recall to mAP50 and mAP50-95.',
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
    figureId: 'nom03-iou-boxes',
    description:
      'A ground-truth box and a shifted prediction box on a square stage. Two sliders move the prediction along x and y. A gauge and readout show the IoU value against the 0.50 match threshold. Intersection and union areas update with each shift.',
    caption:
      '**Figure 1 · IoU turns overlap into a match decision.** The green box marks ground truth and the red box marks a prediction. The shaded region is their intersection. At an IoU threshold of 0.50, a prediction is a true positive only when it matches an unmatched ground-truth box [^s03g]. Move the sliders to see the score cross the threshold.',
    band: 'page',
    radiusOntology: 'organic',
  },
  threadLabel:
    'Next up · adaptation. Week 4 fine-tunes the Week 3 checkpoint on Nakagawa and compares both detectors on one external NomNaOCR set.',
  sections: [
    {
      id: 'detector',
      title: 'One class answers where',
      blocks: [
        Block.Paragraph({
          text: 'The detector learns a single class called character [^s03a]. It answers where a character sits on the page. Recognition later answers which character occupies that crop.',
        }),
        Block.Paragraph({
          text: 'YOLO11n starts from COCO-pretrained weights. The course trains on MTH1200 and keeps MTH1000 as an untouched test set [^s03a]. This split is a teaching protocol for transfer, not the canonical MTHv2 research split [^s03b].',
        }),
        Block.Paragraph({
          text: 'One class keeps the task simple. The detector does not need to separate thousands of character identities. It only separates a glyph box from empty page.',
        }),
      ],
    },
    {
      id: 'dataset',
      title: 'Organize 24 pages first',
      blocks: [
        Block.Paragraph({
          text: 'The staged practice sample holds 24 raw MTH1200 pages [^s03c]. Each page has an image and a raw label file with pixel boxes. The manifest lists the pages, and each page must appear exactly once.',
        }),
        Block.Paragraph({
          text: 'Students choose the split: 18 training pages, 2 validation pages, and 4 test pages [^s03c]. The output follows the images and labels directory convention. A data.yaml file declares one class named character with ID 0.',
        }),
        Block.Paragraph({
          text: 'Keep the staged source intact. Copy only the image into the chosen split. Write converted labels beside the matching image with the same relative path and stem. The validator checks split counts, paired stems, class-0 rows, and data.yaml [^s03f].',
        }),
        Block.Paragraph({
          text: 'The shared full course view holds 1,080 training pages, 120 validation pages, and 1,000 test pages [^s03d]. Teams use that view for the required Slurm jobs, not the 24-page practice set. A small smoke job runs ten epochs on the practice set as a plumbing check, not an accuracy estimate [^s03l]. Training saves best.pt from MTH1200 validation and last.pt from the final epoch [^s03k].',
        }),
      ],
    },
    {
      id: 'boxes',
      title: 'Normalize pixel boxes',
      blocks: [
        Block.Paragraph({
          text: 'Raw labels store pixel corners. For an image of width $W$ and height $H$, the YOLO row uses four normalized values:',
        }),
        Block.Math({
          tex: 'x_c = \\frac{x_1 + x_2}{2W}, \\quad y_c = \\frac{y_1 + y_2}{2H}, \\quad w = \\frac{x_2 - x_1}{W}, \\quad h = \\frac{y_2 - y_1}{H}.',
          display: true,
        }),
        Block.Paragraph({
          text: 'The output row is class 0 followed by center x, center y, width, and height. Normalized values let the same box keep its meaning after a page is resized [^s03e].',
        }),
        Block.Paragraph({
          text: 'The lab works one example by hand on an 800 by 1000 pixel page [^s03e]. The box from (120, 200) to (280, 500) has center (200, 350) and size 160 by 300 pixels. Its YOLO row is 0 0.250000 0.350000 0.200000 0.300000.',
        }),
        Block.Callout({
          tone: 'Note',
          title: 'Keep the test set untouched',
          text: 'MTH1000 is the held-out test split. Never select a checkpoint or tune a hyperparameter from its metrics [^s03d]. Use MTH1200 validation for every model decision.',
        }),
      ],
    },
    {
      id: 'metrics',
      title: 'IoU decides a match',
      blocks: [
        Block.Paragraph({
          text: 'An evaluator sorts predictions by confidence. At an IoU threshold $\\tau$, a prediction is a true positive only when it matches one unmatched ground-truth box. The match must have IoU at least $\\tau$ [^s03g]. An unmatched prediction is a false positive, and an unmatched ground-truth box is a false negative.',
        }),
        Block.Paragraph({
          text: 'IoU divides the intersection area by the union area [^s03g].',
        }),
        Block.Math({
          tex: '\\operatorname{IoU}(P, G) = \\frac{\\operatorname{area}(P \\cap G)}{\\operatorname{area}(P) + \\operatorname{area}(G) - \\operatorname{area}(P \\cap G)}.',
          display: true,
        }),
        Block.Paragraph({
          text: 'Two 50 by 50 pixel boxes offset by 20 pixels share a 30 by 30 intersection [^s03h]. The intersection is 900 square pixels, each box is 2,500 square pixels, so the union is 4,100 square pixels. IoU is 900 divided by 4,100, or about 0.2195. That score fails a 0.50 threshold.',
        }),
        Block.Paragraph({
          text: 'A high confidence cutoff drops uncertain boxes and usually lowers recall. A low cutoff adds boxes and usually lowers precision. Teams report both curves, not a single cutoff.',
        }),
      ],
    },
    {
      id: 'ap',
      title: 'From precision and recall to mAP',
      blocks: [
        Block.Paragraph({
          text: 'At one confidence cutoff, precision and recall summarize the match counts [^s03i].',
        }),
        Block.Math({
          tex: 'P = \\frac{TP}{TP + FP}, \\qquad R = \\frac{TP}{TP + FN}.',
          display: true,
        }),
        Block.Paragraph({
          text: 'Average precision summarizes the whole precision-recall curve. The evaluator sorts predictions by confidence and records precision and recall after each box [^s03i]. Interpolated precision at recall $r$ is the highest precision at any recall $r\' \\ge r$.',
        }),
        Block.Math({
          tex: 'AP_{\\tau} = \\int_{0}^{1} p_{\\mathrm{interp}}(r, \\tau)\\, dr.',
          display: true,
        }),
        Block.Paragraph({
          text: 'This course has one class, so mAP50 is AP at an IoU threshold of 0.50. mAP50-95 averages AP across ten thresholds from 0.50 to 0.95 in steps of 0.05 [^s03i]. A high mAP50 with a lower mAP50-95 suggests the detector finds characters but places some boxes loosely.',
        }),
        Block.Paragraph({
          text: 'Recall matters most on dense pages. A missed character box cannot be recovered by the downstream recognizer [^s03i]. Precision still matters because extra boxes add work and false labels later.',
        }),
        Block.Figure({
          figureId: 'nom03-metric-pr',
          description:
            'Three bars for precision, recall, and F1 from three sliders named TP, FP, and FN. The counts default to 8, 2, and 3. Move any slider or use a frame to see the three scores respond.',
          caption:
            '**Figure 2 · Precision, recall, and F1 from worked counts.** Three sliders set true positives, false positives, and false negatives. Precision is $TP / (TP + FP)$, recall is $TP / (TP + FN)$, and F1 is $2TP / (2TP + FP + FN)$. The bars use worked counts, not measured detector results [^s03i].',
          band: 'outset',
          radiusOntology: 'container',
        }),
        Block.Paragraph({
          text: 'Week 3 evaluates untouched COCO weights and the trained checkpoint on MTH1000 with identical settings [^s03j]. Report both result files and interpret the change. Do not treat a target score as the goal of the exercise.',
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
            'A predicted box and a ground-truth box each cover 2,500 square pixels and share 900 square pixels. Compute IoU and decide whether the prediction is a true positive at a threshold of 0.50.',
            'Validation mAP50 reaches 0.92 while mAP50-95 stays at 0.61. What pattern do these two numbers describe, and name one likely cause.',
            'Why must a team never choose its final checkpoint from MTH1000 results? Name the split for model selection and the split for the final comparison.',
          ],
        }),
      ],
    },
  ],
  citations: [],
  footnotes: [
    {
      id: 's03a',
      text: 'Week 3 lab README, opening: the detector answers where a character is, recognition later answers which character, MTH1200 handles training and selection, and MTH1000 tests.',
    },
    {
      id: 's03b',
      text: 'Week 3 lab README, opening: the teaching protocol studies transfer to a different collection and is not the canonical MTHv2 research split.',
    },
    {
      id: 's03c',
      text: 'Week 3 lab README, section 2: the staged sample holds 24 raw MTH1200 pages, and students choose 18 training, 2 validation, and 4 test pages.',
    },
    {
      id: 's03d',
      text: 'Week 3 lab README, section 4: the shared view holds 1,080 MTH1200 training pages, 120 MTH1200 validation pages, and 1,000 MTH1000 test pages. MTH1000 is held out for testing only.',
    },
    {
      id: 's03e',
      text: 'Week 3 lab README, section 3: conversion maps pixel corners to normalized center, width, and height. An 800 by 1000 page gives the worked row.',
    },
    {
      id: 's03f',
      text: 'Week 3 lab README, section 3: normalized coordinates do not depend on page resolution. The validator checks split counts, paired stems, class-0 boxes, and data.yaml.',
    },
    {
      id: 's03g',
      text: 'Week 3 lab README, section 6: a prediction is a true positive only when it matches one previously unmatched box. The match needs IoU at least tau.',
    },
    {
      id: 's03h',
      text: 'Week 3 lab README, section 6: the worked pair (100,100,150,150) against (120,120,170,170) gives 900 / (2500 + 2500 - 900), about 0.2195.',
    },
    {
      id: 's03i',
      text: 'Week 3 lab README, section 6: precision is TP/(TP+FP), recall is TP/(TP+FN), mAP50 uses IoU 0.50, and mAP50-95 averages ten thresholds.',
    },
    {
      id: 's03j',
      text: 'Week 3 lab README, section 7: evaluate untouched COCO weights and the trained best.pt on MTH1000 with identical settings, then interpret the comparison.',
    },
    {
      id: 's03k',
      text: 'Week 3 lab README, section 5: best.pt comes from MTH1200 validation performance, while last.pt is the final epoch.',
    },
    {
      id: 's03l',
      text: 'Week 3 lab README, Smoke-job guide: the smoke job runs ten epochs at imgsz 640 as a plumbing check, not an accuracy estimate.',
    },
  ],
  bibtex: '',
}
