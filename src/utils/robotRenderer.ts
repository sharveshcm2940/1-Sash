import type { Drawable, LayeredAssets, Pt, RobotAssets, SequenceAssets } from './frameLoader'
import { buildPoseGrid, cellIndex, normalisePoints, pickFrame, type PoseGrid } from './poseMapper'
import { SequencePlayhead } from './animationController'

export type RenderState = {
  /** head direction (spring output), [-1, 1] */
  headX: number
  headY: number
  /** eye direction (faster spring), [-1, 1] */
  eyeX: number
  eyeY: number
  blink: number
  /** 0 = powered down (dark silhouette), 1 = fully lit */
  power: number
  /** eye light, 0..1 */
  eyes: number
  /** 0..1, how close the visitor is to the face */
  curiosity: number
  time: number
  dt: number
}

const DEG = Math.PI / 180

/** Size the canvas backing store to its CSS box × devicePixelRatio. */
export function fitCanvas(canvas: HTMLCanvasElement, maxDpr = 2) {
  const dpr = Math.min(maxDpr, window.devicePixelRatio || 1)
  const rect = canvas.getBoundingClientRect()
  const w = Math.max(1, Math.round(rect.width * dpr))
  const h = Math.max(1, Math.round(rect.height * dpr))
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w
    canvas.height = h
  }
  return { w, h, dpr, rect }
}

export interface RobotRenderer {
  readonly width: number
  readonly height: number
  restEyes: { left: Pt; right: Pt }
  /** where the face is in image px (for cursor normalisation) */
  faceCenter: Pt
  draw(ctx: CanvasRenderingContext2D, scale: number, s: RenderState): void
  dispose(): void
}

/* --------------------------------------------------------------- layered */

class LayeredRenderer implements RobotRenderer {
  readonly width: number
  readonly height: number
  restEyes: { left: Pt; right: Pt }
  faceCenter: Pt
  private a: LayeredAssets
  constructor(a: LayeredAssets) {
    this.a = a
    this.width = a.manifest.width
    this.height = a.manifest.height
    this.restEyes = a.restEyes
    const { left, right } = a.manifest.eyes
    this.faceCenter = { x: (left.x + right.x) / 2, y: (left.y + right.y) / 2 }
  }

  draw(ctx: CanvasRenderingContext2D, scale: number, s: RenderState) {
    const { manifest: m, body, head } = this.a
    const W = this.width
    const H = this.height
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height)
    ctx.setTransform(scale, 0, 0, scale, 0, 0)
    ctx.imageSmoothingQuality = 'high'

    // shell: stationary body, then the head with its own transform
    ctx.globalCompositeOperation = 'source-over'
    ctx.drawImage(body, 0, 0, W, H)

    const P = m.headPivot
    const hx = s.headX * 21
    const hy = s.headY > 0 ? s.headY * 9 : s.headY * 14
    const idleBob = Math.sin(s.time * 1.3) * 0.6
    const roll = (s.headX * 2.4 + Math.sin(s.time * 0.7) * 0.15) * DEG
    const sx = 1 - Math.abs(s.headX) * 0.024
    const sy = 1 - Math.abs(s.headY) * 0.014

    ctx.save()
    ctx.translate(P.x + hx, P.y + hy + idleBob)
    ctx.rotate(roll)
    ctx.scale(sx, sy)
    ctx.translate(-P.x, -P.y)
    ctx.drawImage(head, 0, 0, W, H)

    // powering on: darken the shell only (source-atop keeps the alpha)
    if (s.power < 1) {
      ctx.restore()
      ctx.save()
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.globalCompositeOperation = 'source-atop'
      ctx.fillStyle = `rgba(5,5,5,${1 - s.power})`
      ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height)
      ctx.restore()
      ctx.save()
      ctx.setTransform(scale, 0, 0, scale, 0, 0)
      ctx.translate(P.x + hx, P.y + hy + idleBob)
      ctx.rotate(roll)
      ctx.scale(sx, sy)
      ctx.translate(-P.x, -P.y)
    }

    // eyes: additive light inside the visor, leading the head
    if (s.eyes > 0) {
      const v = m.visor
      ctx.save()
      ctx.beginPath()
      roundRect(ctx, v.x + 4, v.y + 4, v.w - 8, v.h - 8, v.r)
      ctx.clip()
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = s.eyes * (0.97 + Math.sin(s.time * 9.1) * 0.015 + Math.sin(s.time * 23.7) * 0.01)
      const ex = s.eyeX * 30
      const ey = s.eyeY * 19
      const open = Math.max(0.06, 1 - s.blink)
      const grow = 1 + s.curiosity * 0.07
      this.drawEye(ctx, this.a.eyeLeft, m.eyes.left, ex - s.eyeX * 2, ey, open, grow)
      this.drawEye(ctx, this.a.eyeRight, m.eyes.right, ex + s.eyeX * 2, ey, open, grow)
      ctx.restore()

      // antenna beacon
      const t = m.antennaTip
      const pulse = 0.22 + 0.16 * (0.5 + 0.5 * Math.sin(s.time * 2.1))
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = pulse * s.eyes
      const g = ctx.createRadialGradient(t.x, t.y, 0, t.x, t.y, 26)
      g.addColorStop(0, 'rgba(255,190,90,0.9)')
      g.addColorStop(0.35, 'rgba(255,140,40,0.35)')
      g.addColorStop(1, 'rgba(255,120,20,0)')
      ctx.fillStyle = g
      ctx.fillRect(t.x - 26, t.y - 26, 52, 52)
    }
    ctx.restore()
    ctx.globalAlpha = 1
    ctx.globalCompositeOperation = 'source-over'
  }

  private drawEye(
    ctx: CanvasRenderingContext2D,
    img: Drawable,
    eye: Pt & { box: { x: number; y: number; w: number; h: number } },
    dx: number,
    dy: number,
    open: number,
    grow: number,
  ) {
    const b = eye.box
    ctx.save()
    ctx.translate(eye.x + dx, eye.y + dy)
    ctx.scale(grow, open * grow)
    ctx.drawImage(img, b.x - eye.x, b.y - eye.y, b.w, b.h)
    ctx.restore()
  }

  dispose() {}
}

