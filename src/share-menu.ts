/* Share menu for a lecture report.
 *
 * Promoted from the prototype (Quiet shell + Card destination): a byline
 * popover that copies the lecture link, hands it to a mail/chat app, or opens
 * a downloadable share card.
 *
 * Motion is deliberate and small: the popover is occasional UI, so it gets a
 * 140 ms translate-and-fade from its trigger, 100 ms on exit; the card sheet is
 * a modal and gets 180 ms in, 140 ms out. Visibility is transitioned in CSS so
 * both surfaces stay interruptible and no timer decides when they disappear.
 */

import { Schema } from 'effect'
import { CustomElement } from 'foldkit'

export const ShareMenu = CustomElement.define({
  tag: 'share-menu',
  properties: {
    kicker: Schema.String,
    title: Schema.String,
    deck: Schema.String,
  },
  events: {},
})

const LINK_ICON =
  '<svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M6.5 9.5 9.5 6.5M5 11l-1 1a2.8 2.8 0 0 1-4-4l2-2a2.8 2.8 0 0 1 4 0M11 5l1-1a2.8 2.8 0 0 1 4 4l-2 2a2.8 2.8 0 0 1-4 0"/></svg>'
const COPY_ICON =
  '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><rect x="5" y="5" width="9" height="9" rx="1.5"/><path d="M11 5V3.5A1.5 1.5 0 0 0 9.5 2h-6A1.5 1.5 0 0 0 2 3.5v6A1.5 1.5 0 0 0 3.5 11H5"/></svg>'
const MAIL_ICON =
  '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><rect x="1.5" y="3" width="13" height="10" rx="1.5"/><path d="m2 4 6 5 6-5"/></svg>'
const CHAT_ICON =
  '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><path d="M2 3.5h12v8H8l-3.5 2.5V11.5H2z"/></svg>'
const BADGE_ICON =
  '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><rect x="2" y="2" width="12" height="12" rx="1.5"/><path d="M5.5 8.5 7 10l3.5-4"/></svg>'
const CARD_ICON =
  '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><rect x="1.5" y="3" width="13" height="10" rx="1.5"/><path d="M1.5 6.5h13"/></svg>'
const DOWNLOAD_ICON =
  '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M8 2v8M4.5 7 8 10.5 11.5 7M2.5 13.5h11"/></svg>'

export class ShareMenuElement extends HTMLElement {
  static observedAttributes = ['kicker', 'title', 'deck']

  #pop: HTMLElement | null = null
  #trigger: HTMLButtonElement | null = null
  #sheet: HTMLElement | null = null
  #canvas: HTMLCanvasElement | null = null
  #urlOut: HTMLElement | null = null
  #copyBtn: HTMLButtonElement | null = null
  #copyStatus: HTMLElement | null = null
  #opener: HTMLElement | null = null
  #openTimer = 0

  get kicker(): string {
    return this.getAttribute('kicker') ?? ''
  }
  set kicker(value: string) {
    this.setAttribute('kicker', value)
  }
  get title(): string {
    return this.getAttribute('title') ?? ''
  }
  set title(value: string) {
    this.setAttribute('title', value)
  }
  get deck(): string {
    return this.getAttribute('deck') ?? ''
  }
  set deck(value: string) {
    this.setAttribute('deck', value)
  }

