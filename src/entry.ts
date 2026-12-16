import 'katex/dist/katex.min.css'
import './styles.css'
import './matrix.css'

import { Runtime } from 'foldkit'

import { mountCursorHud } from './cursor-hud'
import { Plot } from './figures/kernel'
import { mountScrollSpy } from './scrollspy'
import { mountTocToggle } from './toc-toggle'
import { FigureViewElement } from './figures/host'
import { FilterPanelElement } from './filters'
import { DistillHoverNoteElement } from './hover-box'
import { Model, init, update, view } from './main'
import { KatexMathElement } from './math'
import { Message } from './message'
import { routeHash } from './route'
import { ShareMenuElement } from './share-menu'

if (customElements.get('katex-math') === undefined) {
  customElements.define('katex-math', KatexMathElement)
}

if (customElements.get('figure-view') === undefined) {
  customElements.define('figure-view', FigureViewElement)
}

if (customElements.get('distill-hover-note') === undefined) {
  customElements.define('distill-hover-note', DistillHoverNoteElement)
}

if (customElements.get('share-menu') === undefined) {
  customElements.define('share-menu', ShareMenuElement)
}

if (customElements.get('filter-panel') === undefined) {
  customElements.define('filter-panel', FilterPanelElement)
}

/* Handle in-page section/skip-link anchors cleanly without confusing the hash router. */
document.addEventListener(
  'click',
  (event) => {
    const target = event.target
    if (!(target instanceof Element)) return
    const anchor = target.closest('a[href^="#"]')
    if (!(anchor instanceof HTMLAnchorElement)) return
    const href = anchor.getAttribute('href') ?? ''
    if (href.startsWith('#/')) return
    const id = href.slice(1)
    if (!id) return
    const el = document.getElementById(id)
    if (!el) return
    event.preventDefault()
    event.stopPropagation()
    el.scrollIntoView({ behavior: 'auto', block: 'start' })
    if (id === 'main-content') el.focus()
  },
  true,
)

/* Dev-only worst-case data fixture (?data=worst|empty|one). Never ships to production. */
if (import.meta.env.DEV) {
  const dataParam = new URLSearchParams(location.search).get('data')
  if (dataParam === 'worst' || dataParam === 'empty' || dataParam === 'one') {
    const { applyWorstCase } = await import('./dev-worst')
    applyWorstCase(dataParam)
  }
}

const application = Runtime.makeApplication({
  Model,
  init,
  update,
  view,
  container: document.getElementById('root'),
  routing: {
    onUrlRequest: (request) => Message.ClickedLink({ request }),
    onUrlChange: (url) => Message.ChangedUrl({ url }),
  },
  viewTransition: ({ previousModel, model }) =>
    routeHash(previousModel.route) !== routeHash(model.route),
  devTools: { Message },
})

/* Dev-only label-bounds collector: ?bounds=1 records every canvas text draw
   that leaves the plate, so a parameter sweep can find clipping without eyes. */
;(Plot as unknown as { __bounds: boolean }).__bounds =
  new URLSearchParams(location.search).has('bounds')

const mountNoteCollapse = (): void => {
  document.addEventListener(
    'click',
    (event) => {
      const target = event.target
      if (!(target instanceof Element)) return
      const summary = target.closest('.d-note-summary')
      if (!summary) return
      const note = summary.closest('details.d-note')
      if (!(note instanceof HTMLDetailsElement) || !note.open) return
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
      if (note.dataset.closing === 'true') {
        event.preventDefault()
        return
      }
      const body = note.querySelector<HTMLElement>('.d-note-body')
      if (!body) return
      event.preventDefault()
      note.dataset.closing = 'true'
      const h = body.offsetHeight
      body.style.height = `${h}px`
      body.style.overflow = 'hidden'
      const anim = body.animate(
        [
          { height: `${h}px`, opacity: 1 },
          { height: '0px', opacity: 0 },
        ],
        { duration: 180, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' },
      )
      anim.onfinish = () => {
        note.removeAttribute('open')
        delete note.dataset.closing
        body.style.height = ''
        body.style.overflow = ''
        anim.cancel()
      }
    },
    true,
  )
}

mountNoteCollapse()
mountCursorHud()
mountScrollSpy()
mountTocToggle()

Runtime.run(application)
