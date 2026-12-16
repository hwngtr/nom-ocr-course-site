/* Study-C-verified Distill.pub v2 <d-hover-box> behavior (M4, C7):
   - 0ms snap display (no fade-in lag)
   - +10px Y offset aligned to the 704px prose track
   - Asymmetric hover-intent hysteresis: 300ms trigger mouseout / 500ms panel mouseout
   - backdrop-filter: blur(2px) (the sole blurred surface in Distill v2)
   - Accessible click-toggle and Escape dismissal for keyboard and touch readers */

import { Schema } from 'effect'
import { CustomElement } from 'foldkit'

export const DistillHoverNote = CustomElement.define({
  tag: 'distill-hover-note',
  properties: {
    kind: Schema.Literals(['cite', 'footnote']),
    label: Schema.String,
    title: Schema.String,
    body: Schema.String,
    meta: Schema.String,
    url: Schema.String,
    anchorId: Schema.String,
  },
  events: {},
})

const TRIGGER_OUT_MS = 300
const PANEL_OUT_MS = 500

export class DistillHoverNoteElement extends HTMLElement {
  #kind: 'cite' | 'footnote' = 'cite'
  #label = ''
  #title = ''
  #body = ''
  #meta = ''
  #url = ''
  #anchorId = ''
  #open = false
  #pinned = false
  #hideTimer = 0
  #trigger: HTMLButtonElement | null = null
  #panel: HTMLDivElement | null = null

  get kind() {
    return this.#kind
  }
  set kind(value: 'cite' | 'footnote') {
    this.#kind = value
    this.#render()
  }

  get label() {
    return this.#label
  }
  set label(value: string) {
    this.#label = value
    this.#render()
  }

  get title() {
    return this.#title
  }
  set title(value: string) {
    this.#title = value
    this.#render()
  }

  get body() {
    return this.#body
  }
  set body(value: string) {
    this.#body = value
    this.#render()
  }

  get meta() {
    return this.#meta
  }
  set meta(value: string) {
    this.#meta = value
    this.#render()
  }

  get url() {
    return this.#url
  }
  set url(value: string) {
    this.#url = value
    this.#render()
  }

  get anchorId() {
    return this.#anchorId
  }
  set anchorId(value: string) {
    this.#anchorId = value
    this.#render()
  }

