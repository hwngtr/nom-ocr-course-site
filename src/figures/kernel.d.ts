export type Box = Readonly<{ x: number; y: number; w: number; h: number }>
export type Frame = Readonly<{ left: number; right: number; top: number; bottom: number }>

export type FigureContext = Readonly<{
  ctx: CanvasRenderingContext2D
  w: number
  h: number
  dpr: number
  canvas: HTMLCanvasElement
}>

export type Projection = Readonly<{
  x: (value: number) => number
  y: (value: number) => number
  invX: (pixel: number) => number
  invY: (pixel: number) => number
  k: number
  box: Box
  frame: Frame
}>

export type FigureHandle = Readonly<{
  redraw: () => void
  dispose: () => void
  readonly width: number
  readonly height: number
}>

export type FigureOptions = Readonly<{
  height?: number | ((cssWidth: number) => number)
  draw: (g: FigureContext) => void
}>

export type TextOptions = Readonly<{
  size?: number
  weight?: number
  color?: string
  align?: CanvasTextAlign
  baseline?: CanvasTextBaseline
  font?: string
  halo?: boolean
  haloColor?: string
  haloWidth?: number
}>

export type FitOptions = Readonly<{
  box?: Box
  x: readonly [number, number]
  y: readonly [number, number]
  yUp?: boolean
  fill?: boolean
}>

export type AxesOptions = FitOptions &
  Readonly<{
    xTicks?: number
    yTicks?: number
    xLabel?: string
    yLabel?: string
    grid?: boolean
  }>

type ColorRole =
  | 'system'
  | 'counter'
  | 'reference'
  | 'signal'
  | 'accent'
  | 'ink'
  | 'muted'
  | 'tick'
  | 'rule'
  | 'grid'
  | 'stage'
  | 'paper'

export const Plot: Readonly<{
  __bounds: boolean
  __canvasSize: Readonly<{ w: number; h: number }> | null
  COLOR: Readonly<Record<ColorRole, string>>
  COLOR_DARK: Readonly<Record<ColorRole, string>>
  SIZE: Readonly<{ tick: number; label: number; claim: number; title: number; min: number }>
  LINE: Readonly<{ contour: number; hair: number; guide: number; data: number; halo: number }>
  FONT: string
  MONO: string
  isDark: () => boolean
  isLightInk: (color: string) => boolean
  reducedMotion: () => boolean
  easeOut: (t: number) => number
  figure: (canvas: HTMLCanvasElement, options: FigureOptions) => FigureHandle
  text: (ctx: CanvasRenderingContext2D, text: string, x: number, y: number, options?: TextOptions) => number
  measure: (ctx: CanvasRenderingContext2D, text: string, size?: number, weight?: number, font?: string) => number
  ellipsis: (
    ctx: CanvasRenderingContext2D,
    text: string,
    maxWidth: number,
    size?: number,
    weight?: number,
    font?: string,
  ) => string
  tint: (base: string, t: number, alpha?: number) => string
  fit: (g: FigureContext, options: FitOptions) => Projection
  axes: (g: FigureContext, options: AxesOptions) => Projection
  ticks: (min: number, max: number, count?: number) => ReadonlyArray<number>
}>

export type Projection = Readonly<{
  x: (value: number) => number
  y: (value: number) => number
  invX: (pixel: number) => number
  invY: (pixel: number) => number
  k: number
  box: Box
  frame: Frame
}>

export type FigureHandle = Readonly<{
  redraw: () => void
  dispose: () => void
  readonly width: number
  readonly height: number
}>

export type FigureOptions = Readonly<{
  height?: number | ((cssWidth: number) => number)
  draw: (g: FigureContext) => void
}>

export type TextOptions = Readonly<{
  size?: number
  weight?: number
  color?: string
  align?: CanvasTextAlign
  baseline?: CanvasTextBaseline
  font?: string
  halo?: boolean
  haloColor?: string
  haloWidth?: number
}>

export type FitOptions = Readonly<{
  box?: Box
  x: readonly [number, number]
  y: readonly [number, number]
  yUp?: boolean
  fill?: boolean
}>

export type AxesOptions = FitOptions &
  Readonly<{
    xTicks?: number
    yTicks?: number
    xLabel?: string
    yLabel?: string
    grid?: boolean
  }>

type ColorRole =
  | 'system'
  | 'counter'
  | 'reference'
  | 'signal'
  | 'accent'
  | 'ink'
  | 'muted'
  | 'tick'
  | 'rule'
  | 'grid'
  | 'stage'
  | 'paper'

export const Plot: Readonly<{
  __bounds: boolean
  __canvasSize: Readonly<{ w: number; h: number }> | null
  COLOR: Readonly<Record<ColorRole, string>>
  COLOR_DARK: Readonly<Record<ColorRole, string>>
  SIZE: Readonly<{ tick: number; label: number; claim: number; title: number; min: number }>
  LINE: Readonly<{ contour: number; hair: number; guide: number; data: number; halo: number }>
  FONT: string
  MONO: string
  isDark: () => boolean
  isLightInk: (color: string) => boolean
  reducedMotion: () => boolean
  easeOut: (t: number) => number
  figure: (canvas: HTMLCanvasElement, options: FigureOptions) => FigureHandle
  text: (ctx: CanvasRenderingContext2D, text: string, x: number, y: number, options?: TextOptions) => number
  measure: (ctx: CanvasRenderingContext2D, text: string, size?: number, weight?: number, font?: string) => number
  ellipsis: (
    ctx: CanvasRenderingContext2D,
    text: string,
    maxWidth: number,
    size?: number,
    weight?: number,
    font?: string,
  ) => string
  tint: (base: string, t: number, alpha?: number) => string
  fit: (g: FigureContext, options: FitOptions) => Projection
  axes: (g: FigureContext, options: AxesOptions) => Projection
  ticks: (min: number, max: number, count?: number) => ReadonlyArray<number>
  contours: (ctx: CanvasRenderingContext2D, options: ContourOptions) => ReadonlyArray<Contour>
  describe: (canvas: HTMLCanvasElement, label: string, fallback?: string) => void
}>
