import { Vector3 } from 'three'

/* ─── Atmosphere Cycle ──────────────────────────────────────── */
export type AtmospherePhase =
  | 'morning'
  | 'day'
  | 'golden-hour'
  | 'night'

export interface AtmosphereState {
  phase: AtmospherePhase
  /** 0–1 progress within the current phase */
  progress: number
  /** Ambient light intensity */
  ambientIntensity: number
  /** Sun/moon color as a hex string */
  lightColor: string
  /** Fog density multiplier */
  fogDensity: number
  /** Sky ambient color */
  skyColor: string
}

/* ─── Bird ──────────────────────────────────────────────────── */
export interface BirdInstance {
  id: number
  position: Vector3
  speed: number
  amplitude: number
  phase: number
  /** Wing flap speed multiplier */
  flapSpeed: number
  color: 'scarlet' | 'blue-gold' | 'green'
}

/* ─── Particle ──────────────────────────────────────────────── */
export interface ParticleConfig {
  count: number
  spread: number
  size: number
  speed: number
  opacity: number
  color: string
}

/* ─── Waterfall ─────────────────────────────────────────────── */
export interface WaterfallConfig {
  position: [number, number, number]
  height: number
  width: number
  mistIntensity: number
}

/* ─── Scene ─────────────────────────────────────────────────── */
export interface SceneConfig {
  cameraFov: number
  cameraPosition: [number, number, number]
  cameraTarget: [number, number, number]
}