/* -------------------------------------------------------------- sequence */

class SequenceRenderer implements RobotRenderer {
  readonly width: number
  readonly height: number
  restEyes: { left: Pt; right: Pt }
  faceCenter: Pt
  private a: SequenceAssets
  private grid: PoseGrid
  private playhead: SequencePlayhead
  private cell = -1
  private target: number
  private rebuildTimer = 0
  private unsub: () => void
  private normalised: ({ x: number; y: number } | null)[] = []

  constructor(a: SequenceAssets) {
    this.a = a
    const m = a.manifest
    this.width = m.width
    this.height = m.height
    this.restEyes = a.restEyes
    const rest = m.frames[m.restFrame]?.eye ?? [m.width / 2, m.height / 2]
    this.faceCenter = { x: rest[0], y: rest[1] }
    this.playhead = new SequencePlayhead(m.restFrame)
    this.target = m.restFrame
    this.grid = this.build()
    // rebuild the lookup as more frames stream in (debounced)
    this.unsub = a.onFrame(() => {
      if (this.rebuildTimer) return
      this.rebuildTimer = window.setTimeout(() => {
        this.rebuildTimer = 0
        this.grid = this.build()
        this.cell = -1
      }, 250)
    })
  }

  private build() {
    const m = this.a.manifest
    const restEye = m.frames[m.restFrame]?.eye ?? [m.width / 2, m.height / 2]
    const all = m.frames.map((f) => (f.eye ? { x: f.eye[0], y: f.eye[1] } : null))
    this.normalised = normalisePoints(all, { x: restEye[0], y: restEye[1] })
    // only frames that are actually decoded can be targets
    const usable = this.normalised.map((p, i) => (this.a.frames[i] ? p : null))
    return buildPoseGrid(usable)
  }

  private nearestLoaded(i: number): Drawable | null {
    const f = this.a.frames
    if (f[i]) return f[i]
    for (let d = 1; d < f.length; d++) {
      if (f[i - d]) return f[i - d]
      if (f[i + d]) return f[i + d]
    }
    return null
  }

  draw(ctx: CanvasRenderingContext2D, scale: number, s: RenderState) {
    // head direction → grid cell → candidate nearest the playhead
    const cell = cellIndex(this.grid, s.headX, s.headY)
    if (cell !== this.cell) {
      this.cell = cell
      this.target = pickFrame(this.grid, cell, this.playhead.position)
    }
    this.playhead.update(this.target, s.dt)
    const img = this.nearestLoaded(Math.round(this.playhead.position))

    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height)
    if (!img) return
    ctx.setTransform(scale, 0, 0, scale, 0, 0)
    ctx.globalCompositeOperation = 'source-over'
    ctx.drawImage(img, 0, 0, this.width, this.height)
    const lit = s.power
    if (lit < 1) {
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.globalCompositeOperation = 'source-atop'
      ctx.fillStyle = `rgba(5,5,5,${1 - lit})`
      ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height)
      ctx.globalCompositeOperation = 'source-over'
    }
  }

  dispose() {
    this.unsub()
    clearTimeout(this.rebuildTimer)
  }
}

export function createRenderer(a: RobotAssets): RobotRenderer {
  return a.mode === 'sequence' ? new SequenceRenderer(a) : new LayeredRenderer(a)
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const rr = Math.min(r, w / 2, h / 2)
  ctx.moveTo(x + rr, y)
  ctx.arcTo(x + w, y, x + w, y + h, rr)
  ctx.arcTo(x + w, y + h, x, y + h, rr)
  ctx.arcTo(x, y + h, x, y, rr)
  ctx.arcTo(x, y, x + w, y, rr)
  ctx.closePath()
}
