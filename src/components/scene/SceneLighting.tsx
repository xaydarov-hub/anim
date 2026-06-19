import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { AtmosphereState } from '../../types'

interface SceneLightingProps {
  atmosphere: AtmosphereState
}

/**
 * Multi-point lighting rig that smoothly transitions
 * with the atmosphere phase.
 * - Ambient: overall fill
 * - Directional "sun/moon": primary light source
 * - Secondary warm fill: simulates jungle floor bounce
 * - Point light at waterfall: cold blue glow
 */
export function SceneLighting({ atmosphere }: SceneLightingProps) {
  const dirLightRef = useRef<THREE.DirectionalLight>(null!)
  const fillLightRef = useRef<THREE.PointLight>(null!)
  const rimLightRef = useRef<THREE.DirectionalLight>(null!)
  const ambientRef = useRef<THREE.AmbientLight>(null!)

  useFrame((_, delta) => {
    // Smoothly interpolate light values
    const lerp = (a: number, b: number, t: number) => a + (b - a) * t
    const speed = delta * 0.4

    if (ambientRef.current) {
      ambientRef.current.intensity = lerp(
        ambientRef.current.intensity,
        atmosphere.ambientIntensity * 0.6,
        speed
      )
      ambientRef.current.color.lerp(new THREE.Color(atmosphere.skyColor), speed * 0.5)
    }

    if (dirLightRef.current) {
      dirLightRef.current.intensity = lerp(
        dirLightRef.current.intensity,
        atmosphere.ambientIntensity * 1.2,
        speed
      )
      dirLightRef.current.color.lerp(new THREE.Color(atmosphere.lightColor), speed)
    }

    if (fillLightRef.current) {
      fillLightRef.current.intensity = lerp(
        fillLightRef.current.intensity,
        atmosphere.ambientIntensity * 0.4,
        speed
      )
    }

    if (rimLightRef.current) {
      rimLightRef.current.intensity = lerp(
        rimLightRef.current.intensity,
        atmosphere.ambientIntensity * 0.3,
        speed
      )
    }
  })

  return (
    <>
      {/* Ambient fill – base illumination */}
      <ambientLight
        ref={ambientRef}
        color={atmosphere.skyColor}
        intensity={atmosphere.ambientIntensity * 0.6}
      />

      {/* Primary directional "sun/moon" */}
      <directionalLight
        ref={dirLightRef}
        color={atmosphere.lightColor}
        intensity={atmosphere.ambientIntensity * 1.2}
        position={[3, 8, -2]}
        castShadow={false}
      />

      {/* Warm jungle floor bounce – subtle green tint */}
      <pointLight
        ref={fillLightRef}
        color="#2a5020"
        intensity={0.3}
        position={[-2, -1, 0]}
        distance={12}
        decay={2}
      />

      {/* Cold waterfall glow */}
      <pointLight
        color="#7ec8d3"
        intensity={0.5}
        position={[0, 0, -2.8]}
        distance={6}
        decay={2}
      />

      {/* Rim light – god ray source high above */}
      <directionalLight
        ref={rimLightRef}
        color={atmosphere.lightColor}
        intensity={atmosphere.ambientIntensity * 0.3}
        position={[-1, 10, 5]}
      />

      {/* Night moon: only visible in night phase */}
      {atmosphere.phase === 'night' && (
        <pointLight
          color="#6688cc"
          intensity={0.8 * atmosphere.ambientIntensity}
          position={[4, 6, -4]}
          distance={20}
          decay={1.5}
        />
      )}
    </>
  )
}
