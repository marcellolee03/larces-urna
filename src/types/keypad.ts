export type DigitKey = '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9'
export type ActionKey = 'branco' | 'corrige' | 'confirma'
export type KeyId = DigitKey | ActionKey

export type KeyVariant = 'digit' | 'branco' | 'corrige' | 'confirma'

export interface KeyDefinition {
  id: KeyId
  label: string
  x: number
  z: number
  width: number
  depth: number
  height: number
  variant: KeyVariant
  hasHomingBar?: boolean
}

const DIGIT_WIDTH = 1.06
const DIGIT_DEPTH = 0.68
const DIGIT_HEIGHT = 0.28
const DIGIT_PITCH_X = 1.2
const DIGIT_PITCH_Z = 0.88

const ACTION_WIDTH = 1.24
const ACTION_X = 1.83

const COL_0_X = -1.92
const COL_1_X = COL_0_X + DIGIT_PITCH_X // -0.72
const COL_2_X = COL_1_X + DIGIT_PITCH_X // +0.48

// 4 rows centered symmetrically around z = 0
const ROW_0_Z = -1.32
const ROW_1_Z = ROW_0_Z + DIGIT_PITCH_Z // -0.44
const ROW_2_Z = ROW_1_Z + DIGIT_PITCH_Z // +0.44
const ROW_3_Z = ROW_2_Z + DIGIT_PITCH_Z // +1.32

// CONFIRMA stretches from the start of row 3 (ROW_2_Z - DIGIT_DEPTH / 2)
// all the way to the end of row 4 (ROW_3_Z + DIGIT_DEPTH / 2)
const CONFIRMA_DEPTH = DIGIT_PITCH_Z + DIGIT_DEPTH // 1.56
const CONFIRMA_Z = (ROW_2_Z + ROW_3_Z) / 2 // +0.88

export const KEYPAD_LAYOUT: KeyDefinition[] = [
  // Row 1: 1 2 3 | BRANCO
  { id: '1', label: '1', x: COL_0_X, z: ROW_0_Z, width: DIGIT_WIDTH, depth: DIGIT_DEPTH, height: DIGIT_HEIGHT, variant: 'digit' },
  { id: '2', label: '2', x: COL_1_X, z: ROW_0_Z, width: DIGIT_WIDTH, depth: DIGIT_DEPTH, height: DIGIT_HEIGHT, variant: 'digit' },
  { id: '3', label: '3', x: COL_2_X, z: ROW_0_Z, width: DIGIT_WIDTH, depth: DIGIT_DEPTH, height: DIGIT_HEIGHT, variant: 'digit' },
  { id: 'branco', label: 'BRANCO', x: ACTION_X, z: ROW_0_Z, width: ACTION_WIDTH, depth: DIGIT_DEPTH, height: DIGIT_HEIGHT, variant: 'branco' },

  // Row 2: 4 5 6 | CORRIGE
  { id: '4', label: '4', x: COL_0_X, z: ROW_1_Z, width: DIGIT_WIDTH, depth: DIGIT_DEPTH, height: DIGIT_HEIGHT, variant: 'digit' },
  { id: '5', label: '5', x: COL_1_X, z: ROW_1_Z, width: DIGIT_WIDTH, depth: DIGIT_DEPTH, height: DIGIT_HEIGHT, variant: 'digit', hasHomingBar: true },
  { id: '6', label: '6', x: COL_2_X, z: ROW_1_Z, width: DIGIT_WIDTH, depth: DIGIT_DEPTH, height: DIGIT_HEIGHT, variant: 'digit' },
  { id: 'corrige', label: 'CORRIGE', x: ACTION_X, z: ROW_1_Z, width: ACTION_WIDTH, depth: DIGIT_DEPTH, height: DIGIT_HEIGHT, variant: 'corrige' },

  // Row 3: 7 8 9
  { id: '7', label: '7', x: COL_0_X, z: ROW_2_Z, width: DIGIT_WIDTH, depth: DIGIT_DEPTH, height: DIGIT_HEIGHT, variant: 'digit' },
  { id: '8', label: '8', x: COL_1_X, z: ROW_2_Z, width: DIGIT_WIDTH, depth: DIGIT_DEPTH, height: DIGIT_HEIGHT, variant: 'digit' },
  { id: '9', label: '9', x: COL_2_X, z: ROW_2_Z, width: DIGIT_WIDTH, depth: DIGIT_DEPTH, height: DIGIT_HEIGHT, variant: 'digit' },

  // Row 4: centered 0
  { id: '0', label: '0', x: COL_1_X, z: ROW_3_Z, width: DIGIT_WIDTH, depth: DIGIT_DEPTH, height: DIGIT_HEIGHT, variant: 'digit' },

  // Right column rows 3–4: CONFIRMA
  { id: 'confirma', label: 'CONFIRMA', x: ACTION_X, z: CONFIRMA_Z, width: ACTION_WIDTH, depth: CONFIRMA_DEPTH, height: DIGIT_HEIGHT, variant: 'confirma' },
]

export function isDigitKey(key: KeyId): key is DigitKey {
  return key.length === 1 && key >= '0' && key <= '9'
}
