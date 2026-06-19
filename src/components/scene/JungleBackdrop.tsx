import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { AtmosphereState } from '../../types'
import { lerp } from '../../utils/math'

interface JungleBackdropProps {
  atmosphere: AtmosphereState
}

/**
 * Creates the multi-layer jungle backdrop using procedurally generated
 * canvas textures for deep, lush tropical depth.
 * Layers are placed at different Z depths to create true parallax.
 */
export function JungleBackdrop({ atmosphere }: JungleBackdropProps) {
  const layerRefs = useRef<THREE.Mesh[]>([])

  // Generate canvas textures for each jungle layer
  const textures = useMemo(() => {
    return LAYER_CONFIGS.map((cfg) => createJungleTexture(cfg))
  }, [])

  // Subtle parallax on the jungle layers driven by camera drift
  useFrame((state) => {
    const t = state.clock.elapsedTime
    layerRefs.current.forEach((mesh, i) => {
      if (!mesh) return
      const speed = 0.003 * (i + 1) * 0.3
      mesh.position.x = Math.sin(t * speed + i) * 0.04
      mesh.position.y = Math.sin(t * speed * 0.7 + i * 1.5) * 0.02
    })
  })

  return (
    <group>
      {LAYER_CONFIGS.map((cfg, i) => (
        <mesh
          key={i}
          ref={(el) => { if (el) layerRefs.current[i] = el }}
          position={[cfg.x, cfg.y, cfg.z]}
        >
          <planeGeometry args={[cfg.width, cfg.height]} />
          <meshBasicMaterial
            map={textures[i]}
            transparent
            opacity={cfg.opacity * lerp(0.8, 1, atmosphere.ambientIntensity)}
            depthWrite={false}
            blending={THREE.NormalBlending}
          />
        </mesh>
      ))}

      {/* Sky gradient behind everything */}
      <mesh position={[0, 0, -10]}>
        <planeGeometry args={[30, 20]} />
        <meshBasicMaterial color={atmosphere.skyColor} />
      </mesh>
    </group>
  )
}

/* ─── Layer Configuration ─────────────────────────────────────── */
interface LayerConfig {
  x: number; y: number; z: number
  width: number; height: number
  opacity: number
  type: 'canopy' | 'mid' | 'fore' | 'ground' | 'trunk'
}

const LAYER_CONFIGS: LayerConfig[] = [
  // Far background – faint canopy silhouette
  { x: 0, y: 1.5, z: -8, width: 24, height: 14, opacity: 0.65, type: 'canopy' },
  // Mid canopy
  { x: 0, y: 1, z: -5.5, width: 22, height: 12, opacity: 0.75, type: 'mid' },
  // Trunks layer
  { x: 0, y: -0.5, z: -4, width: 20, height: 10, opacity: 0.7, type: 'trunk' },
  // Foreground foliage left
  { x: -6, y: 0.5, z: -1.5, width: 10, height: 9, opacity: 0.9, type: 'fore' },
  // Foreground foliage right
  { x: 6, y: 0.5, z: -1.5, width: 10, height: 9, opacity: 0.9, type: 'fore' },
  // Ground floor
  { x: 0, y: -3.5, z: -2, width: 22, height: 5, opacity: 0.85, type: 'ground' },
]

/* ─── Procedural Texture Generator ───────────────────────────── */
function createJungleTexture(cfg: LayerConfig): THREE.CanvasTexture {
  const W = 1024
  const H = 768
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!

  ctx.clearRect(0, 0, W, H)

  switch (cfg.type) {
    case 'canopy':
      drawCanopy(ctx, W, H)
      break
    case 'mid':
      drawMidLayer(ctx, W, H)
      break
    case 'trunk':
      drawTrunks(ctx, W, H)
      break
    case 'fore':
      drawForeground(ctx, W, H)
      break
    case 'ground':
      drawGround(ctx, W, H)
      break
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.needsUpdate = true
  return texture
}

/* ─── Drawing Routines ────────────────────────────────────────── */

function drawCanopy(ctx: CanvasRenderingContext2D, W: number, H: number) {
  // Sky gradient
  const sky = ctx.createLinearGradient(0, 0, 0, H)
  sky.addColorStop(0, 'rgba(10,25,12,0)')
  sky.addColorStop(0.4, 'rgba(14,27,16,0.3)')
  sky.addColorStop(1, 'rgba(14,27,16,0.9)')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, W, H)

  // Dense leaf clusters across the top
  const leafColors = ['#0a1f0a', '#0d2810', '#122d12', '#163518', '#1a3d1a']
  for (let i = 0; i < 60; i++) {
    const x = Math.random() * W
    const y = Math.random() * H * 0.65
    const r = 40 + Math.random() * 120
    const color = leafColors[Math.floor(Math.random() * leafColors.length)]
    drawLeafCluster(ctx, x, y, r, color)
  }
}

