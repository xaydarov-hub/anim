import { useRef, useState, useEffect } from 'react'
import type { AtmospherePhase, AtmosphereState } from '../types'
import {
  PHASE_DURATIONS,
  TOTAL_CYCLE_DURATION,
  ATMOSPHERE_PHASES,
} from '../utils/constants'
import { lerp, lerpColor, smoothStep } from '../utils/math'

const PHASES: AtmospherePhase[] = ['morning', 'day', 'golden-hour', 'night']

/**
 * Drives the seamless atmosphere cycle (morning → day → golden-hour → night → …).
 * Returns the current AtmosphereState, updated every animation frame.
 */
export function useAtmosphereCycle(): AtmosphereState {
  const [state, setState] = useState<AtmosphereState>({
    phase: 'morning',
    progress: 0,
    ...ATMOSPHERE_PHASES.morning,
  })

  const elapsedRef = useRef(0)
  const lastTimeRef = useRef<number | null>(null)
  const rafRef = useRef<number>(0)

  useEffect(() => {
    const tick = (timestamp: number) => {
      if (lastTimeRef.current === null) lastTimeRef.current = timestamp
      const delta = (timestamp - lastTimeRef.current) / 1000 // seconds
      lastTimeRef.current = timestamp

      elapsedRef.current = (elapsedRef.current + delta) % TOTAL_CYCLE_DURATION

      // Find current phase
      let accumulated = 0
      let currentPhase: AtmospherePhase = 'morning'
      let phaseElapsed = 0

      for (const phase of PHASES) {
        const duration = PHASE_DURATIONS[phase]
        if (elapsedRef.current < accumulated + duration) {
          currentPhase = phase
          phaseElapsed = elapsedRef.current - accumulated
          break
        }
        accumulated += duration
      }

      const progress = phaseElapsed / PHASE_DURATIONS[currentPhase]

      // Determine next phase for cross-fade
      const currentIdx = PHASES.indexOf(currentPhase)
      const nextPhase = PHASES[(currentIdx + 1) % PHASES.length]
      const curr = ATMOSPHERE_PHASES[currentPhase]
      const next = ATMOSPHERE_PHASES[nextPhase]

      // Cross-fade starts in the last 20% of each phase
      const fadeStart = 0.8
      const blend = progress > fadeStart
        ? smoothStep(fadeStart, 1, progress)
        : 0

      setState({
        phase: currentPhase,
        progress,
        ambientIntensity: lerp(curr.ambientIntensity, next.ambientIntensity, blend),
        lightColor: lerpColor(curr.lightColor, next.lightColor, blend),
        fogDensity: lerp(curr.fogDensity, next.fogDensity, blend),
        skyColor: lerpColor(curr.skyColor, next.skyColor, blend),
      })

      rafRef.current = requestAnimationFrame(tick)
    }

    rafRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafRef.current)
  }, [])

  return state
}
