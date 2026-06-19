import { Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import { PerformanceMonitor, AdaptiveDpr } from '@react-three/drei'
import { EffectComposer, Bloom, Vignette, ChromaticAberration } from '@react-three/postprocessing'
import { BlendFunction } from 'postprocessing'
import { Vector2 } from 'three'
import type { AtmosphereState } from '../../types'
import { JungleBackdrop } from './JungleBackdrop'
import { WaterfallSystem } from './WaterfallSystem'
import { FogSystem } from './FogSystem'
import { GodRaysSystem } from './GodRaysSystem'
import { BirdSystem } from './BirdSystem'
import { ParticleSystem } from './ParticleSystem'
import { SceneLighting } from './SceneLighting'
import { CameraRig } from './CameraRig'

interface ExperienceSceneProps {
  atmosphere: AtmosphereState
}

/**
 * Root Three.js canvas with all scene layers composed in depth order.
 * Post-processing adds bloom, subtle vignette, and chromatic aberration
 * for a cinematic film-like quality.
 */
export function ExperienceScene({ atmosphere }: ExperienceSceneProps) {
  return (
    <Canvas
      className="canvas-container"
      gl={{
        antialias: true,
        powerPreference: 'high-performance',
        alpha: false,
        stencil: false,
      }}
      dpr={[1, 2]}
      camera={{ fov: 55, near: 0.1, far: 100 }}
      style={{ background: '#0E1B10' }}
    >
      {/* Adaptive DPR – drops resolution if GPU struggles to keep 60fps */}
      <AdaptiveDpr pixelated />
      <PerformanceMonitor
        onDecline={() => {}} // Silently handled by AdaptiveDpr
      />

      <Suspense fallback={null}>
        {/* ── Camera ─────────────────────────────────────── */}
        <CameraRig position={[0, 0, 5.5]} fov={55} />

        {/* ── Lighting ───────────────────────────────────── */}
        <SceneLighting atmosphere={atmosphere} />

        {/* ── Environment layers (back to front) ─────────── */}
        <JungleBackdrop atmosphere={atmosphere} />
        <GodRaysSystem atmosphere={atmosphere} />
        <WaterfallSystem atmosphere={atmosphere} />
        <FogSystem atmosphere={atmosphere} />
        <BirdSystem count={7} />
        <ParticleSystem atmosphere={atmosphere} count={600} />

        {/* ── Post-processing ─────────────────────────────── */}
        <EffectComposer multisampling={0}>
          {/* Bloom: glow on bright surfaces (waterfall, particles, god rays) */}
          <Bloom
            intensity={atmosphere.phase === 'night' ? 0.8 : 0.45}
            luminanceThreshold={0.55}
            luminanceSmoothing={0.5}
            radius={0.6}
          />

          {/* Very subtle chromatic aberration – cinematic film feel */}
          <ChromaticAberration
            blendFunction={BlendFunction.NORMAL}
            offset={new Vector2(0.0004, 0.0004)}
            radialModulation={false}
            modulationOffset={0}
          />

          {/* Vignette darkens edges, focuses the eye on the scene */}
          <Vignette
            offset={0.35}
            darkness={atmosphere.phase === 'night' ? 0.75 : 0.55}
            blendFunction={BlendFunction.NORMAL}
          />
        </EffectComposer>
      </Suspense>
    </Canvas>
  )
}
