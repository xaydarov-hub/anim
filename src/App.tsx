import { useAtmosphereCycle } from './hooks/useAtmosphereCycle'
import { ExperienceScene } from './components/scene/ExperienceScene'
import { OverlayUI } from './components/ui/OverlayUI'

/**
 * Root application component.
 *
 * Architecture:
 * ┌─────────────────────────────────┐
 * │  App                            │
 * │  ├─ ExperienceScene  (WebGL)    │  ← fixed, fills viewport
 * │  └─ OverlayUI        (HTML/CSS) │  ← fixed, pointer-events-none
 * └─────────────────────────────────┘
 *
 * The atmosphere cycle hook drives both layers in sync,
 * ensuring the lighting, fog, and UI phase label always agree.
 */
export default function App() {
  const atmosphere = useAtmosphereCycle()

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        width: '100vw',
        height: '100vh',
        overflow: 'hidden',
        background: '#0E1B10',
      }}
    >
      {/* ── WebGL canvas – bottom layer ─────────────────── */}
      <ExperienceScene atmosphere={atmosphere} />

      {/* ── HTML overlay – top layer ─────────────────────── */}
      <OverlayUI atmosphere={atmosphere} />
    </div>
  )
}
