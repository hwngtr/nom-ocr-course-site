import type { FigureSpec } from './types'

import { figures01 } from './01'
import { figures02 } from './02'
import { figures03 } from './03'
import { figures04 } from './04'
import { figures05 } from './05'
import { figures06 } from './06'
import { figures07 } from './07'
import { figures08 } from './08'
import { figures09 } from './09'
import { figures10 } from './10'
import { figures11 } from './11'
import { figures12 } from './12'
import { figures13 } from './13'
import { figures14 } from './14'
import { figures15 } from './15'
import { figuresGuides } from './guides'
import { aboutMap } from './about'

/* Register every authored figure spec here, spreading each week's array. */
const allFigures: ReadonlyArray<FigureSpec> = [
  ...figuresGuides,
  ...figures01,
  ...figures02,
  ...figures03,
  ...figures04,
  ...figures05,
  ...figures06,
  ...figures07,
  ...figures08,
  ...figures09,
  ...figures10,
  ...figures11,
  ...figures12,
  ...figures13,
  ...figures14,
  ...figures15,
  aboutMap,
]

export const figures: Readonly<Record<string, FigureSpec>> = Object.fromEntries(
  allFigures.map((spec) => [spec.id, spec]),
)
