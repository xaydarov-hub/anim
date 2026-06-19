import { useThree } from '@react-three/fiber'
import { useEffect } from 'react'
import { useCameraDrift } from '../../hooks/useCameraDrift'

interface CameraRigProps {
  position?: [number, number, number]
  fov?: number
}

/**
 * Sets initial camera parameters and applies the slow cinematic drift.
 * Must be rendered inside a <Canvas>.
 */
export function CameraRig({ position = [0, 0, 5], fov = 55 }: CameraRigProps) {
  const { camera } = useThree()

  useEffect(() => {
    camera.position.set(...position)
    if ('fov' in camera) {
      (camera as any).fov = fov;
      (camera as any).updateProjectionMatrix()
    }
  }, [camera, position, fov])

  // Apply slow sinusoidal drift
  useCameraDrift()

  return null
}
