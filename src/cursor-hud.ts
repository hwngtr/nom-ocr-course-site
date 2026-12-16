/* Institute cursor HUD — names the verb under the pointer.
 *
 * A mono pill in the site's own tokens, offset (16, 8) from the pointer,
 * flipped near the right and bottom edges. One rAF-throttled pointermove
 * listener; the visible/hidden state is a single data attribute. Elements
 * can override the copy with a `data-hud` attribute. Pointer-fine only.
 */

type Rule = { selector: string; label: (el: Element) => string }

const RULES: ReadonlyArray<Rule> = [
  { selector: '[data-hud]', label: (el) => el.getAttribute('data-hud') ?? '' },
  { selector: '.d-slider-input', label: () => 'drag · value' },
  {
    selector: '.figure-play-toggle',
    label: (el) => (el.getAttribute('aria-pressed') === 'true' ? 'pause · loop' : 'play · loop'),
  },
  { selector: '.figure-story-step', label: () => 'step · story' },
  { selector: '.d-index-card', label: () => 'open · report' },
  { selector: '.d-toc-link', label: () => 'jump · section' },
  { selector: '.d-share-trigger', label: () => 'share · report' },
  { selector: '.d-filter-trigger', label: () => 'filter · tracks' },
  { selector: '.d-next-report', label: () => 'next · report' },
  { selector: '.d-callout', label: () => 'note' },
  { selector: '.d-aside', label: () => 'aside' },
  { selector: '.d-figure figcaption', label: () => 'caption' },
  { selector: '.d-article a', label: () => 'open · link' },
  { selector: '.distill-nav a', label: () => 'navigate' },
]

const labelFor = (target: Element): string => {
  for (const rule of RULES) {
    const match = target.closest(rule.selector)
    if (match) {
      const label = rule.label(match)
      if (label) return label
    }
  }
  return ''
}

export const mountCursorHud = (): void => {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
  if (document.querySelector('.d-cursor-hud')) return

  const hud = document.createElement('div')
  hud.className = 'd-cursor-hud'
  hud.setAttribute('aria-hidden', 'true')
  document.body.appendChild(hud)

  let x = 0
  let y = 0
  let pending = false
  let label = ''

  const place = (): void => {
    pending = false
    const width = hud.offsetWidth
    const height = hud.offsetHeight
    let left = x + 16
    let top = y + 14
    if (left + width > window.innerWidth - 8) left = x - width - 14
    if (top + height > window.innerHeight - 8) top = y - height - 12
    hud.style.transform = `translate3d(${Math.round(left)}px, ${Math.round(top)}px, 0)`
  }

  document.addEventListener(
    'pointermove',
    (event) => {
      if (event.pointerType !== 'mouse') return
      x = event.clientX
      y = event.clientY

      const target = event.target
      const next = target instanceof Element ? labelFor(target) : ''
      if (next !== label) {
        label = next
        hud.textContent = next
        hud.dataset.visible = next ? 'true' : 'false'
        // Measure immediately so the first frame lands, then settle on the rAF.
        place()
      }

      if (label && !pending) {
        pending = true
        requestAnimationFrame(place)
      }
    },
    { passive: true },
  )

  const dismiss = (): void => {
    label = ''
    hud.dataset.visible = 'false'
  }

  document.addEventListener('pointerleave', dismiss)

  /* A click usually navigates or opens a panel; the old verb must not linger. */
  document.addEventListener('click', dismiss, true)
  window.addEventListener('scroll', dismiss, { passive: true })

  window.addEventListener('blur', dismiss)
}
