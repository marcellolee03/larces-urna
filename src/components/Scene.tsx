import { useEffect } from 'react'
import { Environment, Lightformer } from '@react-three/drei'
import { Canvas, useThree } from '@react-three/fiber'
import { NumberPad } from './NumberPad'

const BASE_CAMERA_POS: [number, number, number] = [0, 6.0, 9.8]
const CAMERA_LOOK_AT: [number, number, number] = [0, 1.15, 0]

function CameraRig() {
  const { camera, size } = useThree()

  useEffect(() => {
    const aspect = size.width / Math.max(size.height, 1)
    // Pull camera back smoothly on narrower viewports so the 4-column keypad never clips horizontally
    const zoomFactor = aspect < 1.18 ? 1.18 / Math.max(aspect, 0.42) : 1

    camera.position.set(
      BASE_CAMERA_POS[0],
      BASE_CAMERA_POS[1] * zoomFactor,
      BASE_CAMERA_POS[2] * zoomFactor
    )
    camera.lookAt(CAMERA_LOOK_AT[0], CAMERA_LOOK_AT[1], CAMERA_LOOK_AT[2])
    camera.updateProjectionMatrix()
  }, [camera, size.width, size.height])

  return null
}

export function Scene() {
  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ position: BASE_CAMERA_POS, fov: 38, near: 0.1, far: 50 }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      className="h-full w-full"
    >
      <color attach="background" args={['#ffffff']} />

      <CameraRig />

      {/* Studio lighting */}
      <ambientLight intensity={0.55} />

      <directionalLight
        position={[4.5, 9.5, 5.5]}
        intensity={1.55}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={1}
        shadow-camera-far={26}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={5}
        shadow-camera-bottom={-5}
        shadow-bias={-0.0004}
      />

      {/* Cool rim light to highlight keycap bevels and Braille dots */}
      <directionalLight position={[-5, 5, -5]} intensity={0.65} color="#93c5fd" />

      {/* Local procedural HDR studio softboxes (no external network assets) */}
      <Environment resolution={256}>
        <Lightformer
          form="rect"
          intensity={2.2}
          color="#f8fafc"
          position={[0, 8, 2]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[10, 6, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.2}
          color="#a7f3d0"
          position={[-7, 3, 2]}
          rotation={[0, Math.PI / 2, 0]}
          scale={[6, 4, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.0}
          color="#bfdbfe"
          position={[7, 3, -2]}
          rotation={[0, -Math.PI / 2, 0]}
          scale={[6, 4, 1]}
        />
      </Environment>

      <NumberPad />
    </Canvas>
  )
}
