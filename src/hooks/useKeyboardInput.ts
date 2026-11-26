import { useEffect } from 'react'
import { useKeypadStore } from '../store/useKeypadStore'
import type { KeyId } from '../types/keypad'

function mapKeyboardEventToKeyId(event: KeyboardEvent): KeyId | null {
  if (event.ctrlKey || event.metaKey || event.altKey) {
    return null
  }

  // Prefer physical key codes for top-row digits and numpad digits
  if (event.code.startsWith('Digit') && event.code.length === 6) {
    const digit = event.code[5]
    if (digit >= '0' && digit <= '9') return digit as KeyId
  }

  if (event.code.startsWith('Numpad') && event.code.length === 7) {
    const digit = event.code[6]
    if (digit >= '0' && digit <= '9') return digit as KeyId
  }

  // Fallback to event.key for virtual/non-standard keyboards
  if (event.key.length === 1 && event.key >= '0' && event.key <= '9') {
    return event.key as KeyId
  }

  if (event.key === 'Enter' || event.code === 'NumpadEnter') return 'confirma'
  if (event.key === 'Backspace' || event.key === 'Escape' || event.key === 'Delete') return 'corrige'
  if (event.code === 'KeyB' || event.key.toLowerCase() === 'b') return 'branco'

  return null
}

export function useKeyboardInput(): void {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const keyId = mapKeyboardEventToKeyId(event)
      if (!keyId) return

      event.preventDefault()
      if (event.repeat) return

      useKeypadStore.getState().pressKey(keyId)
    }

    const handleKeyUp = (event: KeyboardEvent) => {
      const keyId = mapKeyboardEventToKeyId(event)
      if (!keyId) return

      useKeypadStore.getState().releaseKey(keyId)
    }

    const handleReleaseAll = () => {
      useKeypadStore.getState().releaseAllKeys()
    }

    const handleVisibilityChange = () => {
      if (document.hidden) {
        useKeypadStore.getState().releaseAllKeys()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)
    window.addEventListener('blur', handleReleaseAll)
    document.addEventListener('visibilitychange', handleVisibilityChange)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
      window.removeEventListener('blur', handleReleaseAll)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [])
}
