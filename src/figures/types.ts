/* The contract every interactive figure implements.
   A figure is a DPR-scaled CSS-pixel canvas plus declarative controls.
   Controls are data, not markup: FigureViewElement renders Distill-styled
   decoupled-hit-target sliders and radio pills, reads values into FigureParams,
   and redraws immediately on every change. */

export type FigureCanvas = Readonly<{
  ctx: CanvasRenderingContext2D
  w: number
  h: number
  dpr: number
  canvas: HTMLCanvasElement
}>

export type FigureSlider = Readonly<{
  kind: 'Slider'
  id: string
  label: string
  min: number
  max: number
  step: number
  value: number
  unit: string
}>

export type FigureRadio = Readonly<{
  kind: 'Radio'
  name: string
  label: string
  options: ReadonlyArray<Readonly<{ value: string; label: string }>>
}>

export type FigureControl = FigureSlider | FigureRadio

export type FigureParams = Readonly<Record<string, number | string>>

/* One step of a storyboard figure. `t` runs in [0, 1]. Captions are plain
   text (use words or Unicode subscripts like hⱼ — never LaTeX ^, _, {}). */
export type FigureFrame = Readonly<{
  caption: string
  t: number
  /* Optional control state for a narrated step: the host applies these to the
     sliders and radios before drawing, so a caption can name a regime. */
  params?: Readonly<Record<string, number | string>>
}>

export type FrameState = Readonly<{
  index: number
  t: number
  /* Phase in [0, 1] for optional move-and-dwell demo playback (750ms morph + 250ms dwell),
     or seconds of subtle mechanism motion in dark mode. Always 0 under reduced motion. */
  phase: number
  ambient: number
  /* Pointer position in CSS pixels relative to the canvas, when the pointer is
     inside it. Touch counts as inside from pointerdown until pointerup. */
  pointer: Readonly<{ x: number; y: number; inside: boolean }>
}>

export type FigureDraw = (
  canvas: FigureCanvas,
  params: FigureParams,
  frame: FrameState,
) => void

export type FigureSpec = Readonly<{
  id: string
  title: string
  summary: string
  controls: ReadonlyArray<FigureControl>
  frames?: ReadonlyArray<FigureFrame>
  /* Optional Distill move-and-dwell cadence (Study C M9: 750ms morph + 250ms dwell).
     Always renders an explicit Pause/Play button and respects prefers-reduced-motion. */
  moveAndDwell?: Readonly<{
    morphMs?: number
    dwellMs?: number
    autoPlay?: boolean
  }>
  height?: (cssWidth: number) => number
  /* Crosshair cursor + hover probing. */
  probe?: boolean
  /* True when draw reads frame.ambient on every paint (dash flow, playhead
     clocks). The host runs its 30fps loop only for these figures (or while
     playing); static figures paint once per change. Default false. */
  ambientLoop?: boolean
  draw: FigureDraw
}>
