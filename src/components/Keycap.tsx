import { useEffect, useMemo, useRef, useState } from 'react'
import { RoundedBox } from '@react-three/drei'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import * as THREE from 'three'
import { useKeypadStore } from '../store/useKeypadStore'
import { isDigitKey, type KeyDefinition, type KeyVariant } from '../types/keypad'
import { getBrailleDotCoords } from '../utils/braille'
import { getKeyLabelTexture } from '../utils/keyTexture'

interface KeycapProps {
  keyDef: KeyDefinition
  position: [number, number, number]
}

const PRESS_TRAVEL = 0.12

const BASE_COLORS: Record<KeyVariant, string> = {
  digit: '#1f2128',
  branco: '#eceef2',
  corrige: '#ea580c',
  confirma: '#16a34a',
}

const HOVER_COLORS: Record<KeyVariant, string> = {
  digit: '#2b2e38',
  branco: '#ffffff',
  corrige: '#f97316',
  confirma: '#22c55e',
}

const PRESSED_COLORS: Record<KeyVariant, string> = {
  digit: '#1b302b',
  branco: '#d4d8e0',
  corrige: '#c2410c',
  confirma: '#15803d',
}

const EMISSIVE_COLORS: Record<KeyVariant, string> = {
  digit: '#34d399',
  branco: '#f8fafc',
  corrige: '#fb923c',
  confirma: '#4ade80',
}

export function Keycap({ keyDef, position }: KeycapProps) {
  const movingGroupRef = useRef<THREE.Group>(null)
  const pointerPressedRef = useRef(false)

  const [hovered, setHovered] = useState(false)

  const isPressed = useKeypadStore((state) => Boolean(state.pressedKeys[keyDef.id]))
  const pressKey = useKeypadStore((state) => state.pressKey)
  const releaseKey = useKeypadStore((state) => state.releaseKey)

  const topY = keyDef.height

  const labelTexture = useMemo(
    () => getKeyLabelTexture(keyDef.label, keyDef.variant, keyDef.width / keyDef.depth),
    [keyDef.label, keyDef.variant, keyDef.width, keyDef.depth]
  )

  const brailleDots = useMemo(
    () => (isDigitKey(keyDef.id) ? getBrailleDotCoords(keyDef.id) : []),
    [keyDef.id]
  )

  useEffect(() => {
    return () => {
      document.body.style.cursor = 'auto'
    }
  }, [])

  useFrame((_, delta) => {
    const group = movingGroupRef.current
    if (!group) return
    const targetY = isPressed ? -PRESS_TRAVEL : hovered ? 0.015 : 0
    const speed = isPressed ? 38 : 22
    group.position.y = THREE.MathUtils.damp(group.position.y, targetY, speed, delta)
  })

  const handlePointerOver = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation()
    setHovered(true)
    document.body.style.cursor = 'pointer'
  }

  const handlePointerOut = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation()
    setHovered(false)
    document.body.style.cursor = 'auto'

    if (pointerPressedRef.current) {
      pointerPressedRef.current = false
      releaseKey(keyDef.id)
    }
  }

  const handlePointerDown = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation()
    pointerPressedRef.current = true
    pressKey(keyDef.id)
  }

  const handlePointerUp = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation()
    if (pointerPressedRef.current) {
      pointerPressedRef.current = false
      releaseKey(keyDef.id)
    }
  }

  const capColor = isPressed
    ? PRESSED_COLORS[keyDef.variant]
    : hovered
      ? HOVER_COLORS[keyDef.variant]
      : BASE_COLORS[keyDef.variant]

  const isColoredAction = keyDef.variant !== 'digit'

  return (
    <group position={position}>
      <group
        ref={movingGroupRef}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        {/* Single seamless keycap without stepped skirt or outer border */}
        <RoundedBox
          args={[keyDef.width, keyDef.height, keyDef.depth]}
          radius={0.055}
          smoothness={4}
          position={[0, keyDef.height / 2, 0]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial
            color={capColor}
            roughness={isColoredAction ? 0.36 : 0.42}
            metalness={isColoredAction ? 0.06 : 0.12}
            emissive={EMISSIVE_COLORS[keyDef.variant]}
            emissiveIntensity={isPressed ? 0.15 : 0}
          />
        </RoundedBox>

        {/* Crisp procedural legend on transparent plane */}
        <mesh
          position={[0, topY + 0.003, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <planeGeometry args={[keyDef.width * 0.88, keyDef.depth * 0.86]} />
          <meshBasicMaterial
            map={labelTexture}
            transparent
            toneMapped={false}
            polygonOffset
            polygonOffsetFactor={-1}
          />
        </mesh>

        {/* Raised 3D tactile Braille dots (⠼ prefix + digit cell) in black */}
        {brailleDots.map((dot, idx) => (
          <mesh
            key={idx}
            position={[dot.x, topY + 0.002, dot.z]}
            scale={[1, 0.72, 1]}
            castShadow
            receiveShadow
          >
            <sphereGeometry args={[0.027, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial
              color="#0a0b0e"
              roughness={0.28}
              metalness={0.18}
            />
          </mesh>
        ))}

        {/* Tactile homing mark on key 5 */}
        {keyDef.hasHomingBar && (
          <RoundedBox
            args={[0.16, 0.014, 0.026]}
            radius={0.006}
            smoothness={2}
            position={[0, topY + 0.007, keyDef.depth * 0.34]}
          >
            <meshStandardMaterial color="#e4e4e7" roughness={0.35} metalness={0.2} />
          </RoundedBox>
        )}
      </group>
    </group>
  )
}
