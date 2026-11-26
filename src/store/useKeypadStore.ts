import { create } from 'zustand'
import { data } from '../data/data'
import { isDigitKey, type KeyId, type KeyVariant } from '../types/keypad'
import { playConfirmaChime, playKeyPressSound, playKeyReleaseSound } from '../utils/sound'

export type KeypadStatus = 'idle' | 'typing' | 'branco' | 'invalid'

function getVariant(key: KeyId): KeyVariant {
  if (key === 'branco' || key === 'corrige' || key === 'confirma') return key
  return 'digit'
}

interface KeypadState {
  value: string
  status: KeypadStatus
  // One candidate number per category, in ballot order. Null is a blank vote.
  votes: (number | null)[]
  lastPressedKey: KeyId | null
  pressedKeys: Partial<Record<KeyId, boolean>>
  pressKey: (key: KeyId) => void
  releaseKey: (key: KeyId) => void
  releaseAllKeys: () => void
  clearValue: () => void
}

export const useKeypadStore = create<KeypadState>((set, get) => ({
  value: '',
  status: 'idle',
  votes: [],
  lastPressedKey: null,
  pressedKeys: {},

  pressKey: (key) => {
    const state = get()
    const category = data[state.votes.length]
    if (!category || state.pressedKeys[key]) return

    let { value, status, votes } = state

    if (isDigitKey(key)) {
      value = key
      status = 'typing'
    } else if (key === 'corrige') {
      value = ''
      status = 'idle'
    } else if (key === 'branco') {
      value = ''
      status = 'branco'
    } else {
      const candidateNumber = Number(value)
      if (status === 'branco' || (candidateNumber >= 1 && candidateNumber <= category.candidatos.length)) {
        votes = [...votes, status === 'branco' ? null : candidateNumber]
        value = ''
        status = 'idle'
      } else if (value) {
        status = 'invalid'
      }
    }

    if (votes !== state.votes) {
      playConfirmaChime(votes.length === data.length)
    } else {
      playKeyPressSound(getVariant(key))
    }

    set({
      value,
      status,
      votes,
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

    if (key !== 'confirma') {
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
    set({ value: '', status: 'idle' })
  },
}))
