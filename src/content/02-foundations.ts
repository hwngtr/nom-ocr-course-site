import { Block, type Article } from './types'

export const foundations: Article = {
  slug: '02-rec-foundations',
  title: 'REC · 02 Foundations: Supervision, EDA, and Edit Distance',
  subtitle:
    'The course starts with two records of the same page. This report explains what each record lacks and how four string distances expose OCR-style errors.',
  abstract:
    'Week 2 frames the problem behind the whole pipeline. Teams compare two papers, audit the five-page sample, and explain how line text becomes character-level pseudo ground truth. The report then works through four edit distances on short Nôm strings. It separates measured dataset facts from worked examples.',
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
    figureId: 'nom02-edit-matrix',
    description:
      'A filled Levenshtein table for a worked string pair. Two sliders choose the pair and the substitution cost. The table highlights the optimal backtracking path and prints the count of substitutions, insertions, and deletions below. Cells update immediately when either slider moves.',
    caption:
      '**Figure 1 · Edit distance fills a table cell by cell.** Rows spell the predicted string and columns spell the reference string. Each cell holds the cheapest cost for the two prefixes. The highlighted path backtracks from the bottom-right corner to the top-left corner. Move the pair and cost sliders to see how the optimal script changes [^s02i].',
    band: 'page',
    radiusOntology: 'organic',
  },
  threadLabel:
    'Next up · detection. Week 2 measures string errors, and Week 3 trains the detector that proposes the boxes.',
  sections: [
    {
      id: 'two-papers',
      title: 'Two papers, one gap',
      blocks: [
        Block.Paragraph({
          text: 'Week 2 assigns two papers with different jobs [^s02a]. Dang et al. introduce the NomNaOCR dataset in 2022. Nguyen et al. describe an automated annotation method for historical Nôm documents in 2026.',
        }),
        Block.Paragraph({
          text: 'Read them as a pair. The dataset paper records what the corpus contains. The method paper explains how to create the character-level labels that the corpus lacks.',
        }),
        Block.Paragraph({
          text: 'Four questions structure the comparison [^s02b]. What supervision does NomNaOCR offer? Why is character-level annotation missing? What output does the annotation method build? Which result will the team reproduce? Short answers to all four belong in the notebook.',
        }),
      ],
    },
    {
      id: 'pipeline',
      title: 'From line text to weighted labels',
      blocks: [
        Block.Paragraph({
          text: 'The pipeline story has six steps [^s02c]. A page image goes to character-position detection. Boxes are grouped into lines in reading order. Recognition and alignment compare each box with the line transcription. Confidence filtering keeps or drops each proposed pair. The result is a character box with an identity.',
        }),
        Block.Paragraph({
          text: 'The lab calls this output character-level pseudo ground truth [^s02d]. Week 2 explains the sequence but does not implement it. Later weeks build each stage in turn.',
        }),
        Block.Callout({
          tone: 'Note',
          title: 'What the boxes tell you',
          text: 'The supplied detection labels come from a pretrained detector [^s02e]. They show likely box positions, not verified ground truth. They also carry no character identities. A box list and a line string are two different records, and list order does not link them.',
        }),
      ],
    },
    {
      id: 'audit',
      title: 'Audit the sample before modeling',
      blocks: [
        Block.Paragraph({
          text: 'The notebook reads the five persistent page triplets you prepared in Week 1 [^s02f]. It checks for the sample manifest under the lab workspace first. If the manifest is missing, the Week 1 preparation job did not finish.',
        }),
        Block.Paragraph({
          text: 'Three automated checks run before any overlay [^s02g]. Triplet completeness catches a page with an image but no matching label file. Label validity catches a malformed polygon or box row. The box and text count gap flags lines where detection and transcription disagree in length.',
        }),
        Block.Paragraph({
          text: 'Each check prevents a specific downstream failure [^s02h]. A missing label would leave an image unusable for training or evaluation. An invalid coordinate would corrupt the target box. A count gap points to a detection or transcription error that alignment must handle later.',
        }),
        Block.Paragraph({
          text: 'Visual inspection covers more than file checks [^s02j]. On all five pages, check image quality, layout, reading order, line labels and detector reference boxes. Record damage, unusual layouts and transcription conventions. Those notes explain later errors that automated checks cannot see.',
        }),
      ],
    },
    {
      id: 'distances',
      title: 'Four ways to count string edits',
      blocks: [
        Block.Paragraph({
          text: 'The lab asks for four edit-distance methods [^s02i]. Hamming distance counts positions where two equal-length strings differ. Levenshtein distance allows substitution, insertion, and deletion. The optimal string alignment distance, or OSA, also allows one adjacent swap. Longest common subsequence, or LCS, measures shared length instead of edit count.',
        }),
        Block.Paragraph({
          text: 'Levenshtein distance fills a table with one row per source character and one column per target character. The recurrence takes the minimum of three candidates:',
        }),
        Block.Math({
          tex: 'D[i][j] = \\min\\{D[i-1][j] + 1, D[i][j-1] + 1, D[i-1][j-1] + c_{ij}\\}.',
          display: true,
        }),
        Block.Paragraph({
          text: 'Here $c_{ij}$ is zero for a matching pair and one for a mismatch under unit substitution cost.',
        }),
        Block.Paragraph({
          text: 'The hero table above shows the filled matrix for four worked pairs. Move the pair slider to change the strings. Move the cost slider to set a substitution cost up to two. The highlighted path backtracks from the last cell to the corner and gives one cheapest edit script.',
        }),
        Block.Paragraph({
          text: 'The same table supports a normalized similarity for later weeks. For predicted string $p$ and reference string $g$, one common form is:',
        }),
        Block.Math({
          tex: 's = 1 - \\frac{\\operatorname{ED}(p, g)}{\\max(|p|, |g|)}.',
          display: true,
        }),
        Block.Paragraph({
          text: 'A value near one means the strings need few edits. A value near zero means they share little. A binary baseline keeps only exact matches, while this graded score keeps partial matches.',
        }),
      ],
    },
    {
      id: 'scores',
      title: 'Reading four scores together',
      blocks: [
        Block.Paragraph({
          text: 'The second figure uses one worked pair of length four, nước and nưcớ. The pair is an illustrative example, not a dataset measurement. The second string swaps the last two characters of the first.',
        }),
        Block.Figure({
          figureId: 'nom02-four-distances',
          description:
            'Four bars on one worked pair: Hamming, Levenshtein, OSA, and LCS. A slider switches among three pairs. Notes under each bar state what that score counts.',
          caption:
            '**Figure 2 · Four scores on one worked pair.** The pair nước and nưcớ is illustrative, not a dataset result. Hamming and Levenshtein both report 2, OSA reports 1 for the adjacent swap, and LCS reports 3 shared characters. LCS is a similarity, so larger values mean more overlap [^s02k].',
          band: 'outset',
          radiusOntology: 'container',
        }),
        Block.Paragraph({
          text: 'For this pair, Hamming reports 2 and Levenshtein reports 2. OSA reports 1 because it counts the adjacent swap as one edit. LCS reports 3 shared characters. LCS is a similarity, so larger values mean more overlap.',
        }),
        Block.Paragraph({
          text: 'The gap between Hamming and Levenshtein grows when characters shift. A shifted glyph can move many positions and break several aligned pairs. Levenshtein recovers that pattern with a deletion and an insertion, while Hamming counts each mismatched column.',
        }),
        Block.Paragraph({
          text: 'OSA fits adjacent transpositions, which are common in OCR and typing. LCS relates to an insertion-and-deletion-only distance through $|a| + |b| - 2\\,\\operatorname{LCS}(a,b)$. For the worked pair, that expression gives $4 + 4 - 2 \\times 3 = 2$.',
        }),
        Block.Paragraph({
          text: 'Choose the distance to match the error. Report the raw score, the strings compared, and the cost rule. That practice keeps a distance result reproducible. The Week 2 deliverable is an executed notebook with a problem statement, a reproduction target, and the pseudo-ground-truth explanation [^s02l].',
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
            'A predicted string has 5 characters and the reference string has 4. The Levenshtein distance is 2. Compute the normalized similarity. Would a binary exact-match baseline keep this pair?',
            'Why does Hamming distance fail on two strings of different lengths? Name one distance that handles the length gap and describe the error it models.',
            'A page triplet has an image and a line label file but no detection label file. Which audit check fails, and what downstream failure does that check prevent?',
          ],
        }),
      ],
    },
  ],
  citations: [],
  footnotes: [
    {
      id: 's02a',
      text: 'Week 2 lab README, section 1: the reading list names Dang et al. (NomNaOCR, RIVF 2022) and Nguyen et al. (ICDAR 2026).',
    },
    {
      id: 's02b',
      text: 'Week 2 lab README, section 1: the problem-clarification questions ask what supervision NomNaOCR provides and what result the team will compare.',
    },
    {
      id: 's02c',
      text: 'Week 2 lab README, section 1, Pipeline story: detection, grouping into lines, recognition and alignment, then confidence filtering produce pseudo ground truth.',
    },
    {
      id: 's02d',
      text: 'Week 2 lab README, Week 2 checklist: understand the full line-level-to-character-level pipeline and do not implement it this week.',
    },
    {
      id: 's02e',
      text: 'Week 2 lab README, section 1: supplied detection labels are pretrained-detector reference output, not verified ground truth or character identities.',
    },
    {
      id: 's02f',
      text: 'Week 2 lab README, section 2: the notebook reuses the five persistent page triplets from Week 1 and checks the sample manifest.',
    },
    {
      id: 's02g',
      text: 'Week 2 lab README, section 3: the notebook checks triplet completeness, label validity, and box/text count gaps, then inspects five overlays.',
    },
    {
      id: 's02h',
      text: 'Week 2 lab README, section 4: teams explain the downstream consequence of each check and which pipeline failure each edit-distance example models.',
    },
    {
      id: 's02i',
      text: 'Week 2 lab README, Week 2 checklist: implement and sanity-check the four required edit-distance methods and interpret OCR-style transcription errors with them.',
    },
    {
      id: 's02j',
      text: 'Course README, Week 2 tasks: audit page quality, layout, reading order, line labels, and pretrained-detector reference boxes on all five Week 1 pages.',
    },
    {
      id: 's02k',
      text: 'Week 2 lab README, section 4: teams explain which pipeline failure each edit-distance example models.',
    },
    {
      id: 's02l',
      text: 'Course README, Week 2 deliverable: an executed readiness and edit-distance notebook with a problem statement, reproduction target, and pseudo-ground-truth explanation.',
    },
  ],
  bibtex: '',
}
