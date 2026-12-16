/* Index filters: track + free text, inline on desktop and in a native
 * <dialog> drawer on phones.
 *
 * Library decision: the curated pick for a drawer is Base UI's Drawer, which is
 * a React package. This app is vanilla TypeScript, Foldkit and custom elements,
 * so adding React for one sheet would be an architecture change, not a library
 * choice. The platform's <dialog> already provides the hard parts Base UI
 * wraps — top layer, focus containment, Escape, inert background — at zero
 * bytes, so the drawer is built on showModal() and a small pointer drag.
 *
 * Filtering is progressive enhancement: the rows are the server-rendered ones,
 * and this element only hides or reveals them. A MutationObserver re-applies
 * the current filter after any Foldkit re-render (e.g. the theme toggle).
 */

import { CustomElement } from 'foldkit'

export const FilterPanel = CustomElement.define({
  tag: 'filter-panel',
  properties: {},
  events: {},
})

type Track = 'all' | 'rec' | 'align'

const SEARCH_ICON =
  '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="6.5" cy="6.5" r="4.5"/><path d="m10 10 3.5 3.5"/></svg>'
const CLOSE_ICON =
  '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="m3.5 3.5 9 9m0-9-9 9"/></svg>'

const normalize = (value: string): string =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')

const trackOf = (row: HTMLElement): Track => {
  const badge = row.querySelector('.d-peer-badge')?.textContent?.trim().toUpperCase() ?? ''
  if (badge === 'REC') return 'rec'
  if (badge === 'ALIGN') return 'align'
  return 'all'
}

export class FilterPanelElement extends HTMLElement {
  #track: Track = 'all'
  #query = ''
  #dialog: HTMLDialogElement | null = null
  #controls: HTMLElement | null = null
  #inlineHost: HTMLElement | null = null
  #sheetBody: HTMLElement | null = null
  #trigger: HTMLButtonElement | null = null
  #count: HTMLElement | null = null
  #empty: HTMLElement | null = null
  #input: HTMLInputElement | null = null
  #observer: MutationObserver | null = null
  #media: MediaQueryList | null = null
  #onMedia = (): void => this.#place()
  #drag: { startY: number; base: number; dy: number; lastY: number; lastT: number; velocity: number } | null = null

  connectedCallback(): void {
    if (this.#dialog) return
    this.innerHTML = `
      <div class="d-filter">
        <button class="d-filter-trigger" type="button" aria-haspopup="dialog" aria-expanded="false">
          ${SEARCH_ICON}<span>Filters</span><span class="d-filter-trigger-count" data-trigger-count></span>
        </button>
        <div class="d-filter-inline" data-inline></div>
        <dialog class="d-filter-sheet" aria-label="Filter lectures">
          <div class="d-filter-grip" aria-hidden="true"></div>
          <div class="d-filter-sheet-head">
            <span class="d-filter-sheet-title">Filters</span>
            <button class="d-filter-close" type="button" data-close aria-label="Close filters">${CLOSE_ICON}</button>
          </div>
          <div class="d-filter-sheet-body" data-sheet-body></div>
          <div class="d-filter-sheet-foot">
            <button class="d-filter-done" type="button" data-close data-done>Show all lectures</button>
          </div>
        </dialog>
        <div class="d-filter-controls" data-controls>
          <div class="d-filter-tracks" role="radiogroup" aria-label="Stage">
            <button class="d-filter-track" type="button" role="radio" aria-checked="true" data-track="all">All</button>
            <button class="d-filter-track" type="button" role="radio" aria-checked="false" data-track="rec">Detect · Rec</button>
            <button class="d-filter-track" type="button" role="radio" aria-checked="false" data-track="align">Align · Label</button>
          </div>
          <label class="d-filter-search">
            ${SEARCH_ICON}
            <input type="search" placeholder="Search lectures" aria-label="Search lectures" enterkeyhint="search" autocomplete="off" spellcheck="false">
          </label>
          <span class="d-filter-count" data-count aria-live="polite"></span>
        </div>
      </div>
    `

    this.#dialog = this.querySelector('dialog')
    this.#controls = this.querySelector('[data-controls]')
    this.#inlineHost = this.querySelector('[data-inline]')
    this.#sheetBody = this.querySelector('[data-sheet-body]')
    this.#trigger = this.querySelector('.d-filter-trigger')
    this.#count = this.querySelector('[data-count]')
    this.#input = this.querySelector('input[type="search"]')
    if (!this.#dialog || !this.#controls || !this.#inlineHost || !this.#sheetBody) return

    this.#ensureEmpty()
    this.#place()
    this.#wire()
    this.#observe()
    this.#apply()
  }

  disconnectedCallback(): void {
    this.#observer?.disconnect()
    this.#media?.removeEventListener('change', this.#onMedia)
  }

  /* ---- structure ---- */

  #list(): HTMLElement | null {
    return document.querySelector('.d-index-list')
  }

  #rows(): ReadonlyArray<HTMLElement> {
    const list = this.#list()
    return list ? Array.from(list.querySelectorAll<HTMLElement>('.d-index-row')) : []
  }

