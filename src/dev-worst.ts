/* DEV-ONLY worst-case fixture (?data=worst|empty|one). Activated behind
   import.meta.env.DEV in entry.ts so it never ships to production. */

import { allArticles } from './content'
import type { Article } from './content/types'

type Stage = 'worst' | 'empty' | 'one'

const LONG_WORD = 'Donaudampfschifffahrtsgesellschaftskapitaensmuetzenabzeichen'
const LONG_URL =
  'https://example.org/papers/2026/appendix/extremely-long-unbreakable-identifier-for-mobile-overflow-verification.pdf'

const worstCase = (): ReadonlyArray<Article> => {
  const copies = allArticles.map((article) => JSON.parse(JSON.stringify(article)) as Article)
  const first = copies[0] as unknown as Record<string, unknown> | undefined
  if (first) {
    first.title =
      'An Extremely Long Interactive Scientific Paper Title Designed to Stress-Test Line Wrapping and Narrow Mobile Viewports Without Overflow'
    first.subtitle = `${LONG_WORD} — testing unbreakable strings and full URLs (${LONG_URL}) inside Distill deck copy.`
    first.abstract = `Complete proof archive at ${LONG_URL}. This worst-case abstract tests wrapping, tabular metadata alignment, and narrow 320px viewports.`
    first.readMinutes = 0
    const longSection = first.sections as unknown as Array<{ title: string; id: string }> | undefined
    if (longSection && longSection[0]) {
      longSection[0].title =
        'Localisation and Mapping Under Adversarial Lighting Conditions in Shared Human–Robot Corridors'
    }
  }
  return copies
}

export const applyWorstCase = (stage: Stage): void => {
  const list = allArticles as Article[]
  if (stage === 'empty') {
    list.splice(0, list.length)
  } else if (stage === 'one') {
    list.splice(1)
  } else {
    list.splice(0, list.length, ...worstCase())
  }
}
