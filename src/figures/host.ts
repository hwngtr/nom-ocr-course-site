/* Distill.pub v2 interactive figure host custom element:
   - Immediate static first paint (0 blank canvases; Study C M5 remediation)
   - Dual IntersectionObserver: 2*vh preload + 0px active onscreen/offscreen pause (Study C M4)
   - Decoupled-hit-target #ff6600 sliders (Study C M3, M7)
   - Interruptible <=280ms ease-out pointer steps vs instant keyboard arrow steps
   - Optional move-and-dwell cadence (750ms morph + 250ms dwell) with Pause/Play & reduced-motion guard */

import { Schema } from 'effect'
import { CustomElement } from 'foldkit'

import { Plot, type FigureHandle } from './kernel'
import { figures } from './registry'
import type { FigureControl, FigureParams } from './types'

export const FigureView = CustomElement.define({
  tag: 'figure-view',
  properties: {
    figureId: Schema.String,
    label: Schema.String,
    compact: Schema.Boolean,
  },
  events: {},
})

const stepDigits = (step: number): number =>
  step >= 1 ? 0 : Math.min(4, Math.ceil(-Math.log10(step) - 1e-9))

const snapToStep = (value: number, step: number): number =>
  Number((Math.round(value / step) * step).toFixed(stepDigits(step)))

const pad = (value: number): string => String(value).padStart(2, '0')

const controlElement = (control: FigureControl, scope: string): HTMLElement => {
  if (control.kind === 'Slider') {
    const wrap = document.createElement('label')
    wrap.className = 'd-slider-control'
    const header = document.createElement('span')
    header.className = 'd-slider-header'
    const name = document.createElement('span')
    name.className = 'd-slider-label'
    name.textContent = control.label
    const output = document.createElement('output')
    output.className = 'd-slider-value'
    const domId = `${scope}-${control.id}`
    output.htmlFor = domId
    header.append(name, output)

    const input = document.createElement('input')
    input.type = 'range'
    input.className = 'd-slider-input'
    input.id = domId
    input.name = domId
    input.dataset.param = control.id
    input.min = String(control.min)
    input.max = String(control.max)
    input.step = String(control.step)
    input.value = String(control.value)

    const show = () => {
      output.textContent = `${snapToStep(Number(input.value), control.step)}${control.unit}`
    }
    input.addEventListener('input', show)
    show()
    wrap.append(header, input)
    return wrap
  }

  const fieldset = document.createElement('fieldset')
  fieldset.className = 'd-radio-control'
  const legend = document.createElement('legend')
  legend.textContent = control.label
  fieldset.appendChild(legend)
  const group = document.createElement('div')
  group.className = 'd-radio-options'
  control.options.forEach((option, index) => {
    const label = document.createElement('label')
    label.className = 'd-radio-option'
    const input = document.createElement('input')
    input.type = 'radio'
    input.name = `${scope}-${control.name}`
    input.dataset.param = control.name
    input.value = option.value
    input.checked = index === 0
    const span = document.createElement('span')
    span.textContent = option.label
    label.append(input, span)
    group.appendChild(label)
  })
  fieldset.appendChild(group)
  return fieldset
}

/* Narrated steps can carry a control state. Apply it to the real inputs (so the
   sliders visibly move) and let the normal input handler repaint. */
const applyFrameParams = (root: HTMLElement, params?: Readonly<Record<string, number | string>>): void => {
  if (!params) return
  for (const [name, value] of Object.entries(params)) {
    /* Radios are namespaced by figure and carry their logical name in
       data-param: two figures using "model" must not share a document-wide
       radio group, or mounting the second unchecks the first. */
    const radios = Array.from(
      root.querySelectorAll<HTMLInputElement>(`input[type="radio"][data-param="${CSS.escape(name)}"]`),
    )
    if (radios.length > 0) {
      const target = radios.find((el) => el.value === String(value))
      const current = radios.find((el) => el.checked)
      if (target && target !== current) {
        target.checked = true
        target.dispatchEvent(new Event('change', { bubbles: true }))
      }
      continue
    }
    const slider = root.querySelector<HTMLInputElement>(
      `input[type="range"][data-param="${CSS.escape(name)}"]`,
    )
    if (!slider || slider.value === String(value)) continue
    slider.value = String(value)
    slider.dispatchEvent(new Event('input', { bubbles: true }))
    slider.dispatchEvent(new Event('change', { bubbles: true }))
  }
}

