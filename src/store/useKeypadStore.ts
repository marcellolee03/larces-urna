import { create } from 'zustand'
import { isDigitKey, type KeyId, type KeyVariant } from '../types/keypad'
import { playConfirmaChime, playKeyPressSound, playKeyReleaseSound } from '../utils/sound'

const MAX_INPUT_LENGTH = 24

export type KeypadStatus = 'idle' | 'typing' | 'branco' | 'confirmed'

function getVariant(key: KeyId): KeyVariant {
  if (key === 'branco' || key === 'corrige' || key === 'confirma') return key
  return 'digit'
}

interface KeypadState {
  value: string
  status: KeypadStatus
  confirmedValue: string | null
  lastPressedKey: KeyId | null
  pressedKeys: Partial<Record<KeyId, boolean>>
  soundEnabled: boolean
  pressKey: (key: KeyId) => void
  releaseKey: (key: KeyId) => void
  releaseAllKeys: () => void
  clearValue: () => void
  toggleSound: () => void
}

export const useKeypadStore = create<KeypadState>((set, get) => ({
  value: '',
  status: 'idle',
  confirmedValue: null,
  lastPressedKey: null,
  pressedKeys: {},
  soundEnabled: true,

  pressKey: (key) => {
    const state = get()
    if (state.pressedKeys[key]) return

    let nextValue = state.value
    let nextStatus: KeypadStatus = state.status
    let nextConfirmed = state.confirmedValue
    let playConfirmTone = false

    if (isDigitKey(key)) {
      if (state.status === 'branco' || state.status === 'confirmed') {
        nextValue = key
        nextConfirmed = null
      } else if (nextValue.length < MAX_INPUT_LENGTH) {
        nextValue += key
      }
      nextStatus = 'typing'
    } else if (key === 'corrige') {
      nextValue = ''
      nextStatus = 'idle'
      nextConfirmed = null
    } else if (key === 'branco') {
      nextValue = ''
      nextStatus = 'branco'
      nextConfirmed = null
    } else if (key === 'confirma') {
      if (state.status === 'branco') {
        nextConfirmed = 'BRANCO'
        nextStatus = 'confirmed'
        playConfirmTone = true
      } else if (state.value.length > 0) {
        nextConfirmed = state.value
        nextStatus = 'confirmed'
        playConfirmTone = true
      }
    }

    if (state.soundEnabled) {
      playKeyPressSound(getVariant(key))
      if (playConfirmTone) {
        playConfirmaChime()
      }
    }

    set({
      value: nextValue,
      status: nextStatus,
      confirmedValue: nextConfirmed,
      lastPressedKey: key,
      pressedKeys: {
        ...state.pressedKeys,
        [key]: true,
      },
    })
  },

  releaseKey: (key) => {
    const state = get()
    if (!state.pressedKeys[key]) return

    if (state.soundEnabled) {
      playKeyReleaseSound()
    }

    const nextPressed = { ...state.pressedKeys }
    delete nextPressed[key]
    set({ pressedKeys: nextPressed })
  },

  releaseAllKeys: () => {
    set({ pressedKeys: {} })
  },

  clearValue: () => {
    set({ value: '', status: 'idle', confirmedValue: null })
  },

  toggleSound: () => {
    set((state) => ({ soundEnabled: !state.soundEnabled }))
  },
}))
