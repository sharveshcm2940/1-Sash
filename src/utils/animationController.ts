/**
 * Time-based animation primitives shared by both robot render modes.
 * All state is plain mutable objects updated from requestAnimationFrame —
 * nothing here touches React.
 */

export const IDLE_AFTER_MS = 3000

/** Slightly under-damped 2D spring: reads as weight + a touch of life. */
export class Spring2D {
  x = 0
  y = 0
  vx = 0
  vy = 0
  stiffness: number
  damping: number
  constructor(stiffness: number, damping: number) {
    this.stiffness = stiffness
    this.damping = damping
  }
  step(tx: number, ty: number, dt: number) {
    // sub-step for stability on long frames
    const n = Math.max(1, Math.ceil(dt / (1 / 120)))
    const h = dt / n
    for (let i = 0; i < n; i++) {
      const ax = this.stiffness * (tx - this.x) - this.damping * this.vx
      const ay = this.stiffness * (ty - this.y) - this.damping * this.vy
      this.vx += ax * h
      this.vy += ay * h
      this.x += this.vx * h
      this.y += this.vy * h
    }
  }
  snap(x: number, y: number) {
    this.x = x
    this.y = y
    this.vx = this.vy = 0
  }
}

export type InputState = {
  /** normalised look target from the pointer, [-1, 1] */
  x: number
  y: number
  /** performance.now() of the last pointer/touch movement, 0 = never */
  lastMove: number
  /** pointer distance to the face, px (for curiosity scaling) */
  proximity: number
}

const rand = (a: number, b: number) => a + Math.random() * (b - a)

/**
 * Decides where the robot looks: at the visitor while they move, and — after
 * IDLE_AFTER_MS of stillness — a short, curious look-around that settles
 * back on the front-facing rest pose.
 */
export class GazeDirector {
  private idleStep = 0
  private idlePlan: { x: number; y: number; hold: number }[] = []
  private idleUntil = 0
  private idleTarget = { x: 0, y: 0 }
  private wasIdle = false
  idle = false

  update(now: number, input: InputState, reducedMotion: boolean, enabled: boolean): { x: number; y: number } {
    if (!enabled) return { x: 0, y: 0 }
    const sinceMove = input.lastMove ? now - input.lastMove : Infinity
    this.idle = sinceMove > IDLE_AFTER_MS
    if (!this.idle) {
      this.wasIdle = false
      return { x: input.x, y: input.y }
    }
    if (reducedMotion) return input.lastMove ? { x: input.x, y: input.y } : { x: 0, y: 0 }

    if (!this.wasIdle) {
      this.wasIdle = true
      this.planIdle(now, input.lastMove ? input : null)
    }
    if (now >= this.idleUntil) {
      if (this.idleStep >= this.idlePlan.length) this.planIdle(now, null)
      const s = this.idlePlan[this.idleStep++]
      this.idleTarget = { x: s.x, y: s.y }
      this.idleUntil = now + s.hold
    }
    return this.idleTarget
  }

  /** A few glances, then back to rest and a calm hold. */
  private planIdle(now: number, from: { x: number; y: number } | null) {
    const plan: { x: number; y: number; hold: number }[] = []
    if (from) plan.push({ x: from.x * 0.6, y: from.y * 0.6, hold: rand(500, 900) })
    const glances = 2 + Math.floor(Math.random() * 3)
    let side = Math.random() < 0.5 ? -1 : 1
    for (let i = 0; i < glances; i++) {
      side = Math.random() < 0.75 ? -side : side
      plan.push({ x: side * rand(0.35, 0.85), y: rand(-0.55, 0.35), hold: rand(900, 2100) })
      // occasionally a small curious re-glance nearby
      if (Math.random() < 0.35) plan.push({ x: side * rand(0.2, 0.5), y: rand(-0.3, 0.2), hold: rand(500, 900) })
    }
    plan.push({ x: 0, y: 0, hold: rand(4500, 8000) })
    this.idlePlan = plan
    this.idleStep = 0
    this.idleUntil = now
  }
}

/** Natural blinking: irregular intervals, occasional double blink. */
export class Blinker {
  private next = performance.now() + rand(1800, 3500)
  private start = -1
  private queueDouble = false
  value = 0 // 0 open → 1 closed
  update(now: number, enabled: boolean) {
    if (!enabled) {
      this.value = 0
      return 0
    }
    if (this.start < 0 && now >= this.next) {
      this.start = now
    }
    if (this.start >= 0) {
      const t = (now - this.start) / 150 // blink length
      if (t >= 1) {
        this.start = -1
        this.value = 0
        if (!this.queueDouble && Math.random() < 0.2) {
          this.queueDouble = true
          this.next = now + 90
        } else {
          this.queueDouble = false
          this.next = now + rand(2600, 6200)
        }
      } else {
        this.value = t < 0.4 ? t / 0.4 : 1 - (t - 0.4) / 0.6
      }
    }
    return this.value
  }
  /** force a blink soon (e.g. after waking) */
  poke(delay = 0) {
    this.next = performance.now() + delay
  }
}

/**
 * Playhead for a recorded frame sequence. Moves toward the target frame with
 * eased speed, capped at MAX_FPS, so it steps through the recorded
 * in-between frames instead of cutting.
 */
export class SequencePlayhead {
  static MAX_FPS = 90
  position: number
  constructor(start: number) {
    this.position = start
  }
  update(target: number, dt: number) {
    const diff = target - this.position
    if (Math.abs(diff) < 0.01) {
      this.position = target
      return
    }
    // ease-out: speed proportional to distance, capped
    const speed = Math.min(SequencePlayhead.MAX_FPS, Math.max(6, Math.abs(diff) * 7))
    const stepAmt = Math.min(Math.abs(diff), speed * dt)
    this.position += Math.sign(diff) * stepAmt
  }
}

export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
export const easeOutCubic = (t: number) => 1 - (1 - t) ** 3
