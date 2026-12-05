import { useEffect, useRef, useState, type ReactNode } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { contact, founders, isChannel } from '../data/siteContent'
import { Reveal, SectionLabel } from './ui'
import { Magnetic, RollText } from './fx'
import { Icon, type IconName } from './icons'

/**
 * Headline set in Inter's variable weight axis. Letters near the cursor
 * thicken, letters far away thin out, so the type leans toward the visitor.
 * Without a pointer (touch, idle) a slow weight wave runs through it.
 */
function WeightHeading({ lines }: { lines: string[] }) {
  const ref = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const chars = Array.from(el.querySelectorAll<HTMLSpanElement>('[data-ch]'))
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const weights = chars.map(() => 650)
    const pointer = { x: -9999, y: -9999, t: 0, touch: false }
    const onMove = (e: PointerEvent) => {
      pointer.x = e.clientX
      pointer.y = e.clientY
      pointer.t = performance.now()
      pointer.touch = e.pointerType === 'touch'
    }
    addEventListener('pointermove', onMove, { passive: true })
    let visible = false
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting))
    io.observe(el)
    let raf = 0
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      if (!visible) return
      const idle = pointer.touch || !pointer.t || now - pointer.t > 2500
      const rects = chars.map((c) => c.getBoundingClientRect())
      for (let i = 0; i < chars.length; i++) {
        const r = rects[i]
        const cx = r.left + r.width / 2
        const cy = r.top + r.height / 2
        let target: number
        if (idle) {
          target = 560 + 240 * Math.sin(now / 520 - cx / 140 - cy / 260)
        } else {
          const d = Math.hypot(pointer.x - cx, pointer.y - cy)
          target = 360 + 440 * Math.max(0, 1 - d / 340) ** 1.4
        }
        weights[i] += (target - weights[i]) * 0.14
        chars[i].style.fontWeight = String(Math.round(weights[i]))
      }
    }
    raf = requestAnimationFrame(frame)
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      removeEventListener('pointermove', onMove)
    }
  }, [])

  return (
    <h2 ref={ref} aria-label={lines.join(' ')} className="display text-[clamp(2rem,6.4vw,6.25rem)] [font-weight:650]">
      {lines.map((l, li) => (
        <span key={li} aria-hidden="true" className={`block whitespace-nowrap ${li === lines.length - 1 ? 'text-orange' : ''}`}>
          {l.split('').map((c, i) => (
            <span key={i} data-ch className="inline-block">
              {c === ' ' ? ' ' : c}
            </span>
          ))}
        </span>
      ))}
    </h2>
  )
}

const EASE = [0.16, 1, 0.3, 1] as const

/** One bento tile: lifts, outlines in orange and fills its icon on hover. */
function Tile({ children, className = '', i = 0 }: { children: ReactNode; className?: string; i?: number }) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ duration: 0.7, delay: 0.08 * i, ease: EASE }}
      className={`group/t relative flex flex-col rounded-[24px] border border-line bg-coal p-6 transition-[border-color,transform] duration-500 hover:-translate-y-1 hover:border-orange/60 sm:p-7 ${className}`}
    >
      {children}
    </motion.div>
  )
}

function Bubble({ name }: { name: IconName }) {
  return (
    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-line-strong text-paper/85 transition-colors duration-500 group-hover/t:border-orange group-hover/t:bg-orange group-hover/t:text-paper">
      <Icon name={name} />
    </span>
  )
}

/** Clipboard API first; falls back to a hidden textarea where it is blocked. */
async function copyText(value: string) {
  try {
    await navigator.clipboard.writeText(value)
    return true
  } catch {
    const t = document.createElement('textarea')
    t.value = value
    t.setAttribute('readonly', '')
    t.style.cssText = 'position:fixed;opacity:0;pointer-events:none'
    document.body.appendChild(t)
    t.select()
    let ok = false
    try {
      ok = document.execCommand('copy')
    } catch {
      ok = false
    }
    t.remove()
    return ok
  }
}

