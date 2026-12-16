import { Option } from 'effect'
import type { Document, Html, HtmlBuilder } from 'foldkit/html'

import { allArticles, findArticle } from './content'
import { Block, type Article, type Citation, type Footnote, type LayoutBand, type RadiusOntology, type Section } from './content/types'
import { FigureView } from './figures/host'
import { FilterPanel } from './filters'
import { DistillHoverNote } from './hover-box'
import { KatexMath } from './math'
import { Message } from './message'
import { AppRoute, routeHash } from './route'
import { ShareMenu } from './share-menu'
import { SITE_CONFIG } from './site'

const bandClass = (band?: LayoutBand): string => {
  switch (band) {
    case 'outset':
      return 'l-body-outset'
    case 'page':
      return 'l-page'
    case 'screen':
      return 'l-screen-inset'
    default:
      return 'l-body'
  }
}

const radiusClass = (ontology?: RadiusOntology): string => {
  switch (ontology) {
    case 'tensor':
      return 'd-radius-tensor'
    case 'tile':
      return 'd-radius-tile'
    case 'organic':
      return 'd-radius-organic'
    default:
      return 'd-radius-container'
  }
}

const figureCount = (article: Article): number =>
  (article.heroFigure ? 1 : 0) +
  article.sections.reduce(
    (total, section) =>
      total +
      section.blocks.filter(
        (block) => Block.guards.Figure(block),
      ).length,
    0,
  )

/* A report with no stated reading time renders a dash, never "0 min read". */
const readingTime = (article: Article): string =>
  article.readMinutes > 0 ? `${article.readMinutes} min read` : '— min read'

const articleIndex = (article: Article): number =>
  allArticles.findIndex((entry) => entry.slug === article.slug)

/* Titles carry their track prefix ("REC · 01 …" or "ALIGN · 09 …"); the share menu and card use
   the prefix as a kicker and the remainder as the title. */
const shareParts = (article: Article): Readonly<{ kicker: string; title: string }> => {
  const match = /^([A-Z]+ · \d+)\s+(.+)$/.exec(article.title)
  return match
    ? { kicker: match[1] as string, title: match[2] as string }
    : { kicker: article.badge ?? 'Lecture', title: article.title }
}

/* Rich inline parser supporting:
   - $...$ inline KaTeX math
   - [@key] Distill citation hover-box
   - [^id] Distill footnote hover-box
   - **bold** lead-in emphasis
   - [label](https://...) monochrome prose link */
