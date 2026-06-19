import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { AtmosphereState } from '../../types'

interface GodRaysSystemProps {
  atmosphere: AtmosphereState
}

/**
 * Cinematic light-shaft system.
 * Renders 6–8 overlapping translucent planes arranged in a fan,
 * each with a ray shader that simulates volumetric god rays
 * piercing through the jungle canopy.
 */
export function GodRaysSystem({ atmosphere }: GodRaysSystemProps) {
  const materialRef = useRef<THREE.ShaderMaterial>(null!)
  const groupRef = useRef<THREE.Group>(null!)
  const timeRef = useRef(0)

  const rayMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uIntensity: { value: atmosphere.ambientIntensity },
          uLightColor: { value: new THREE.Color(atmosphere.lightColor) },
          uPhase: { value: 0 },
        },
        vertexShader: RAY_VERT,
        fragmentShader: RAY_FRAG,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  )

  const RAY_CONFIGS = useMemo(
    () => [
      { x: -1.8, angle: -0.28, width: 1.8, height: 7.5, opacity: 0.38 },
      { x: -0.7, angle: -0.10, width: 2.2, height: 8.0, opacity: 0.44 },
      { x:  0.2, angle:  0.04, width: 2.5, height: 8.5, opacity: 0.50 },
      { x:  1.2, angle:  0.15, width: 2.0, height: 7.8, opacity: 0.42 },
      { x:  2.2, angle:  0.30, width: 1.6, height: 7.2, opacity: 0.35 },
      { x: -0.3, angle: -0.05, width: 1.4, height: 9.0, opacity: 0.28 },
    ],
    []
  )

  useFrame((_, delta) => {
    timeRef.current += delta

    if (rayMaterial.uniforms.uTime) {
      rayMaterial.uniforms.uTime.value = timeRef.current

      // Smoothly track atmosphere
      const targetIntensity = atmosphere.ambientIntensity
      const currentIntensity = rayMaterial.uniforms.uIntensity.value as number
      rayMaterial.uniforms.uIntensity.value = currentIntensity + (targetIntensity - currentIntensity) * delta * 0.3

      const newColor = new THREE.Color(atmosphere.lightColor)
      ;(rayMaterial.uniforms.uLightColor.value as THREE.Color).lerp(newColor, delta * 0.3)
    }
  })

  return (
    <group ref={groupRef} position={[0, 2, -5]}>
      {RAY_CONFIGS.map((cfg, i) => {
        // Each ray gets its own material instance with unique opacity
        const mat = rayMaterial.clone()
        mat.uniforms.uPhase = { value: i * 0.9 + cfg.opacity }

        return (
          <mesh
            key={i}
            position={[cfg.x, -cfg.height * 0.4, 0]}
            rotation={[0, 0, cfg.angle]}
          >
            <planeGeometry args={[cfg.width, cfg.height, 1, 8]} />
            <primitive object={mat} />
          </mesh>
        )
      })}

      {/* Bright source bloom at canopy level */}
      <mesh position={[0, 3.5, 0.5]}>
        <circleGeometry args={[1.5, 32]} />
        <meshBasicMaterial
          color={atmosphere.lightColor}
          transparent
          opacity={0.04 * atmosphere.ambientIntensity}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  )
}

/* ─── Shaders ─────────────────────────────────────────────────── */

const RAY_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const RAY_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uIntensity;
  uniform vec3  uLightColor;
  uniform float uPhase;
  varying vec2 vUv;

  float hash(float n) { return fract(sin(n) * 43758.5453); }

  void main() {
    // Soft ray shape: bright at top, fades to bottom and edges
    float topFade    = smoothstep(0.0, 0.08, vUv.y);
    float bottomFade = smoothstep(1.0, 0.55, vUv.y);
    float edgeFade   = smoothstep(0.0, 0.25, vUv.x) * smoothstep(1.0, 0.75, vUv.x);

    // Slow undulating brightness along the ray
    float flicker = 0.85 + 0.15 * sin(uTime * 0.25 + uPhase * 2.3);
    float streak  = 0.7 + 0.3 * sin(uTime * 0.18 + uPhase + vUv.y * 3.0);

    float alpha = topFade * bottomFade * edgeFade * flicker * streak * uIntensity;
    alpha = clamp(alpha * 0.55, 0.0, 0.40);

    gl_FragColor = vec4(uLightColor, alpha);
  }
`
