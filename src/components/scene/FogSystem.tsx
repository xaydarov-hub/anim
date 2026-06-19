import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { AtmosphereState } from '../../types'

interface FogSystemProps {
  atmosphere: AtmosphereState
}

const MIST_LAYER_COUNT = 5

/**
 * Multi-layer volumetric fog system.
 * Each layer is a large translucent plane with a custom fog shader
 * that drifts at a different speed and opacity, creating depth.
 */
export function FogSystem({ atmosphere }: FogSystemProps) {
  const layerRefs = useRef<THREE.Mesh[]>([])
  const materialRefs = useRef<THREE.ShaderMaterial[]>([])
  const timeRef = useRef(0)

  const layers = useMemo(() => buildLayers(), [])

  const materials = useMemo(() =>
    layers.map((layer) =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uOffset: { value: layer.timeOffset },
          uBaseOpacity: { value: layer.baseOpacity },
          uFogColor: { value: new THREE.Color(layer.color) },
          uFogDensity: { value: atmosphere.fogDensity },
          uSpeed: { value: layer.speed },
        },
        vertexShader: FOG_VERT,
        fragmentShader: FOG_FRAG,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.NormalBlending,
      })
    ),
  // eslint-disable-next-line react-hooks/exhaustive-deps
  [])

  useFrame((_, delta) => {
    timeRef.current += delta
    materials.forEach((mat, i) => {
      mat.uniforms.uTime.value = timeRef.current
      // Smoothly update fog density from atmosphere cycle
      mat.uniforms.uFogDensity.value +=
        (atmosphere.fogDensity - mat.uniforms.uFogDensity.value) * delta * 0.5
    })
  })

  return (
    <group>
      {layers.map((layer, i) => (
        <mesh
          key={i}
          ref={(el) => { if (el) layerRefs.current[i] = el }}
          position={[layer.x, layer.y, layer.z]}
          rotation={[layer.rotX, 0, 0]}
        >
          <planeGeometry args={[layer.width, layer.height, 1, 1]} />
          <primitive
            object={materials[i]}
            ref={(el: THREE.ShaderMaterial) => { if (el) materialRefs.current[i] = el }}
          />
        </mesh>
      ))}
    </group>
  )
}

/* ─── Layer Config ────────────────────────────────────────────── */

interface MistLayer {
  x: number; y: number; z: number
  rotX: number
  width: number; height: number
  baseOpacity: number
  color: string
  timeOffset: number
  speed: number
}

function buildLayers(): MistLayer[] {
  return [
    // Low ground mist
    {
      x: 0, y: -1.8, z: -1,
      rotX: -Math.PI * 0.12,
      width: 18, height: 4,
      baseOpacity: 0.22,
      color: '#b8dfc8',
      timeOffset: 0,
      speed: 0.06,
    },
    // Mid-scene rolling mist
    {
      x: -1, y: -0.5, z: -3,
      rotX: -Math.PI * 0.06,
      width: 22, height: 5,
      baseOpacity: 0.16,
      color: '#c0e8d0',
      timeOffset: 3.7,
      speed: 0.04,
    },
    // Background atmospheric haze
    {
      x: 0.5, y: 0.8, z: -6,
      rotX: 0,
      width: 26, height: 8,
      baseOpacity: 0.14,
      color: '#d4f0e0',
      timeOffset: 7.1,
      speed: 0.025,
    },
    // Waterfall mist burst (near)
    {
      x: 0, y: -0.8, z: -2.5,
      rotX: -Math.PI * 0.08,
      width: 6, height: 3,
      baseOpacity: 0.28,
      color: '#d8f4ff',
      timeOffset: 1.4,
      speed: 0.09,
    },
    // Top canopy haze
    {
      x: 0, y: 3, z: -7,
      rotX: Math.PI * 0.03,
      width: 28, height: 6,
      baseOpacity: 0.10,
      color: '#b0d4c0',
      timeOffset: 5.2,
      speed: 0.02,
    },
  ]
}

/* ─── Shaders ─────────────────────────────────────────────────── */

const FOG_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const FOG_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uOffset;
  uniform float uBaseOpacity;
  uniform vec3  uFogColor;
  uniform float uFogDensity;
  uniform float uSpeed;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453);
  }

  float smoothNoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f*f*(3.0-2.0*f);
    return mix(
      mix(hash(i), hash(i+vec2(1,0)), f.x),
      mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x),
      f.y
    );
  }

  float fbm(vec2 p) {
    float val = 0.0;
    val += smoothNoise(p)        * 0.50;
    val += smoothNoise(p * 2.1)  * 0.25;
    val += smoothNoise(p * 4.3)  * 0.13;
    val += smoothNoise(p * 8.7)  * 0.07;
    return val;
  }

  void main() {
    // Slow lateral drift
    vec2 uv = vUv;
    uv.x += (uTime + uOffset) * uSpeed;
    uv.y += sin((uTime + uOffset) * 0.15) * 0.04;

    float fog = fbm(uv * 1.8);

    // Soft edge masks
    float edgeX = smoothstep(0.0, 0.18, vUv.x) * smoothstep(1.0, 0.82, vUv.x);
    float edgeY = smoothstep(0.0, 0.25, vUv.y) * smoothstep(1.0, 0.75, vUv.y);

    float alpha = fog * edgeX * edgeY * uBaseOpacity * uFogDensity;
    alpha = clamp(alpha, 0.0, 0.45);

    gl_FragColor = vec4(uFogColor, alpha);
  }
`
