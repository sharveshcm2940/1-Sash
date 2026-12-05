import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion, useScroll, useSpring } from 'motion/react'

/**
 * Site-wide motion layer, mounted once in App. Everything here is decorative
 * and optional: it never hides content, it switches off for reduced motion,
 * and the cursor only exists on devices with a fine pointer (mouse/trackpad).
 */
export function SiteFx() {
  return (
    <>
      <ScrollProgress />
      <BackToTop />
      <Cursor />
      <SectionSweep />
      <PageWipe />
    </>
  )
}

/** A hairline along the top edge that fills as you read. */
function ScrollProgress() {
  const { scrollYProgress } = useScroll()
  const x = useSpring(scrollYProgress, { stiffness: 200, damping: 40, mass: 0.3 })
  return <motion.div aria-hidden="true" className="fixed inset-x-0 top-0 z-[60] h-[2px] origin-left bg-orange" style={{ scaleX: x }} />
}

/** Round button with a progress ring; appears once you have scrolled a screen. */
function BackToTop() {
  const { scrollYProgress, scrollY } = useScroll()
  const [show, setShow] = useState(false)
  const reduce = useReducedMotion()
  useEffect(() => scrollY.on('change', (v) => setShow(v > 900)), [scrollY])
  return (
    <motion.a
      href="#main"
      aria-label="Back to top"
      onClick={(e) => {
        e.preventDefault()
        scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
      }}
      data-cursor="Top"
      initial={false}
      animate={{ opacity: show ? 1 : 0, y: show ? 0 : 16, pointerEvents: show ? 'auto' : 'none' }}
      transition={{ duration: 0.4 }}
      className="group fixed bottom-5 right-5 z-[55] grid h-12 w-12 place-items-center rounded-full bg-ink/90 text-paper sm:bottom-8 sm:right-8"
    >
      <svg viewBox="0 0 48 48" className="absolute inset-0 h-full w-full -rotate-90" aria-hidden="true">
        <circle cx="24" cy="24" r="22" fill="none" stroke="rgb(242 238 230 / 0.15)" strokeWidth="1.5" />
        <motion.circle cx="24" cy="24" r="22" fill="none" stroke="#c9501c" strokeWidth="1.5" style={{ pathLength: scrollYProgress }} />
      </svg>
      <span aria-hidden="true" className="transition-transform duration-300 group-hover:-translate-y-0.5">
        ↑
      </span>
    </motion.a>
  )
}

/**
 * Brand cursor: an amber ring that trails the pointer, grows over anything
 * clickable and can show a one-word label (data-cursor="View"). The system
 * cursor stays visible underneath — this is decoration, not a replacement.
 */
function Cursor() {
  const ring = useRef<HTMLDivElement>(null)
  const label = useRef<HTMLSpanElement>(null)
  const [enabled, setEnabled] = useState(false)

  useEffect(() => {
    const fine = matchMedia('(pointer: fine)').matches
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    setEnabled(fine && !reduce)
  }, [])

  useEffect(() => {
    if (!enabled) return
    const el = ring.current!
    const pos = { x: -100, y: -100 }
    const cur = { x: -100, y: -100 }
    let scale = 1
    let target = 1
    let hidden = true
    let raf = 0
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      pos.x = e.clientX
      pos.y = e.clientY
      if (hidden) {
        cur.x = pos.x
        cur.y = pos.y
        hidden = false
        el.style.opacity = '1'
      }
    }
    const over = (e: PointerEvent) => {
      const t = e.target as Element | null
      if (t?.closest('input, textarea, select')) {
        target = 0.4
        el.dataset.mode = 'text'
      } else {
        const hit = t?.closest<HTMLElement>('a, button, [role="tab"], [role="radio"], summary, [data-cursor]')
        target = hit ? (hit.dataset.cursor ? 2.6 : 1.8) : 1
        el.dataset.mode = hit ? 'hover' : ''
        if (label.current) label.current.textContent = hit?.dataset.cursor ?? ''
      }
    }
    const leave = () => {
      hidden = true
      el.style.opacity = '0'
    }
    const tick = () => {
      raf = requestAnimationFrame(tick)
      cur.x += (pos.x - cur.x) * 0.2
      cur.y += (pos.y - cur.y) * 0.2
      scale += (target - scale) * 0.18
      el.style.transform = `translate3d(${cur.x}px, ${cur.y}px, 0) translate(-50%, -50%) scale(${scale})`
    }
    addEventListener('pointermove', move, { passive: true })
    addEventListener('pointerover', over, { passive: true })
    document.documentElement.addEventListener('pointerleave', leave)
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      removeEventListener('pointermove', move)
      removeEventListener('pointerover', over)
      document.documentElement.removeEventListener('pointerleave', leave)
    }
  }, [enabled])

  if (!enabled) return null
  return (
    <div ref={ring} aria-hidden="true" className="site-cursor pointer-events-none fixed left-0 top-0 z-[250] opacity-0">
      <span ref={label} className="site-cursor-label" />
    </div>
  )
}

/**
 * As each section scrolls in, an orange line draws across its top edge and
 * then fades back to the hairline — a quiet "you have arrived" cue.
 */
function SectionSweep() {
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const sections = Array.from(document.querySelectorAll<HTMLElement>('main section'))
    sections.forEach((s) => {
      if (getComputedStyle(s).position === 'static') s.style.position = 'relative'
      s.classList.add('sweep')
    })
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('swept')
            io.unobserve(e.target)
          }
        }),
      { rootMargin: '0px 0px -25% 0px' },
    )
    sections.forEach((s) => io.observe(s))
    return () => io.disconnect()
  }, [])
  return null
}

/**
 * Page transitions between OneSash pages: an orange panel sweeps up over the
 * page on an internal link click, and the next page opens by sweeping it
 * away (see the inline script in index.html and .wipe-* in globals.css).
 * Works without JavaScript on the incoming side; skipped for reduced motion,
 * new tabs, modified clicks, hashes and external links.
 */
function PageWipe() {
  useEffect(() => {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    const html = document.documentElement
    const onClick = (e: MouseEvent) => {
      if (reduce || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const a = (e.target as Element | null)?.closest('a')
      if (!a || a.target === '_blank' || a.hasAttribute('download')) return
      const url = new URL(a.href, location.href)
      if (url.origin !== location.origin) return
      if (url.pathname === location.pathname) return // same page / hash
      if (/\.(xml|txt|pdf|png|jpe?g|webp|avif)$/.test(url.pathname)) return
      e.preventDefault()
      try {
        sessionStorage.setItem('onesash-wipe', '1')
      } catch {
        /* ignore */
      }
      html.classList.remove('wipe-in')
      html.classList.add('wipe-out')
      setTimeout(() => (location.href = url.href), 430)
    }
    // returning via back/forward from the page cache: clear the cover
    const onShow = (e: PageTransitionEvent) => {
      if (e.persisted) html.classList.remove('wipe-out', 'wipe-in')
    }
    document.addEventListener('click', onClick)
    addEventListener('pageshow', onShow)
    return () => {
      document.removeEventListener('click', onClick)
      removeEventListener('pageshow', onShow)
    }
  }, [])
  return null
}