const paramsFromControls = (root: HTMLElement): FigureParams => {
  const params: Record<string, number | string> = {}
  root.querySelectorAll<HTMLInputElement>('input[type="range"]').forEach((input) => {
    params[input.dataset.param ?? input.name] = snapToStep(Number(input.value), Number(input.step) || 1)
  })
  root.querySelectorAll<HTMLInputElement>('input[type="radio"]:checked').forEach((input) => {
    params[input.dataset.param ?? input.name] = input.value
  })
  return params
}

export class FigureViewElement extends HTMLElement {
  #figureId = ''
  #label = ''
  #compact = false
  #mountedId = ''
  #figure: FigureHandle | null = null
  #frame = 0
  #displayT = 0
  #motion = 0
  #phase = 0
  #ambient = 0
  #playing = false
  #ambientLoop = false
  #loopRaf = 0
  #loopLastTick = 0
  #loopLastPaint = 0
  #loopClockMs = 0
  #ambientClockMs = 0
  #onscreen = false
  #activeObserver: IntersectionObserver | null = null
  #motionQuery: MediaQueryList | null = null
  #playButton: HTMLButtonElement | null = null
  #morphMs = 750
  #dwellMs = 250
  #pointer = { x: 0, y: 0, inside: false }
  #pointerFrame = 0
  #appliedParams: Record<string, number | string> | null = null
  #captionEl: HTMLElement | null = null

