import { motion, AnimatePresence } from 'framer-motion'
import type { AtmosphereState } from '../../types'

interface PhaseIndicatorProps {
  atmosphere: AtmosphereState
}

const PHASE_LABELS: Record<string, string> = {
  morning:      'DAWN',
  day:          'MIDDAY',
  'golden-hour': 'GOLDEN HOUR',
  night:        'MIDNIGHT',
}

/**
 * Extremely subtle phase label that appears only during phase transitions.
 * Never distracts from the main experience.
 */
export function PhaseIndicator({ atmosphere }: PhaseIndicatorProps) {
  // Only show during the first 15% of each phase
  const isVisible = atmosphere.progress < 0.15

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          key={atmosphere.phase}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 3, ease: 'easeInOut' }}
          style={{
            position: 'absolute',
            bottom: '4vh',
            left: '50%',
            transform: 'translateX(-50%)',
            textAlign: 'center',
          }}
        >
          <p
            className="font-display"
            style={{
              fontSize: 'clamp(0.5rem, 0.9vw, 0.7rem)',
              letterSpacing: '0.5em',
              color: 'rgba(212,175,55,0.35)',
              fontWeight: 400,
            }}
          >
            {PHASE_LABELS[atmosphere.phase]}
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
