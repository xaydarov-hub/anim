import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { AtmosphereState } from '../../types'
import { seededRandom } from '../../utils/math'

interface ParticleSystemProps {
  atmosphere: AtmosphereState
  count?: number
}

/**
 * Ambient floating particles — dust motes, light spores, pollen.
 * They drift gently upward and sideways, lit by the atmosphere's
 * current light color for a cohesive look.
 */
export function ParticleSystem({ atmosphere, count = 800 }: ParticleSystemProps) {
  const pointsRef = useRef<THREE.Points>(null!)
  const timeRef = useRef(0)

  const { positions, offsets, speeds, sizes } = useMemo(() => {
    const positions = new Float32Array(count * 3)
    const offsets = new Float32Array(count)
    const speeds = new Float32Array(count * 3)
    const sizes = new Float32Array(count)

    for (let i = 0; i < count; i++) {
      const i3 = i * 3
      const seed = i * 13.71

      positions[i3]     = (seededRandom(seed)     - 0.5) * 20  // x: wide spread
      positions[i3 + 1] = (seededRandom(seed + 1) - 0.5) * 10  // y
      positions[i3 + 2] = seededRandom(seed + 2) * -12 - 0.5   // z: depth range

      offsets[i] = seededRandom(seed + 3) * Math.PI * 2

      speeds[i3]     = (seededRandom(seed + 4) - 0.5) * 0.04  // drift x
      speeds[i3 + 1] = seededRandom(seed + 5) * 0.025 + 0.005 // rise y
      speeds[i3 + 2] = (seededRandom(seed + 6) - 0.5) * 0.01  // drift z

      sizes[i] = 1.5 + seededRandom(seed + 7) * 4
    }

    return { positions, offsets, speeds, sizes }
  }, [count])

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(positions.slice(), 3))
    geo.setAttribute('aOffset', new THREE.BufferAttribute(offsets, 1))
    geo.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 3))
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1))
    return geo
  }, [positions, offsets, speeds, sizes])

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uColor: { value: new THREE.Color('#d4af37') },
          uOpacity: { value: 0.35 },
          uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
        },
        vertexShader: PARTICLE_VERT,
        fragmentShader: PARTICLE_FRAG,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    []
  )

  useFrame((_, delta) => {
    timeRef.current += delta

    material.uniforms.uTime.value = timeRef.current

    // Update particle color based on atmosphere light
    const targetColor = new THREE.Color(atmosphere.lightColor)
    ;(material.uniforms.uColor.value as THREE.Color).lerp(targetColor, delta * 0.2)

    // Opacity follows ambient intensity
    const targetOpacity = 0.25 + atmosphere.ambientIntensity * 0.2
    material.uniforms.uOpacity.value +=
      (targetOpacity - material.uniforms.uOpacity.value) * delta * 0.5

    // Move particles
    const pos = geometry.attributes.position as THREE.BufferAttribute
    for (let i = 0; i < count; i++) {
      const i3 = i * 3

      pos.array[i3]     += speeds[i3] * delta + Math.sin(timeRef.current * 0.3 + offsets[i]) * 0.001
      pos.array[i3 + 1] += speeds[i3 + 1] * delta
      pos.array[i3 + 2] += speeds[i3 + 2] * delta

      // Wrap vertically
      if (pos.array[i3 + 1] > 6) {
        pos.array[i3 + 1] = -5
      }
      // Wrap horizontally
      if (pos.array[i3] > 10) pos.array[i3] = -10
      if (pos.array[i3] < -10) pos.array[i3] = 10
    }
    pos.needsUpdate = true
  })

  return <points ref={pointsRef} geometry={geometry} material={material} />
}

/* ─── Shaders ─────────────────────────────────────────────────── */

const PARTICLE_VERT = /* glsl */ `
  attribute float aOffset;
  attribute float aSize;
  uniform float uTime;
  uniform float uPixelRatio;
  varying float vAlpha;

  void main() {
    // Gentle float oscillation
    vec3 pos = position;
    pos.y += sin(uTime * 0.4 + aOffset) * 0.12;
    pos.x += cos(uTime * 0.25 + aOffset * 1.3) * 0.08;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    // Size attenuates with distance
    gl_PointSize = aSize * uPixelRatio * (120.0 / -mvPosition.z);
    gl_PointSize = clamp(gl_PointSize, 0.5, 8.0);

    // Alpha pulsates per particle
    vAlpha = 0.5 + 0.5 * sin(uTime * 0.6 + aOffset * 2.1);
  }
`

const PARTICLE_FRAG = /* glsl */ `
  uniform vec3  uColor;
  uniform float uOpacity;
  varying float vAlpha;

  void main() {
    // Soft circular point
    vec2 center = gl_PointCoord - 0.5;
    float dist = length(center);
    float circle = 1.0 - smoothstep(0.3, 0.5, dist);

    float alpha = circle * vAlpha * uOpacity;
    gl_FragColor = vec4(uColor, alpha);
  }
`