  attributeChangedCallback(): void {
    if (this.#canvas) this.#drawCard()
  }

  connectedCallback(): void {
    if (this.#trigger) return
    this.innerHTML = `
      <div class="d-share" data-open="false" data-card="false">
        <button class="d-share-trigger" type="button" aria-haspopup="dialog" aria-expanded="false">
          ${LINK_ICON}<span>Share</span>
        </button>

        <div class="d-share-pop" role="dialog" aria-label="Share this lecture" tabindex="-1">
          <p class="d-share-label">Share this lecture</p>
          <div class="d-share-url" data-url></div>
          <div class="d-share-rows">
            <button class="d-share-row" type="button" data-act="copy">
              <span class="d-share-icon">${COPY_ICON}</span>
              <span class="d-share-row-label">Copy link</span>
              <span class="d-share-status" aria-live="polite"></span>
            </button>
            <a class="d-share-row" data-act="mail" href="#">
              <span class="d-share-icon">${MAIL_ICON}</span>
              <span class="d-share-row-label">Email</span>
              <span class="d-share-hint" aria-hidden="true">↗</span>
            </a>
            <a class="d-share-row" data-act="wa" target="_blank" rel="noopener noreferrer" href="#">
              <span class="d-share-icon">${CHAT_ICON}</span>
              <span class="d-share-row-label">WhatsApp</span>
              <span class="d-share-hint" aria-hidden="true">↗</span>
            </a>
            <a class="d-share-row" data-act="li" target="_blank" rel="noopener noreferrer" href="#">
              <span class="d-share-icon">${BADGE_ICON}</span>
              <span class="d-share-row-label">LinkedIn</span>
              <span class="d-share-hint" aria-hidden="true">↗</span>
            </a>
            <div class="d-share-rule" role="presentation"></div>
            <button class="d-share-row" type="button" data-act="card">
              <span class="d-share-icon">${CARD_ICON}</span>
              <span class="d-share-row-label">Share as card…</span>
            </button>
          </div>
        </div>

        <div class="d-share-backdrop" role="presentation" data-act="close-card"></div>
        <div class="d-share-sheet" role="dialog" aria-modal="true" aria-label="Share card" tabindex="-1">
          <div class="d-share-sheet-head">
            <span class="d-share-sheet-label">Share card</span>
            <button class="d-share-sheet-close" type="button" data-act="close-card" aria-label="Close">×</button>
          </div>
          <canvas class="d-share-canvas" width="1200" height="630" role="img" aria-label="Preview of the share card"></canvas>
          <div class="d-share-sheet-actions">
            <button class="d-share-primary" type="button" data-act="download">${DOWNLOAD_ICON}<span>Download PNG</span></button>
            <button class="d-share-secondary" type="button" data-act="markdown">${COPY_ICON}<span>Copy as Markdown</span></button>
            <span class="d-share-note" aria-hidden="true">1200 × 630</span>
          </div>
        </div>
      </div>
    `

    const root = this.querySelector<HTMLElement>('.d-share')
    this.#pop = this.querySelector('.d-share-pop')
    this.#trigger = this.querySelector('.d-share-trigger')
    this.#sheet = this.querySelector('.d-share-sheet')
    this.#canvas = this.querySelector('canvas')
    this.#urlOut = this.querySelector('[data-url]')
    this.#copyBtn = this.querySelector('[data-act="copy"]')
    this.#copyStatus = this.querySelector('.d-share-status')
    if (!root || !this.#pop || !this.#trigger || !this.#sheet || !this.#canvas) return
    const rootEl = root

    this.#trigger.addEventListener('click', () => {
      if (rootEl.dataset.open === 'true') {
        this.#closePop(true)
        return
      }
      /* Keyboard opens land on the first row; pointer opens stay on the
         container so no row is ringed before the user asks for it. */
      this.#openPop(this.#trigger?.matches(':focus-visible') ?? false)
    })

    this.#pop.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        event.stopPropagation()
        this.#closePop(true)
      }
    })

    this.addEventListener('click', (event) => {
      const el = event.target
      if (!(el instanceof Element)) return
      const action = el.closest<HTMLElement>('[data-act]')?.dataset.act
      switch (action) {
        case 'close-card':
          this.#closeCard(true)
          break
        case 'card':
          this.#closePop(false)
          this.#openCard()
          break
        case 'download':
          this.#download()
          break
        case 'markdown':
          void this.#copyMarkdown()
          break
      }
    })

    this.#copyBtn?.addEventListener('click', () => void this.#copyLink())

    this.#sheet.addEventListener('keydown', this.#trapTab)
    document.addEventListener('pointerdown', this.#onOutside, true)
    document.addEventListener('keydown', this.#onKey, true)

    this.#sync()
  }

  disconnectedCallback(): void {
    this.#sheet?.removeEventListener('keydown', this.#trapTab)
    document.removeEventListener('pointerdown', this.#onOutside, true)
    document.removeEventListener('keydown', this.#onKey, true)
    window.clearTimeout(this.#openTimer)
  }

  /* ---- state ---- */

  #root(): HTMLElement | null {
    return this.querySelector<HTMLElement>('.d-share')
  }

  #baseUrl(): string {
    const raw = location.hash.replace(/^#/, '')
    const slug = raw.split('#')[0]
    return `${location.origin}${location.pathname}#${slug}`
  }

  #shareUrl(): string {
    return this.#baseUrl()
  }

  #displayUrl(): string {
    return this.#shareUrl().replace(location.origin, '')
  }

  #sync(): void {
    if (this.#urlOut) this.#urlOut.textContent = this.#displayUrl()
    const url = this.#shareUrl()
    const title = `${this.kicker} — ${this.title}`
    this.querySelector<HTMLAnchorElement>('[data-act="mail"]')?.setAttribute(
      'href',
      `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(`From Nôm OCR — Project WS26:\n${url}`)}`,
    )
    this.querySelector<HTMLAnchorElement>('[data-act="wa"]')?.setAttribute(
      'href',
      `https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`,
    )
    this.querySelector<HTMLAnchorElement>('[data-act="li"]')?.setAttribute(
      'href',
      `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
    )
  }

  #openPop(fromKeyboard: boolean): void {
    const root = this.#root()
    if (!root || !this.#trigger || !this.#pop) return
    this.#sync()
    this.#opener = this.#trigger
    root.dataset.open = 'true'
    this.#trigger.setAttribute('aria-expanded', 'true')
    if (fromKeyboard) this.#pop.querySelector<HTMLElement>('.d-share-row')?.focus({ preventScroll: true })
    else this.#pop.focus({ preventScroll: true })
  }

  #closePop(restoreFocus: boolean): void {
    const root = this.#root()
    if (!root || !this.#trigger) return
    root.dataset.open = 'false'
    this.#trigger.setAttribute('aria-expanded', 'false')
    if (this.#copyStatus) this.#copyStatus.textContent = ''
    if (restoreFocus) this.#trigger.focus({ preventScroll: true })
  }

  #openCard(): void {
    const root = this.#root()
    if (!root || !this.#sheet) return
    this.#drawCard()
    this.#opener = this.#root()?.querySelector<HTMLElement>('.d-share-trigger') ?? null
    root.dataset.card = 'true'
    this.#sheet.focus({ preventScroll: true })
  }

  #closeCard(restoreFocus = true): void {
    const root = this.#root()
    if (!root) return
    root.dataset.card = 'false'
    if (restoreFocus) this.#opener?.focus({ preventScroll: true })
  }

  /* The card sheet is modal: Tab must not walk into the page behind it. */
  #trapTab = (event: KeyboardEvent): void => {
    if (event.key !== 'Tab' || !this.#sheet) return
    const focusable = Array.from(
      this.#sheet.querySelectorAll<HTMLElement>('button, a[href], input, [tabindex]:not([tabindex="-1"])'),
    ).filter((el) => !el.hasAttribute('disabled'))
    if (focusable.length === 0) return
    const first = focusable[0] as HTMLElement
    const last = focusable[focusable.length - 1] as HTMLElement
    const active = document.activeElement
    if (event.shiftKey && (active === first || active === this.#sheet)) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && active === last) {
      event.preventDefault()
      first.focus()
    }
  }

  #onOutside = (event: PointerEvent): void => {
    const target = event.target
    if (!(target instanceof Node)) return
    if (this.#pop?.contains(target) || this.#trigger?.contains(target)) return
    if (this.#root()?.dataset.open === 'true') this.#closePop(false)
  }

  #onKey = (event: KeyboardEvent): void => {
    if (event.key !== 'Escape') return
    const root = this.#root()
    if (!root) return
    if (root.dataset.card === 'true') {
      event.stopPropagation()
      this.#closeCard(true)
    } else if (root.dataset.open === 'true') {
      event.stopPropagation()
      this.#closePop(true)
    }
  }

  /* ---- actions ---- */

  async #writeClipboard(text: string): Promise<boolean> {
    try {
      await navigator.clipboard.writeText(text)
      return true
    } catch {
      const area = document.createElement('textarea')
      area.value = text
      area.setAttribute('readonly', '')
      area.style.position = 'fixed'
      area.style.top = '-1000px'
      document.body.appendChild(area)
      area.select()
      let ok = false
      try {
        ok = document.execCommand('copy')
      } catch {
        ok = false
      }
      area.remove()
      return ok
    }
  }

  async #copyLink(): Promise<void> {
    const ok = await this.#writeClipboard(this.#shareUrl())
    if (this.#copyStatus) {
      this.#copyStatus.textContent = ok ? 'Copied' : 'Copy failed'
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        this.#copyStatus.getAnimations().forEach((animation) => animation.cancel())
        this.#copyStatus.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: 120,
          easing: 'cubic-bezier(0.23, 1, 0.32, 1)',
        })
      }
    }
    window.clearTimeout(this.#openTimer)
    this.#openTimer = window.setTimeout(() => {
      if (this.#copyStatus) this.#copyStatus.textContent = ''
    }, 1400)
  }

  async #copyMarkdown(): Promise<void> {
    const md = `### ${this.kicker} ${this.title}\n\n> ${this.deck}\n\n[Read the report](${this.#baseUrl()})`
    const ok = await this.#writeClipboard(md)
    const btn = this.querySelector<HTMLElement>('[data-act="markdown"] span:last-child')
    if (!btn) return
    const original = btn.textContent ?? 'Copy as Markdown'
    btn.textContent = ok ? 'Markdown copied' : 'Copy failed'
    window.setTimeout(() => {
      btn.textContent = original
    }, 1600)
  }

  #download(): void {
    const canvas = this.#canvas
    if (!canvas?.toBlob) return
    this.#drawCard()
    canvas.toBlob((blob) => {
      if (!blob) return
      const url = URL.createObjectURL(blob)
      const anchor = document.createElement('a')
      anchor.href = url
      anchor.download = `${this.kicker.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-share-card.png`
      anchor.click()
      window.setTimeout(() => URL.revokeObjectURL(url), 4000)
    }, 'image/png')
  }

  /* ---- share card ---- */

  #drawCard(): void {
    const canvas = this.#canvas
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const W = 1200
    const H = 630
    canvas.width = W
    canvas.height = H

    /* Institute plate: black ground, bone mono type, one green registration bar. */
    ctx.fillStyle = '#000000'
    ctx.fillRect(0, 0, W, H)
    ctx.strokeStyle = '#222222'
    ctx.lineWidth = 1
    ctx.strokeRect(0.5, 0.5, W - 1, H - 1)

    ctx.fillStyle = '#34d399'
    ctx.fillRect(72, 74, 28, 4)

    const mono = 'Consolas, "Andale Mono", "Ubuntu Mono", ui-monospace, monospace'

    ctx.fillStyle = 'rgba(241, 239, 232, 0.5)'
    ctx.font = `400 15px ${mono}`
    ctx.fillText(this.kicker.toUpperCase().split('').join(' ').replace(/\s+/g, '  ').trim(), 112, 80)

    ctx.font = `500 46px ${mono}`
    const titleLines = this.#fitText(ctx, this.title, 980, 3)
    ctx.font = `400 21px ${mono}`
    const deckLines = this.#fitText(ctx, this.deck, 940, 3)

    const lineHeight = 54
    const deckHeight = 32
    const blockH = titleLines.length * lineHeight + 34 + deckLines.length * deckHeight
    const zoneTop = 150
    const zoneBottom = H - 128
    const start = zoneTop + Math.max(0, (zoneBottom - zoneTop - blockH) / 2)

    ctx.fillStyle = '#f1efe8'
    ctx.font = `500 46px ${mono}`
    titleLines.forEach((line, index) => ctx.fillText(line, 72, start + index * lineHeight))

    const ruleY = start + titleLines.length * lineHeight - 12
    ctx.strokeStyle = '#222222'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(72, ruleY)
    ctx.lineTo(W - 72, ruleY)
    ctx.stroke()

    ctx.fillStyle = 'rgba(241, 239, 232, 0.62)'
    ctx.font = `400 21px ${mono}`
    deckLines.forEach((line, index) => ctx.fillText(line, 72, ruleY + 38 + index * deckHeight))

    ctx.strokeStyle = '#222222'
    ctx.beginPath()
    ctx.moveTo(72, H - 92)
    ctx.lineTo(W - 72, H - 92)
    ctx.stroke()

    ctx.fillStyle = '#f1efe8'
    ctx.font = `500 16px ${mono}`
    ctx.fillText('NÔM OCR — PROJECT WS26', 72, H - 52)

    ctx.fillStyle = 'rgba(241, 239, 232, 0.4)'
    ctx.font = `400 15px ${mono}`
    ctx.textAlign = 'right'
    const path = this.#displayUrl()
    ctx.fillText(path.length > 62 ? `${path.slice(0, 59)}…` : path, W - 72, H - 52)
    ctx.textAlign = 'left'
  }

  /** Greedy wrap that truncates the final line instead of dropping words. */
  #fitText(
    ctx: CanvasRenderingContext2D,
    text: string,
    maxWidth: number,
    maxLines: number,
  ): ReadonlyArray<string> {
    const words = text.split(/\s+/).filter(Boolean)
    const lines: Array<string> = []
    let line = ''
    for (let index = 0; index < words.length; index += 1) {
      const word = words[index] as string
      const candidate = line ? `${line} ${word}` : word
      if (ctx.measureText(candidate).width <= maxWidth) {
        line = candidate
        continue
      }
      if (line) {
        lines.push(line)
        line = word
      } else {
        lines.push(word)
        line = ''
      }
      if (lines.length === maxLines - 1) {
        const rest = words.slice(index).join(' ')
        const truncated = this.#ellipsize(ctx, rest, maxWidth)
        lines.push(truncated)
        return lines
      }
    }
    if (line) lines.push(line)
    return lines.slice(0, maxLines)
  }

  #ellipsize(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
    if (ctx.measureText(text).width <= maxWidth) return text
    let value = text
    while (value.length > 1 && ctx.measureText(`${value}…`).width > maxWidth) {
      value = value.slice(0, -1)
    }
    return `${value.trimEnd()}…`
  }
}
