import { Block, type Article } from './types'

export const aboutNote: Article = {
  slug: 'about',
  title: 'About this reader',
  subtitle:
    'An unofficial interactive companion to the VGU WS 2026 Project Course, Confidence-Weighted Nôm OCR. Fifteen weeks, re-explained with figures drawn from scratch.',
  abstract:
    'This site is not a conversion of lecture slides. It is a second pass at the same material, written for students who need to build the pipeline. Each week opens with one interactive figure and closes with three questions for self-checking.',
  published: 'Dec 15, 2026',
  readMinutes: 4,
  badge: 'About',
  authors: [
    {
      name: 'Nôm OCR companion',
      affiliation: 'An unofficial student edition',
    },
  ],
  threadLabel: 'Not a lecture report. Read this first if you want the course map.',
  sections: [
    {
      id: 'what',
      title: 'What this is',
      blocks: [
        Block.Paragraph({
          text: 'The course is **Confidence-Weighted Nôm OCR**, a fifteen-week project course at VGU. Teams build a document-AI pipeline for historical Hán-Nôm pages. The system moves from character detection to radical-based IDS recognition, then to sequence alignment, confidence-weighted pseudo-labeling and robustness evaluation.',
        }),
        Block.Paragraph({
          text: 'The course has no instructor slide deck. Its teaching material lives in a course README, weekly lab handouts, notebooks and data contracts. This reader turns those handouts into one report per week. It keeps the week numbering and the pipeline order.',
        }),
        Block.Paragraph({
          text: 'The first eight reports carry the REC badge. They cover orientation, data foundations, detection, recognition and the midterm checkpoint. The last seven carry the ALIGN badge. They cover box-to-line assignment, two-level dynamic programming, confidence scoring, weighted training, metrics, robustness and the final review.',
        }),
        Block.Figure({
          figureId: 'about-course-map',
          description:
            'A grid of fifteen week cells with a slider. The active week is highlighted and three lines below name the week, its topic and its artifact.',
          caption:
            '**Figure 1 · The fifteen reports.** Every week in the course has one report. Use the stage filter on the index to see the REC half or the ALIGN half on its own.',
          band: 'outset',
          radiusOntology: 'container',
        }),
      ],
    },
    {
      id: 'provenance',
      title: 'What is mine, and what is not',
      blocks: [
        Block.Paragraph({
          text: 'The course README and weekly lab handouts belong to the instructor. This reader does not copy their wording, layout or figures. It rewrites each week as an argument and draws every canvas plate from scratch.',
        }),
        Block.Paragraph({
          text: 'Footnotes point to the source block behind a claim, such as **Week 10 lab README, tutorial step 3**. The lab handouts are not slide decks, so the footnotes name sections and steps instead of slide numbers.',
        }),
        Block.Paragraph({
          text: 'Graded alignment turns an IDS edit distance into a confidence $s_i \in [0,1]$. The binary baseline keeps a pair only when $b_i = 1$. Several figures use small worked numbers. Those numbers are teaching models, not measurements from the course datasets. The captions label them as worked examples. This reader does not report team results, private checkpoints or unverified accuracy claims.',
        }),
      ],
    },
    {
      id: 'how',
      title: 'How to read a report',
      blocks: [
        Block.Paragraph({
          text: 'Each report starts with one interactive hero figure that states its central claim. The sections then move from a concrete page or number to the intuition behind it. They show the key equation, then a sandbox to test the idea. The closing **Check yourself** section has three questions written for this reader.',
        }),
        Block.Paragraph({
          text: 'Figures are interactive canvases, not videos. Drag a slider or pick a story frame and the geometry redraws at once. Story frames keep the same controls in sync, so you can step back to free play at any time.',
        }),
        Block.Callout({
          tone: 'Note',
          title: 'Scope',
          text: 'This is an unofficial study aid. The instructor does not endorse it. If the lab handout and this reader disagree, the handout wins.',
        }),
      ],
    },
  ],
  citations: [],
  footnotes: [],
  bibtex: '',
}
