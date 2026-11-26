import { useLayoutEffect, useRef, useState, type RefObject } from 'react'
import { Environment, Lightformer } from '@react-three/drei'
import { Canvas, useThree } from '@react-three/fiber'
import { Vector3, type Mesh } from 'three'
import { NumberDisplay } from './NumberDisplay'
import { CHASSIS_CORNER_RADIUS, NumberPad } from './NumberPad'

const BASE_CAMERA_POS: [number, number, number] = [0, 6.0, 9.8]
const CAMERA_LOOK_AT: [number, number, number] = [0, 2.4, 0]

interface ChassisEdge {
  left: number
  width: number
  top: number
}

interface CameraRigProps {
  chassisRef: RefObject<Mesh | null>
  onEdgeChange: (edge: ChassisEdge) => void
}

function CameraRig({ chassisRef, onEdgeChange }: CameraRigProps) {
  const { camera, size } = useThree()

  useLayoutEffect(() => {
    const aspect = size.width / Math.max(size.height, 1)
    // Leave room for the display above the keypad and fit all four columns on narrow screens.
    const zoomFactor = Math.max(1.1, 1.18 / Math.max(aspect, 0.42))

    camera.position.set(
      BASE_CAMERA_POS[0],
      BASE_CAMERA_POS[1] * zoomFactor,
      BASE_CAMERA_POS[2] * zoomFactor
    )
    camera.lookAt(CAMERA_LOOK_AT[0], CAMERA_LOOK_AT[1], CAMERA_LOOK_AT[2])
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()

    const chassis = chassisRef.current
    if (!chassis) return

    chassis.updateWorldMatrix(true, false)
    chassis.geometry.computeBoundingBox()
    const bounds = chassis.geometry.boundingBox
    if (!bounds) return

    // Project the rounded back edge so the display lines up with the top corners.
    const backEdge = bounds.min.z + CHASSIS_CORNER_RADIUS
    const vertices = chassis.geometry.attributes.position
    const vertex = new Vector3()
    let left = Infinity
    let right = -Infinity
    let top = Infinity
    for (let index = 0; index < vertices.count; index++) {
      vertex.fromBufferAttribute(vertices, index)
      if (vertex.z > backEdge) continue

      vertex.applyMatrix4(chassis.matrixWorld).project(camera)
      const x = (vertex.x + 1) * size.width / 2
      left = Math.min(left, x)
      right = Math.max(right, x)
      top = Math.min(top, (1 - vertex.y) * size.height / 2)
    }

    onEdgeChange({ left, width: right - left, top })
  }, [camera, chassisRef, onEdgeChange, size.width, size.height])

  return null
}

export function Scene() {
  const chassisRef = useRef<Mesh>(null)
  const [chassisEdge, setChassisEdge] = useState<ChassisEdge | null>(null)

  return (
    <>
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: BASE_CAMERA_POS, fov: 38, near: 0.1, far: 50 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        className="h-full w-full"
      >
        <color attach="background" args={['#ffffff']} />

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

        <NumberPad chassisRef={chassisRef} />
        <CameraRig chassisRef={chassisRef} onEdgeChange={setChassisEdge} />
      </Canvas>
      {chassisEdge && (
        <div
          className="pointer-events-none absolute -mt-15 -translate-y-full max-lg:[@media(min-height:740px)]:-mt-20 lg:-mt-36 [@media(max-height:640px)]:-mt-8"
          style={chassisEdge}
        >
          <NumberDisplay />
        </div>
      )}
    </>
  )
}
