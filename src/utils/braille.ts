import type { DigitKey } from '../types/keypad'

export type BrailleDot = 1 | 2 | 3 | 4 | 5 | 6

/**
 * Standard 6-dot Braille cell positions:
 *   1  4
 *   2  5
 *   3  6
 *
 * Number sign prefix (⠼): dots 3, 4, 5, 6
 */
export const BRAILLE_NUMBER_SIGN: BrailleDot[] = [3, 4, 5, 6]

/**
 * Standard Braille numeral cells (equivalent to letters a–j, preceded by ⠼).
 */
export const BRAILLE_DIGIT_DOTS: Record<DigitKey, BrailleDot[]> = {
  '1': [1],
  '2': [1, 2],
  '3': [1, 4],
  '4': [1, 4, 5],
  '5': [1, 5],
  '6': [1, 2, 4],
  '7': [1, 2, 4, 5],
  '8': [1, 2, 5],
  '9': [2, 4],
  '0': [2, 4, 5],
}

export interface BrailleDotCoord {
  x: number
  z: number
}

const DOT_COL_SPACING = 0.095
const DOT_ROW_SPACING = 0.105
const PREFIX_CELL_LEFT_X = 0.04
const DIGIT_CELL_LEFT_X = 0.27

function dotToCellOffset(dot: BrailleDot): { col: number; row: number } {
  switch (dot) {
    case 1:
      return { col: 0, row: -1 }
    case 2:
      return { col: 0, row: 0 }
    case 3:
      return { col: 0, row: 1 }
    case 4:
      return { col: 1, row: -1 }
    case 5:
      return { col: 1, row: 0 }
    case 6:
      return { col: 1, row: 1 }
  }
}

/**
 * Computes local [x, z] positions on a digit keycap top surface for the
 * two-cell Braille numeral representation (⠼ prefix + digit cell).
 */
export function getBrailleDotCoords(digit: DigitKey): BrailleDotCoord[] {
  const coords: BrailleDotCoord[] = []

  for (const dot of BRAILLE_NUMBER_SIGN) {
    const { col, row } = dotToCellOffset(dot)
    coords.push({
      x: PREFIX_CELL_LEFT_X + col * DOT_COL_SPACING,
      z: row * DOT_ROW_SPACING,
    })
  }

  for (const dot of BRAILLE_DIGIT_DOTS[digit]) {
    const { col, row } = dotToCellOffset(dot)
    coords.push({
      x: DIGIT_CELL_LEFT_X + col * DOT_COL_SPACING,
      z: row * DOT_ROW_SPACING,
    })
  }

  return coords
}
