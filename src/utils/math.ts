/**
 * Smooth step (cubic) interpolation between two values.
 * Returns a value between 0 and 1 for t in [edge0, edge1].
 */
export function smoothStep(edge0: number, edge1: number, t: number): number {
  const x = Math.max(0, Math.min(1, (t - edge0) / (edge1 - edge0)))
  return x * x * (3 - 2 * x)
}

/**
 * Linear interpolation between a and b by t (0–1).
 */
export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

/**
 * Clamp a value between min and max.
 */
export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}

/**
 * Convert degrees to radians.
 */
export function deg2rad(degrees: number): number {
  return (degrees * Math.PI) / 180
}

/**
 * Random float between min and max.
 */
export function randomRange(min: number, max: number): number {
  return min + Math.random() * (max - min)
}

/**
 * Seeded pseudo-random – deterministic per seed, useful for particle init.
 */
export function seededRandom(seed: number): number {
  const x = Math.sin(seed + 1) * 10000
  return x - Math.floor(x)
}

/**
 * Map a value from one range to another.
 */
export function mapRange(
  value: number,
  inMin: number,
  inMax: number,
  outMin: number,
  outMax: number
): number {
  return outMin + ((value - inMin) / (inMax - inMin)) * (outMax - outMin)
}

/**
 * Interpolate between two hex colors.
 * Returns hex string like '#RRGGBB'.
 */
export function lerpColor(hexA: string, hexB: string, t: number): string {
  const parse = (h: string) => {
    const c = h.replace('#', '')
    return [
      parseInt(c.slice(0, 2), 16),
      parseInt(c.slice(2, 4), 16),
      parseInt(c.slice(4, 6), 16),
    ]
  }
  const a = parse(hexA)
  const b = parse(hexB)
  const r = Math.round(lerp(a[0], b[0], t))
  const g = Math.round(lerp(a[1], b[1], t))
  const bl = Math.round(lerp(a[2], b[2], t))
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${bl.toString(16).padStart(2, '0')}`
}