const RICH_TOKEN_RE =
  /(\$[^$]+\$|\[@[A-Za-z0-9_-]+\]|\[\^[A-Za-z0-9_-]+\]|\*\*[^*]+\*\*|\[[^\]]+\]\((?:https?:\/\/|#\/)[^)]+\))/g

const richText = (
  text: string,
  h: HtmlBuilder<Message>,
  citations: ReadonlyArray<Citation>,
  footnotes: ReadonlyArray<Footnote>,
): ReadonlyArray<string | Html> => {
  const citeIndex = new Map(citations.map((c, i) => [c.key, { cite: c, num: i + 1 }]))
  const footIndex = new Map(footnotes.map((f, i) => [f.id, { foot: f, num: i + 1 }]))
  const math = KatexMath.withMessage(h)
  const hover = DistillHoverNote.withMessage(h)

  return text.split(RICH_TOKEN_RE).map((part) => {
    if (part.length > 2 && part.startsWith('$') && part.endsWith('$')) {
      return math([math.Tex(part.slice(1, -1)), math.Display(false)])
    }
    if (part.startsWith('[@') && part.endsWith(']')) {
      const key = part.slice(2, -1)
      const entry = citeIndex.get(key)
      if (!entry) return part
      return hover([
        hover.Kind('cite'),
        hover.Label(`[${entry.num}]`),
        hover.Title(entry.cite.title),
        hover.Body(`${entry.cite.authors} (${entry.cite.year}). ${entry.cite.venue}.`),
        hover.Meta(`Ref ${entry.num}`),
        hover.Url(entry.cite.url ?? ''),
        hover.AnchorId(`ref-${entry.cite.key}`),
      ])
    }
    if (part.startsWith('[^') && part.endsWith(']')) {
      const id = part.slice(2, -1)
      const entry = footIndex.get(id)
      if (!entry) return part
      return hover([
        hover.Kind('footnote'),
        hover.Label(String(entry.num)),
        hover.Title(`Footnote ${entry.num}`),
        hover.Body(entry.foot.text),
        hover.Meta('Note'),
        hover.Url(''),
        hover.AnchorId(`fn-${entry.foot.id}`),
      ])
    }
    if (part.length > 4 && part.startsWith('**') && part.endsWith('**')) {
      return h.strong([], [part.slice(2, -2)])
    }
    const linkMatch = /^\[([^\]]+)\]\(((?:https?:\/\/|#\/)[^)]+)\)$/.exec(part)
    if (linkMatch) {
      const href = linkMatch[2]!
      return h.a(
        href.startsWith('#/')
          ? [h.Href(href)]
          : [h.Href(href), h.Target('_blank'), h.Rel('noopener noreferrer')],
        [linkMatch[1]!],
      )
    }
    return part
  })
}

/* ==========================================================================
   MASTHEAD & FOOTER (Study C L5, C2, T4)
   ========================================================================== */

const mastheadView = (route: AppRoute, h: HtmlBuilder<Message>): Html =>
  h.header(
    [h.Class('distill-header base-grid')],
    [
      h.div(
        [h.Class('distill-header-content')],
        [
          h.a(
            [
              h.Class('distill-wordmark'),
              h.Href('#/'),
              ...(AppRoute.guards.Home(route) ? [h.AriaCurrent('page')] : []),
            ],
            [
              h.img([h.Class('d-logo-mark'), h.Src('/logo-mark.png'), h.Alt('')]),
              SITE_CONFIG.wordmark,
            ],
          ),
          h.nav(
            [h.Class('distill-nav'), h.AriaLabel('Primary')],
            [
              h.button(
                [
                  h.Class('d-toc-toggle'),
                  h.Type('button'),
                  h.AriaLabel('Toggle contents sidebar'),
                  h.AriaExpanded(true),
                ],
                ['Contents'],
              ),
              h.a([h.Href('#/pipeline')], ['Pipeline']),
              h.a([h.Href('#/')], ['Articles']),
            ],
          ),
        ],
      ),
    ],
  )

/* ==========================================================================
   PIPELINE STAGE STRIP (weekly reports only)
   ========================================================================== */

const PIPELINE_STAGES: ReadonlyArray<Readonly<{ label: string; href: string }>> = [
  { label: 'Page', href: '#/01-rec-orientation' },
  { label: 'Detect', href: '#/03-rec-detection-1' },
  { label: 'IDS', href: '#/05-rec-ids' },
  { label: 'Decode', href: '#/06-rec-logits' },
  { label: 'Align', href: '#/09-align-lines' },
  { label: 'Score', href: '#/11-align-confidence' },
  { label: 'Train', href: '#/12-label-training' },
  { label: 'Evaluate', href: '#/13-label-metrics' },
]

const STAGE_FLOW: ReadonlyArray<string> = [
  'Consumes: source pages and labels · Feeds: detection',
  'Consumes: checked page images · Feeds: recognition crops',
  'Consumes: line transcriptions · Feeds: recognizer targets',
  'Consumes: crops and logits · Feeds: IDS predictions',
  'Consumes: boxes, predictions, line text · Feeds: aligned pairs',
  'Consumes: aligned pairs · Feeds: weighted labels',
  'Consumes: weighted labels · Feeds: an updated recognizer',
  'Consumes: a holdout and noisy boxes · Feeds: final claims',
]

const weekNumber = (article: Article): number | null => {
  const match = /^[A-Z]+ · (\d+)\s/.exec(article.title)
  return match ? Number(match[1]) : null
}

const stageForWeek = (week: number): number => {
  if (week <= 2) return 0
  if (week <= 4) return 1
  if (week === 5) return 2
  if (week <= 7) return 3
  if (week <= 10) return 4
  if (week === 11) return 5
  if (week === 12) return 6
  return 7
}

const stageStripView = (article: Article, h: HtmlBuilder<Message>): Html | null => {
  const week = weekNumber(article)
  if (week === null) return null
  const current = stageForWeek(week)
  return h.nav(
    [h.Class('d-stage-strip base-grid'), h.AriaLabel('Pipeline stage')],
    [
      h.div(
        [h.Class('d-stage-strip-inner')],
        [
          h.div(
            [h.Class('d-stage-strip-head')],
            [
              h.span([h.Class('d-stage-strip-label')], ['Pipeline stage']),
              h.span(
                [h.Class('d-stage-strip-current')],
                [`0${current + 1} / 08 · ${PIPELINE_STAGES[current]!.label}`],
              ),
              h.a(
                [h.Class('d-stage-strip-open'), h.Href('#/pipeline')],
                ['Open the pipeline →'],
              ),
            ],
          ),
          h.p([h.Class('d-stage-strip-flow')], [STAGE_FLOW[current]!]),
          h.ol(
            [h.Class('d-stage-strip-list')],
            PIPELINE_STAGES.map((stage, index) =>
              h.li(
                [h.Class(`d-stage-strip-cell${index === current ? ' is-current' : ''}`)],
                [
                  h.a(
                    [
                      h.Href(stage.href),
                      ...(index === current ? [h.AriaCurrent('step')] : []),
                    ],
                    [
                      h.span([h.Class('d-stage-strip-num')], [`0${index + 1}`]),
                      h.span([h.Class('d-stage-strip-name')], [stage.label]),
                    ],
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    ],
  )
}

/* ==========================================================================
   INDEX (01_home inspired)
   ========================================================================== */

const indexView = (h: HtmlBuilder<Message>): Html => {
  const filters = FilterPanel.withMessage(h)
  return h.div(
    [],
    [
      h.header(
        [h.Class('d-index-header base-grid')],
        [
          h.h1([], [SITE_CONFIG.indexHeading]),
          h.p([], [SITE_CONFIG.indexLede]),
        ],
      ),
      h.section(
        [h.Class('d-start base-grid')],
        [
          h.div(
            [h.Class('d-start-inner')],
            [
              h.p([h.Class('d-start-kicker')], ['Start here']),
              h.p(
                [h.Class('d-start-copy')],
                ['See the whole system first. Follow one page through eight stages. Then review the Week 07 handoff and the final report.'],
              ),
              h.nav(
                [h.Class('d-start-links'), h.AriaLabel('Start here')],
                [
                  h.a([h.Href('#/pipeline')], ['Pipeline']),
                  h.a([h.Href('#/01-rec-orientation')], ['Week 01']),
                  h.a([h.Href('#/08-rec-midterm')], ['Week 08']),
                  h.a([h.Href('#/15-align-final')], ['Week 15']),
                  h.a([h.Href('#/midterm-qa')], ['Midterm Q&A']),
                  h.a([h.Href('#/glossary')], ['Glossary']),
                ],
              ),
            ],
          ),
        ],
      ),
      h.section(
        [h.Class('base-grid')],
        [
          filters([]),
          allArticles.length === 0
            ? h.p([h.Class('l-page'), h.Style({ padding: '32px 0' })], ['No reports published yet.'])
            : h.ol(
                [h.Class('d-index-list index-list')],
                allArticles.map((article) =>
                  h.li(
                    [h.Class('d-index-row')],
                    [
                      h.a(
                        [
                          h.Class('d-index-card index-link'),
                          h.Href(routeHash(AppRoute.Article({ slug: article.slug }))),
                        ],
                        [
                          h.div(
                            [h.Class('d-index-meta')],
                            [
                              h.span([], [article.published]),
                              ...(article.badge
                                ? [h.span([h.Class('d-peer-badge')], [article.badge])]
                                : []),
                            ],
                          ),
                          h.div(
                            [h.Class('d-index-main')],
                            [
                              h.span([h.Class('d-index-title')], [article.title]),
                              h.span(
                                [h.Class('d-index-authors')],
                                [article.authors.map((a) => a.name).join(', ')],
                              ),
                              h.span([h.Class('d-index-excerpt')], [article.subtitle]),
                            h.span(
                              [h.Class('d-index-anatomy')],
                              [
                                article.sections
                                  .map((section) => section.title)
                                  .join(' · '),
                              ],
                            ),
                            ],
                          ),
                          h.div(
                            [h.Class('d-index-stats')],
                            [
                              h.span([], [readingTime(article)]),
                              h.span([], [`${article.sections.length} ${article.sections.length === 1 ? 'section' : 'sections'}`]),
                              h.span([], [`${figureCount(article)} ${figureCount(article) === 1 ? 'figure' : 'figures'}`]),
                            ],
                          ),
                        ],
                      ),
                    ],
                  ),
                ),
              ),
        ],
      ),
    ],
  )
}

/* ==========================================================================
   ARTICLE (<d-title> -> <d-byline> -> <d-article> -> <d-appendix>)
   ========================================================================== */

const notFoundView = (slug: string, h: HtmlBuilder<Message>): Html =>
  h.section(
    [h.Class('base-grid'), h.Style({ padding: '4rem 0' })],
    [
      h.div(
        [h.Class('l-body')],
        [
          h.h1([], ['Report not found']),
          h.p([], [`No report lives at "${slug}".`]),
          h.a([h.Href('#/')], ['Return to all reports']),
        ],
      ),
    ],
  )

const blockView = (
  block: Block,
  h: HtmlBuilder<Message>,
  article: Article,
): Html =>
  Block.match<Html>(block, {
    Paragraph: ({ text }) => h.p([], richText(text, h, article.citations, article.footnotes)),
    Math: ({ tex, display }) => {
      const math = KatexMath.withMessage(h)
      const bare = tex.trim().replace(/^\$\$?/, '').replace(/\$\$?$/, '')
      return h.div(
        [h.Class(display ? 'd-math-display' : 'l-body')],
        [math([math.Tex(bare), math.Display(display)])],
      )
    },
    List: ({ ordered, items }) => {
      const rendered = items.map((item) =>
        h.li([], richText(item, h, article.citations, article.footnotes)),
      )
      return ordered ? h.ol([], rendered) : h.ul([], rendered)
    },
    Table: ({ headers, rows, caption, band }) =>
      h.div(
        [h.Class(`d-table-wrap ${bandClass(band)}`)],
        [
          h.table(
            [h.Class('d-table')],
            [
              h.thead(
                [],
                [
                  h.tr(
                    [],
                    headers.map((head) =>
                      h.th([], richText(head, h, article.citations, article.footnotes)),
                    ),
                  ),
                ],
              ),
              h.tbody(
                [],
                rows.map((row) =>
                  h.tr(
                    [],
                    row.map((cell) =>
                      h.td([], richText(cell, h, article.citations, article.footnotes)),
                    ),
                  ),
                ),
              ),
            ],
          ),
          ...(caption
            ? [
                h.p(
                  [h.Class('d-table-caption')],
                  richText(caption, h, article.citations, article.footnotes),
                ),
              ]
            : []),
        ],
      ),
    Callout: ({ tone, title, text }) => {
      const toneClass =
        tone === 'Thread'
          ? 'd-callout-thread'
          : tone === 'Caution'
            ? 'd-callout-caution'
            : tone === 'Rebuttal'
              ? 'd-callout-rebuttal'
              : tone === 'Response'
                ? 'd-callout-response'
                : ''
      return h.aside(
        [h.Class(`d-callout ${toneClass}`)],
        [
          h.p([h.Class('d-callout-title')], richText(title, h, article.citations, article.footnotes)),
          h.p([h.Class('d-callout-body')], richText(text, h, article.citations, article.footnotes)),
        ],
      )
    },
    Aside: ({ text }) =>
      h.aside([h.Class('d-aside')], richText(text, h, article.citations, article.footnotes)),
    Figure: ({ figureId, caption, description, band, shaded, radiusOntology, colabUrl, colabLabel }) => {
      const figure = FigureView.withMessage(h)
      const figEl = h.figure(
        [h.Class(`d-figure ${bandClass(band ?? 'outset')}`)],
        [
          h.div(
            [h.Class(`d-figure-stage figure-stage ${radiusClass(radiusOntology)}`)],
            [figure([figure.FigureId(figureId), figure.Label(description), figure.Compact(false)])],
          ),
          h.figcaption([], richText(caption, h, article.citations, article.footnotes)),
          ...(colabUrl
            ? [
                h.a(
                  [
                    h.Class('d-colab-root'),
                    h.Href(colabUrl),
                    h.Target('_blank'),
                    h.Rel('noopener noreferrer'),
                  ],
                  [colabLabel ?? 'Reproduce in Notebook'],
                ),
              ]
            : []),
        ],
      )
      if (!shaded) return figEl
      return h.div(
        [h.Class(shaded === 'cool' ? 'd-shaded-band cool' : 'd-shaded-band')],
        [figEl],
      )
    },
  })

/* Asides are authored as the block after the thing they annotate. They render
   as a disclosure directly under that block: the note opens in place, so it is
   never separated from its subject by a gutter. */
const sectionNodes = (section: Section, h: HtmlBuilder<Message>, article: Article): ReadonlyArray<Html> => {
  const nodes: Array<Html> = [
    h.h2([h.Id(section.id)], richText(section.title, h, article.citations, article.footnotes)),
  ]
  for (const block of section.blocks) {
    if (Block.guards.Aside(block)) {
      nodes.push(
        h.details(
          [h.Class('d-note')],
          [
            h.summary([h.Class('d-note-summary')], ['Note']),
            h.div(
              [h.Class('d-note-body')],
              richText((block as { readonly text: string }).text, h, article.citations, article.footnotes),
            ),
          ],
        ),
      )
      continue
    }
    nodes.push(blockView(block, h, article))
  }
  return nodes
}

const appendixView = (article: Article, h: HtmlBuilder<Message>): Html | null => {
  if (article.footnotes.length === 0 && article.citations.length === 0 && !article.bibtex) {
    return null
  }
  return h.section(
    [h.Class('d-appendix base-grid'), h.AriaLabel('Appendix')],
    [
      ...(article.footnotes.length > 0
        ? [
            h.h3([], ['Footnotes']),
            h.div(
              [h.Class('d-appendix-body')],
              [
                h.ol(
                  [],
                  article.footnotes.map((fn) =>
                    h.li(
                      [h.Id(`fn-${fn.id}`)],
                      richText(fn.text, h, article.citations, article.footnotes),
                    ),
                  ),
                ),
              ],
            ),
          ]
        : []),
      ...(article.citations.length > 0
        ? [
            h.h3([], ['References']),
            h.div(
              [h.Class('d-appendix-body')],
              [
                h.ol(
                  [],
                  article.citations.map((cite) =>
                    h.li(
                      [h.Id(`ref-${cite.key}`)],
                      [
                        h.strong([], [cite.title]),
                        ` — ${cite.authors} (${cite.year}). ${cite.venue}. `,
                        ...(cite.url
                          ? [
                              h.a(
                                [
                                  h.Href(cite.url),
                                  h.Target('_blank'),
                                  h.Rel('noopener noreferrer'),
                                ],
                                ['[link]'],
                              ),
                            ]
                          : []),
                      ],
                    ),
                  ),
                ),
              ],
            ),
          ]
        : []),
      ...(article.bibtex
        ? [
            h.h3([], ['Citation']),
            h.div(
              [h.Class('d-appendix-body')],
              [h.pre([h.Class('d-bibtex')], [article.bibtex])],
            ),
          ]
        : []),
    ],
  )
}

const nextReportView = (article: Article, h: HtmlBuilder<Message>): Html => {
  const pos = articleIndex(article)
  const next = allArticles[pos + 1]
  const href = next ? routeHash(AppRoute.Article({ slug: next.slug })) : '#/'
  return h.a(
    [h.Class('d-next-report'), h.Href(href)],
    [
      h.div(
        [],
        [
          h.span([h.Class('d-next-report-label')], [next ? 'Next report' : 'Index']),
          h.span(
            [h.Class('d-next-report-title')],
            [next ? next.title : 'Return to all reports'],
          ),
        ],
      ),
      h.span([h.AriaHidden(true)], ['→']),
    ],
  )
}

const articleView = (article: Article, h: HtmlBuilder<Message>): Html => {
  const figure = FigureView.withMessage(h)
  const shareMenu = ShareMenu.withMessage(h)
  const appendix = appendixView(article, h)
  const strip = stageStripView(article, h)

  return h.div(
    [],
    [
      /* 1. <d-title> with Hero Visual BEFORE <d-byline> (Study C M12) */
      h.header(
        [h.Class('d-title base-grid')],
        [
          h.h1([], [article.title]),
          h.p([h.Class('d-deck')], richText(article.subtitle, h, article.citations, article.footnotes)),
          ...(article.heroFigure
            ? [
                h.figure(
                  [h.Class(`d-figure d-hero-figure ${bandClass(article.heroFigure.band ?? 'page')}`)],
                  [
                    h.div(
                      [
                        h.Class(
                          `d-figure-stage figure-stage ${radiusClass(article.heroFigure.radiusOntology ?? 'organic')}`,
                        ),
                      ],
                      [
                        figure([
                          figure.FigureId(article.heroFigure.figureId),
                          figure.Label(article.heroFigure.description),
                          figure.Compact(false),
                        ]),
                      ],
                    ),
                    ...(article.heroFigure.caption
                      ? [
                          h.figcaption(
                            [],
                            richText(article.heroFigure.caption, h, article.citations, article.footnotes),
                          ),
                        ]
                      : []),
                  ],
                ),
              ]
            : []),
        ],
      ),
      /* 2. Hairline-bounded 4-column <d-byline> (Study C L7) */
      h.section(
        [h.Class('d-byline base-grid'), h.AriaLabel('Article metadata')],
        [
          h.div(
            [h.Class('d-byline-grid')],
            [
              h.div(
                [h.Class('d-byline-col authors-span')],
                [
                  h.div(
                    [],
                    [
                      h.h3([], ['Authors']),
                      ...article.authors.map((author) =>
                        h.p(
                          [],
                          [
                            author.url
                              ? h.a(
                                  [
                                    h.Href(author.url),
                                    h.Target('_blank'),
                                    h.Rel('noopener noreferrer'),
                                  ],
                                  [author.name],
                                )
                              : author.name,
                          ],
                        ),
                      ),
                    ],
                  ),
                  h.div(
                    [],
                    [
                      h.h3([], ['Affiliations']),
                      ...article.authors.map((author) =>
                        h.p(
                          [],
                          [
                            author.affiliationUrl
                              ? h.a(
                                  [
                                    h.Href(author.affiliationUrl),
                                    h.Target('_blank'),
                                    h.Rel('noopener noreferrer'),
                                  ],
                                  [author.affiliation],
                                )
                              : author.affiliation,
                          ],
                        ),
                      ),
                    ],
                  ),
                ],
              ),
              h.div(
                [h.Class('d-byline-col')],
                [
                  h.h3([], ['Published']),
                  h.p([], [article.published]),
                ],
              ),
              h.div(
                [h.Class('d-byline-col')],
                [
                  h.h3([], [article.doi ? 'DOI / Read' : 'Reading Time']),
                  h.p(
                    [],
                    [
                      article.doi
                        ? article.doi
                        : `${article.readMinutes} min · ${figureCount(article)} ${figureCount(article) === 1 ? 'figure' : 'figures'}`,
                    ],
                  ),
                  shareMenu([
                    shareMenu.Kicker(shareParts(article).kicker),
                    shareMenu.Title(shareParts(article).title),
                    shareMenu.Deck(article.subtitle),
                  ]),
                ],
              ),
            ],
          ),
        ],
      ),
      ...(strip ? [strip] : []),
      /* 3. Main <d-article> with Left-Rail <d-contents> TOC + Prose + Gutter Asides */
      h.article(
        [h.Class('d-article base-grid')],
        [
          h.aside(
            [h.Class('d-contents'), h.AriaLabel('Table of contents')],
            [
              h.h4([], ['Contents']),
              h.nav(
                [],
                article.sections.map((section) =>
                  h.div(
                    [],
                    [
                      h.a(
                        [h.Class('d-toc-link'), h.Href(`#${section.id}`)],
                        [section.title],
                      ),
                    ],
                  ),
                ),
              ),
            ],
          ),
          ...(article.threadLabel
            ? [
                h.aside(
                  [h.Class('d-callout d-callout-thread')],
                  [
                    h.p([h.Class('d-callout-title')], ['Series Context']),
                    h.p([h.Class('d-callout-body')], [article.threadLabel]),
                  ],
                ),
              ]
            : []),
          h.div(
            [h.Class('d-abstract')],
            [
              h.p([h.Class('d-abstract-label')], ['Abstract']),
              h.p([], richText(article.abstract, h, article.citations, article.footnotes)),
            ],
          ),
          ...article.sections.flatMap((section) => sectionNodes(section, h, article)),
          nextReportView(article, h),
        ],
      ),
      ...(appendix ? [appendix] : []),
    ],
  )
}

/* ==========================================================================
   DOCUMENT SHELL
   ========================================================================== */

export const view = (route: AppRoute, h: HtmlBuilder<Message>): Document => {
  const page = AppRoute.match(route, {
    Home: () => indexView(h),
    Article: ({ slug }) =>
      Option.match(findArticle(slug), {
        onNone: () => notFoundView(slug, h),
        onSome: (article) => articleView(article, h),
      }),
  })

  const title = AppRoute.match(route, {
    Home: () => `${SITE_CONFIG.wordmark} | ${SITE_CONFIG.titleSuffix}`,
    Article: ({ slug }) =>
      Option.match(findArticle(slug), {
        onNone: () => `Report not found | ${SITE_CONFIG.wordmark}`,
        onSome: (article) => `${article.title} | ${SITE_CONFIG.wordmark}`,
      }),
  })

  return {
    title,
    lang: 'en',
    body: h.div(
      [h.Class('app')],
      [
        h.a([h.Class('skip-link'), h.Href('#main-content')], ['Skip to content']),
        mastheadView(route, h),
        h.button(
          [
            h.Class('d-toc-toggle d-toc-fab'),
            h.Type('button'),
            h.AriaLabel('Toggle contents sidebar'),
            h.AriaExpanded(true),
          ],
          ['\u2261'],
        ),
        h.main([h.Id('main-content'), h.Tabindex(-1), h.Class('main')], [page]),
      ],
    ),
  }
}