/** Copies a value and confirms in place. */
function CopyButton({ value, label }: { value: string; label: string }) {
  const [done, setDone] = useState(false)
  return (
    <button
      type="button"
      onClick={async () => {
        if (await copyText(value)) {
          setDone(true)
          setTimeout(() => setDone(false), 1800)
        }
      }}
      aria-label={done ? 'Copied' : `Copy ${label}`}
      className={`relative z-10 inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12px] transition-colors ${done ? 'border-orange bg-orange text-paper' : 'border-line-strong text-paper/75 hover:border-paper hover:text-paper'}`}
    >
      <Icon name={done ? 'check' : 'copy'} className="h-3.5 w-3.5" />
      <span aria-live="polite">{done ? 'Copied' : 'Copy'}</span>
    </button>
  )
}

const initials = (n: string) =>
  n
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

export function Contact({ index = '06', ctaHref = '/contact/#enquiry' }: { index?: string; ctaHref?: string }) {
  const ref = useRef<HTMLElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'start 25%'] })
  const scale = useTransform(scrollYProgress, [0, 1], [0.9, 1])
  const opacity = useTransform(scrollYProgress, [0, 0.6], [0, 1])

  // Only confirmed channels are shown; the enquiry form is always available.
  const wa = isChannel(contact.whatsapp) ? contact.whatsapp.value : null
  const email = isChannel(contact.email) ? contact.email.value : null
  const phones = contact.phones.filter(isChannel)
  const insta = contact.socials.find((x) => x.verified && x.label === 'Instagram')
  const people = founders.people.filter((p) => p.linkedin)
  const steps = ['Tell us what you want to build', 'A conversation about fit and approach', 'A written scope and estimate']

  return (
    <section id="contact" ref={ref} className="relative overflow-hidden border-t border-line bg-ink py-28 sm:py-40">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-10">
        <Reveal>
          <SectionLabel index={index}>{contact.label}</SectionLabel>
        </Reveal>
        <motion.div className="mt-10 origin-left" style={reduce ? undefined : { scale, opacity }}>
          <WeightHeading lines={contact.heading} />
        </motion.div>

        <div className="mt-16 grid gap-3 sm:mt-24 md:grid-cols-2 lg:grid-cols-12">
          {/* start a project */}
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '0px 0px -10% 0px' }}
            transition={{ duration: 0.8, ease: EASE }}
            className="relative flex flex-col overflow-hidden rounded-[28px] bg-orange-deep p-7 text-paper sm:p-10 md:col-span-2 lg:col-span-5 lg:row-span-3"
          >
            <p className="text-[13px] font-semibold text-paper/75">Start a project</p>
            <p className="mt-4 max-w-md text-[1.45rem] font-semibold leading-[1.3] tracking-[-0.02em] sm:text-[1.7rem]">{contact.text}</p>
            <ol className="relative mt-8 space-y-3">
              {steps.map((t, i) => (
                <li key={t} className="flex items-center gap-4 text-[14px] text-paper/90">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-paper/40 text-[12px] font-semibold tabular-nums">{i + 1}</span>
                  {t}
                </li>
              ))}
            </ol>
            <div className="relative mt-auto pt-10">
              <Magnetic>
                <a
                  href={ctaHref}
                  data-track="contact_cta_click"
                  className="group relative inline-flex items-center gap-4 overflow-hidden rounded-full bg-paper px-8 py-4 text-[14px] font-semibold tracking-[0.06em] text-ink"
                >
                  <span aria-hidden="true" className="absolute inset-0 origin-bottom scale-y-0 bg-ink transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-y-100" />
                  <span className="relative transition-colors duration-300 group-hover:text-paper">
                    <RollText text={contact.cta.label} />
                  </span>
                  <span aria-hidden="true" className="relative transition-[transform,color] duration-300 group-hover:translate-x-1 group-hover:text-paper">
                    →
                  </span>
                </a>
              </Magnetic>
              <p className="mt-4 text-[12px] text-paper/70">The enquiry form takes about two minutes.</p>
            </div>
          </motion.div>

          {/* WhatsApp */}
          {wa && (
            <Tile i={1} className="lg:col-span-4">
              <Bubble name="chat" />
              <p className="mt-8 text-[13px] text-mute">WhatsApp</p>
              <a
                href={`https://wa.me/${wa.replace(/\D/g, '')}`}
                target="_blank"
                rel="noopener"
                className="mt-1 text-[1.35rem] font-semibold tracking-[-0.02em] after:absolute after:inset-0 after:rounded-[24px] after:content-['']"
              >
                {wa}
              </a>
              <span className="mt-3 text-[13px] text-amber">
                Chat now <span aria-hidden="true" className="inline-block transition-transform group-hover/t:translate-x-1">↗</span>
              </span>
            </Tile>
          )}

          {/* Instagram */}
          {insta && (
            <Tile i={2} className="lg:col-span-3">
              <Bubble name="instagram" />
              <p className="mt-8 text-[13px] text-mute">Instagram</p>
              <a
                href={insta.href}
                target="_blank"
                rel="noopener"
                data-track="instagram_click"
                className="mt-1 text-[1.35rem] font-semibold tracking-[-0.02em] after:absolute after:inset-0 after:rounded-[24px] after:content-['']"
              >
                {insta.handle}
              </a>
              <span className="mt-3 text-[13px] text-amber">
                Follow the work <span aria-hidden="true" className="inline-block transition-transform group-hover/t:translate-x-1">↗</span>
              </span>
            </Tile>
          )}

          {/* Email */}
          {email && (
            <Tile i={3} className="lg:col-span-4">
              <div className="flex items-start justify-between">
                <Bubble name="mail" />
                <CopyButton value={email} label="email address" />
              </div>
              <p className="mt-8 text-[13px] text-mute">Email</p>
              <a href={`mailto:${email}`} className="mt-1 break-all text-[1.15rem] font-semibold tracking-[-0.02em] hover:text-amber">
                {email}
              </a>
            </Tile>
          )}

          {/* Phones */}
          {phones.length > 0 && (
            <Tile i={4} className="lg:col-span-3">
              <Bubble name="phone" />
              <p className="mt-8 text-[13px] text-mute">Call</p>
              <ul className="mt-1 space-y-1.5">
                {phones.map((ph) => (
                  <li key={ph.value}>
                    <a href={`tel:${ph.value.replace(/[^+\d]/g, '')}`} className="text-[1.05rem] font-semibold tracking-[-0.01em] hover:text-amber">
                      {ph.value}
                    </a>
                  </li>
                ))}
              </ul>
            </Tile>
          )}

          {/* Founders */}
          {people.length > 0 && (
            <Tile i={5} className="md:col-span-2 lg:col-span-7">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="text-[13px] text-mute">Talk to the founders</p>
                {isChannel(contact.location) && <p className="text-[12px] text-mute">{contact.location.value}</p>}
              </div>
              <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                {people.map((p) => (
                  <li key={p.name}>
                    <a
                      href={p.linkedin}
                      target="_blank"
                      rel="noopener"
                      data-track="founder_linkedin_click"
                      className="group/f flex items-center gap-4 rounded-[18px] border border-line bg-ink p-4 transition-colors duration-300 hover:border-orange"
                    >
                      <span aria-hidden="true" className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-paper text-[14px] font-semibold text-ink transition-colors duration-300 group-hover/f:bg-orange group-hover/f:text-paper">
                        {initials(p.name)}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[1.05rem] font-semibold leading-tight">{p.name}</span>
                        <span className="mt-0.5 block text-[12px] text-mute">{p.role} · LinkedIn</span>
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-[12px] text-paper/70 transition-colors group-hover/f:text-paper">
                        <Icon name="linkedin" className="h-4 w-4" />
                        <span className="sr-only">on LinkedIn</span>
                        <span aria-hidden="true">↗</span>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </Tile>
          )}
        </div>
      </div>
    </section>
  )
}
