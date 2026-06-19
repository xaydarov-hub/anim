import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { AtmosphereState } from '../../types'
import { randomRange, seededRandom } from '../../utils/math'

interface WaterfallSystemProps {
  atmosphere: AtmosphereState
}

const PARTICLE_COUNT = 600
const MIST_COUNT = 200

/**
 * Procedural waterfall composed of:
 * 1. Animated flow geometry (scrolling UV shader)
 * 2. Mist particle cloud at the base
 * 3. Foam splash particles at impact point
 */
export function WaterfallSystem({ atmosphere }: WaterfallSystemProps) {
  const flowRef = useRef<THREE.Mesh>(null!)
  const mistRef = useRef<THREE.Points>(null!)
  const foamRef = useRef<THREE.Points>(null!)
  const timeRef = useRef(0)

  // Waterfall flow material with scrolling UV
  const flowMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uOpacity: { value: 0.75 },
        uFoamColor: { value: new THREE.Color('#b8e8f0') },
        uWaterColor: { value: new THREE.Color('#7ec8d3') },
        uDeepColor: { value: new THREE.Color('#1a4a55') },
      },
      vertexShader: WATERFALL_VERT,
      fragmentShader: WATERFALL_FRAG,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  }, [])

  // Mist particles
  const mistGeometry = useMemo(() => {
    const positions = new Float32Array(MIST_COUNT * 3)
    const sizes = new Float32Array(MIST_COUNT)
    const speeds = new Float32Array(MIST_COUNT)

    for (let i = 0; i < MIST_COUNT; i++) {
      const i3 = i * 3
      // Spread around waterfall base
      positions[i3] = randomRange(-0.8, 0.8)
      positions[i3 + 1] = randomRange(-1.5, 0.3)
      positions[i3 + 2] = randomRange(0, 0.3)
      sizes[i] = 40 + Math.random() * 80
      speeds[i] = 0.08 + Math.random() * 0.15
    }

    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1))
    geo.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1))
    return geo
  }, [])

  // Foam/splash particles
  const foamGeometry = useMemo(() => {
    const positions = new Float32Array(PARTICLE_COUNT * 3)
    const velocities = new Float32Array(PARTICLE_COUNT * 3)
    const lifetimes = new Float32Array(PARTICLE_COUNT)

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const i3 = i * 3
      const seed = i * 7.3
      positions[i3] = (seededRandom(seed) - 0.5) * 1.2
      positions[i3 + 1] = -1.2 + seededRandom(seed + 1) * 0.3
      positions[i3 + 2] = seededRandom(seed + 2) * 0.4

      velocities[i3] = (seededRandom(seed + 3) - 0.5) * 0.02
      velocities[i3 + 1] = seededRandom(seed + 4) * 0.025
      velocities[i3 + 2] = seededRandom(seed + 5) * 0.01

      lifetimes[i] = seededRandom(seed + 6)
    }

    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geo.setAttribute('aVelocity', new THREE.BufferAttribute(velocities, 3))
    geo.setAttribute('aLifetime', new THREE.BufferAttribute(lifetimes, 1))
    return geo
  }, [])

  useFrame((_, delta) => {
    timeRef.current += delta

    // Animate waterfall flow
    if (flowMaterial.uniforms.uTime) {
      flowMaterial.uniforms.uTime.value = timeRef.current
    }

    // Animate mist particles – drift upward and spread
    const mistPositions = mistGeometry.attributes.position as THREE.BufferAttribute
    const speeds = mistGeometry.attributes.aSpeed as THREE.BufferAttribute

    for (let i = 0; i < MIST_COUNT; i++) {
      const i3 = i * 3
      mistPositions.array[i3 + 1] += speeds.array[i] * delta

      // Reset when too high
      if (mistPositions.array[i3 + 1] > 1.0) {
        mistPositions.array[i3] = randomRange(-0.8, 0.8)
        mistPositions.array[i3 + 1] = -1.5
        mistPositions.array[i3 + 2] = randomRange(0, 0.3)
      }
    }
    mistPositions.needsUpdate = true

    // Animate foam particles
    const foamPositions = foamGeometry.attributes.position as THREE.BufferAttribute
    const velocities = foamGeometry.attributes.aVelocity as THREE.BufferAttribute
    const lifetimes = foamGeometry.attributes.aLifetime as THREE.BufferAttribute

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const i3 = i * 3
      lifetimes.array[i] += delta * 0.3

      if (lifetimes.array[i] > 1) {
        // Reset particle
        const seed = i * 7.3 + timeRef.current
        foamPositions.array[i3] = (seededRandom(seed) - 0.5) * 1.2
        foamPositions.array[i3 + 1] = -1.2
        foamPositions.array[i3 + 2] = seededRandom(seed + 2) * 0.4
        lifetimes.array[i] = 0
      } else {
        foamPositions.array[i3] += velocities.array[i3]
        foamPositions.array[i3 + 1] += velocities.array[i3 + 1]
        foamPositions.array[i3 + 2] += velocities.array[i3 + 2]
      }
    }
    foamPositions.needsUpdate = true
    lifetimes.needsUpdate = true
  })

  const mistOpacity = 0.18 * atmosphere.fogDensity

  return (
    <group position={[0, 0.5, -3]}>
      {/* Waterfall flow plane */}
      <mesh ref={flowRef} position={[0, 0, 0]}>
        <planeGeometry args={[1.2, 3.2, 8, 32]} />
        <primitive object={flowMaterial} />
      </mesh>

      {/* Rock ledge at top */}
      <mesh position={[0, 1.65, 0.05]}>
        <boxGeometry args={[1.4, 0.18, 0.2]} />
        <meshStandardMaterial color="#1a2515" roughness={0.95} />
      </mesh>

      {/* Pool at base */}
      <mesh position={[0, -1.65, 0.1]} rotation={[-Math.PI * 0.05, 0, 0]}>
        <planeGeometry args={[2.2, 0.6, 8, 4]} />
        <meshStandardMaterial
          color="#2a5560"
          transparent
          opacity={0.6}
          roughness={0.1}
          metalness={0.4}
        />
      </mesh>

      {/* Mist cloud */}
      <points ref={mistRef} geometry={mistGeometry}>
        <pointsMaterial
          color="#c8f0f8"
          size={0.08}
          transparent
          opacity={mistOpacity}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          sizeAttenuation
        />
      </points>

      {/* Foam splash */}
      <points ref={foamRef} geometry={foamGeometry} position={[0, -1.2, 0.1]}>
        <pointsMaterial
          color="#e8f8ff"
          size={0.035}
          transparent
          opacity={0.55}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          sizeAttenuation
        />
      </points>
    </group>
  )
}

