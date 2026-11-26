import { RoundedBox } from '@react-three/drei'
import type { RefObject } from 'react'
import type { Mesh } from 'three'
import { KEYPAD_LAYOUT } from '../types/keypad'
import { Keycap } from './Keycap'

const KEY_MOUNT_Y = 0.242
const TOP_EXTENSION = 0.48
const CHASSIS_DEPTH = 3.88 + TOP_EXTENSION
const CHASSIS_Z = -TOP_EXTENSION / 2
export const CHASSIS_CORNER_RADIUS = 0.16

export function NumberPad({ chassisRef }: { chassisRef: RefObject<Mesh | null> }) {
  return (
    <group position={[0, 0, 0]} rotation={[0.36, 0, 0]}>
      {/* Uniform matte charcoal keypad housing with extended top */}
      <RoundedBox
        ref={chassisRef}
        args={[5.46, 0.48, CHASSIS_DEPTH]}
        radius={CHASSIS_CORNER_RADIUS}
        smoothness={5}
        position={[0, 0, CHASSIS_Z]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial
          color="#17181d"
          roughness={0.42}
          metalness={0.42}
        />
      </RoundedBox>

      {/* 4-column Urna Keypad: 1-9 & centered 0 with Braille + right-side BRANCO, CORRIGE & CONFIRMA */}
      {KEYPAD_LAYOUT.map((keyDef) => (
        <Keycap
          key={keyDef.id}
          keyDef={keyDef}
          position={[keyDef.x, KEY_MOUNT_Y, keyDef.z]}
        />
      ))}
    </group>
  )
}
