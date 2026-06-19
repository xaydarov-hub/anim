import type { AtmosphereState } from '../../types'
import { AmazoniaLogo } from '../logo/AmazoniaLogo'
import { PhaseIndicator } from './PhaseIndicator'

interface OverlayUIProps {
  atmosphere: AtmosphereState
}

/**
 * Full-screen overlay that sits above the WebGL canvas.
 * Contains only the centered logo and the minimal phase indicator.
 * Everything is pointer-events-none so it never blocks interaction.
 */
export function OverlayUI({ atmosphere }: OverlayUIProps) {
  return (
    <div className="overlay-layer">
      {/* ── Atmospheric vignette frames ──────────────────── */}
      <div className="vignette" />
      <div className="top-fade" />
      <div className="bottom-fade" />

      {/* ── Center logo ─────────────────────────────────── */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          paddingBottom: '5vh', // slight upward visual center
        }}
      >
        <AmazoniaLogo />
      </div>

      {/* ── Phase indicator (bottom center, minimal) ──── */}
      <PhaseIndicator atmosphere={atmosphere} />

      {/* ── Corner branding mark ────────────────────────── */}
      <div
        style={{
          position: 'absolute',
          bottom: '3.5vh',
          right: '3vw',
          opacity: 0.18,
        }}
      >
        <p
          className="font-display"
          style={{
            fontSize: 'clamp(0.45rem, 0.75vw, 0.6rem)',
            letterSpacing: '0.4em',
            color: '#D4AF37',
          }}
        >
          AMAZONIA · DIGITAL EXPERIENCE
        </p>
      </div>
    </div>
  )
}