  #onThemeOrMotion = () => {
    this.#figure?.redraw()
    this.#syncLoop()
  }

  #onVisibility = (): void => {
    this.#syncLoop()
  }

  get figureId(): string {
    return this.#figureId
  }
  set figureId(value: string) {
    if (value === this.#figureId) return
    this.#figureId = value
    if (this.isConnected) this.#mount()
  }

  get label(): string {
    return this.#label
  }
  set label(value: string) {
    this.#label = value
    const canvas = this.querySelector('canvas')
    if (canvas) canvas.setAttribute('aria-label', value)
  }

  get compact(): boolean {
    return this.#compact
  }
  set compact(value: boolean) {
    if (value === this.#compact) return
    this.#compact = value
    if (this.isConnected) {
      this.#mountedId = ''
      this.#mount()
    }
  }

  connectedCallback() {
    document.addEventListener('visibilitychange', this.#onVisibility)
    this.#motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    this.#motionQuery.addEventListener('change', this.#onThemeOrMotion)
    this.#mount()
  }

  disconnectedCallback() {
    document.removeEventListener('visibilitychange', this.#onVisibility)
    this.#motionQuery?.removeEventListener('change', this.#onThemeOrMotion)
    this.#motionQuery = null
    this.#activeObserver?.disconnect()
    this.#activeObserver = null
    this.#stopLoop()
    this.#cancelMotion()
    if (this.#pointerFrame !== 0) {
      cancelAnimationFrame(this.#pointerFrame)
      this.#pointerFrame = 0
    }
    this.#figure?.dispose()
    this.#figure = null
    this.replaceChildren()
    this.#mountedId = ''
  }

  #mount() {
    if (this.#mountedId === this.#figureId) return
    const spec = figures[this.#figureId]
    if (!spec) return
    this.#mountedId = this.#figureId
    this.#ambientLoop = spec.ambientLoop === true
    this.#frame = 0
    this.#phase = 0
    this.#loopClockMs = 0
    this.#cancelMotion()
    this.#stopLoop()
    this.#figure?.dispose()

    const controls = document.createElement('div')
    controls.className = 'figure-controls'
    if (!this.#compact) {
      spec.controls.forEach((control) => controls.appendChild(controlElement(control, this.#figureId)))
    }

    if (!this.#compact && spec.moveAndDwell) {
      this.#morphMs = spec.moveAndDwell.morphMs ?? 750
      this.#dwellMs = spec.moveAndDwell.dwellMs ?? 250
      this.#playing = (spec.moveAndDwell.autoPlay ?? true) && !Plot.reducedMotion()
      const btn = document.createElement('button')
      btn.type = 'button'
      btn.className = 'figure-play-toggle'
      const syncBtn = () => {
        btn.textContent = this.#playing ? 'Pause' : 'Play'
        btn.setAttribute('aria-pressed', String(this.#playing))
      }
      btn.addEventListener('click', () => {
        this.#playing = !this.#playing
        syncBtn()
        if (!Plot.reducedMotion()) {
          btn.getAnimations().forEach((animation) => animation.cancel())
          btn.animate(
            [{ opacity: 0.4, transform: 'scale(0.97)' }, { opacity: 1, transform: 'scale(1)' }],
            { duration: 120, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' },
          )
        }
        this.#syncLoop()
      })
      syncBtn()
      this.#playButton = btn
      controls.appendChild(btn)
    } else {
      this.#playing = false
      this.#playButton = null
    }

    const canvas = document.createElement('canvas')
    canvas.className = 'figure-canvas'
    canvas.setAttribute('role', 'img')
    canvas.setAttribute('aria-label', this.#label || spec.summary)
    canvas.setAttribute('width', '888')
    canvas.setAttribute('height', '320')
    if (spec.probe) canvas.style.cursor = 'crosshair'

    const queueProbe = () => {
      if (this.#pointerFrame !== 0) return
      this.#pointerFrame = requestAnimationFrame(() => {
        this.#pointerFrame = 0
        if (this.#onscreen) this.#figure?.redraw()
      })
    }
    const setPointer = (event: PointerEvent) => {
      const box = canvas.getBoundingClientRect()
      if (box.width === 0 || box.height === 0) return
      this.#pointer = {
        x: ((event.clientX - box.left) / box.width) * canvas.clientWidth,
        y: ((event.clientY - box.top) / box.height) * canvas.clientHeight,
        inside: true,
      }
      queueProbe()
    }
    canvas.addEventListener('pointermove', setPointer, { passive: true })
    canvas.addEventListener('pointerdown', setPointer, { passive: true })
    canvas.addEventListener('pointerleave', () => {
      this.#pointer = { x: 0, y: 0, inside: false }
      queueProbe()
    })
    canvas.addEventListener('pointercancel', () => {
      this.#pointer = { x: 0, y: 0, inside: false }
      queueProbe()
    })

    const frames = this.#compact ? undefined : spec.frames
    this.#appliedParams = frames?.[0]?.params ?? null
    if (frames && frames[0]?.params) applyFrameParams(controls, frames[0].params)
    this.#displayT = frames && frames.length > 0 ? (frames[0]?.t ?? 0) : 0
    const story = frames && frames.length > 1 ? document.createElement('div') : null
    let count: HTMLElement | null = null
    let caption: HTMLElement | null = null
    let previous: HTMLButtonElement | null = null
    let next: HTMLButtonElement | null = null

    if (story) {
      story.className = 'figure-story'
      const nav = document.createElement('div')
      nav.className = 'figure-story-nav'
      previous = document.createElement('button')
      previous.type = 'button'
      previous.className = 'figure-story-step'
      previous.setAttribute('aria-label', 'Previous frame')
      previous.textContent = '←'
      count = document.createElement('span')
      count.className = 'figure-story-count'
      count.setAttribute('aria-hidden', 'true')
      next = document.createElement('button')
      next.type = 'button'
      next.className = 'figure-story-step'
      next.setAttribute('aria-label', 'Next frame')
      next.textContent = '→'
      nav.append(previous, count, next)
      caption = document.createElement('p')
      this.#captionEl = caption
      caption.className = 'figure-story-caption'
      caption.setAttribute('aria-live', 'polite')
      story.append(nav, caption)

      const step = (delta: number, instant = false) => {
        if (!frames) return
        const index = Math.max(0, Math.min(frames.length - 1, this.#frame + delta))
        if (index === this.#frame) return
        this.#frame = index
        this.#appliedParams = frames[index]?.params ?? null
        applyFrameParams(controls, frames[index]?.params)
        this.#syncStory(frames, count, caption, previous, next)
        const target = frames[index]
        if (!target) return
        if (instant) {
          this.#cancelMotion()
          this.#displayT = target.t
          this.#figure?.redraw()
        } else {
          this.#animateTo(target.t)
        }
      }
      previous.addEventListener('click', () => step(-1))
      next.addEventListener('click', () => step(1))
      story.addEventListener('keydown', (event) => {
        if (event.key === 'ArrowLeft') {
          event.preventDefault()
          step(-1, true)
        } else if (event.key === 'ArrowRight') {
          event.preventDefault()
          step(1, true)
        }
      })
      this.#syncStory(frames ?? [], count, caption, previous, next)
    }

    const parts: Array<HTMLElement> = []
    if (!this.#compact && controls.childElementCount > 0) parts.push(controls)
    parts.push(canvas)
    if (story) parts.push(story)
    this.replaceChildren(...parts)

    /* Re-apply the open frame's control state once the controls are in the
       document: a radio group only behaves as a group after insertion. */
    if (frames && frames[this.#frame]?.params) {
      applyFrameParams(controls, frames[this.#frame]?.params)
    }

    const onControl = () => {
      this.#cancelMotion()
      const target = frames?.[this.#frame]
      if (target) this.#displayT = target.t
      /* Cohesion: a manual tweak departs from the narrated step. The caption
         must say so instead of describing a state the plate no longer shows;
         tweaking back to the step's values restores its caption. */
      if (target && this.#appliedParams && this.#captionEl) {
        const now = paramsFromControls(controls)
        const diverged = Object.entries(this.#appliedParams).some(([key, value]) => {
          const current = now[key]
          return typeof value === 'number'
            ? typeof current !== 'number' || Math.abs(current - value) > 1e-9
            : current !== value
        })
        this.#fadeCaption(
          this.#captionEl,
          diverged ? 'Free play — your settings. Step to resume the story.' : target.caption,
        )
      }
      this.#figure?.redraw()
    }
    controls.addEventListener('input', onControl)
    controls.addEventListener('change', onControl)

    this.#figure = Plot.figure(canvas, {
      height: (cssWidth) =>
        spec.height ? spec.height(cssWidth) : Math.max(240, Math.min(420, cssWidth * 0.5)),
      draw: (g) =>
        spec.draw(
          { ctx: g.ctx, w: g.w, h: g.h, dpr: g.dpr, canvas: g.canvas },
          paramsFromControls(controls),
          {
            index: this.#frame,
            t: this.#displayT,
            phase: Plot.reducedMotion() ? 0 : this.#phase,
            ambient: Plot.reducedMotion() ? 0 : this.#ambient,
            pointer: this.#pointer,
          },
        ),
    })

    /* Dual-purpose viewport governance: active playback/ambient pauses offscreen */
    this.#activeObserver?.disconnect()
    if (typeof IntersectionObserver !== 'undefined') {
      this.#activeObserver = new IntersectionObserver(
        (entries) => {
          this.#onscreen = entries.some((entry) => entry.isIntersecting)
          this.#syncLoop()
        },
        { rootMargin: '0px', threshold: 0.01 },
      )
      this.#activeObserver.observe(canvas)
    } else {
      this.#onscreen = true
    }
    this.#syncLoop()
  }

  #animateTo(target: number): void {
    this.#cancelMotion()
    const from = this.#displayT
    if (from === target || Plot.reducedMotion()) {
      this.#displayT = target
      this.#figure?.redraw()
      return
    }
    /* Demo-repo cadence refuses `ease-in` on the move itself: interchange
       steps use a 350ms ease-in-out so marks travel while labels stay legible. */
    const duration = 350
    const start = performance.now()
    let lastDrawnT = Number.NaN
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration)
      const eased = progress < 0.5 ? 4 * progress ** 3 : 1 - (-2 * progress + 2) ** 3 / 2
      this.#displayT = from + (target - from) * eased
      if (progress === 1 || Number.isNaN(lastDrawnT) || Math.abs(this.#displayT - lastDrawnT) > 0.015) {
        lastDrawnT = this.#displayT
        this.#figure?.redraw()
      }
      if (progress < 1) {
        this.#motion = requestAnimationFrame(tick)
      } else {
        this.#displayT = target
        this.#motion = 0
        this.#figure?.redraw()
      }
    }
    this.#motion = requestAnimationFrame(tick)
  }

  #loopWanted(): boolean {
    if (Plot.reducedMotion() || !this.#onscreen || document.hidden || !this.#figure) return false
    /* Ambient mechanism motion: the 30fps loop runs only while playing or
       for figures that opted in via spec.ambientLoop (dash flow, playhead
       clocks). Static figures paint on change (controls, pointer, resize,
       step tweens) instead of repainting identical frames forever. */
    return this.#playing || (Plot.isDark() && this.#ambientLoop)
  }

  #syncLoop(): void {
    if (this.#playButton) {
      this.#playButton.hidden = Plot.reducedMotion()
    }
    if (this.#loopWanted()) {
      if (this.#loopRaf === 0) {
        this.#loopLastTick = 0
        this.#loopLastPaint = 0
        this.#loopRaf = requestAnimationFrame(this.#tickLoop)
      }
    } else {
      this.#stopLoop()
    }
  }

  #stopLoop(): void {
    if (this.#loopRaf !== 0) {
      cancelAnimationFrame(this.#loopRaf)
      this.#loopRaf = 0
    }
    this.#loopLastTick = 0
    this.#loopLastPaint = 0
  }

  #tickLoop = (now: number): void => {
    this.#loopRaf = 0
    if (!this.#loopWanted() || !this.isConnected) return
    if (this.#loopLastTick !== 0) {
      const dt = Math.min(50, now - this.#loopLastTick)
      /* Ambient clock keeps running even when playback is paused (theirs). */
      this.#ambient += dt / 1000
      this.#ambientClockMs += dt
      if (this.#playing) {
        const cycle = this.#morphMs + this.#dwellMs
        this.#loopClockMs = (this.#loopClockMs + dt) % (cycle * 2)
        const forward = this.#loopClockMs < cycle
        const inCycle = this.#loopClockMs % cycle
        const raw = inCycle < this.#morphMs ? Plot.easeOut(inCycle / this.#morphMs) : 1
        this.#phase = forward ? raw : 1 - raw
      }
    }
    this.#loopLastTick = now
    /* 30fps paint cap: ambient + playback both run on this loop at 33ms. */
    if (now - this.#loopLastPaint >= 33) {
      this.#loopLastPaint = now
      this.#figure?.redraw()
    }
    this.#loopRaf = requestAnimationFrame(this.#tickLoop)
  }

  #cancelMotion(): void {
    if (this.#motion !== 0) {
      cancelAnimationFrame(this.#motion)
      this.#motion = 0
    }
  }

  #fadeCaption(el: HTMLElement, text: string): void {
    if (el.textContent === text) return
    if (Plot.reducedMotion()) {
      el.textContent = text
      return
    }
    el.getAnimations().forEach((animation) => animation.cancel())
    el.animate(
      [{ opacity: 0, filter: 'blur(2px)' }, { opacity: 1, filter: 'blur(0px)' }],
      { duration: 120, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' },
    )
    el.textContent = text
  }

  #syncStory(
    frames: ReadonlyArray<{ caption: string }>,
    count: HTMLElement | null,
    caption: HTMLElement | null,
    previous: HTMLButtonElement | null,
    next: HTMLButtonElement | null,
  ) {
    const frame = frames[this.#frame]
    if (count) count.textContent = `${pad(this.#frame + 1)} / ${pad(frames.length)}`
    if (caption && frame) this.#fadeCaption(caption, frame.caption)
    if (previous) previous.disabled = this.#frame === 0
    if (next) next.disabled = this.#frame === frames.length - 1
  }
}
