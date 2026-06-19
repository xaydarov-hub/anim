import gsap from 'gsap'

/**
 * Orchestrates the Amazonia logo reveal:
 * 1. Nature flow (mist drifts in)
 * 2. Logo fades up from transparent
 * 3. Golden glow pulses
 * 4. Fade out → wait → repeat
 */
export function createLogoTimeline(
  logoEl: HTMLElement,
  subEl: HTMLElement,
  leafEl: HTMLElement
): gsap.core.Timeline {
  const tl = gsap.timeline({ repeat: -1, repeatDelay: 3 })

  // Reset state
  gsap.set([logoEl, subEl, leafEl], { opacity: 0, y: 20 })

  // 1. Leaf icon floats in
  tl.to(leafEl, {
    opacity: 1,
    y: 0,
    duration: 2.5,
    ease: 'power2.out',
  })

  // 2. Wordmark "AMAZONIA" rises
  tl.to(
    logoEl,
    {
      opacity: 1,
      y: 0,
      duration: 3,
      ease: 'power3.out',
    },
    '-=1.5'
  )

  // 3. Subtitle "BY ASMALD" fades in
  tl.to(
    subEl,
    {
      opacity: 1,
      y: 0,
      duration: 2,
      ease: 'power2.out',
    },
    '-=1.5'
  )

  // 4. Hold at full presence
  tl.to({}, { duration: 6 })

  // 5. Golden pulse
  tl.to(
    [logoEl, subEl, leafEl],
    {
      filter: 'drop-shadow(0 0 30px rgba(212,175,55,0.9)) drop-shadow(0 0 60px rgba(212,175,55,0.5))',
      duration: 2,
      ease: 'sine.inOut',
      yoyo: true,
      repeat: 1,
    },
    '-=1'
  )

  // 6. Fade out
  tl.to([logoEl, subEl, leafEl], {
    opacity: 0,
    y: -10,
    duration: 3,
    ease: 'power2.in',
  })

  return tl
}

/**
 * Animates the vignette overlay opacity in sync with the atmosphere phase.
 */
export function animateVignette(el: HTMLElement, targetOpacity: number) {
  gsap.to(el, {
    opacity: targetOpacity,
    duration: 8,
    ease: 'sine.inOut',
  })
}
