import type { KeyVariant } from '../types/keypad'

let audioCtx: AudioContext | null = null

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null
  if (!audioCtx) {
    const AudioContextCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AudioContextCtor) return null
    audioCtx = new AudioContextCtor()
  }
  if (audioCtx.state === 'suspended') {
    void audioCtx.resume()
  }
  return audioCtx
}

export function playKeyPressSound(variant: KeyVariant = 'digit'): void {
  const ctx = getAudioContext()
  if (!ctx) return

  const now = ctx.currentTime

  // Short crisp tactile switch click (bandpass-filtered noise)
  const bufferSize = Math.floor(ctx.sampleRate * 0.018)
  const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
  const data = noiseBuffer.getChannelData(0)
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.25))
  }

  const noise = ctx.createBufferSource()
  noise.buffer = noiseBuffer

  const filter = ctx.createBiquadFilter()
  filter.type = 'bandpass'
  filter.frequency.value = variant === 'digit' ? 2400 : 2000
  filter.Q.value = 1.8

  const noiseGain = ctx.createGain()
  noiseGain.gain.setValueAtTime(0.16, now)
  noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.018)

  noise.connect(filter)
  filter.connect(noiseGain)
  noiseGain.connect(ctx.destination)
  noise.start(now)

  // Low mechanical bottom-out thock
  const osc = ctx.createOscillator()
  osc.type = 'triangle'
  const baseFreq =
    variant === 'corrige' ? 150 : variant === 'branco' ? 175 : variant === 'confirma' ? 210 : 195
  osc.frequency.setValueAtTime(baseFreq, now)
  osc.frequency.exponentialRampToValueAtTime(65, now + 0.04)

  const oscGain = ctx.createGain()
  oscGain.gain.setValueAtTime(0.12, now)
  oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.045)

  osc.connect(oscGain)
  oscGain.connect(ctx.destination)
  osc.start(now)
  osc.stop(now + 0.05)

  // Subtle classic keypad beep for digits, branco & corrige
  if (variant === 'digit' || variant === 'branco' || variant === 'corrige') {
    const beep = ctx.createOscillator()
    beep.type = 'sine'
    beep.frequency.setValueAtTime(variant === 'corrige' ? 520 : 880, now)

    const beepGain = ctx.createGain()
    beepGain.gain.setValueAtTime(0.035, now)
    beepGain.gain.exponentialRampToValueAtTime(0.001, now + 0.055)

    beep.connect(beepGain)
    beepGain.connect(ctx.destination)
    beep.start(now)
    beep.stop(now + 0.06)
  }
}

/**
 * Classic Urna Eletrônica confirmation trill chime ("pilililili")
 */
export function playConfirmaChime(): void {
  const ctx = getAudioContext()
  if (!ctx) return

  const now = ctx.currentTime
  const notes = [1046.5, 1318.5, 1046.5, 1318.5, 1568.0]
  const noteStep = 0.075

  notes.forEach((freq, i) => {
    const start = now + i * noteStep
    const duration = i === notes.length - 1 ? 0.2 : 0.068

    const osc = ctx.createOscillator()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(freq, start)

    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0.001, start)
    gain.gain.linearRampToValueAtTime(0.09, start + 0.008)
    gain.gain.exponentialRampToValueAtTime(0.001, start + duration)

    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(start)
    osc.stop(start + duration + 0.01)
  })
}

export function playKeyReleaseSound(): void {
  const ctx = getAudioContext()
  if (!ctx) return

  const now = ctx.currentTime
  const osc = ctx.createOscillator()
  osc.type = 'sine'
  osc.frequency.setValueAtTime(340, now)
  osc.frequency.exponentialRampToValueAtTime(180, now + 0.02)

  const gain = ctx.createGain()
  gain.gain.setValueAtTime(0.03, now)
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.022)

  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.start(now)
  osc.stop(now + 0.025)
}
