import * as THREE from 'three'
import type { KeyVariant } from '../types/keypad'

const textureCache = new Map<string, THREE.CanvasTexture>()

const LABEL_COLORS: Record<KeyVariant, string> = {
  digit: '#f8fafc',
  branco: '#111318',
  corrige: '#111318',
  confirma: '#0a140d',
}

export function getKeyLabelTexture(
  label: string,
  variant: KeyVariant,
  aspectRatio: number
): THREE.CanvasTexture {
  const roundedAspect = Math.round(aspectRatio * 100) / 100
  const cacheKey = `${label}:${variant}:${roundedAspect}`
  const existing = textureCache.get(cacheKey)
  if (existing) return existing

  // Keep canvas width consistent so font sizes match in 3D physical scale across keys
  const canvasWidth = 512
  const canvasHeight = Math.max(256, Math.round(canvasWidth / roundedAspect))

  const canvas = document.createElement('canvas')
  canvas.width = canvasWidth
  canvas.height = canvasHeight
  const ctx = canvas.getContext('2d')

  if (ctx) {
    ctx.clearRect(0, 0, canvasWidth, canvasHeight)

    ctx.fillStyle = LABEL_COLORS[variant]
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'

    if (variant === 'digit') {
      // Digit printed cleanly on the left side, leaving the right side for 3D Braille dots
      ctx.font = '700 200px Inter, ui-sans-serif, system-ui, -apple-system, sans-serif'
      ctx.fillText(label, canvasWidth * 0.23, canvasHeight * 0.52, canvasWidth * 0.34)
    } else {
      // Crisp bold BRANCO, CORRIGE, and CONFIRMA labels at matching physical scale
      ctx.font = '800 72px Inter, ui-sans-serif, system-ui, -apple-system, sans-serif'
      ctx.fillText(label, canvasWidth / 2, canvasHeight * 0.5, canvasWidth * 0.84)
    }
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 16
  texture.needsUpdate = true

  textureCache.set(cacheKey, texture)
  return texture
}