function drawMidLayer(ctx: CanvasRenderingContext2D, W: number, H: number) {
  ctx.clearRect(0, 0, W, H)
  const colors = ['#0e2010', '#132814', '#183318', '#1d3e1d']
  for (let i = 0; i < 45; i++) {
    const x = Math.random() * W
    const y = H * 0.1 + Math.random() * H * 0.75
    const r = 50 + Math.random() * 140
    const color = colors[Math.floor(Math.random() * colors.length)]
    drawLeafCluster(ctx, x, y, r, color)
  }
  // Large banana leaves
  for (let i = 0; i < 8; i++) {
    const x = Math.random() * W
    const y = H * 0.2 + Math.random() * H * 0.5
    drawBananaLeaf(ctx, x, y, 0.4 + Math.random() * 0.8)
  }
}

function drawTrunks(ctx: CanvasRenderingContext2D, W: number, H: number) {
  ctx.clearRect(0, 0, W, H)
  // Draw 6-9 tree trunks at random positions
  const trunkCount = 6 + Math.floor(Math.random() * 4)
  for (let i = 0; i < trunkCount; i++) {
    const x = (i / trunkCount) * W + Math.random() * (W / trunkCount) * 0.8
    drawTrunk(ctx, x, H)
  }
  // Vines
  for (let i = 0; i < 12; i++) {
    drawVine(ctx, Math.random() * W, 0, H * (0.4 + Math.random() * 0.6))
  }
}

function drawForeground(ctx: CanvasRenderingContext2D, W: number, H: number) {
  ctx.clearRect(0, 0, W, H)
  const colors = ['#0a1f0a', '#0d2810', '#112b10', '#163518']
  // Large foreground leaves
  for (let i = 0; i < 20; i++) {
    const x = Math.random() * W
    const y = H * 0.15 + Math.random() * H * 0.7
    const r = 80 + Math.random() * 180
    const color = colors[Math.floor(Math.random() * colors.length)]
    drawLeafCluster(ctx, x, y, r, color)
  }
  // Giant palm fronds
  for (let i = 0; i < 4; i++) {
    const x = Math.random() * W
    const y = H * 0.2 + Math.random() * H * 0.3
    drawPalmFrond(ctx, x, y, 1 + Math.random())
  }
}

function drawGround(ctx: CanvasRenderingContext2D, W: number, H: number) {
  const grad = ctx.createLinearGradient(0, 0, 0, H)
  grad.addColorStop(0, 'rgba(10,22,10,0)')
  grad.addColorStop(0.3, 'rgba(10,22,10,0.7)')
  grad.addColorStop(1, 'rgba(8,18,8,0.95)')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, W, H)

  // Ground cover ferns
  for (let i = 0; i < 25; i++) {
    const x = Math.random() * W
    const y = H * 0.4 + Math.random() * H * 0.6
    drawFern(ctx, x, y)
  }
}

/* ─── Shape Primitives ────────────────────────────────────────── */

function drawLeafCluster(
  ctx: CanvasRenderingContext2D,
  x: number, y: number, r: number, color: string
) {
  ctx.save()
  const leafCount = 5 + Math.floor(Math.random() * 6)
  for (let i = 0; i < leafCount; i++) {
    const angle = (i / leafCount) * Math.PI * 2 + Math.random() * 0.5
    const dist = r * (0.3 + Math.random() * 0.7)
    const lx = x + Math.cos(angle) * dist * 0.5
    const ly = y + Math.sin(angle) * dist * 0.4

    ctx.beginPath()
    ctx.save()
    ctx.translate(lx, ly)
    ctx.rotate(angle + Math.PI * 0.5)
    ctx.scale(1, 0.45)
    ctx.arc(0, 0, r * (0.3 + Math.random() * 0.5), 0, Math.PI * 2)
    ctx.restore()

    const alpha = 0.6 + Math.random() * 0.4
    ctx.fillStyle = color.replace(')', `,${alpha})`).replace('rgb(', 'rgba(') || color
    ctx.globalAlpha = alpha
    ctx.fill()
  }
  ctx.restore()
  ctx.globalAlpha = 1
}

