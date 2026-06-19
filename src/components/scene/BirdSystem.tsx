import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { randomRange } from '../../utils/math'

interface BirdSystemProps {
  count?: number
}

interface BirdData {
  position: THREE.Vector3
  velocity: THREE.Vector3
  phase: number
  speed: number
  flapSpeed: number
  amplitude: number
  color: THREE.Color
  scale: number
  /** Bezier control points for the flight path */
  pathPoints: THREE.Vector3[]
  pathT: number
  pathSpeed: number
}

/**
 * Animated tropical birds with wing-flap motion and bezier flight paths.
 * Each bird follows a unique curved trajectory that loops seamlessly.
 */
export function BirdSystem({ count = 8 }: BirdSystemProps) {
  const groupRef = useRef<THREE.Group>(null!)
  const birdsRef = useRef<THREE.Group[]>([])

  // Bird colors: scarlet macaw reds, blue-and-gold, green parrot
  const BIRD_PALETTES = [
    { body: '#c8240a', wing: '#e83020' },  // Scarlet macaw
    { body: '#1a3fa0', wing: '#d4a800' },  // Blue-and-gold macaw
    { body: '#15620a', wing: '#4a9a10' },  // Green parrot
    { body: '#8b0a0a', wing: '#cc2800' },  // Darker red
    { body: '#0a4a8b', wing: '#2070cc' },  // Blue
  ]

  const birds: BirdData[] = useMemo(() => {
    return Array.from({ length: count }, (_, i) => {
      const startX = randomRange(-8, 8)
      const startY = randomRange(0.5, 3.5)
      const startZ = randomRange(-6, -1)

      // Generate a curved flight path (4 bezier control points)
      const pathPoints = [
        new THREE.Vector3(startX, startY, startZ),
        new THREE.Vector3(
          startX + randomRange(-4, 4),
          startY + randomRange(-1, 1.5),
          startZ + randomRange(-2, 2)
        ),
        new THREE.Vector3(
          startX + randomRange(-6, 6),
          startY + randomRange(-0.5, 1),
          startZ + randomRange(-3, 3)
        ),
        new THREE.Vector3(startX, startY, startZ), // loop back
      ]

      return {
        position: new THREE.Vector3(startX, startY, startZ),
        velocity: new THREE.Vector3(),
        phase: Math.random() * Math.PI * 2,
        speed: randomRange(0.4, 0.8),
        flapSpeed: randomRange(3, 6),
        amplitude: randomRange(0.08, 0.18),
        color: new THREE.Color(),
        scale: randomRange(0.06, 0.1),
        pathPoints,
        pathT: Math.random(),
        pathSpeed: randomRange(0.012, 0.025),
      }
    })
  }, [count])

  const birdMeshes = useMemo(() => {
    return birds.map((_, i) => {
      const palette = BIRD_PALETTES[i % BIRD_PALETTES.length]
      return createBirdGeometry(palette)
    })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [birds])

  useFrame((_, delta) => {
    birds.forEach((bird, i) => {
      const birdGroup = birdsRef.current[i]
      if (!birdGroup) return

      // Advance along bezier path
      bird.pathT += bird.pathSpeed * delta
      if (bird.pathT > 1) bird.pathT -= 1

      const t = bird.pathT
      const p = bird.pathPoints
      // Cubic bezier
      const mt = 1 - t
      const x = mt*mt*mt*p[0].x + 3*mt*mt*t*p[1].x + 3*mt*t*t*p[2].x + t*t*t*p[3].x
      const y = mt*mt*mt*p[0].y + 3*mt*mt*t*p[1].y + 3*mt*t*t*p[2].y + t*t*t*p[3].y
      const z = mt*mt*mt*p[0].z + 3*mt*mt*t*p[1].z + 3*mt*t*t*p[2].z + t*t*t*p[3].z

      birdGroup.position.set(x, y, z)

      // Calculate flight direction for bank/rotation
      const ahead = bird.pathT + 0.01
      const at = Math.min(ahead, 1)
      const amt = 1 - at
      const fx = amt*amt*amt*p[0].x + 3*amt*amt*at*p[1].x + 3*amt*at*at*p[2].x + at*at*at*p[3].x
      const fy = amt*amt*amt*p[0].y + 3*amt*amt*at*p[1].y + 3*amt*at*at*p[2].y + at*at*at*p[3].y

      const dx = fx - x
      const dy = fy - y
      birdGroup.rotation.y = Math.atan2(dx, 0.001)
      birdGroup.rotation.z = -dx * 0.8

      // Wing flap: rotate left and right wing children
      const time = Date.now() * 0.001
      const flap = Math.sin(time * bird.flapSpeed + bird.phase) * 0.6
      const leftWing = birdGroup.children[1] as THREE.Mesh
      const rightWing = birdGroup.children[2] as THREE.Mesh
      if (leftWing) leftWing.rotation.z = flap
      if (rightWing) rightWing.rotation.z = -flap

      // Body bob
      const bodyBob = Math.abs(Math.sin(time * bird.flapSpeed + bird.phase)) * 0.005
      birdGroup.position.y = y + bodyBob
    })
  })

  return (
    <group ref={groupRef}>
      {birdMeshes.map((meshData, i) => (
        <group
          key={i}
          ref={(el) => { if (el) birdsRef.current[i] = el }}
          position={[birds[i].position.x, birds[i].position.y, birds[i].position.z]}
          scale={birds[i].scale}
        >
          {/* Body */}
          <mesh geometry={meshData.bodyGeo}>
            <meshStandardMaterial
              color={meshData.bodyColor}
              roughness={0.6}
              emissive={meshData.bodyColor}
              emissiveIntensity={0.05}
            />
          </mesh>
          {/* Left wing */}
          <mesh geometry={meshData.wingGeo} position={[-0.8, 0, 0]}>
            <meshStandardMaterial
              color={meshData.wingColor}
              roughness={0.5}
              side={THREE.DoubleSide}
            />
          </mesh>
          {/* Right wing */}
          <mesh geometry={meshData.wingGeo} position={[0.8, 0, 0]} scale={[-1, 1, 1]}>
            <meshStandardMaterial
              color={meshData.wingColor}
              roughness={0.5}
              side={THREE.DoubleSide}
            />
          </mesh>
          {/* Tail */}
          <mesh geometry={meshData.tailGeo} position={[0, 0, 0.8]}>
            <meshStandardMaterial color={meshData.tailColor} roughness={0.7} side={THREE.DoubleSide} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

/* ─── Geometry Factory ───────────────────────────────────────── */

interface BirdMeshData {
  bodyGeo: THREE.BufferGeometry
  wingGeo: THREE.BufferGeometry
  tailGeo: THREE.BufferGeometry
  bodyColor: string
  wingColor: string
  tailColor: string
}

function createBirdGeometry(palette: { body: string; wing: string }): BirdMeshData {
  // Elongated body
  const bodyGeo = new THREE.SphereGeometry(0.5, 8, 6)
  bodyGeo.scale(1, 0.7, 1.6)

  // Wing: flat ellipse
  const wingGeo = new THREE.PlaneGeometry(1.6, 0.7, 4, 2)
  // Taper wing tip
  const wingPos = wingGeo.attributes.position as THREE.BufferAttribute
  for (let i = 0; i < wingPos.count; i++) {
    const u = (wingPos.getX(i) + 0.8) / 1.6
    if (u > 0.5) {
      wingPos.setY(i, wingPos.getY(i) * (1 - (u - 0.5) * 1.2))
    }
  }
  wingPos.needsUpdate = true

  // Tail feathers
  const tailGeo = new THREE.PlaneGeometry(0.6, 1.2, 2, 2)

  return {
    bodyGeo,
    wingGeo,
    tailGeo,
    bodyColor: palette.body,
    wingColor: palette.wing,
    tailColor: palette.body,
  }
}
