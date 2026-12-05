import { useCallback, useEffect, useRef, type RefObject } from 'react'
import type { RobotAssets } from '../utils/frameLoader'
import { createRenderer, fitCanvas, type RenderState, type RobotRenderer } from '../utils/robotRenderer'
import { Blinker, GazeDirector, Spring2D, clamp, easeOutCubic } from '../utils/animationController'
import type { PointerSample } from './useCursorTracking'

export type RobotControl = {
  /** cursor following + idle behaviour enabled */
  tracking: boolean
  /** eye light visible */
  eyes: boolean
  /** performance.now() when power-on started; 0 = still dark */
  wakeAt: number
}

export type EyeGeometry = {
  left: { x: number; y: number }
  right: { x: number; y: number }
  /** CSS px per source image px */
  scale: number
}

type Options = {
  canvasRef: RefObject<HTMLCanvasElement | null>
  assets: RobotAssets | null
  pointer: RefObject<PointerSample>
  reducedMotion: RefObject<boolean>
  control: RefObject<RobotControl>
  /** receives a smoothed pointer position each frame (for ambient light) */
  onAmbient?: (x: number, y: number) => void
}

const POWER_MS = 1500

export function useRobotAnimation({ canvasRef, assets, pointer, reducedMotion, control, onAmbient }: Options) {
  const rendererRef = useRef<RobotRenderer | null>(null)
  const geomRef = useRef<() => EyeGeometry | null>(() => null)
  const ambientCb = useRef(onAmbient)
  ambientCb.current = onAmbient

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !assets) return
    const ctx = canvas.getContext('2d', { alpha: true })
    if (!ctx) return

    const renderer = createRenderer(assets)
    rendererRef.current = renderer

    fitCanvas(canvas)
    const ro = new ResizeObserver(() => fitCanvas(canvas))
    ro.observe(canvas)

    let visible = true
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting), { threshold: 0 })
    io.observe(canvas)

    geomRef.current = () => {
      const r = canvas.getBoundingClientRect()
      const k = r.width / renderer.width
      return {
        left: { x: r.left + renderer.restEyes.left.x * k, y: r.top + renderer.restEyes.left.y * k },
        right: { x: r.left + renderer.restEyes.right.x * k, y: r.top + renderer.restEyes.right.y * k },
        scale: k,
      }
    }

    const eyeSpring = new Spring2D(260, 26)
    const headSpring = new Spring2D(55, 11.5)
    const director = new GazeDirector()
    const blinker = new Blinker()
    const ambient = { x: innerWidth / 2, y: innerHeight * 0.4 }
    const state: RenderState = {
      headX: 0, headY: 0, eyeX: 0, eyeY: 0, blink: 0,
      power: 0, eyes: 0, curiosity: 0, time: 0, dt: 0,
    }
    let curiosity = 0
    let last = performance.now()
    let raf = 0

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      if (!visible) return

      const c = control.current
      const p = pointer.current
      const reduced = reducedMotion.current ?? false
      const rect = canvas.getBoundingClientRect()
      const k = rect.width / renderer.width
      const faceX = rect.left + renderer.faceCenter.x * k
      const faceY = rect.top + renderer.faceCenter.y * k

      // normalise the pointer around the face; touch gets a bit more range
      const spanX = innerWidth * (p.touch ? 0.36 : 0.42)
      const spanY = innerHeight * (p.touch ? 0.36 : 0.45)
      const nx = clamp((p.x - faceX) / spanX, -1, 1)
      const ny = clamp((p.y - faceY) / spanY, -1, 1)
      const dist = Math.hypot(p.x - faceX, p.y - faceY)

      const gaze = director.update(
        now,
        { x: nx, y: ny, lastMove: p.lastMove, proximity: dist },
        reduced,
        c.tracking,
      )
      const amp = reduced ? 0.5 : 1
      headSpring.stiffness = reduced ? 28 : 55
      headSpring.damping = reduced ? 11 : 11.5
      eyeSpring.step(gaze.x * amp, gaze.y * amp, dt)
      headSpring.step(gaze.x * amp * 0.88, gaze.y * amp * 0.88, dt)

      const wantCurious = c.tracking && !director.idle && p.lastMove ? clamp(1 - dist / (k * 300), 0, 1) : 0
      curiosity += (wantCurious - curiosity) * (1 - Math.exp(-dt * 4))

      // power-on ramp with a brief electrical flicker
      let power = 0
      if (c.wakeAt) {
        const t = clamp((now - c.wakeAt) / (reduced ? 300 : POWER_MS), 0, 1)
        power = easeOutCubic(t)
        if (!reduced && t < 0.45 && Math.random() < 0.12) power *= 0.35
      }

      state.headX = headSpring.x
      state.headY = headSpring.y
      state.eyeX = eyeSpring.x
      state.eyeY = eyeSpring.y
      state.blink = blinker.update(now, c.tracking && !reduced)
      state.power = power
      state.eyes = c.eyes ? 1 : 0
      state.curiosity = curiosity
      state.time = now / 1000
      state.dt = dt

      renderer.draw(ctx, canvas.width / renderer.width, state)

      if (ambientCb.current && p.lastMove) {
        const a = 1 - Math.exp(-dt * 3)
        ambient.x += (p.x - ambient.x) * a
        ambient.y += (p.y - ambient.y) * a
        ambientCb.current(ambient.x, ambient.y)
      }
    }
    raf = requestAnimationFrame(frame)

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      renderer.dispose()
      rendererRef.current = null
      geomRef.current = () => null
    }
  }, [assets, canvasRef, pointer, reducedMotion, control])

  const getEyeGeometry = useCallback(() => geomRef.current(), [])
  return { getEyeGeometry }
}
