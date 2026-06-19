import { useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { CAMERA_DRIFT } from '../utils/constants'

/**
 * Applies a very slow, subtle sinusoidal drift to the camera,
 * simulating a gentle parallax breathing that never feels mechanical.
 */
export function useCameraDrift() {
  const { camera } = useThree()
  const timeRef = useRef(0)

  // Store the camera's initial position on first frame
  const originRef = useRef({ x: camera.position.x, y: camera.position.y })

  useFrame((_, delta) => {
    timeRef.current += delta

    const t = timeRef.current
    const { xAmplitude, yAmplitude, period } = CAMERA_DRIFT
    const freq = (2 * Math.PI) / period

    // Figure-eight style drift using two different frequencies
    const driftX = Math.sin(freq * t) * xAmplitude
    const driftY = Math.sin(freq * t * 0.7 + 1.2) * yAmplitude

    camera.position.x = originRef.current.x + driftX
    camera.position.y = originRef.current.y + driftY
  })
}