function drawBananaLeaf(
  ctx: CanvasRenderingContext2D,
  x: number, y: number, scale: number
) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(scale, scale)
  ctx.rotate(-Math.PI * 0.15 + Math.random() * 0.3)

  const W = 120
  const H = 280
  ctx.beginPath()
  ctx.moveTo(0, -H / 2)
  ctx.bezierCurveTo(W * 0.6, -H * 0.3, W * 0.7, H * 0.3, 0, H / 2)
  ctx.bezierCurveTo(-W * 0.7, H * 0.3, -W * 0.6, -H * 0.3, 0, -H / 2)

  const grad = ctx.createLinearGradient(-W / 2, 0, W / 2, 0)
  grad.addColorStop(0, 'rgba(15,40,15,0.85)')
  grad.addColorStop(0.5, 'rgba(25,60,20,0.9)')
  grad.addColorStop(1, 'rgba(15,40,15,0.85)')
  ctx.fillStyle = grad
  ctx.fill()

  // Midrib
  ctx.beginPath()
  ctx.moveTo(0, -H / 2)
  ctx.lineTo(0, H / 2)
  ctx.strokeStyle = 'rgba(30,70,25,0.5)'
  ctx.lineWidth = 3
  ctx.stroke()

  ctx.restore()
}

function drawTrunk(ctx: CanvasRenderingContext2D, x: number, H: number) {
  const w = 12 + Math.random() * 20
  const grad = ctx.createLinearGradient(x - w, 0, x + w, 0)
  grad.addColorStop(0, 'rgba(20,30,18,0.9)')
  grad.addColorStop(0.4, 'rgba(35,50,28,0.95)')
  grad.addColorStop(0.6, 'rgba(45,65,35,0.9)')
  grad.addColorStop(1, 'rgba(20,30,18,0.85)')

  ctx.fillStyle = grad
  ctx.beginPath()
  ctx.moveTo(x - w, H)
  ctx.quadraticCurveTo(x - w * 0.5, H * 0.6, x - w * 0.3, 0)
  ctx.lineTo(x + w * 0.3, 0)
  ctx.quadraticCurveTo(x + w * 0.5, H * 0.6, x + w, H)
  ctx.closePath()
  ctx.fill()
}

function drawVine(ctx: CanvasRenderingContext2D, x: number, yStart: number, yEnd: number) {
  ctx.save()
  ctx.beginPath()
  ctx.moveTo(x, yStart)

  const cp1x = x + (Math.random() - 0.5) * 60
  const cp2x = x + (Math.random() - 0.5) * 40
  ctx.bezierCurveTo(cp1x, yStart + yEnd * 0.3, cp2x, yStart + yEnd * 0.6, x + (Math.random() - 0.5) * 30, yEnd)

  ctx.strokeStyle = 'rgba(20,50,20,0.55)'
  ctx.lineWidth = 1.5 + Math.random() * 2
  ctx.stroke()
  ctx.restore()
}

function drawPalmFrond(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(scale, scale)

  const leafCount = 7
  for (let i = 0; i < leafCount; i++) {
    const angle = -Math.PI * 0.8 + (i / (leafCount - 1)) * Math.PI * 1.6
    const len = 120 + Math.random() * 60
    ctx.save()
    ctx.rotate(angle)
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.bezierCurveTo(20, -len * 0.3, 30, -len * 0.6, 10, -len)
    ctx.bezierCurveTo(-10, -len * 0.6, -20, -len * 0.3, 0, 0)
    ctx.fillStyle = `rgba(${12 + Math.random() * 10},${38 + Math.random() * 15},${12 + Math.random() * 8},0.88)`
    ctx.fill()
    ctx.restore()
  }
  ctx.restore()
}

function drawFern(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.save()
  ctx.translate(x, y)
  const leafCount = 5 + Math.floor(Math.random() * 5)
  for (let i = 0; i < leafCount; i++) {
    const angle = -Math.PI * 0.7 + (i / (leafCount - 1)) * Math.PI * 1.4
    const len = 25 + Math.random() * 35
    ctx.save()
    ctx.rotate(angle)
    ctx.beginPath()
    ctx.ellipse(0, -len * 0.5, 6, len * 0.5, 0, 0, Math.PI * 2)
    ctx.fillStyle = `rgba(15,40,15,${0.5 + Math.random() * 0.4})`
    ctx.fill()
    ctx.restore()
  }
  ctx.restore()
}
