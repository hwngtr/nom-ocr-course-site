/* Claim strips are the one line of text at the top of every plate. At 320px
   the full sentence does not fit inside the canvas, so each figure supplies a
   short variant rather than letting the label run off the plate. */

import { claimStrip } from './plate'
import type { FigureCanvas } from './types'

export const figureClaim = (
  g: FigureCanvas,
  wide: string,
  narrow: string,
  wideReadout: string,
  narrowReadout = wideReadout,
): number => (g.w < 520 ? claimStrip(g, narrow, narrowReadout) : claimStrip(g, wide, wideReadout))
