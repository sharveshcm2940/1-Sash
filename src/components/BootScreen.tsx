import { useEffect, useRef, useState } from 'react'
import type { EyeGeometry } from '../hooks/useRobotAnimation'

type EyeSprite = { src: string; x: number; y: number; box: { x: number; y: number; w: number; h: number } }
type SpriteInfo = { left: EyeSprite; right: EyeSprite }

type Props = {
  /** real asset-loading progress, 0..1 */
  progress: number
  /** 'loading' → 'handoff' (eyes fly into place) → 'leaving' (fade out) */
  phase: 'loading' | 'handoff' | 'leaving'
  target: EyeGeometry | null
  error: string | null
  onEyesArrived: () => void
  onGone: () => void
}

const STATUS = ['INITIALISING CORE', 'LOADING VISUAL SYSTEM', 'CALIBRATING OPTICS', 'RECOGNISING HUMAN']

/**
 * Cinematic power-on: black CRT, two amber pixel eyes, a real progress counter.
 * On hand-off the eyes travel to exactly where the robot's eyes are drawn on
 * the canvas underneath, so the reveal reads as one continuous shot.
 */
export function BootScreen({ progress, phase, target, error, onEyesArrived, onGone }: Props) {
  const [sprites, setSprites] = useState<SpriteInfo | null>(null)
  // same initial value on server and client (hydration), corrected on mount
  const [vw, setVw] = useState({ w: 1280, h: 800 })
  const arrived = useRef(false)

  useEffect(() => {
    let alive = true
    fetch('/assets/robot/layers.json')
      .then((r) => (r.ok ? r.json() : null))
      .then((m) => {
        if (!alive || !m?.eyes) return
        setSprites({
          left: { src: `/assets/robot/${m.eyes.left.sprite}`, x: m.eyes.left.x, y: m.eyes.left.y, box: m.eyes.left.box },
          right: { src: `/assets/robot/${m.eyes.right.sprite}`, x: m.eyes.right.x, y: m.eyes.right.y, box: m.eyes.right.box },
        })
      })
      .catch(() => {})
    const onResize = () => setVw({ w: innerWidth, h: innerHeight })
    onResize()
    addEventListener('resize', onResize)
    return () => {
      alive = false
      removeEventListener('resize', onResize)
    }
  }, [])

  // Safety net: continue even if there is nothing to fly to (assets failed)
  // or the transition never reports its end (e.g. background tab).
  useEffect(() => {
    if (phase !== 'handoff') return
    const canFly = !!(target && sprites)
    const t = setTimeout(
      () => {
        if (arrived.current) return
        arrived.current = true
        onEyesArrived()
      },
      canFly ? 1500 : 700,
    )
    return () => clearTimeout(t)
  }, [phase, target, sprites, onEyesArrived])

  const pct = Math.round(progress * 100)
  const status = error ? 'VISUAL SYSTEM OFFLINE' : STATUS[Math.min(STATUS.length - 1, Math.floor(progress * STATUS.length))]

  // eye placement: centred and slightly larger while booting, robot-exact on hand-off
  const startK = Math.min(vw.w / 1050, 1.15)
  const startGap = sprites ? (sprites.right.x - sprites.left.x) * startK : 180
  const flying = (phase === 'handoff' || phase === 'leaving') && target
  const place = (side: 'left' | 'right') => {
    if (flying && target) return { x: target[side].x, y: target[side].y, k: target.scale }
    const cx = vw.w / 2 + (side === 'left' ? -startGap / 2 : startGap / 2)
    return { x: cx, y: vw.h * 0.42, k: startK }
  }

  return (
    <div
      data-boot
      data-nosnippet
      className="fixed inset-0 z-[100] bg-ink transition-opacity duration-700 ease-out"
      style={{ opacity: phase === 'leaving' ? 0 : 1, pointerEvents: phase === 'leaving' ? 'none' : 'auto' }}
      onTransitionEnd={(e) => {
        if (e.target === e.currentTarget && phase === 'leaving') onGone()
      }}
      role="status"
      aria-live="polite"
      aria-label={`Waking up, ${pct} percent loaded`}
    >
      {/* CRT texture */}
      <div className="pointer-events-none absolute inset-0 scanlines opacity-70" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-40 scan-sweep bg-gradient-to-b from-transparent via-white/[0.025] to-transparent" />
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: 'radial-gradient(ellipse at center, transparent 45%, rgba(0,0,0,0.85) 100%)' }}
      />

      {/* eyes (sprites are light on black: screen-blend the whole group) */}
      <div className="crt-flicker" style={{ mixBlendMode: 'screen' }}>
        {(['left', 'right'] as const).map((side) => {
          const p = place(side)
          const s = sprites?.[side]
          return (
            <div
              key={side}
              className="absolute left-0 top-0 will-change-transform"
              style={{
                transform: `translate3d(${p.x}px, ${p.y}px, 0) scale(${p.k})`,
                transition: flying ? 'transform 1.05s cubic-bezier(0.65, 0, 0.25, 1)' : 'none',
              }}
              onTransitionEnd={(e) => {
                if (side === 'right' && e.propertyName === 'transform' && flying && !arrived.current) {
                  arrived.current = true
                  onEyesArrived()
                }
              }}
            >
              <div className="eye-wake origin-center" style={{ animationDelay: side === 'left' ? '0.25s' : '0.32s' }}>
                {s ? (
                  <img
                    src={s.src}
                    alt=""
                    draggable={false}
                    className="pointer-events-none absolute max-w-none select-none"
                    style={{ left: s.box.x - s.x, top: s.box.y - s.y, width: s.box.w, height: s.box.h }}
                  />
                ) : (
                  <div className="absolute -left-6 -top-6 h-12 w-12 rounded-md bg-amber shadow-[0_0_40px_rgba(255,160,40,0.8)]" />
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* readout */}
      <div
        className="absolute inset-x-0 bottom-[12vh] flex flex-col items-center gap-5 px-6 font-mono text-[11px] tracking-[0.32em] text-fog transition-opacity duration-500"
        style={{ opacity: phase === 'loading' ? 1 : 0 }}
      >
        <p className="text-sm tracking-[0.5em] text-amber">
          WAKING UP<span className="caret">...</span>
        </p>
        <div className="relative h-px w-[min(320px,70vw)] bg-white/10">
          <div
            className="absolute inset-y-0 left-0 bg-amber transition-[width] duration-200"
            style={{ width: `${pct}%` }}
          />
        </div>
        <div className="flex w-[min(320px,70vw)] justify-between text-mute">
          <span>{status}</span>
          <span className="tabular-nums text-fog">{String(pct).padStart(3, '0')}%</span>
        </div>
      </div>

      <div className="absolute left-5 top-5 font-mono text-[10px] tracking-[0.3em] text-mute sm:left-8 sm:top-7">
        ONESASH <span className="text-orange">//</span> SYSTEM BOOT
      </div>
      <Corner className="left-4 top-4 sm:left-6 sm:top-6" />
      <Corner className="right-4 top-4 rotate-90 sm:right-6 sm:top-6" />
      <Corner className="bottom-4 right-4 rotate-180 sm:bottom-6 sm:right-6" />
      <Corner className="bottom-4 left-4 -rotate-90 sm:bottom-6 sm:left-6" />
    </div>
  )
}

function Corner({ className }: { className: string }) {
  return <div className={`pointer-events-none absolute h-4 w-4 border-l border-t border-white/20 ${className}`} />
}