  connectedCallback() {
    this.classList.add('d-hover-note')
    this.#render()
    document.addEventListener('keydown', this.#onKeyDown)
    document.addEventListener('pointerdown', this.#onOutsidePointer)
  }

  disconnectedCallback() {
    window.clearTimeout(this.#hideTimer)
    document.removeEventListener('keydown', this.#onKeyDown)
    document.removeEventListener('pointerdown', this.#onOutsidePointer)
    this.#removePanel()
  }

  #onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape' && this.#open) {
      this.#close()
      this.#trigger?.focus()
    }
  }

  #onOutsidePointer = (event: PointerEvent) => {
    if (!this.#open) return
    const target = event.target
    if (!(target instanceof Node)) return
    if (this.contains(target) || this.#panel?.contains(target)) return
    this.#close()
  }

  #clearTimer() {
    if (this.#hideTimer !== 0) {
      window.clearTimeout(this.#hideTimer)
      this.#hideTimer = 0
    }
  }

  #scheduleClose(delayMs: number) {
    this.#clearTimer()
    this.#hideTimer = window.setTimeout(() => this.#close(), delayMs)
  }

  #openPanel() {
    this.#clearTimer()
    if (!this.#panel) {
      const panel = document.createElement('div')
      panel.className = 'd-hover-box-panel'
      panel.setAttribute('role', 'dialog')
      panel.setAttribute('aria-label', this.#kind === 'cite' ? 'Citation details' : 'Footnote')

      const inner = document.createElement('div')
      inner.className = 'd-hover-box-inner'

      if (this.#title) {
        const heading = document.createElement('p')
        heading.className = 'd-hover-box-title'
        if (this.#url) {
          const link = document.createElement('a')
          link.href = this.#url
          link.target = '_blank'
          link.rel = 'noopener noreferrer'
          link.textContent = this.#title
          heading.appendChild(link)
        } else {
          heading.textContent = this.#title
        }
        inner.appendChild(heading)
      }

      if (this.#body) {
        const body = document.createElement('p')
        body.className = 'd-hover-box-body'
        body.textContent = this.#body
        inner.appendChild(body)
      }

      if (this.#meta || this.#anchorId) {
        const footer = document.createElement('p')
        footer.className = 'd-hover-box-meta'
        if (this.#meta) {
          footer.appendChild(document.createTextNode(this.#meta))
        }
        if (this.#anchorId) {
          if (this.#meta) footer.appendChild(document.createTextNode(' · '))
          const jump = document.createElement('a')
          jump.href = `#${this.#anchorId}`
          jump.textContent = 'Jump to appendix'
          jump.addEventListener('click', (event) => {
            event.preventDefault()
            this.#close()
            const target = document.getElementById(this.#anchorId)
            target?.scrollIntoView({ behavior: 'auto', block: 'center' })
          })
          footer.appendChild(jump)
        }
        inner.appendChild(footer)
      }

      panel.appendChild(inner)
      panel.addEventListener('pointerenter', () => this.#clearTimer())
      panel.addEventListener('pointerleave', () => {
        if (!this.#pinned) this.#scheduleClose(PANEL_OUT_MS)
      })
      document.body.appendChild(panel)
      this.#panel = panel
    }

    this.#open = true
    this.#trigger?.setAttribute('aria-expanded', 'true')
    this.#panel.dataset.open = 'true'
    this.#positionPanel()
  }

  #positionPanel() {
    if (!this.#panel || !this.#trigger) return
    const rect = this.#trigger.getBoundingClientRect()
    const viewportW = window.innerWidth
    const maxW = Math.min(704, viewportW - 24)
    const prose = this.closest('.l-body, .d-article-prose, article')
    const proseRect = prose?.getBoundingClientRect()
    const left = proseRect
      ? Math.max(12, Math.min(proseRect.left, viewportW - maxW - 12))
      : Math.max(12, Math.min(rect.left, viewportW - maxW - 12))
    this.#panel.style.width = `${Math.round(maxW)}px`
    const panelHeight = this.#panel.offsetHeight
    const belowTop = Math.round(window.scrollY + rect.bottom + 10)
    /* Flip above the trigger when the panel would fall below the fold, and
       clamp whichever side it lands on to the viewport. */
    const aboveTop = Math.round(window.scrollY + rect.top - panelHeight - 10)
    const fitsBelow = rect.bottom + 10 + panelHeight <= window.innerHeight - 12
    const rawTop = fitsBelow || aboveTop < window.scrollY + 12 ? belowTop : aboveTop
    const top = Math.max(window.scrollY + 12, Math.min(rawTop, window.scrollY + Math.max(12, window.innerHeight - panelHeight - 12)))
    this.#panel.style.left = `${Math.round(left)}px`
    this.#panel.style.top = `${Math.round(top)}px`
    this.#panel.style.maxHeight = `${Math.max(120, window.innerHeight - 24)}px`
    this.#panel.style.overflowY = 'auto'
  }

  #close() {
    this.#clearTimer()
    this.#open = false
    this.#pinned = false
    this.#trigger?.setAttribute('aria-expanded', 'false')
    this.#removePanel()
  }

  #removePanel() {
    if (this.#panel) {
      this.#panel.remove()
      this.#panel = null
    }
  }

  #render() {
    if (!this.isConnected) return
    const trigger = document.createElement('button')
    trigger.type = 'button'
    trigger.className = this.#kind === 'cite' ? 'd-cite-trigger' : 'd-footnote-trigger'
    trigger.textContent = this.#label
    trigger.setAttribute('aria-expanded', String(this.#open))
    trigger.setAttribute(
      'aria-label',
      this.#kind === 'cite' ? `Citation ${this.#label}` : `Footnote ${this.#label}`,
    )

    trigger.addEventListener('pointerenter', (event) => {
      if (event.pointerType === 'mouse') this.#openPanel()
    })
    trigger.addEventListener('pointerleave', (event) => {
      if (event.pointerType === 'mouse' && !this.#pinned) {
        this.#scheduleClose(TRIGGER_OUT_MS)
      }
    })
    trigger.addEventListener('click', (event) => {
      event.preventDefault()
      if (!this.#open) {
        this.#pinned = true
        this.#openPanel()
      } else if (!this.#pinned) {
        /* Opened by mouse hover immediately prior to click: pin open instead of toggling shut */
        this.#pinned = true
        this.#clearTimer()
      } else {
        this.#close()
      }
    })

    this.#trigger = trigger
    this.replaceChildren(trigger)
  }
}
