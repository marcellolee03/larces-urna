import type { KeyVariant } from '../types/keypad'

let audioCtx: AudioContext | null = null

// "sons/inter.wav" and "sons/fim.wav" from the TSE's 2024 voting simulator.
const confirmationSounds =
  typeof Audio === 'undefined'
    ? null
    : {
        intermediate: new Audio(new URL('../assets/urna-inter.wav', import.meta.url).href),
        final: new Audio(new URL('../assets/urna-fim.wav', import.meta.url).href),
      }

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

function playSwitchClick(
  ctx: AudioContext,
  start: number,
  frequency: number,
  volume: number,
  duration: number,
): void {
  const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * duration), ctx.sampleRate)
  const samples = buffer.getChannelData(0)
  for (let i = 0; i < samples.length; i++) {
    const decay = Math.exp(-5 * i / samples.length)
    samples[i] = (Math.random() * 2 - 1) * decay
  }

  const click = ctx.createBufferSource()
  click.buffer = buffer

  const resonance = ctx.createBiquadFilter()
  resonance.type = 'bandpass'
  resonance.frequency.value = frequency
  resonance.Q.value = 1.15

  const gain = ctx.createGain()
  gain.gain.value = volume

  click.connect(resonance)
  resonance.connect(gain)
  gain.connect(ctx.destination)
  click.start(start)
}

export function playKeyPressSound(variant: KeyVariant = 'digit'): void {
  const ctx = getAudioContext()
  if (!ctx) return

  const now = ctx.currentTime
  const isDigit = variant === 'digit'

  // The switch snaps first, then the keycap hits the bottom of its travel.
  playSwitchClick(ctx, now, isDigit ? 4800 : 4100, 0.42, 0.010)
  playSwitchClick(ctx, now + 0.009, isDigit ? 1700 : 1350, 0.23, 0.016)
}

export function playConfirmaChime(isFinal: boolean): void {
  if (!confirmationSounds) return

  const { intermediate, final } = confirmationSounds
  const audio = isFinal ? final : intermediate
  if (isFinal) intermediate.pause()
  audio.currentTime = 0
  void audio.play().catch(() => {
    // Keep vote confirmation working if the browser blocks audio playback.
  })
}

export function playKeyReleaseSound(): void {
  const ctx = getAudioContext()
  if (!ctx) return

  playSwitchClick(ctx, ctx.currentTime, 3200, 0.14, 0.009)
}
