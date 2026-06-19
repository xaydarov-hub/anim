import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { createLogoTimeline } from '../../utils/animations'

/**
 * The golden Amazonia by Asmald logo.
 * Runs a GSAP timeline: leaf → wordmark → subtitle → glow → fade → repeat.
 * Rendered as HTML overlay above the WebGL canvas.
 */
export function AmazoniaLogo() {
  const logoRef = useRef<HTMLHeadingElement>(null!)
  const subRef = useRef<HTMLParagraphElement>(null!)
  const leafRef = useRef<HTMLDivElement>(null!)
  const tlRef = useRef<gsap.core.Timeline | null>(null)

  useEffect(() => {
    if (!logoRef.current || !subRef.current || !leafRef.current) return

    tlRef.current = createLogoTimeline(
      logoRef.current,
      subRef.current,
      leafRef.current
    )

    return () => {
      tlRef.current?.kill()
    }
  }, [])

  return (
    <div className="flex flex-col items-center justify-center gap-3 select-none">
      {/* Leaf icon SVG */}
      <div ref={leafRef} className="opacity-0 animate-glow-pulse" style={{ filter: 'drop-shadow(0 0 12px rgba(212,175,55,0.6))' }}>
        <LeafSVG />
      </div>

      {/* Wordmark */}
      <h1
        ref={logoRef}
        className="font-display text-gold-glow text-center opacity-0"
        style={{
          fontSize: 'clamp(2.5rem, 6vw, 5.5rem)',
          letterSpacing: '0.25em',
          fontWeight: 600,
          color: '#D4AF37',
          textShadow: `
            0 0 20px rgba(212,175,55,0.5),
            0 0 40px rgba(212,175,55,0.25),
            0 0 80px rgba(212,175,55,0.12)
          `,
        }}
      >
        AMAZONIA
      </h1>

      {/* Divider line */}
      <motion.div
        initial={{ scaleX: 0, opacity: 0 }}
        animate={{ scaleX: 1, opacity: 0.6 }}
        transition={{ delay: 2.5, duration: 2, ease: 'easeOut' }}
        style={{
          height: '1px',
          width: '160px',
          background: 'linear-gradient(to right, transparent, #D4AF37, transparent)',
        }}
      />

      {/* Subtitle */}
      <p
        ref={subRef}
        className="font-display text-gold-subtle opacity-0 text-center"
        style={{
          fontSize: 'clamp(0.65rem, 1.4vw, 1rem)',
          letterSpacing: '0.45em',
          fontWeight: 400,
          color: '#D4AF37',
          opacity: 0,
        }}
      >
        BY ASMALD
      </p>
    </div>
  )
}

/* ─── Leaf SVG Icon ───────────────────────────────────────────── */

function LeafSVG() {
  return (
    <svg
      width="52"
      height="52"
      viewBox="0 0 52 52"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Central leaf */}
      <path
        d="M26 6 C26 6, 38 14, 38 26 C38 36, 30 44, 26 46 C22 44, 14 36, 14 26 C14 14, 26 6, 26 6Z"
        fill="none"
        stroke="#D4AF37"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      {/* Midrib */}
      <line x1="26" y1="8" x2="26" y2="45" stroke="#D4AF37" strokeWidth="0.8" strokeDasharray="2 3" />
      {/* Left side leaf */}
      <path
        d="M26 20 C26 20, 18 16, 14 20 C11 24, 16 30, 20 32"
        fill="none"
        stroke="#D4AF37"
        strokeWidth="1"
        strokeLinecap="round"
      />
      {/* Right side leaf */}
      <path
        d="M26 20 C26 20, 34 16, 38 20 C41 24, 36 30, 32 32"
        fill="none"
        stroke="#D4AF37"
        strokeWidth="1"
        strokeLinecap="round"
      />
      {/* Small top leaf */}
      <path
        d="M26 6 C26 6, 22 2, 18 4 C22 6, 26 6, 26 6Z"
        fill="#D4AF37"
        opacity="0.5"
      />
      <path
        d="M26 6 C26 6, 30 2, 34 4 C30 6, 26 6, 26 6Z"
        fill="#D4AF37"
        opacity="0.5"
      />
    </svg>
  )
}