/* ─── Shaders ─────────────────────────────────────────────────── */

const WATERFALL_VERT = /* glsl */ `
  varying vec2 vUv;
  varying float vY;

  void main() {
    vUv = uv;
    vY = position.y;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const WATERFALL_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uOpacity;
  uniform vec3 uFoamColor;
  uniform vec3 uWaterColor;
  uniform vec3 uDeepColor;
  varying vec2 vUv;
  varying float vY;

  // Simple noise function
  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1,0)), f.x),
      mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x),
      f.y
    );
  }

  void main() {
    // Scroll UV downward to simulate flow
    vec2 flowUv = vUv;
    flowUv.y -= uTime * 0.85;
    flowUv.x += sin(uTime * 0.3 + vUv.y * 4.0) * 0.04;

    // Multi-octave flow noise
    float n  = noise(flowUv * 3.0);
    float n2 = noise(flowUv * 6.0 + 1.3);
    float n3 = noise(flowUv * 12.0 - 0.7);
    float flow = n * 0.5 + n2 * 0.3 + n3 * 0.2;

    // Edge transparency – waterfall is wider in middle
    float edgeMask = smoothstep(0.0, 0.15, vUv.x) * smoothstep(1.0, 0.85, vUv.x);

    // Foam streaks appear where flow is bright
    float foam = smoothstep(0.72, 0.85, flow);

    // Mix water colors
    vec3 color = mix(uDeepColor, uWaterColor, flow);
    color = mix(color, uFoamColor, foam * 0.7);

    // Top highlight
    float topHighlight = smoothstep(0.85, 1.0, vUv.y) * 0.4;
    color += vec3(topHighlight);

    float alpha = edgeMask * uOpacity * (0.5 + flow * 0.5);
    alpha *= (0.8 + foam * 0.2);

    gl_FragColor = vec4(color, alpha);
  }
`
