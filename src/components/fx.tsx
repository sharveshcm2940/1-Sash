/**
 * Motion primitives shared by the content sections. Each one is small,
 * driven by motion values or CSS (no React re-renders on scroll/pointer),
 * and falls back to static output for prefers-reduced-motion.
 */
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from 'motion/react'

const EASE = [0.16, 1, 0.3, 1] as const

/** Lines slide up out of a mask, one after another, when first seen. */
export function LineReveal({ lines, className = '', lineClassName = () => '', delay = 0 }: {
  lines: ReactNode[]
  className?: string
  lineClassName?: (i: number) => string
  delay?: number
}) {
  const reduce = useReducedMotion()
  // The trigger sits on the unclipped wrapper; the masked lines follow via variants.
  return (
    <motion.span
      className={`block ${className}`}
      initial={reduce ? false : 'hidden'}
      whileInView="shown"
      viewport={{ once: true, margin: '0px 0px -8% 0px' }}
    >
      {lines.map((l, i) => (
        <span key={i} className="block overflow-hidden pb-[0.08em] -mb-[0.08em]">
          <motion.span
            className={`block ${lineClassName(i)}`}
            variants={{
              hidden: { y: '110%' },
              shown: { y: '0%', transition: { duration: 1.1, delay: delay + i * 0.09, ease: EASE } },
            }}
          >
            {l}
          </motion.span>
        </span>
      ))}
    </motion.span>
  )
}

/** Hover text roll: each character slides up to reveal a copy of itself. Needs a `.group` ancestor. */
export function RollText({ text, className = '' }: { text: string; className?: string }) {
  return (
    <span className={`roll ${className}`}>
      {text.split('').map((c, i) => (
        <span key={i} className="roll-char" data-c={c} style={{ ['--i' as string]: i }}>
          {c === ' ' ? ' ' : c}
        </span>
      ))}
    </span>
  )
}

/** Paragraph whose words light up as it scrolls through the viewport. */
export function ScrollWords({ text, className = '' }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 85%', 'end 45%'] })
  const words = text.split(' ')
  return (
    <p ref={ref} className={className}>
      {words.map((w, i) => (
        <Word key={i} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]} still={!!reduce}>
          {w}
        </Word>
      ))}
    </p>
  )
}

function Word({ children, progress, range, still }: { children: string; progress: MotionValue<number>; range: [number, number]; still: boolean }) {
  const color = useTransform(progress, range, ['#6f6b64', '#f2eee6'])
  return (
    <>
      <motion.span style={{ color: still ? undefined : color }}>{children}</motion.span>{' '}
    </>
  )
}

/** Slight 3D tilt toward the pointer. */
export function Tilt({ children, className = '', max = 6 }: { children: ReactNode; className?: string; max?: number }) {
  const reduce = useReducedMotion()
  const rx = useSpring(0, { stiffness: 150, damping: 18 })
  const ry = useSpring(0, { stiffness: 150, damping: 18 })
  const mx = useMotionValue(50)
  const my = useMotionValue(50)
  const sheen = useTransform([mx, my], ([x, y]) => `radial-gradient(500px circle at ${x}% ${y}%, rgba(255,255,255,0.06), transparent 50%)`)
  return (
    <motion.div
      className={`relative [transform-style:preserve-3d] ${className}`}
      style={reduce ? undefined : { rotateX: rx, rotateY: ry, transformPerspective: 1100 }}
      onPointerMove={(e) => {
        if (reduce || e.pointerType === 'touch') return
        const r = e.currentTarget.getBoundingClientRect()
        const px = (e.clientX - r.left) / r.width
        const py = (e.clientY - r.top) / r.height
        ry.set((px - 0.5) * max * 2)
        rx.set(-(py - 0.5) * max * 2)
        mx.set(px * 100)
        my.set(py * 100)
      }}
      onPointerLeave={() => {
        rx.set(0)
        ry.set(0)
      }}
    >
      {children}
      {!reduce && <motion.div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ background: sheen }} />}
    </motion.div>
  )
}

/** Element drifts toward the pointer while it is nearby, then springs home. */
export function Magnetic({ children, strength = 0.35, className = '' }: { children: ReactNode; strength?: number; className?: string }) {
  const reduce = useReducedMotion()
  const x = useSpring(0, { stiffness: 220, damping: 16, mass: 0.5 })
  const y = useSpring(0, { stiffness: 220, damping: 16, mass: 0.5 })
  return (
    <motion.div
      className={`inline-block ${className}`}
      style={reduce ? undefined : { x, y }}
      onPointerMove={(e) => {
        if (reduce || e.pointerType === 'touch') return
        const r = e.currentTarget.getBoundingClientRect()
        x.set((e.clientX - (r.left + r.width / 2)) * strength)
        y.set((e.clientY - (r.top + r.height / 2)) * strength)
      }}
      onPointerLeave={() => {
        x.set(0)
        y.set(0)
      }}
    >
      {children}
    </motion.div>
  )
}

/** Vertical digit roller (0-9) positioned on `value`. */
export function RollingDigits({ value, pad = 2, className = '' }: { value: number; pad?: number; className?: string }) {
  const digits = String(value).padStart(pad, '0').split('')
  return (
    <span className={`inline-flex overflow-hidden leading-none ${className}`}>
      <span className="sr-only">{value}</span>
      {digits.map((d, i) => (
        <span key={i} aria-hidden="true" className="relative block h-[1em]">
          <span
            className="flex flex-col transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
            style={{ transform: `translateY(-${Number(d) * 10}%)`, transitionDelay: `${i * 60}ms` }}
          >
            {Array.from({ length: 10 }, (_, n) => (
              <span key={n} className="block h-[1em]">
                {n}
              </span>
            ))}
          </span>
        </span>
      ))}
    </span>
  )
}

export function useMediaQuery(query: string) {
  // false on first render on both server and client (hydration-safe); updated on mount
  const [match, setMatch] = useState(false)
  useEffect(() => {
    const mq = matchMedia(query)
    const on = () => setMatch(mq.matches)
    on()
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [query])
  return match
}