  #ensureEmpty(): void {
    const list = this.#list()
    if (!list) return
    if (this.#empty?.isConnected) return
    const empty = document.createElement('p')
    empty.className = 'd-filter-empty'
    empty.hidden = true
    empty.textContent = 'No report matches this filter.'
    list.insertAdjacentElement('afterend', empty)
    this.#empty = empty
  }

  #place(): void {
    if (!this.#controls || !this.#inlineHost || !this.#sheetBody) return
    const mobile = this.#media?.matches ?? window.matchMedia('(max-width: 767px)').matches
    const host = mobile ? this.#sheetBody : this.#inlineHost
    if (this.#controls.parentElement !== host) host.appendChild(this.#controls)
    this.toggleAttribute('data-mobile', mobile)
  }

  #wire(): void {
    this.#media = window.matchMedia('(max-width: 767px)')
    this.#media.addEventListener('change', this.#onMedia)

    this.querySelectorAll<HTMLButtonElement>('.d-filter-track').forEach((button) => {
      button.addEventListener('click', () => {
        const track = (button.dataset.track ?? 'all') as Track
        this.#track = track
        this.querySelectorAll<HTMLButtonElement>('.d-filter-track').forEach((other) => {
          other.setAttribute('aria-checked', String(other === button))
        })
        this.#apply()
      })
    })

    this.#input?.addEventListener('input', () => {
      this.#query = this.#input?.value ?? ''
      this.#apply()
    })

    this.#trigger?.addEventListener('click', () => this.#openSheet())
    this.querySelectorAll<HTMLElement>('[data-close]').forEach((button) => {
      button.addEventListener('click', () => this.#closeSheet())
    })

    this.#dialog?.addEventListener('click', (event) => {
      /* A click on the dialog element itself is a click on the backdrop. */
      if (event.target === this.#dialog) this.#closeSheet()
    })

    this.#dialog?.addEventListener('cancel', (event) => {
      event.preventDefault()
      this.#closeSheet()
    })

    const head = this.querySelector<HTMLElement>('.d-filter-sheet-head')
    const grip = this.#dialog?.querySelector<HTMLElement>('.d-filter-grip')
    head?.addEventListener('pointerdown', this.#onDragStart)
    grip?.addEventListener('pointerdown', this.#onDragStart)
  }

  #observe(): void {
    const list = this.#list()
    if (!list) return
    this.#observer?.disconnect()
    this.#observer = new MutationObserver(() => {
      this.#ensureEmpty()
      this.#apply()
    })
    this.#observer.observe(list, { childList: true, subtree: true })
  }

  /* ---- filtering ---- */

  #matches(row: HTMLElement): boolean {
    if (this.#track !== 'all' && trackOf(row) !== this.#track) return false
    const query = normalize(this.#query.trim())
    if (!query) return true
    const haystack = normalize(row.textContent ?? '')
    return query.split(/\s+/).every((word) => haystack.includes(word))
  }

  #apply(): void {
    const rows = this.#rows()
    /* Nothing to filter: hide the whole control rather than show an empty
       search box over an empty index. */
    this.hidden = rows.length === 0
    if (rows.length === 0) return
    let shown = 0
    for (const row of rows) {
      const visible = this.#matches(row)
      row.hidden = !visible
      if (visible) shown += 1
    }
    if (this.#empty) {
      const showEmpty = shown === 0
      if (showEmpty && this.#empty.hidden) {
        this.#empty.hidden = false
        if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
          this.#empty.animate([{ opacity: 0 }, { opacity: 1 }], {
            duration: 120,
            easing: 'cubic-bezier(0.23, 1, 0.32, 1)',
          })
        }
      } else if (!showEmpty) {
        this.#empty.hidden = true
      }
    }
    const label = `${shown} ${shown === 1 ? 'report' : 'reports'}`
    if (this.#count) this.#count.textContent = label
    const triggerCount = this.querySelector('[data-trigger-count]')
    const active = this.#track !== 'all' || this.#query.trim().length > 0
    if (triggerCount) triggerCount.textContent = active ? String(shown) : ''
    const done = this.querySelector('[data-done]')
    if (done) done.textContent = shown === 0 ? 'No reports' : `Show ${label}`
    this.toggleAttribute('data-filtered', active)
  }

  /* ---- sheet ---- */

  #openSheet(): void {
    if (!this.#dialog) return
    this.#dialog.showModal()
    document.documentElement.classList.add('d-sheet-open')
    this.#dialog.dataset.open = 'true'
    this.#trigger?.setAttribute('aria-expanded', 'true')
    this.#input?.focus({ preventScroll: true })
  }

  #closeSheet(): void {
    const dialog = this.#dialog
    if (!dialog || !dialog.open) return
    dialog.dataset.open = 'false'
    document.documentElement.classList.remove('d-sheet-open')
    this.#trigger?.setAttribute('aria-expanded', 'false')
    this.#trigger?.focus({ preventScroll: true })
    /* Animate out the way it entered (down) instead of snapping shut; the
       drag-dismiss path already finishes its gesture before calling this. */
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) {
      dialog.close()
      dialog.style.transform = ''
      dialog.style.setProperty('--sheet-p', '0')
      return
    }
    dialog.style.transition = 'transform 220ms cubic-bezier(0.23, 1, 0.32, 1)'
    dialog.style.transform = 'translateY(100%)'
    dialog.style.setProperty('--sheet-p', '1')
    window.setTimeout(() => {
      dialog.close()
      dialog.style.transition = ''
      dialog.style.transform = ''
      dialog.style.setProperty('--sheet-p', '0')
    }, 210)
  }

  /* ---- drag-to-dismiss (Chain B: gestures) ---- */

  #onDragStart = (event: PointerEvent): void => {
    const dialog = this.#dialog
    if (!dialog || this.#drag || event.isPrimary === false || event.pointerType === 'mouse') return
    const target = event.target
    if (target instanceof Element && target.closest('button, input, a')) return
    /* Seed from the presentation value so a sheet caught mid-open continues
       from where the finger found it instead of jumping to the top. */
    const matrix = new DOMMatrixReadOnly(getComputedStyle(dialog).transform)
    const base = Number.isFinite(matrix.m42) ? matrix.m42 : 0
    this.#drag = {
      startY: event.clientY,
      base,
      dy: Math.max(0, base),
      lastY: event.clientY,
      lastT: event.timeStamp,
      velocity: 0,
    }
    dialog.style.transition = 'none'
    dialog.style.transform = `translateY(${Math.max(0, base)}px)`
    try {
      dialog.setPointerCapture(event.pointerId)
    } catch {
      /* pointer already released; move/up listeners still track the gesture */
    }
    dialog.addEventListener('pointermove', this.#onDragMove)
    dialog.addEventListener('pointerup', this.#onDragEnd)
    dialog.addEventListener('pointercancel', this.#onDragEnd)
  }

  #onDragMove = (event: PointerEvent): void => {
    const dialog = this.#dialog
    const drag = this.#drag
    if (!dialog || !drag) return
    const raw = drag.base + (event.clientY - drag.startY)
    /* Rubber-band upwards: the sheet has nowhere to go past its top. */
    const dy = raw >= 0 ? raw : Math.max(-24, raw * 0.28)
    /* Sample velocity only on frames long enough to be real input: a
       coalesced pair of events 1ms apart reports a 30x spike that no finger
       can produce, and would dismiss on a 30px drag. */
    const dt = event.timeStamp - drag.lastT
    if (dt >= 4) drag.velocity = (event.clientY - drag.lastY) / dt
    drag.lastY = event.clientY
    drag.lastT = event.timeStamp
    drag.dy = dy
    dialog.style.transform = `translateY(${dy}px)`
    dialog.style.setProperty('--sheet-p', String(Math.min(1, Math.max(0, dy / 320))))
  }

  #onDragEnd = (): void => {
    const dialog = this.#dialog
    const drag = this.#drag
    this.#drag = null
    if (!dialog || !drag) return
    dialog.removeEventListener('pointermove', this.#onDragMove)
    dialog.removeEventListener('pointerup', this.#onDragEnd)
    dialog.removeEventListener('pointercancel', this.#onDragEnd)
    const height = dialog.getBoundingClientRect().height || 320
    const travelled = drag.dy / height
    const flick = drag.velocity > 0.55 && drag.dy > 24
    /* Reduced motion overrides the inline transitions below: instant settle. */
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (travelled > 0.32 || flick) {
      /* Dismiss from the current position: finish the gesture, then close. */
      const ms = reduce ? 1 : flick ? 160 : 220
      dialog.style.transition = `transform ${ms}ms cubic-bezier(0.23, 1, 0.32, 1)`
      dialog.style.transform = `translateY(${height}px)`
      dialog.style.setProperty('--sheet-p', '1')
      window.setTimeout(() => this.#closeSheet(), reduce ? 1 : flick ? 150 : 210)
      return
    }
    dialog.style.transition = `transform ${reduce ? 1 : 240}ms cubic-bezier(0.23, 1, 0.32, 1)`
    dialog.style.transform = 'translateY(0)'
    dialog.style.setProperty('--sheet-p', '0')
    window.setTimeout(() => {
      if (dialog.dataset.open === 'true') dialog.style.transition = ''
    }, reduce ? 10 : 260)
  }
}
