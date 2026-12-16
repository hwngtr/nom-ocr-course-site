import { Schema } from 'effect'
import { defineTaggedUnion } from 'foldkit/schema'

/* Layout bands strictly matching upstream Distill Template v2 (.base-grid).
   Note: upstream v2 has NO .l-middle class; medium outset is .l-body-outset (888px). */
export const LayoutBand = Schema.Literals(['body', 'outset', 'page', 'screen'])
export type LayoutBand = typeof LayoutBand.Type

/* Border-radius data ontology verified in Study C (C8):
   - tensor: 0px (raw pixel matrices, weights, cellular automata)
   - tile: 4px (dense specimen tiles, UI chrome)
   - container: 5px (interactive sandboxes / lab containers)
   - organic: 8px (continuous feature visualizations / canvas viewports) */
export const RadiusOntology = Schema.Literals(['tensor', 'tile', 'container', 'organic'])
export type RadiusOntology = typeof RadiusOntology.Type

export const Author = Schema.Struct({
  name: Schema.String,
  url: Schema.optional(Schema.String),
  affiliation: Schema.String,
  affiliationUrl: Schema.optional(Schema.String),
})
export type Author = typeof Author.Type

export const Citation = Schema.Struct({
  key: Schema.String,
  authors: Schema.String,
  year: Schema.String,
  title: Schema.String,
  venue: Schema.String,
  url: Schema.optional(Schema.String),
})
export type Citation = typeof Citation.Type

export const Footnote = Schema.Struct({
  id: Schema.String,
  text: Schema.String,
})
export type Footnote = typeof Footnote.Type

export const Block = defineTaggedUnion({
  Paragraph: { text: Schema.String },
  Math: { tex: Schema.String, display: Schema.Boolean },
  List: { ordered: Schema.Boolean, items: Schema.Array(Schema.String) },
  Table: {
    headers: Schema.Array(Schema.String),
    rows: Schema.Array(Schema.Array(Schema.String)),
    caption: Schema.optional(Schema.String),
    band: Schema.optional(LayoutBand),
  },
  Callout: {
    tone: Schema.Literals(['Thread', 'Caution', 'Note', 'Rebuttal', 'Response']),
    title: Schema.String,
    text: Schema.String,
  },
  /* Right-margin marginalia rendered in the 152px `gutter` track on desktop
     (>=1000px) and collapsed inline beneath prose on narrower viewports. */
  Aside: {
    text: Schema.String,
  },
  Figure: {
    figureId: Schema.String,
    caption: Schema.String,
    description: Schema.String,
    band: Schema.optional(LayoutBand),
    shaded: Schema.optional(Schema.Literals(['neutral', 'cool'])),
    radiusOntology: Schema.optional(RadiusOntology),
    colabUrl: Schema.optional(Schema.String),
    colabLabel: Schema.optional(Schema.String),
  },
})

export type Block = typeof Block.Type

export const Section = Schema.Struct({
  id: Schema.String,
  title: Schema.String,
  blocks: Schema.Array(Block),
})
export type Section = typeof Section.Type

export const HeroFigure = Schema.Struct({
  figureId: Schema.String,
  description: Schema.String,
  caption: Schema.optional(Schema.String),
  band: Schema.optional(LayoutBand),
  radiusOntology: Schema.optional(RadiusOntology),
})
export type HeroFigure = typeof HeroFigure.Type

export const Article = Schema.Struct({
  slug: Schema.String,
  title: Schema.String,
  subtitle: Schema.String,
  abstract: Schema.String,
  published: Schema.String,
  readMinutes: Schema.Int,
  badge: Schema.optional(Schema.String),
  doi: Schema.optional(Schema.String),
  authors: Schema.Array(Author),
  heroFigure: Schema.optional(HeroFigure),
  threadLabel: Schema.optional(Schema.String),
  sections: Schema.Array(Section),
  citations: Schema.Array(Citation),
  footnotes: Schema.Array(Footnote),
  bibtex: Schema.optional(Schema.String),
})
export type Article = typeof Article.Type
