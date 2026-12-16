import { Block, type Article } from './types'

export const recognitionIds: Article = {
  slug: '05-rec-ids',
  title: 'REC · 05 Recognition I: Characters as IDS Trees',
  subtitle:
    'A Unicode label treats every character as one symbol. IDS opens that symbol into an operator and its components, so rare glyphs can share structure with common ones.',
  abstract:
    'Week 5 moves from detector boxes to character structure. You learn how a prefix IDS states which parts sit where, how recursive expansion produces recognizer tokens, and how the five reference characters behave. You also audit IDS coverage across the corpus and export one page of unlabeled crops. The reader adds a tree for five characters and a crop window that clips at the page edge.',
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
    figureId: 'nom05-ids-tree',
    description:
      'Five characters from the guided notebook are available as radio choices. For the selected character the figure draws the IDS tree with the operator at the root and two component leaves. Below the tree it shows the direct IDS string and the expanded token sequence as separate chips. A readout gives the token count.',
    caption:
      '**Figure 1 · Five IDS trees.** Direct IDS and expanded tokens agree for 休好字明林 because every component is terminal. Pick a character to read the operator at the root and its two parts. A different character can expand deeper, as 森 does when it becomes ⿱木⿰木木 [^s05a] [^s05b].',
    band: 'page',
    radiusOntology: 'organic',
  },
  threadLabel:
    'Reading order · follows the detector. The next report inspects the logit rows that a recognizer produces for these IDS tokens.',
  sections: [
    {
      id: 'structure',
      title: 'A label cannot hold structure',
      blocks: [
        Block.Paragraph({
          text: 'A detector gives each crop a box and nothing else. The recognizer must turn that crop into a sequence of tokens that names the character. A plain Unicode label asks the model to learn one atomic class per character [^s05a].',
        }),
        Block.Paragraph({
          text: 'That design struggles with rare Nôm characters. Many classes have few training crops, and each class shares nothing with its neighbours. An IDS describes a character as parts and spatial relations instead [^s05c].',
        }),
        Block.Paragraph({
          text: "Morioka's CHISE work motivates this view. A coded character set lists members but hides their internal structure. IDS exposes that structure so related characters share tokens [^s05e].",
        }),
        Block.Paragraph({
          text: 'Zhang et al. make the same point for printed Chinese recognition. Shared radical tokens help a model handle classes with little training data [^s05f].',
        }),
        Block.Aside({
          text: 'This week works at the text level. You do not segment radicals in the image, and the course supplies no radical boxes.',
        }),
      ],
    },
    {
      id: 'prefix',
      title: 'Operators come first',
      blocks: [
        Block.Paragraph({
          text: 'An IDS is a prefix expression. The first symbol is an Ideographic Description Character, and the symbols after it are its operands [^s05a].',
        }),
        Block.Paragraph({
          text: 'Binary operators include ⿰ for left and right, ⿱ for above and below, ⿴ for surround, and ⿻ for overlap. Ternary operators ⿲ and ⿳ take three operands.',
        }),
        Block.Paragraph({
          text: '明 shows the pattern. Its direct IDS is ⿰日月, which places 日 on the left and 月 on the right [^s05a].',
        }),
        Block.Paragraph({
          text: 'Expansion applies the same rule to children. Define the expanded form of a character as follows:',
        }),
        Block.Math({
          tex: '\\operatorname{expand}(c)=c\\ \\text{if } c \\text{ is terminal},\\qquad \\operatorname{expand}(c)=o\\,\\operatorname{expand}(c_1)\\cdots\\operatorname{expand}(c_k)\\ \\text{if } \\operatorname{direct}(c)=o\\,c_1\\cdots c_k.',
          display: true,
        }),
        Block.Paragraph({
          text: 'Terminal components stop the recursion. A nested character such as 森 expands from ⿱木林 to ⿱木⿰木木. The expanded IDS is the sequence format that the recognizer uses as ground truth [^s05b].',
        }),
      ],
    },
    {
      id: 'five',
      title: 'Five characters to check by hand',
      blocks: [
        Block.Paragraph({
          text: 'The guided notebook asks for exact conversions of five Chinese characters. They are 休, 好, 字, 明 and 林. The converter returns one expanded sequence per Unicode code point, not one flat line string [^s05b].',
        }),
        Block.Paragraph({
          text: 'All five have two terminal parts. 休 is ⿰亻木, 好 is ⿰女子, and 字 is ⿱宀子. 明 is ⿰日月, and 林 is ⿰木木. Expansion changes nothing here, so direct and expanded forms match [^s05a] [^s05b].',
        }),
        Block.Paragraph({
          text: 'That match is the point of the exercise. A match shows that the converter stops when children are terminal. A bug that drops the operator or reorders operands still fails the test [^s05b].',
        }),
        Block.Paragraph({
          text: 'Save the five results as a reference test in your team repository. Reuse the provided text_to_ids converter rather than rewriting its dictionary rules. Its structured output keeps character boundaries and adds a zi.tools link for each character [^s05b].',
        }),
      ],
    },
    {
      id: 'crops',
      title: 'Crops stay inside the page',
      blocks: [
        Block.Paragraph({
          text: 'After the converter works, the same page moves toward recognition. Run your Week 3 or Week 4 detector on one selected page and export one crop per box [^s05d].',
        }),
        Block.Paragraph({
          text: 'The crop contract is simple. Center a square on each detector box, use scale 1.2 times the longer box side, and clip it to the page [^s05d].',
        }),
        Block.Paragraph({
          text: 'A box near the edge can lose part of that nominal square. The exported crop then becomes smaller or non-square. The manifest records the box and the final crop coordinates [^s05d].',
        }),
        Block.Figure({
          figureId: 'nom05-crop-window',
          description:
            'A worked page rectangle holds one solid detector box and a centered accent crop square. A slider moves the crop scale from 1.0 to 1.6. The kept crop clips to the page edge, and a dashed red outline shows the part that falls beyond the page.',
          caption:
            '**Figure 2 · A crop window at the page edge.** The outlined box marks one detector box on a worked page. The accent square is the centered crop at the chosen scale. At scale 1.2 it adds context. At scale 1.6 it reaches past the page edge, and the exporter cuts the dashed red part. The manifest keeps both the normalized box and the final crop coordinates [^s05d].',
          band: 'outset',
          radiusOntology: 'container',
        }),
        Block.Paragraph({
          text: 'The exporter writes both an RGB PNG and a manifest record. Record the box_id, normalized box, pixel box, final crop coordinates and confidence when available [^s05d].',
        }),
        Block.Paragraph({
          text: "Do not attach a character label to a crop here. Line labels do not identify a box's character, and sorting boxes by position breaks after a missed or merged detection [^s05d]. Alignment arrives in Week 9.",
        }),
      ],
    },
    {
      id: 'coverage',
      title: 'Audit coverage and reverse lookup',
      blocks: [
        Block.Paragraph({
          text: 'Two bundled files anchor the vocabulary. ids_exp.txt maps each character to its expanded IDS, and vocab_ids.txt fixes the token order. Keep that order unchanged because the checkpoint depends on it [^s05c].',
        }),
        Block.Paragraph({
          text: 'The audit scans every line label in the read-only NomNaOCR corpus. It reports overall coverage and the ten most common missing characters. Each missing character comes with one image path and one label path [^s05d].',
        }),
        Block.Paragraph({
          text: 'Coverage measures the share of text positions that can receive an IDS target:',
        }),
        Block.Math({
          tex: '\\operatorname{coverage} = \\frac{\\text{covered positions}}{\\text{all text positions}} \\times 100\\%.',
          display: true,
        }),
        Block.Paragraph({
          text: 'Each missing count shows where an automated label cannot form yet. A missing character is not a converter bug. It marks a gap between the corpus and the current vocabulary [^s05d].',
        }),
        Block.Paragraph({
          text: 'The reverse lookup needs care. One expanded IDS can map to several Unicode characters. Store a list of candidates per IDS so no possibility disappears [^s05c].',
        }),
        Block.Paragraph({
          text: 'Manual checks with zi.tools add evidence. The site may show a direct IDS or a glyph variant that differs from the bundled file. Record the difference and keep zi.tools as a manual reference [^s05b].',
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
            'Write the direct and expanded IDS for 林. Explain why the two strings match, then give one nested character whose expanded form is longer.',
            'A 60-pixel-wide box has its right edge 20 pixels from the right page edge. At scale 1.2 the centered square has half-width 36 pixels. How many pixels of the crop cross the page edge, and how wide is the saved crop?',
            'One expanded IDS maps to three Unicode candidates. Explain why a dictionary from IDS to one character loses information, and describe what your lookup should return instead.',
          ],
        }),
      ],
    },
  ],
  citations: [],
  footnotes: [
    {
      id: 's05a',
      text: 'Week 5 lab README, section 1: an IDS is a prefix expression. An Ideographic Description Character comes first, and its operands follow it. 明 has direct IDS ⿰日月, and the section lists binary and ternary operators.',
    },
    {
      id: 's05b',
      text: 'Week 5 lab README, sections 1 and 3: expanded IDS recursively replaces decomposable components and serves as the recognizer ground truth. The guided notebook checks direct versus expanded IDS and the five expected conversions for 休好字明林.',
    },
    {
      id: 's05c',
      text: 'Week 5 lab README, Ground-truth resources: ids_exp.txt maps one character to its recursively expanded IDS, and vocab_ids.txt gives the checkpoint-sensitive token order. The reverse lookup should keep a list of candidates per IDS.',
    },
    {
      id: 's05d',
      text: 'Week 5 lab README, sections 4 and 5: the audit scans every NomNaOCR line label and reports coverage plus the ten most common missing characters. The crop exporter scales each square by 1.2 inside the page and records the box, crop coordinates and optional confidence.',
    },
    {
      id: 's05e',
      text: 'Course README, Week 5 reading: Morioka, CHISE: Character Processing Based on Character Ontology (2008). The chapter covers character ontology and the limits of coded character sets for historical ideographs.',
    },
    {
      id: 's05f',
      text: 'Course README, Week 5 reading: Zhang et al., Radical analysis network for zero-shot learning in printed Chinese character recognition (2018). The paper uses shared structural tokens to recognize classes beyond atomic labels.',
    },
  ],
  bibtex: '',
}
