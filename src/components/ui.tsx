import { motion, useReducedMotion } from 'motion/react'
import type { ReactNode } from 'react'

/** A short fade-and-rise the first time a block enters the viewport. */
export function Reveal({ children, delay = 0, className, y = 18 }: { children: ReactNode; delay?: number; className?: string; y?: number }) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ duration: 0.8, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  )
}

/** Section marker: running number and name, set as plain text. */
export function SectionLabel({ index, children, className = '' }: { index: string; children: ReactNode; className?: string }) {
  return (
    <p className={`label flex gap-4 ${className}`}>
      <span className="tabular-nums text-paper">{index}</span>
      <span>{children}</span>
    </p>
  )
}
