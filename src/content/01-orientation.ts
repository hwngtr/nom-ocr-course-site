import { Block, type Article } from './types'

export const orientation: Article = {
  slug: '01-rec-orientation',
  title: 'REC · 01 Orientation: From Pages to Pseudo-Labels',
  subtitle:
    'The course starts with a gap. Each page has line transcriptions and character boxes. Nothing yet says which character sits in which box.',
  abstract:
    'Week 1 sets the workspace and the central question. You learn why character-level supervision is missing. You also see which files must agree for a page to be usable, and how the pipeline turns line text into character-level pseudo ground truth. The reader adds a map of the eight stages and a close look at the two annotation levels.',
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
    figureId: 'nom01-pipeline-overview',
    description:
      'An eight-stage pipeline map with a slider. The active stage is highlighted, and three lines below describe its job. The stages run from Page through Detect, IDS, Decode, Align, Score, Train and Evaluate. Move the slider or use the story frames to follow one page through the system.',
    caption:
      '**Figure 1 · The whole course in one pipeline.** Every later week owns one stage of this map. Detection supplies boxes without identities. Recognition turns each crop into an IDS sequence. Alignment and confidence turn a line transcription into weighted character labels. Move the slider to inspect any stage [^s01].',
    band: 'page',
    radiusOntology: 'organic',
  },
  threadLabel: 'Reading order · starts here. The next report explains why the supervision gap exists and how edit distance measures it.',
  sections: [
    {
      id: 'gap',
      title: 'The gap on the page',
      blocks: [
        Block.Paragraph({
          text: 'A scanned Hán-Nôm page comes with two useful records. One record draws a polygon around each text line and gives the transcription of that line. The other record places a box around each character position. The boxes do not say which character they contain [^s02].',
        }),
        Block.Paragraph({
          text: 'That missing identity is the problem the course solves. A line transcription is a string of characters in reading order. A box list is an unordered set of positions. Nothing in either record states the pairing between them.',
        }),
        Block.Paragraph({
          text: 'The obvious shortcut is to sort the boxes and pair them with the line text in order. That shortcut fails on real pages. A detector can miss a character, merge two neighbours, split one glyph, or emit a spurious box. One missing box shifts every later pairing [^s03].',
        }),
        Block.Callout({
          tone: 'Caution',
          title: 'Do not zip boxes with text',
          text: 'A line string and a box list are not parallel arrays. Pairing them by position creates confident but wrong labels. The alignment stage exists to recover correspondence from content, not from list order.',
        }),
        Block.Aside({
          text: 'The supplied detection labels in the sample are pretrained-detector reference output. They help you inspect likely boxes. They are not verified ground truth and they carry no character identities.',
        }),
      ],
    },
    {
      id: 'levels',
      title: 'Two annotation levels',
      blocks: [
        Block.Paragraph({
          text: 'The durable Week 1 sample holds five page triplets. Each triplet has an image, a line label file and a detection label file at matching relative paths [^s01]. The manifest records every path and checksum, so a later job can prove which sample it used.',
        }),
        Block.Paragraph({
          text: 'Line labels carry quadrilaterals and transcriptions. They tell you what a line says and roughly where it sits. Detection labels carry normalized character boxes. They tell you where a glyph may be, but they do not name it [^s02].',
        }),
        Block.Figure({
          figureId: 'nom01-two-annotations',
          description:
            'A schematic page with two dashed green line polygons holding six solid character boxes. A radio switches between both layers, line labels only, and box labels only.',
          caption:
            '**Figure 2 · Two layers, no link.** Green dashed rectangles stand for line polygons with transcriptions. Solid rectangles stand for character boxes without identities. The gap between the two layers is what sequence alignment fills later.',
          band: 'outset',
          radiusOntology: 'container',
        }),
        Block.Paragraph({
          text: 'The pipeline story in Week 2 makes the gap explicit. Line text plus detector boxes become pseudo ground truth only after grouping, recognition, alignment and confidence filtering. The next weeks implement one piece of that story at a time [^s06].',
        }),
      ],
    },
    {
      id: 'stages',
      title: 'The pipeline in eight stages',
      blocks: [
        Block.Paragraph({
          text: 'The full system has a clean division of labour. Detection answers where a glyph is. Recognition answers which structure the glyph has. Alignment decides which box matches which character in the line text. Confidence records how much that match should count.',
        }),
        Block.Paragraph({
          text: 'Detection uses one class, called character. A single-class detector learns edges and shapes that are shared across thousands of glyphs. Recognition then predicts an expanded Ideographic Description Sequence for each crop. An IDS writes a character as components and spatial operators, so rare glyphs share structure with common ones.',
        }),
        Block.Paragraph({
          text: 'After recognition, each box has a predicted IDS string. Each line character has a reference IDS string. The two-level dynamic programme aligns the box sequence to the character sequence and scores each pair. The confidence of pair $i$ against reference $j$ is a normalized IDS similarity:',
        }),
        Block.Math({
          tex: 's_i = 1 - \\frac{\\operatorname{ED}(p_i, g_j)}{\\max(|p_i|, |g_j|)}.',
          display: true,
        }),
        Block.Paragraph({
          text: 'A high score means the predicted IDS and the reference IDS differ in few tokens. A binary baseline keeps only exact matches. The graded score keeps partial matches with weights between zero and one, which feeds the pseudo-label training loop in Week 12.',
        }),
        Block.Paragraph({
          text: 'Evaluation closes the loop. Modified CER expands characters to variant sets before measuring error. Precision and recall are reported by confidence band. Noise injection tests whether the pipeline survives duplicate and dropped boxes [^s10].',
        }),
      ],
    },
    {
      id: 'workspace',
      title: 'Code, data, and jobs',
      blocks: [
        Block.Paragraph({
          text: 'The course separates code from generated data. Team repositories live under /home/projectgX. Lab datasets, checkpoints, predictions and logs live under /data/projectgX/lab-exercise. Shared course data under /data/shared/project2026 is read-only [^s08].',
        }),
        Block.Paragraph({
          text: 'The lab repository is not the team project repository. The lab holds handouts, notebooks, fixtures and shared utilities. Teams build their assessed pipeline in their own repository and follow the optional project contract when ready [^s07].',
        }),
        Block.Paragraph({
          text: 'Week 1 uses a CPU-only Slurm job to prepare the sample. The job copies five complete triplets, checks every file and writes the manifest. Explore those pages in a short CPU allocation. GPU requests arrive later, when detector training and recognizer inference need them [^s09].',
        }),
        Block.Callout({
          tone: 'Note',
          title: 'Why a manifest',
          text: 'A manifest turns a folder of files into a reproducible input. It names the source, the selection rule and a checksum for each image and label. Later weeks reuse that sample instead of copying it again.',
        }),
        Block.Paragraph({
          text: 'Keep generated data, weights, predictions, logs and private configuration out of Git. Paths belong in configuration, not inside scripts. A fixed relative page path and a zero-based box row let every later output point back to its source.',
        }),
      ],
    },
    {
      id: 'paper',
      title: 'Read the paper as a system',
      blocks: [
        Block.Paragraph({
          text: 'The Week 1 journal club reads Nguyen et al. on confidence-weighted Nôm annotation [^s05]. Read the abstract and Figure 1 as a map of the pipeline. Note which stage produces an artifact and which stage consumes it.',
        }),
        Block.Paragraph({
          text: 'Ask four questions while reading. What supervision does the dataset provide? Why is character-level annotation missing? Why can a line string not be zipped with boxes? Which result will your team compare? The last question matters most for a reproduction [^s06].',
        }),
        Block.Callout({
          tone: 'Thread',
          title: 'The thread to follow',
          text: 'Every week adds one piece of evidence. That evidence can be an audit, a metric, a converter, a test, a table, a distribution or a robustness number. Keep each result tied to the stage that produced it.',
        }),
        Block.Paragraph({
          text: 'The course does not ask you to trust a single end score. It asks for intermediate boxes, IDS sequences, alignments and confidence values to stay visible. That design keeps errors inspectable and makes each stage testable on small hand-checked examples.',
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
            'A line transcription has eight characters. The detector returns seven boxes. Explain why sorting the boxes and zipping them with the text can produce wrong labels even when every box is valid.',
            'A predicted IDS has length 6 and the reference IDS has length 8. The inner edit distance is 2. Compute s_i. Then say what a binary exact-match baseline would assign to the same pair.',
            'Your sample preparation job runs on the gpu partition but requests no GPU. Give two reasons why this is the right request for copying five pages. Name one later task that does need a GPU.',
          ],
        }),
      ],
    },
  ],
  citations: [],
  footnotes: [
    { id: 's01', text: 'Week 1 lab README, section 5: the five page triplets contain images, line labels, detection labels and a manifest with checksums.' },
    { id: 's02', text: 'Week 1 lab README, section 5: line labels hold quadrilaterals and transcriptions, while detection labels hold normalized character-position boxes without character identities.' },
    { id: 's03', text: 'Week 5 lab README, section 4: line labels do not identify the character in each box. Missed, duplicate, split or merged detections make positional pairing unreliable, so sequence alignment handles this in Weeks 9–11.' },
    { id: 's05', text: 'Course README, Week 1 reading: Nguyen et al., Confidence-Weighted Annotation of Historical Nôm Documents via IDS-Level Sequence Alignment, PRL (2026).' },
    { id: 's06', text: 'Week 2 lab README, Pipeline story: character detection, box-to-line grouping and reading order, recognition with the line transcription, confidence filtering, and character-level pseudo ground truth.' },
    { id: 's07', text: 'Course README, Lab and Project Philosophy: the lab repository holds handouts and utilities, while teams build the assessed pipeline in a separate repository.' },
    { id: 's08', text: 'Lab Data Contract, ownership and safety: shared data is read-only, team code lives under /home/projectgX, and generated outputs live under /data/projectgX/lab-exercise.' },
    { id: 's09', text: 'Week 1 lab README, section 5: the sample-preparation batch job requests CPU and memory but no GPU resource.' },
    { id: 's10', text: 'Week 14 lab README, goals and tasks: a noise-injection function duplicates or drops boxes at controlled rates, with real runs at 5 and 10 percent.' },
  ],
  bibtex: '',
}
