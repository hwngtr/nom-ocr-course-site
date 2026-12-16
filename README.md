# Nôm OCR — Project WS26

Live site: [nomocr.hwngtr.dev](https://nomocr.hwngtr.dev)

Interactive companion reader for the VGU WS 2026 Project Course,
**Confidence-Weighted Nôm OCR**. Each of the fifteen weeks is re-authored as a
Distill-style report with hand-drawn interactive figures. The course flows from
character detection through radical-based IDS recognition, box-to-line
assignment, two-level DP alignment, confidence-weighted pseudo-labeling, and
robust evaluation.

Three guide pages sit beside the weekly reports:

- `pipeline` — the eight-stage pipeline, its artifacts, failure chain and checkpoints.
- `midterm-qa` — five TA-style oral prompts with short answers and links to the weeks.
- `glossary` — working definitions for annotation, recognition, alignment and metrics terms.

Weekly reports also carry a pipeline stage strip. It highlights the current stage
and links to the neighbouring stage pages.

The instructor's course README and weekly lab handouts are the source material.
They live in the git-ignored `paper/` folder and are never committed. This is an
unofficial companion; every figure is drawn from scratch.

## Commands

```bash
npm ci              # fresh install (node_modules is never committed)
npm run dev         # Vite dev server; ?data=worst|empty|one loads dev fixtures
npm run typecheck   # tsc --noEmit
npm run build       # production bundle in dist/
npm run preview     # serve the production bundle locally
npm run build:vault # single-file self-contained bundle via tools/inline-dist.mjs
npm run check:bounds # BOUNDS_BASE_URL=... node tools/bounds-sweep.mjs
npm run check:prose
npm run check:chrome
```

## Deploy

```bash
npm run build
npx wrangler deploy   # Worker: nom-ocr-reader, custom domain nomocr.hwngtr.dev
```

## Layout

- `src/content/` — guide pages, fifteen weekly reports (`01-*` … `15-*`) and `about.ts`
- `src/figures/` — canvas kernel, host, archetypes, plate helpers, shared
  Nôm-specific factories (`nom.ts`), and one figure file per week
- `src/site.ts`, `wrangler.jsonc`, `public/` — identity, route, and brand mark

## Local-only (git-ignored, never committed)

`paper/` (course source material), `plans/`, `design/`, `docs/`, `dist/`,
`.site-check/`, `.wrangler/`, `node_modules/`.
