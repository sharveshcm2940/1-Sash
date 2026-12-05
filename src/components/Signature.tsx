import { motion, useReducedMotion } from 'motion/react'

/**
 * The founders' joint signature, "Sash": a capital S, a joined "ash" and an
 * underline flourish. It writes itself the first time it scrolls into view.
 */
export function Signature({ className = 'h-16 w-44', color = '#c9501c' }: { className?: string; color?: string }) {
  const reduce = useReducedMotion()
  const draw = (delay: number, duration: number) => ({
    initial: reduce ? false : ({ pathLength: 0, opacity: 0 } as const),
    whileInView: { pathLength: 1, opacity: 1 },
    viewport: { once: true, margin: '0px 0px -10% 0px' },
    transition: { pathLength: { duration, delay, ease: 'easeInOut' as const }, opacity: { duration: 0.01, delay } },
  })
  return (
    <svg viewBox="0 0 200 84" className={className} fill="none" role="img" aria-label="Signed, Sash">
      {/* capital S, then the pen lifts */}
      <motion.path
        d="M62 14 C 50 2, 20 6, 22 22 C 24 36, 56 34, 54 52 C 52 68, 22 72, 10 60"
        stroke={color}
        strokeWidth={2.6}
        strokeLinecap="round"
        strokeLinejoin="round"
        {...draw(0.2, 0.9)}
      />
      {/* a → s → h in one joined stroke */}
      <motion.path
        d="M78 50 C 72 40, 56 44, 58 54 C 60 64, 76 58, 80 48 C 78 58, 80 64, 90 60
           C 96 56, 100 48, 104 44 C 100 50, 112 54, 108 60 C 104 66, 94 64, 98 60 C 106 62, 116 58, 124 50
           C 132 40, 142 18, 136 10 C 130 2, 120 14, 122 32 L 124 64
           C 126 52, 134 44, 142 48 C 148 52, 144 62, 150 64 C 158 66, 168 58, 176 50"
        stroke={color}
        strokeWidth={2.6}
        strokeLinecap="round"
        strokeLinejoin="round"
        {...draw(1.15, 1.5)}
      />
      {/* flourish */}
      <motion.path d="M26 76 C 70 68, 130 68, 190 62" stroke={color} strokeWidth={2} strokeLinecap="round" {...draw(2.7, 0.6)} />
    </svg>
  )
}
