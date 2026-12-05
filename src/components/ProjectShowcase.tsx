import { useEffect, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, motion, useInView, useReducedMotion, useScroll, useSpring, useTransform, type PanInfo } from 'motion/react'
import { projects, services, solutions, type Project, type ProjectFeature } from '../data/siteContent'
import { ServiceSchematic } from './Schematics'
import { SectionLabel } from './ui'
import { LineReveal, RollingDigits } from './fx'
import { showProject, startSimilar } from '../utils/brief'

const EASE = [0.16, 1, 0.3, 1] as const
const n2 = (i: number) => String(i + 1).padStart(2, '0')
const domain = (href?: string) => (href ?? '').replace(/^https?:\/\//, '').replace(/\/$/, '')

type Filter = 'All' | 'Live sites' | 'Websites' | 'Software'
const isSoftware = (p: Project) => (p.category ?? '').toLowerCase().includes('software')
const matches = (p: Project, f: Filter) => f === 'All' || (f === 'Live sites' ? !!p.shots : f === 'Software' ? isSoftware(p) : !isSoftware(p))

/** Projects that have screenshots, in data order. */
export const withShots = projects.items.filter((p) => p.shots)

/* --------------------------------------------------------------- frames */

/** A browser window: three dots and an address bar showing the real domain. */
export function BrowserFrame({ url, children, className = '' }: { url?: string; children: ReactNode; className?: string }) {
  return (
    <div className={`overflow-hidden rounded-[18px] border border-line-strong bg-coal shadow-[0_40px_90px_-40px_rgba(0,0,0,0.95)] ${className}`}>
      <div className="flex items-center gap-3 border-b border-line px-4 py-2.5">
        <span className="flex gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-paper/15" />
          <span className="h-2.5 w-2.5 rounded-full bg-paper/15" />
          <span className="h-2.5 w-2.5 rounded-full bg-paper/15" />
        </span>
        <span className="mx-auto flex min-w-0 max-w-[70%] items-center gap-2 rounded-full bg-ink/70 px-4 py-1 text-[11px] text-mute">
          <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-orange" />
          <span className="truncate">{url ? domain(url) : 'in preparation'}</span>
        </span>
        <span className="w-[42px]" aria-hidden="true" />
      </div>
      <div className="relative">{children}</div>
    </div>
  )
}

/** A phone outline holding a mobile screenshot. */
export function PhoneFrame({ src, alt, className = '' }: { src: string; alt: string; className?: string }) {
  return (
    <div className={`rounded-[2.1rem] border border-line-strong bg-ink p-[6px] shadow-[0_40px_80px_-30px_rgba(0,0,0,0.95)] ${className}`}>
      <div className="relative overflow-hidden rounded-[1.7rem]">
        <img src={src} alt={alt} loading="lazy" decoding="async" width={520} height={1126} className="block h-auto w-full" />
        <span aria-hidden="true" className="absolute left-1/2 top-2 h-[14px] w-[32%] -translate-x-1/2 rounded-full bg-ink" />
      </div>
    </div>
  )
}

/* -------------------------------------------------------------- lightbox */

type View = 'desktop' | 'mobile'

/**
 * Full-screen screenshot viewer: desktop / mobile switch, the two desktop
 * views, previous / next project (buttons, arrow keys or swipe) and a link
 * to the live site.
 */
export function ShotViewer({ index, onIndex, onClose }: { index: number; onIndex: (i: number) => void; onClose: () => void }) {
  const p = withShots[index]
  const [view, setView] = useState<View>('desktop')
  const [shot, setShot] = useState(0)
  const [dir, setDir] = useState(1)
  const closeRef = useRef<HTMLButtonElement>(null)
  const reduce = useReducedMotion()

  const go = (step: number) => {
    setDir(step)
    setShot(0)
    onIndex((index + step + withShots.length) % withShots.length)
  }

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null
    closeRef.current?.focus()
    const html = document.documentElement
    const overflow = html.style.overflow
    html.style.overflow = 'hidden'
    return () => {
      html.style.overflow = overflow
      prev?.focus?.()
    }
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') go(1)
      if (e.key === 'ArrowLeft') go(-1)
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  })

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -80) go(1)
    else if (info.offset.x > 80) go(-1)
  }

  if (!p?.shots) return null
  const src = view === 'desktop' ? p.shots.desktop[shot] : p.shots.mobile

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={`${p.name} screenshots`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="fixed inset-0 z-[120] flex flex-col bg-ink/95 backdrop-blur-md"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="mx-auto flex w-full max-w-[1320px] flex-wrap items-center justify-between gap-4 px-5 pt-5 sm:px-10 sm:pt-7">
        <div className="min-w-0">
          <p className="text-[12px] font-medium tracking-[0.06em] text-amber">{(p.category ?? '').toUpperCase()}</p>
          <p className="mt-1 truncate text-[1.4rem] font-semibold tracking-[-0.02em]">{p.name}</p>
        </div>
        <div className="flex items-center gap-3">
          <div role="group" aria-label="Device" className="relative flex rounded-full border border-line-strong p-1">
            {(['desktop', 'mobile'] as View[]).map((v) => (
              <button
                key={v}
                type="button"
                aria-pressed={view === v}
                onClick={() => setView(v)}
                className={`relative rounded-full px-4 py-1.5 text-[13px] font-medium capitalize transition-colors ${view === v ? 'text-paper' : 'text-mute hover:text-paper'}`}
              >
                {view === v && <motion.span layoutId="viewer-device" className="absolute inset-0 rounded-full bg-orange-deep" transition={{ type: 'spring', stiffness: 500, damping: 40 }} />}
                <span className="relative">{v}</span>
              </button>
            ))}
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close screenshots"
            className="grid h-11 w-11 place-items-center rounded-full border border-line-strong text-[1.2rem] text-paper transition-colors hover:border-orange hover:bg-orange"
          >
            ×
          </button>
        </div>
      </div>

      <div className="relative flex min-h-0 flex-1 items-center justify-center px-5 py-6 sm:px-24">
        <AnimatePresence mode="popLayout" initial={false} custom={dir}>
          <motion.div
            key={`${p.slug}-${view}-${shot}`}
            custom={dir}
            initial={reduce ? false : { opacity: 0, x: dir * 60, scale: 0.97 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={reduce ? undefined : { opacity: 0, x: dir * -60, scale: 0.97 }}
            transition={{ duration: 0.5, ease: EASE }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.2}
            onDragEnd={onDragEnd}
            className={`flex max-h-full cursor-grab justify-center active:cursor-grabbing ${view === 'desktop' ? 'w-full max-w-[1100px]' : 'h-full'}`}
          >
            {view === 'desktop' ? (
              <BrowserFrame url={p.href} className="w-full">
                <img src={src} alt={`${p.name}, desktop view ${shot + 1}`} width={1440} height={900} className="block max-h-[68vh] w-full object-cover object-top" draggable={false} />
              </BrowserFrame>
            ) : (
              <div className="h-full max-h-[72vh] [aspect-ratio:520/1126]">
                <PhoneFrame src={src} alt={`${p.name}, mobile view`} className="h-full [&_img]:h-full [&_img]:w-auto" />
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        <button
          type="button"
          onClick={() => go(-1)}
          aria-label="Previous project"
          className="absolute left-3 top-1/2 hidden h-12 w-12 -translate-y-1/2 place-items-center rounded-full border border-line-strong bg-ink/70 text-paper transition-colors hover:border-orange hover:bg-orange sm:grid"
        >
          ←
        </button>
        <button
          type="button"
          onClick={() => go(1)}
          aria-label="Next project"
          className="absolute right-3 top-1/2 hidden h-12 w-12 -translate-y-1/2 place-items-center rounded-full border border-line-strong bg-ink/70 text-paper transition-colors hover:border-orange hover:bg-orange sm:grid"
        >
          →
        </button>
      </div>

      <div className="mx-auto flex w-full max-w-[1320px] flex-wrap items-center justify-between gap-4 px-5 pb-6 sm:px-10 sm:pb-8">
        <div className="flex items-center gap-4">
          <span className="text-[13px] tabular-nums text-mute">
            <RollingDigits value={index + 1} className="text-paper" /> / {n2(withShots.length - 1)}
          </span>
          {view === 'desktop' && (
            <span className="flex gap-2">
              {p.shots.desktop.map((d, k) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => (setDir(k > shot ? 1 : -1), setShot(k))}
                  aria-label={`Desktop view ${k + 1}`}
                  aria-pressed={shot === k}
                  className={`h-10 w-16 overflow-hidden rounded-md border transition-colors ${shot === k ? 'border-orange' : 'border-line-strong opacity-60 hover:opacity-100'}`}
                >
                  <img src={d} alt="" width={160} height={100} className="h-full w-full object-cover object-top" draggable={false} />
                </button>
              ))}
            </span>
          )}
        </div>
        <a
          href={p.href}
          target="_blank"
          rel="noopener"
          data-track="live_site_click"
          className="rounded-full group inline-flex items-center gap-3 bg-orange-deep px-6 py-3 text-[13px] font-semibold tracking-[0.06em] text-paper transition-colors hover:bg-paper hover:text-ink"
        >
          VISIT {domain(p.href).toUpperCase()} <span aria-hidden="true">↗</span>
        </a>
      </div>
    </motion.div>
  )
}

/* --------------------------------------------------------------- marquee */

/** Two rows of live-site screenshots drifting in opposite directions. Pauses on hover. */
export function ShotMarquee({ onOpen }: { onOpen: (i: number) => void }) {
  const row = (reverse: boolean) => {
    const items = reverse ? [...withShots].reverse() : withShots
    return (
      <div className="group/m flex overflow-hidden [mask-image:linear-gradient(to_right,transparent,#000_8%,#000_92%,transparent)]">
        {[0, 1].map((copy) => (
          <ul
            key={copy}
            aria-hidden={copy === 1 ? true : undefined}
            className={`flex shrink-0 gap-4 pr-4 group-hover/m:[animation-play-state:paused] motion-reduce:animate-none ${reverse ? 'animate-[marquee-x_60s_linear_infinite_reverse]' : 'animate-[marquee-x_60s_linear_infinite]'}`}
          >
            {items.map((p) => {
              const i = withShots.indexOf(p)
              return (
                <li key={p.slug}>
                  <button
                    type="button"
                    tabIndex={copy === 1 ? -1 : undefined}
                    onClick={() => onOpen(i)}
                    data-cursor="View"
                    aria-label={`View ${p.name} screenshots`}
                    className="group/t relative block w-[300px] overflow-hidden rounded-[14px] border border-line sm:w-[380px]"
                  >
                    <img
                      src={reverse ? p.shots!.desktop[1] : p.shots!.thumb}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      width={720}
                      height={450}
                      className="block aspect-[16/10] w-full object-cover object-top transition-transform duration-700 ease-out group-hover/t:scale-[1.05]"
                    />
                    <span className="absolute inset-x-0 bottom-0 flex translate-y-full items-center justify-between bg-ink/90 px-4 py-2.5 text-[13px] transition-transform duration-500 ease-out group-hover/t:translate-y-0">
                      <span className="font-semibold">{p.name}</span>
                      <span className="text-amber">View →</span>
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        ))}
      </div>
    )
  }
  return (
    <div className="space-y-4">
      {row(false)}
      {row(true)}
    </div>
  )
}

/* -------------------------------------------------------------- chapters */

type StageView = 0 | 1 | 'm'
type InfoTab = 'overview' | 'features' | 'what'

/** A numbered marker on a screenshot; the open one shows what the feature is. */
function Hotspot({ f, n, active, onPick }: { f: ProjectFeature; n: number; active: boolean; onPick: () => void }) {
  const below = f.y < 45
  // keep the card inside the screenshot: left of the marker near the right edge,
  // right of it near the left edge, centred in between
  const side = f.x > 64 ? 'right-5' : f.x < 36 ? 'left-5' : 'left-1/2 -translate-x-1/2'
  const vert = below ? (side.startsWith('left-1/2') ? 'top-7' : 'top-5') : side.startsWith('left-1/2') ? 'bottom-7' : 'bottom-5'
  return (
    <div className={`absolute ${active ? 'z-30' : 'z-10'}`} style={{ left: `${f.x}%`, top: `${f.y}%` }}>
      <button
        type="button"
        onClick={onPick}
        onPointerEnter={(e) => e.pointerType === 'mouse' && onPick()}
        aria-label={`Feature ${n}: ${f.title}`}
        aria-expanded={active}
        className={`relative -ml-3 -mt-3 grid h-6 w-6 place-items-center rounded-full border-2 text-[10px] font-semibold tabular-nums transition-[transform,background-color,border-color] duration-300 sm:-ml-4 sm:-mt-4 sm:h-8 sm:w-8 sm:text-[12px] ${
          active ? 'scale-110 border-paper bg-orange-deep text-paper' : 'border-paper/80 bg-ink/80 text-paper hover:scale-110 hover:bg-orange-deep'
        }`}
      >
        {!active && <span aria-hidden="true" className="absolute inset-[-6px] animate-[hotspot-ring_2.4s_ease-out_infinite] rounded-full border border-paper/60" />}
        {n}
      </button>
      <div className={`pointer-events-none absolute hidden w-[220px] sm:block ${side} ${vert}`}>
        <AnimatePresence>
          {active && (
            <motion.div
              initial={{ opacity: 0, y: below ? -6 : 6, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.25, ease: EASE }}
              className="rounded-[14px] border border-line-strong bg-ink/95 p-3.5 text-left shadow-[0_20px_50px_-20px_rgba(0,0,0,0.9)] backdrop-blur-md"
            >
              <p className="text-[13px] font-semibold text-paper">{f.title}</p>
              <p className="mt-1 text-[12px] leading-[1.5] text-fog">{f.text}</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

/**
 * The screenshot stage: switch between the two desktop views and the phone,
 * with feature markers pinned to the picture.
 */
function Stage({ p, view, setView, active, pick, onOpen }: { p: Project; view: StageView; setView: (v: StageView) => void; active: number | null; pick: (k: number) => void; onOpen?: () => void }) {
  const shots = p.shots!
  const feats = (p.features ?? []).map((f, k) => ({ f, k })).filter(({ f }) => f.view === view)
  const views: [StageView, string][] = [
    [0, 'Home'],
    [1, 'Inside'],
    ['m', 'Mobile'],
  ]
  return (
    <>
    <BrowserFrame url={p.href}>
      <div className="relative aspect-[16/10] overflow-hidden bg-ink">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div
            key={String(view)}
            initial={{ opacity: 0, scale: 1.03 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.2 } }}
            transition={{ duration: 0.6, ease: EASE }}
            className="absolute inset-0"
          >
            {view === 'm' ? (
              <div className="grid h-full place-items-center bg-coal">
                <div className="relative h-[92%] [aspect-ratio:532/1138]">
                  <PhoneFrame src={shots.mobile} alt={`${p.name} on a phone`} className="h-full [&_img]:h-full [&_img]:w-auto" />
                  {feats.map(({ f, k }) => (
                    <Hotspot key={k} f={f} n={k + 1} active={active === k} onPick={() => pick(k)} />
                  ))}
                </div>
              </div>
            ) : (
              <>
                <img src={shots.desktop[view]} alt={`${p.name} website${view === 1 ? ', inside page' : ''}`} loading="lazy" decoding="async" width={1440} height={900} className="absolute inset-0 h-full w-full object-cover object-top" />
                {feats.map(({ f, k }) => (
                  <Hotspot key={k} f={f} n={k + 1} active={active === k} onPick={() => pick(k)} />
                ))}
              </>
            )}
          </motion.div>
        </AnimatePresence>

      </div>
    </BrowserFrame>

        {/* view switcher and full screen */}
        <div className="mt-4 flex items-center justify-between gap-2">
          <div role="group" aria-label="Screenshot" className="flex rounded-full border border-line-strong p-1">
            {views.map(([v, label]) => (
              <button
                key={String(v)}
                type="button"
                aria-pressed={view === v}
                onClick={() => setView(v)}
                className={`relative rounded-full px-3.5 py-1 text-[12px] font-medium transition-colors ${view === v ? 'text-paper' : 'text-mute hover:text-paper'}`}
              >
                {view === v && <motion.span layoutId={`stage-${p.slug}`} className="absolute inset-0 rounded-full bg-orange-deep" transition={{ type: 'spring', stiffness: 500, damping: 40 }} />}
                <span className="relative">{label}</span>
              </button>
            ))}
          </div>
          {onOpen && (
            <button type="button" onClick={onOpen} className="rounded-full border border-line-strong px-3.5 py-1.5 text-[12px] font-medium text-paper transition-colors hover:border-orange">
              Full screen ⤢
            </button>
          )}
        </div>
    </>
  )
}

/**
 * One project as a "chapter": the live site with feature markers on the
 * left, and tabs on the right for the overview, the features (linked to the
 * markers, with an optional guided tour) and what this kind of product is.
 */
function Chapter({ p, i, flip, onOpen }: { p: Project; i: number; flip: boolean; onOpen?: () => void }) {
  const ref = useRef<HTMLElement>(null)
  const reduce = useReducedMotion()
  const inView = useInView(ref, { margin: '-30% 0px -30% 0px' })
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const phoneY = useTransform(scrollYProgress, [0, 1], [90, -90])
  const [view, setView] = useState<StageView>(0)
  const [active, setActive] = useState<number | null>(null)
  const [tab, setTab] = useState<InfoTab>('overview')
  const [touring, setTouring] = useState(false)
  const feats = p.features ?? []
  const sol = p.solution ? solutions[p.solution] : null
  const article = (w: string) => (/^[aeiou]/i.test(w) ? 'an' : 'a')

  const pick = (k: number, fromTour = false) => {
    if (!fromTour) setTouring(false)
    setActive(k)
    setView(feats[k].view)
    setTab('features')
  }

  // guided tour: step through the features while the chapter is on screen
  useEffect(() => {
    if (!touring || !inView || feats.length === 0) return
    const t = setTimeout(() => pick(active === null ? 0 : (active + 1) % feats.length, true), active === null ? 300 : 3400)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [touring, inView, active])
  useEffect(() => {
    if (!inView) setTouring(false)
    else if (p.shots) [p.shots.desktop[1], p.shots.mobile].forEach((src) => (new Image().src = src))
  }, [inView, p.shots])

  const tabs: [InfoTab, string][] = [
    ['overview', 'Overview'],
    ...(feats.length ? ([['features', `Features ${feats.length}`]] as [InfoTab, string][]) : []),
    ...(sol ? ([['what', 'What is it?']] as [InfoTab, string][]) : []),
  ]

  return (
    <article ref={ref} className="grid items-start gap-12 lg:grid-cols-12 lg:gap-12">
      {/* visual */}
      <div className={`relative isolate pt-10 lg:col-span-7 ${flip ? 'lg:order-2 lg:col-start-6' : ''}`}>
        <motion.div
          initial={reduce ? false : { clipPath: 'inset(12% 12% 12% 12% round 18px)', opacity: 0 }}
          whileInView={{ clipPath: 'inset(0% 0% 0% 0% round 18px)', opacity: 1 }}
          viewport={{ once: true, margin: '0px 0px -15% 0px' }}
          transition={{ duration: 1.1, ease: EASE }}
        >
          {p.shots ? (
            <Stage p={p} view={view} setView={(v) => (setView(v), setActive(null), setTouring(false))} active={active} pick={pick} onOpen={onOpen} />
          ) : (
            <BrowserFrame>
              <div className="relative grid aspect-[16/10] place-items-center">
                <div className="w-[52%] opacity-80">
                  <ServiceSchematic slug={p.drawing ?? 'web-development'} title={p.name} />
                </div>
                <span className="absolute bottom-4 left-4 rounded-full border border-line-strong px-3.5 py-1.5 text-[12px] text-mute">Screenshots coming soon</span>
              </div>
            </BrowserFrame>
          )}
        </motion.div>

        {p.shots && view !== 'm' && tab !== 'features' && (
          <motion.div
            style={reduce ? undefined : { y: phoneY }}
            className={`absolute top-[18%] hidden w-[20%] max-w-[140px] sm:block ${flip ? '-left-8' : '-right-8'}`}
          >
            <button
              type="button"
              onClick={() => (setView('m'), setActive(null))}
              aria-label={`Show ${p.name} on a phone`}
              className="block w-full transition-transform duration-500 hover:-rotate-2 hover:scale-[1.04]"
            >
              <PhoneFrame src={p.shots.mobile} alt="" />
            </button>
          </motion.div>
        )}

        <span aria-hidden="true" className={`display text-outline pointer-events-none absolute -top-16 -z-10 text-[7rem] leading-none sm:-top-24 sm:text-[9rem] ${flip ? '-right-4' : '-left-4'}`}>
          {n2(i)}
        </span>
      </div>

      {/* facts */}
      <div className={`lg:col-span-5 ${flip ? 'lg:order-1 lg:col-start-1' : 'lg:col-start-8'}`}>
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '0px 0px -15% 0px' }}
          transition={{ duration: 0.9, delay: 0.15, ease: EASE }}
        >
          <p className="flex flex-wrap items-center gap-3 text-[12px] font-medium tracking-[0.06em] text-amber">
            {p.shots ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-orange/50 px-2.5 py-0.5 text-[11px] text-paper">
                <span aria-hidden="true" className="h-1.5 w-1.5 animate-[live-dot_1.6s_ease-in-out_infinite] rounded-full bg-orange" />
                Live
              </span>
            ) : (
              <span className="rounded-full border border-line-strong px-2.5 py-0.5 text-[11px] text-mute">In preparation</span>
            )}
            {(p.category ?? '').toUpperCase()}
          </p>
          <h3 className="display mt-4 text-[clamp(2.2rem,4vw,3.4rem)] leading-[1]">{p.name}</h3>

          {/* tabs */}
          <div role="tablist" aria-label={`${p.name} details`} className="mt-7 flex flex-wrap gap-1 border-b border-line">
            {tabs.map(([key, label]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={tab === key}
                onClick={() => (setTab(key), key === 'features' && active === null && feats.length && pick(0))}
                className={`relative px-3 pb-3 pt-1 text-[13px] font-medium transition-colors ${tab === key ? 'text-paper' : 'text-mute hover:text-paper/80'}`}
              >
                {label}
                {tab === key && <motion.span layoutId={`info-${p.slug}`} className="absolute inset-x-3 -bottom-px h-[2px] bg-orange" transition={{ type: 'spring', stiffness: 500, damping: 40 }} />}
              </button>
            ))}
          </div>

          <div className="relative min-h-[300px]">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={tab}
                role="tabpanel"
                initial={reduce ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: 0.3, ease: EASE }}
                className="pt-6"
              >
                {tab === 'overview' && (
                  <>
                    <p className="text-[16px] leading-[1.7] text-fog">{p.description}</p>
                    <dl className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-[14px] border border-line bg-line">
                      {[
                        ['Industry', p.industry],
                        ['Platform', p.platform],
                        ['Status', p.href ? 'Live' : 'In preparation'],
                        ['Features shown', feats.length ? String(feats.length) : '—'],
                      ].map(([k, v]) => (
                        <div key={k} className="bg-ink px-4 py-3">
                          <dt className="text-[11px] font-medium tracking-[0.06em] text-mute">{k?.toUpperCase()}</dt>
                          <dd className="mt-1 text-[14px] font-medium text-paper">{v ?? '—'}</dd>
                        </div>
                      ))}
                    </dl>
                    {p.services && p.services.length > 0 && (
                      <p className="mt-5 flex flex-wrap gap-2">
                        {p.services.map((slug) => {
                          const sv = services.items.find((x) => x.slug === slug)
                          return sv ? (
                            <a key={slug} href={`/services/#${slug}`} className="rounded-full border border-line-strong px-3 py-1 text-[12px] text-paper/80 transition-colors hover:border-orange hover:text-paper">
                              {sv.title}
                            </a>
                          ) : null
                        })}
                      </p>
                    )}
                  </>
                )}

                {tab === 'features' && (
                  <>
                    <div className="mb-4 flex items-center justify-between gap-3">
                      <p className="text-[13px] text-mute">Tap a number on the screenshot, or a feature below.</p>
                      <button
                        type="button"
                        aria-pressed={touring}
                        onClick={() => (touring ? setTouring(false) : (setTouring(true), setActive(null)))}
                        className={`shrink-0 rounded-full border px-3 py-1 text-[12px] font-medium transition-colors ${touring ? 'border-orange bg-orange/15 text-paper' : 'border-line-strong text-paper/80 hover:border-orange'}`}
                      >
                        {touring ? '❚❚ Pause tour' : '▶ Take the tour'}
                      </button>
                    </div>
                    <ol>
                      {feats.map((f, k) => (
                        <li key={f.title}>
                          <button
                            type="button"
                            onClick={() => pick(k)}
                            onPointerEnter={(e) => e.pointerType === 'mouse' && !touring && pick(k)}
                            aria-current={active === k ? 'true' : undefined}
                            className={`grid w-full grid-cols-[2rem_1fr] gap-3 border-t border-line py-3 text-left transition-colors ${active === k ? 'text-paper' : 'text-paper/60 hover:text-paper'}`}
                          >
                            <span
                              className={`grid h-6 w-6 place-items-center rounded-full text-[11px] font-semibold tabular-nums transition-colors ${active === k ? 'bg-orange-deep text-paper' : 'border border-line-strong'}`}
                            >
                              {k + 1}
                            </span>
                            <span>
                              <span className="block text-[14.5px] font-semibold">{f.title}</span>
                              <AnimatePresence initial={false}>
                                {active === k && (
                                  <motion.span
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: 'auto', opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    transition={{ duration: 0.3, ease: EASE }}
                                    className="block overflow-hidden"
                                  >
                                    <span className="block pt-1 text-[13.5px] leading-[1.55] text-fog">{f.text}</span>
                                  </motion.span>
                                )}
                              </AnimatePresence>
                            </span>
                          </button>
                          {touring && active === k && (
                            <span aria-hidden="true" className="block h-px origin-left animate-[stage-fill_3.4s_linear] bg-orange" />
                          )}
                        </li>
                      ))}
                    </ol>
                  </>
                )}

                {tab === 'what' && sol && (
                  <>
                    <p className="text-[13px] font-medium tracking-[0.06em] text-amber">
                      {article(sol.name).toUpperCase()} {sol.name.toUpperCase()}
                    </p>
                    <p className="mt-2 text-[16px] leading-[1.7] text-paper/90">{sol.what}</p>
                    <p className="label mt-6">Useful for</p>
                    <ul className="mt-3">
                      {sol.usefulFor.map((u) => (
                        <li key={u} className="flex gap-3 border-t border-line py-2.5 text-[14px] text-paper/85">
                          <span aria-hidden="true" className="mt-[0.55em] h-1.5 w-1.5 shrink-0 rounded-full bg-orange" />
                          {u}
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-4">
            {p.href ? (
              <a
                href={p.href}
                target="_blank"
                rel="noopener"
                data-track="live_site_click"
                className="rounded-full group inline-flex items-center gap-3 bg-orange-deep px-6 py-3 text-[13px] font-semibold tracking-[0.06em] text-paper transition-colors hover:bg-paper hover:text-ink"
              >
                VISIT LIVE SITE <span aria-hidden="true" className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5">↗</span>
              </a>
            ) : (
              <span className="rounded-full border border-line-strong px-4 py-2 text-[13px] text-mute">Case study in preparation</span>
            )}
            <button type="button" onClick={() => startSimilar(p)} className="text-[14px] font-medium text-paper underline decoration-paper/30 underline-offset-4 hover:decoration-orange">
              Want one like this?
            </button>
          </div>
        </motion.div>
      </div>
    </article>
  )
}

/* ---------------------------------------------------------------- index */

/**
 * Every project in one table. On a mouse, a preview of the site follows the
 * cursor along the rows; each row jumps to the project's chapter.
 */
export function ProjectIndex() {
  const [hover, setHover] = useState<Project | null>(null)
  const x = useSpring(0, { stiffness: 260, damping: 28 })
  const y = useSpring(0, { stiffness: 260, damping: 28 })
  const reduce = useReducedMotion()
  const live = withShots.length

  return (
    <section aria-labelledby="index-h" className="border-t border-line bg-coal py-24 sm:py-32">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-10">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <SectionLabel index="01">At a glance</SectionLabel>
            <h2 id="index-h" className="display t-display mt-6">
              <LineReveal lines={['Every project,', 'side by side.']} />
            </h2>
          </div>
          <dl className="grid grid-cols-3 gap-6 text-left sm:text-right">
            {[
              ['Projects', projects.items.length],
              ['Live sites', live],
              ['Industries', new Set(projects.items.map((p) => p.industry).filter(Boolean)).size],
            ].map(([k, v]) => (
              <div key={k}>
                <dd className="display text-[2.6rem] leading-none text-paper">
                  <RollingDigits value={Number(v)} />
                </dd>
                <dt className="mt-2 text-[12px] text-mute">{k}</dt>
              </div>
            ))}
          </dl>
        </div>

        <div className="mt-14" onPointerLeave={() => setHover(null)}>
          <div className="hidden grid-cols-[3rem_1.5fr_1fr_1fr_1.6fr_7rem] gap-4 border-b border-line pb-3 text-[11px] font-medium tracking-[0.08em] text-mute lg:grid">
            <span>NO.</span>
            <span>PROJECT</span>
            <span>INDUSTRY</span>
            <span>PLATFORM</span>
            <span>SERVICES</span>
            <span className="text-right">STATUS</span>
          </div>
          <ul>
            {projects.items.map((p, k) => (
              <li key={p.slug}>
                <a
                  href={`#${p.slug}`}
                  onClick={(e) => (e.preventDefault(), showProject(p.slug!))}
                  onPointerEnter={(e) => e.pointerType === 'mouse' && setHover(p)}
                  onPointerMove={(e) => {
                    if (e.pointerType !== 'mouse') return
                    x.set(Math.min(e.clientX + 40, innerWidth - 320))
                    y.set(Math.max(e.clientY - 230, 80))
                  }}
                  className="group relative grid grid-cols-[2.5rem_1fr_auto] items-center gap-x-4 gap-y-1 border-b border-line py-5 transition-colors lg:grid-cols-[3rem_1.5fr_1fr_1fr_1.6fr_7rem]"
                >
                  <span aria-hidden="true" className="absolute inset-y-0 -left-3 -right-3 -z-0 origin-left scale-x-0 rounded-xl bg-paper/[0.04] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100" />
                  <span className="relative text-[13px] tabular-nums text-mute">{n2(k)}</span>
                  <span className="relative min-w-0 transition-transform duration-500 group-hover:translate-x-2">
                    <span className="block text-[1.25rem] font-semibold tracking-[-0.02em] sm:text-[1.4rem]">{p.name}</span>
                    <span className="mt-1 block text-[13px] leading-[1.5] text-mute lg:line-clamp-1">{p.description}</span>
                  </span>
                  <span className="relative col-start-2 text-[13px] text-fog lg:col-start-auto lg:text-[14px]">{p.industry}</span>
                  <span className="relative hidden text-[14px] text-fog lg:block">{p.platform}</span>
                  <span className="relative hidden text-[13px] text-fog lg:block">
                    {(p.services ?? []).map((sl) => services.items.find((x2) => x2.slug === sl)?.title).filter(Boolean).join(' · ')}
                  </span>
                  <span className="relative col-start-3 row-start-1 text-right lg:col-start-auto lg:row-start-auto">
                    {p.href ? (
                      <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-paper">
                        <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-orange" />
                        Live
                      </span>
                    ) : (
                      <span className="text-[12px] text-mute">In preparation</span>
                    )}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* cursor preview */}
      {!reduce && (
        <motion.div aria-hidden="true" className="pointer-events-none fixed left-0 top-0 z-[70] hidden w-[300px] lg:block" style={{ x, y }}>
          <AnimatePresence>
            {hover && (
              <motion.div
                key={hover.slug}
                initial={{ opacity: 0, scale: 0.85, rotate: -3 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.3, ease: EASE }}
                className="absolute inset-x-0 top-0 overflow-hidden rounded-[14px] border border-line-strong bg-coal shadow-[0_30px_70px_-25px_rgba(0,0,0,0.95)]"
              >
                {hover.shots ? (
                  <img src={hover.shots.thumb} alt="" width={720} height={450} className="block aspect-[16/10] w-full object-cover object-top" />
                ) : (
                  <div className="grid aspect-[16/10] place-items-center">
                    <div className="w-[55%] opacity-80">
                      <ServiceSchematic slug={hover.drawing ?? 'web-development'} title={hover.name} />
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </section>
  )
}

/**
 * Our work as a carousel: one project at a time with its screenshots,
 * feature markers and tabs. A strip of thumbnails, arrows, keyboard, swipe
 * and the progress segments move between projects; links to #slug select one.
 */
export function ProjectChapters({ onOpen }: { onOpen: (i: number) => void }) {
  const [filter, setFilter] = useState<Filter>('All')
  const [index, setIndex] = useState(0)
  const [dir, setDir] = useState(1)
  const section = useRef<HTMLElement>(null)
  const rail = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const filters: Filter[] = ['All', 'Live sites', 'Websites', 'Software']
  const list = projects.items.filter((p) => matches(p, filter))
  const count = list.length
  const i = Math.min(index, count - 1)
  const p = list[i]

  const go = (k: number) => {
    const next = ((k % count) + count) % count
    setDir(k > i ? 1 : -1)
    setIndex(next)
  }

  // #slug selects that project (from the index, the home page or a shared link)
  useEffect(() => {
    const fromHash = (scroll: boolean) => {
      const slug = decodeURIComponent(location.hash.slice(1))
      const k = projects.items.findIndex((x) => x.slug === slug)
      if (k < 0) return
      setFilter('All')
      setDir(1)
      setIndex(k)
      if (scroll) requestAnimationFrame(() => section.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
    }
    fromHash(true)
    const onHash = () => fromHash(true)
    addEventListener('hashchange', onHash)
    return () => removeEventListener('hashchange', onHash)
  }, [])

  // keep the active thumbnail in view inside the strip
  useEffect(() => {
    const el = rail.current?.children[i] as HTMLElement | undefined
    const r = rail.current
    if (!el || !r) return
    r.scrollTo({ left: el.offsetLeft - r.clientWidth / 2 + el.offsetWidth / 2, behavior: reduce ? 'auto' : 'smooth' })
  }, [i, filter, reduce])

  const onKey = (e: React.KeyboardEvent) => {
    const t = e.target as HTMLElement
    if (t.closest('input, textarea, [role=tablist]')) return
    if (e.key === 'ArrowRight') (e.preventDefault(), go(i + 1))
    if (e.key === 'ArrowLeft') (e.preventDefault(), go(i - 1))
  }
  const onSwipe = (e: PointerEvent, info: PanInfo) => {
    if (e.pointerType !== 'touch') return
    if (info.offset.x < -60 && Math.abs(info.offset.y) < 60) go(i + 1)
    else if (info.offset.x > 60 && Math.abs(info.offset.y) < 60) go(i - 1)
  }

  return (
    <section ref={section} aria-labelledby="work-h" onKeyDown={onKey} className="relative scroll-mt-16 border-t border-line bg-ink py-24 sm:py-32">
      {/* anchors so /projects/#slug lands here without script too */}
      {projects.items.map((x) => (
        <span key={x.slug} id={x.slug} aria-hidden="true" className="absolute top-0 scroll-mt-16" />
      ))}
      <div className="mx-auto max-w-[1320px] px-5 sm:px-10">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <SectionLabel index="02">{projects.label}</SectionLabel>
            <h2 id="work-h" className="display t-display mt-6">
              <LineReveal lines={projects.heading} />
            </h2>
          </div>
          <div role="group" aria-label="Filter projects" className="flex flex-wrap gap-2 lg:justify-end">
            {filters.map((f) => {
              const n = projects.items.filter((x) => matches(x, f)).length
              return (
                <button
                  key={f}
                  type="button"
                  aria-pressed={filter === f}
                  onClick={() => (setFilter(f), setIndex(0), setDir(1))}
                  className={`relative rounded-full border px-4 py-2 text-[13px] font-medium transition-colors ${filter === f ? 'border-orange text-paper' : 'border-line-strong text-paper/65 hover:text-paper'}`}
                >
                  {filter === f && <motion.span layoutId="chapter-filter" className="absolute inset-0 rounded-full bg-orange/15" transition={{ type: 'spring', stiffness: 500, damping: 40 }} />}
                  <span className="relative">
                    {f} <span className="tabular-nums text-mute">{n}</span>
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        {/* thumbnail strip */}
        <div
          ref={rail}
          role="tablist"
          aria-label="Projects"
          className="relative mt-12 flex gap-3 overflow-x-auto pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {list.map((x, k) => {
            const on = k === i
            return (
              <button
                key={x.slug}
                type="button"
                role="tab"
                aria-selected={on}
                onClick={() => go(k)}
                className={`group relative flex w-[200px] shrink-0 items-center gap-3 rounded-[14px] border p-2 pr-4 text-left transition-colors duration-300 ${
                  on ? 'border-orange/70 bg-orange/10' : 'border-line hover:border-line-strong hover:bg-paper/[0.03]'
                }`}
              >
                <span className="relative h-11 w-16 shrink-0 overflow-hidden rounded-lg border border-line bg-coal">
                  {x.shots ? (
                    <img src={x.shots.thumb} alt="" width={160} height={100} loading="lazy" className={`h-full w-full object-cover object-top transition-[filter,opacity] duration-300 ${on ? '' : 'opacity-60 grayscale group-hover:opacity-100 group-hover:grayscale-0'}`} />
                  ) : (
                    <span className="grid h-full place-items-center text-[10px] text-mute">soon</span>
                  )}
                </span>
                <span className="min-w-0">
                  <span className={`block text-[11px] tabular-nums ${on ? 'text-amber' : 'text-mute'}`}>{n2(projects.items.indexOf(x))}</span>
                  <span className={`block truncate text-[13.5px] font-semibold ${on ? 'text-paper' : 'text-paper/70'}`}>{x.name}</span>
                </span>
                {on && <motion.span layoutId="rail-mark" className="absolute inset-x-3 -bottom-[7px] h-[2px] rounded-full bg-orange" transition={{ type: 'spring', stiffness: 500, damping: 40 }} />}
              </button>
            )
          })}
        </div>

        {/* the slide */}
        <motion.div onPanEnd={onSwipe} style={{ touchAction: 'pan-y' }} className="relative mt-10 overflow-hidden sm:mt-14">
          <AnimatePresence mode="wait" initial={false} custom={dir}>
            <motion.div
              key={`${filter}-${p.slug}`}
              custom={dir}
              initial={reduce ? false : { opacity: 0, x: dir * 80 }}
              animate={{ opacity: 1, x: 0 }}
              exit={reduce ? undefined : { opacity: 0, x: dir * -80 }}
              transition={{ duration: 0.45, ease: EASE }}
            >
              <Chapter p={p} i={projects.items.indexOf(p)} flip={false} onOpen={p.shots ? () => onOpen(withShots.indexOf(p)) : undefined} />
            </motion.div>
          </AnimatePresence>
        </motion.div>

        {/* controls */}
        <div className="mt-14 flex flex-wrap items-center gap-6 border-t border-line pt-6">
          <div className="flex gap-2">
            {[-1, 1].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => go(i + d)}
                aria-label={d < 0 ? 'Previous project' : 'Next project'}
                className="grid h-12 w-12 place-items-center rounded-full border border-line-strong text-paper transition-colors hover:border-orange hover:bg-orange"
              >
                {d < 0 ? '←' : '→'}
              </button>
            ))}
          </div>
          <p className="text-[14px] tabular-nums text-mute">
            <RollingDigits value={i + 1} className="text-paper" /> / {n2(count - 1)}
          </p>
          <div className="flex flex-1 gap-1.5" aria-hidden="true">
            {list.map((x, k) => (
              <button key={x.slug} type="button" tabIndex={-1} onClick={() => go(k)} className="group h-6 flex-1">
                <span className={`block h-[3px] w-full rounded-full transition-colors duration-300 ${k === i ? 'bg-orange' : k < i ? 'bg-paper/40' : 'bg-paper/15 group-hover:bg-paper/30'}`} />
              </button>
            ))}
          </div>
          <p className="hidden text-[13px] text-mute lg:block">Use ← → keys or swipe</p>
        </div>

        {/* the next slot */}
        <a
          href="/contact/#enquiry"
          data-track="project_cta_click"
          className="group mt-10 grid items-center gap-8 rounded-[22px] border border-dashed border-orange/60 p-8 transition-colors duration-500 hover:bg-orange/10 sm:p-12 lg:grid-cols-12"
        >
          <span className="lg:col-span-7">
            <span className="label text-amber">Next slot</span>
            <span className="display mt-4 block text-[clamp(2.2rem,4vw,3.4rem)]">Your project?</span>
            <span className="mt-3 block text-[16px] leading-[1.65] text-fog">Have a similar project in mind? Tell us about it.</span>
          </span>
          <span className="inline-flex items-center gap-3 text-[15px] font-medium text-paper lg:col-span-4 lg:col-start-9 lg:justify-end">
            Start a project
            <span aria-hidden="true" className="grid h-12 w-12 place-items-center rounded-full bg-orange-deep transition-transform duration-500 group-hover:translate-x-1 group-hover:-rotate-45">
              →
            </span>
          </span>
        </a>
      </div>
    </section>
  )
}

/* --------------------------------------------------------------- matrix */

/**
 * What went into each project: projects against the services used, from the
 * project data. Hover a row or column to trace it; a row opens that project.
 */
export function ProjectMatrix() {
  const used = services.items.filter((sv) => projects.items.some((p) => p.services?.includes(sv.slug)))
  const [row, setRow] = useState<number | null>(null)
  const [col, setCol] = useState<number | null>(null)
  const reduce = useReducedMotion()

  return (
    <section aria-labelledby="matrix-h" className="border-t border-line bg-coal py-24 sm:py-32">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-10">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <SectionLabel index="03">What went into each</SectionLabel>
            <h2 id="matrix-h" className="display t-display mt-6">
              <LineReveal lines={['One team,', 'every layer.']} />
            </h2>
          </div>
          <p className="max-w-md text-[15px] leading-[1.7] text-fog lg:col-span-4 lg:col-start-9">
            The services behind each project. Hover a row or a column to follow it; select a project to see it in the carousel above.
          </p>
        </div>

        <div className="mt-14 overflow-x-auto pb-2" onPointerLeave={() => (setRow(null), setCol(null))}>
          <table className="w-full min-w-[640px] border-collapse text-left">
            <thead>
              <tr>
                <th scope="col" className="w-[34%] pb-4 text-[11px] font-medium tracking-[0.08em] text-mute">
                  PROJECT
                </th>
                {used.map((sv, c) => {
                  const n = projects.items.filter((p) => p.services?.includes(sv.slug)).length
                  return (
                    <th
                      key={sv.slug}
                      scope="col"
                      onPointerEnter={() => setCol(c)}
                      className={`pb-4 align-bottom text-[12.5px] font-semibold transition-colors ${col === c ? 'text-paper' : 'text-paper/60'}`}
                    >
                      <a href={`/services/#${sv.slug}`} className="hover:text-amber">
                        {sv.title}
                      </a>
                      <span className="mt-1 block text-[11px] font-normal tabular-nums text-mute">
                        {n} of {projects.items.length}
                      </span>
                    </th>
                  )
                })}
              </tr>
            </thead>
            <tbody>
              {projects.items.map((p, r) => (
                <tr
                  key={p.slug}
                  onPointerEnter={() => setRow(r)}
                  onClick={() => showProject(p.slug!)}
                  className={`cursor-pointer border-t border-line transition-colors ${row === r ? 'bg-paper/[0.04]' : ''}`}
                >
                  <th scope="row" className="py-4 pr-4 font-normal">
                    <button type="button" onClick={() => showProject(p.slug!)} className="text-left">
                      <span className={`block text-[15px] font-semibold transition-colors ${row === r ? 'text-paper' : 'text-paper/80'}`}>{p.name}</span>
                      <span className="block text-[12px] text-mute">
                        {p.industry} · {p.platform}
                      </span>
                    </button>
                  </th>
                  {used.map((sv, c) => {
                    const on = p.services?.includes(sv.slug)
                    const lit = row === r || col === c
                    return (
                      <td key={sv.slug} onPointerEnter={() => setCol(c)} className={`py-4 transition-colors ${col === c ? 'bg-paper/[0.03]' : ''}`}>
                        {on ? (
                          <motion.span
                            initial={reduce ? false : { scale: 0 }}
                            whileInView={{ scale: 1 }}
                            viewport={{ once: true }}
                            transition={{ type: 'spring', stiffness: 400, damping: 20, delay: (r + c) * 0.03 }}
                            className={`inline-grid h-7 w-7 place-items-center rounded-full text-[12px] transition-colors ${lit ? 'bg-orange-deep text-paper' : 'bg-orange/20 text-amber'}`}
                          >
                            <span aria-hidden="true">✓</span>
                            <span className="sr-only">Yes</span>
                          </motion.span>
                        ) : (
                          <span className="inline-block h-1.5 w-1.5 rounded-full bg-paper/15"><span className="sr-only">No</span></span>
                        )}
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  )
}
