import { useEffect, useRef } from 'react'

export type PointerSample = {
  /** viewport px */
  x: number
  y: number
  /** performance.now() of the last movement; 0 = no input yet */
  lastMove: number
  touch: boolean
}

/**
 * Tracks the pointer (mouse, pen or touch) into a mutable ref.
 * No React state is touched, so cursor movement never re-renders anything.
 */
export function useCursorTracking() {
  const ref = useRef<PointerSample>({ x: 0, y: 0, lastMove: 0, touch: false })

  useEffect(() => {
    const s = ref.current
    const onPointer = (e: PointerEvent) => {
      s.x = e.clientX
      s.y = e.clientY
      s.lastMove = performance.now()
      s.touch = e.pointerType === 'touch'
    }
    const onTouch = (e: TouchEvent) => {
      const t = e.touches[0]
      if (!t) return
      s.x = t.clientX
      s.y = t.clientY
      s.lastMove = performance.now()
      s.touch = true
    }
    window.addEventListener('pointermove', onPointer, { passive: true })
    window.addEventListener('pointerdown', onPointer, { passive: true })
    // touch scrolling cancels pointer events, so listen to touches directly
    window.addEventListener('touchstart', onTouch, { passive: true })
    window.addEventListener('touchmove', onTouch, { passive: true })
    return () => {
      window.removeEventListener('pointermove', onPointer)
      window.removeEventListener('pointerdown', onPointer)
      window.removeEventListener('touchstart', onTouch)
      window.removeEventListener('touchmove', onTouch)
    }
  }, [])

  return ref
}

export function usePrefersReducedMotion() {
  const ref = useRef(
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const on = () => (ref.current = mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return ref
}
