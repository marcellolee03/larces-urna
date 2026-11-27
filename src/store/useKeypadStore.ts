import { create } from 'zustand'
import { data } from '../data/data'
import { isDigitKey, type KeyId, type KeyVariant } from '../types/keypad'
import { playConfirmaChime, playKeyPressSound, playKeyReleaseSound } from '../utils/sound'

export type KeypadStatus = 'idle' | 'typing' | 'branco' | 'invalid'

let ballotId: string | undefined

function getVariant(key: KeyId): KeyVariant {
  if (key === 'branco' || key === 'corrige' || key === 'confirma') return key
  return 'digit'
}

interface KeypadState {
  value: string
  status: KeypadStatus
  // One candidate number per category, in ballot order. Null is a blank vote.
  votes: (number | null)[]
  submission: 'voting' | 'saving' | 'saved' | 'error'
  lastPressedKey: KeyId | null
  pressedKeys: Partial<Record<KeyId, boolean>>
  pressKey: (key: KeyId) => void
  releaseKey: (key: KeyId) => void
  releaseAllKeys: () => void
  clearValue: () => void
  saveBallot: () => Promise<void>
}

export const useKeypadStore = create<KeypadState>((set, get) => ({
  value: '',
  status: 'idle',
  votes: [],
  submission: 'voting',
  lastPressedKey: null,
  pressedKeys: {},

  pressKey: (key) => {
    const state = get()
    const category = data[state.votes.length]
    if (state.submission === 'error' && key === 'confirma') {
      void state.saveBallot()
      return
    }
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

    const isFinalVote = votes.length === data.length
    if (votes !== state.votes) {
      playConfirmaChime(isFinalVote)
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

    if (isFinalVote) void state.saveBallot()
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

  saveBallot: async () => {
    const { votes, submission } = get()
    if (votes.length === 0 || votes.length !== data.length || submission === 'saving' || submission === 'saved') return

    set({ submission: 'saving' })
    try {
      ballotId ??= Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) =>
        byte.toString(16).padStart(2, '0')
      ).join('')
      const response = await fetch('/api/apuracao', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: ballotId, votes }),
        signal: AbortSignal.timeout(10000),
      })
      if (response.status !== 204) throw new Error('A apuração não confirmou o recebimento.')
    } catch {
      set({ submission: 'error' })
      return
    }
    set({ submission: 'saved' })
  },
}))
