import type { AtmospherePhase, AtmosphereState } from '../types'

/* ─── Phase Durations (seconds) ─────────────────────────────── */
export const PHASE_DURATIONS: Record<AtmospherePhase, number> = {
  morning:      45,
  day:          50,
  'golden-hour': 40,
  night:        45,
}

export const TOTAL_CYCLE_DURATION = Object.values(PHASE_DURATIONS).reduce((a, b) => a + b, 0)

/* ─── Phase Definitions ─────────────────────────────────────── */
export const ATMOSPHERE_PHASES: Record<AtmospherePhase, Omit<AtmosphereState, 'phase' | 'progress'>> = {
  morning: {
    ambientIntensity: 0.6,
    lightColor: '#FFD9A0',
    fogDensity: 0.9,
    skyColor: '#1a3a2a',
  },
  day: {
    ambientIntensity: 1.0,
    lightColor: '#FFFBF0',
    fogDensity: 0.5,
    skyColor: '#0E1B10',
  },
  'golden-hour': {
    ambientIntensity: 0.85,
    lightColor: '#FF9A4A',
    fogDensity: 0.7,
    skyColor: '#2a1a0a',
  },
  night: {
    ambientIntensity: 0.25,
    lightColor: '#4A6FA5',
    fogDensity: 1.2,
    skyColor: '#060d12',
  },
}

/* ─── Color Tokens ──────────────────────────────────────────── */
export const COLORS = {
  deepBlack:    '#111111',
  darkGreen:    '#0E1B10',
  jungleGreen:  '#1B3A1B',
  gold:         '#D4AF37',
  goldLight:    '#F3D06B',
  goldDim:      '#A8892A',
  mistWhite:    'rgba(255,255,240,0.06)',
  waterBlue:    '#7EC8D3',
} as const

/* ─── Camera drift config ───────────────────────────────────── */
export const CAMERA_DRIFT = {
  /** Maximum lateral drift in scene units */
  xAmplitude: 0.15,
  /** Maximum vertical drift */
  yAmplitude: 0.08,
  /** Full drift cycle in seconds */
  period: 30,
} as const
