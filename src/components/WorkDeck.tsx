import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from 'motion/react'
import { projects, services, type Project } from '../data/siteContent'
import { startSimilar } from '../utils/brief'
import { Reveal, SectionLabel } from './ui'
import { LineReveal, RollingDigits, useMediaQuery } from './fx'
import { ServiceSchematic } from './Schematics'
import { BrowserFrame, PhoneFrame } from './ProjectShowcase'

const EASE = [0.16, 1, 0.3, 1] as const
const n2 = (i: number) => String(i + 1).padStart(2, '0')
const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

/**
 * One project in the showcase: the live site in a browser window (hovering
 * shows a second page), a phone with the mobile view, and the key facts.
 */
function ShowCard({ p, num, progress, slot, total }: { p: Project; num: number; progress?: MotionValue<number>; slot: number; total: number }) {
  // while the row slides, each screenshot drifts a little the other way
  const fallback = useSpring(0)
  const shift = useTransform(progress ?? fallback, [0, 1], [slot * 4 - total * 2, slot * -4 + total * 2])
  const imgX = useTransform(shift, (v) => `${v}%`)
  const kind = p.platform ?? (p.category?.toLowerCase().includes('software') ? 'Software' : 'Website')

  return (
    <article className="group/card flex w-[84vw] shrink-0 snap-center flex-col sm:w-[70vw] lg:w-[min(58vw,840px,calc((100svh-580px)*1.6))] lg:min-w-[420px]">
      <div className="relative">
        {p.shots ? (
          <a href={`/projects/#${p.slug}`} aria-label={`Explore ${p.name}`} data-cursor="Explore" className="block">
            <BrowserFrame url={p.href} className="transition-[border-color] duration-500 group-hover/card:border-orange/60">
              <div className="relative aspect-[16/10] overflow-hidden">
                <motion.div className="absolute inset-y-0 -left-[8%] -right-[8%]" style={progress ? { x: imgX } : undefined}>
                  <img
                    src={p.shots.desktop[0]}
                    alt={`${p.name} website`}
                    loading="lazy"
                    decoding="async"
                    width={1440}
                    height={900}
                    className="absolute inset-0 h-full w-full object-cover object-top transition-opacity duration-700 group-hover/card:opacity-0"
                  />
                  <img
                    src={p.shots.desktop[1]}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    width={1440}
                    height={900}
                    className="absolute inset-0 h-full w-full scale-[1.04] object-cover object-top opacity-0 transition-[opacity,transform] duration-700 group-hover/card:scale-100 group-hover/card:opacity-100"
                  />
                </motion.div>
              </div>
            </BrowserFrame>
          </a>
        ) : (
          <BrowserFrame>
            <div className="relative grid aspect-[16/10] place-items-center">
              <div className="w-[48%] opacity-80">
                <ServiceSchematic slug={p.drawing ?? 'web-development'} title={p.name} />
              </div>
              <span className="absolute bottom-4 left-4 rounded-full border border-line-strong px-3.5 py-1.5 text-[12px] text-mute">Screenshots coming soon</span>
            </div>
          </BrowserFrame>
        )}

        {p.shots && (
          <div className="pointer-events-none absolute -bottom-8 right-4 w-[18%] max-w-[130px] transition-transform duration-700 ease-out group-hover/card:-translate-y-3 group-hover/card:rotate-2 sm:right-8">
            <PhoneFrame src={p.shots.mobile} alt="" />
          </div>
        )}
      </div>

      <div className="mt-10 grid gap-5 sm:grid-cols-[auto_1fr] sm:gap-6">
        <span className="display text-outline text-[4rem] leading-[0.8] sm:text-[4.5rem]" aria-hidden="true">
          {n2(num)}
        </span>
        <div>
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] font-medium tracking-[0.06em] text-amber">
            {p.href ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-orange/50 px-2.5 py-0.5 text-[11px] text-paper">
                <span aria-hidden="true" className="h-1.5 w-1.5 animate-[live-dot_1.6s_ease-in-out_infinite] rounded-full bg-orange" />
                Live
              </span>
            ) : (
              <span className="rounded-full border border-line-strong px-2.5 py-0.5 text-[11px] text-mute">In preparation</span>
            )}
            {(p.category ?? '').toUpperCase()}
          </p>
          <h3 className="mt-2 text-[1.7rem] font-semibold leading-tight tracking-[-0.025em] sm:text-[2rem]">{p.name}</h3>
          <p className="mt-2 line-clamp-2 max-w-xl text-[14.5px] leading-[1.6] text-fog [@media(max-height:860px)]:line-clamp-1">{p.description}</p>
          <p className="mt-3 flex flex-wrap gap-2 text-[12px]">
            {[p.industry, kind, ...(p.features?.length ? [`${p.features.length} features`] : [])].filter(Boolean).map((t) => (
              <span key={t} className="rounded-full bg-paper/[0.06] px-3 py-1 text-paper/80">
                {t}
              </span>
            ))}
            {(p.services ?? []).slice(0, 1).map((slug) => (
              <span key={slug} className="rounded-full border border-line-strong px-3 py-1 text-paper/70">
                {services.items.find((x) => x.slug === slug)?.title}
              </span>
            ))}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[14px] font-medium">
            <a href={`/projects/#${p.slug}`} className="group/l inline-flex items-center gap-2 text-paper">
              Explore project <span aria-hidden="true" className="transition-transform group-hover/l:translate-x-1">→</span>
            </a>
            {p.href && (
              <a href={p.href} target="_blank" rel="noopener" data-track="live_site_click" className="text-amber hover:underline">
                Visit live site ↗
              </a>
            )}
            <button type="button" onClick={() => startSimilar(p)} className="text-paper/70 underline decoration-paper/30 underline-offset-4 hover:text-paper hover:decoration-orange">
              Get one like it
            </button>
          </div>
        </div>
      </div>
    </article>
  )
}

/** Closing card: every project on the projects page. */
function AllCard() {
  const live = projects.items.filter((p) => p.href).length
  return (
    <a
      href="/projects/"
      data-track="work_all_click"
      className="group/all flex w-[70vw] shrink-0 snap-center flex-col justify-between rounded-[22px] border border-dashed border-orange/60 p-8 transition-colors duration-500 hover:bg-orange/10 sm:w-[40vw] lg:max-h-[calc((100svh-580px)+60px)] lg:w-[min(30vw,420px)]"
    >
      <span className="label text-amber">The full picture</span>
      <span>
        <span className="display block text-[clamp(2.2rem,4vw,3.4rem)] leading-[0.95]">
          See all {projects.items.length} projects
        </span>
        <span className="mt-4 block text-[15px] leading-[1.6] text-fog">
          {live} live sites with screenshots, the features inside each one, and what went into building them.
        </span>
      </span>
      <span className="inline-flex items-center gap-3 text-[15px] font-medium">
        Open projects
        <span aria-hidden="true" className="grid h-12 w-12 place-items-center rounded-full bg-orange-deep text-paper transition-transform duration-500 group-hover/all:-rotate-45">
          →
        </span>
      </span>
    </a>
  )
}

/**
 * Selected work as a horizontal showcase. On large screens the section pins
 * while scrolling moves the projects sideways; on phones (and with reduced
 * motion) it is a row you swipe.
 */
export function WorkList() {
  const reduce = useReducedMotion()
  const wide = useMediaQuery('(min-width: 1024px) and (min-height: 720px)')
  const pinned = wide && !reduce
  const outer = useRef<HTMLElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const [distance, setDistance] = useState(0)
  const [vh, setVh] = useState(0)
  const [active, setActive] = useState(0)
  const items = projects.items
  const total = items.length

  useIsoLayoutEffect(() => {
    if (!pinned) return
    const measure = () => {
      const el = track.current
      if (!el) return
      setDistance(Math.max(0, el.scrollWidth - el.clientWidth))
      setVh(innerHeight)
    }
    measure()
    const ro = new ResizeObserver(measure)
    if (track.current) ro.observe(track.current)
    addEventListener('resize', measure)
    return () => (ro.disconnect(), removeEventListener('resize', measure))
  }, [pinned])

  const { scrollYProgress } = useScroll({ target: outer, offset: ['start start', 'end end'] })
  const eased = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.4 })
  const x = useTransform(eased, (v) => -v * distance)
  const bar = useTransform(eased, [0, 1], [0, 1])
  useMotionValueEvent(scrollYProgress, 'change', (v) => pinned && setActive(Math.min(total - 1, Math.round(v * total - 0.3))))

  // swipe row (phones): track which card is centred
  const onRowScroll = () => {
    const el = track.current
    if (!el || pinned) return
    const cards = Array.from(el.children) as HTMLElement[]
    const mid = el.scrollLeft + el.clientWidth / 2
    let best = 0
    cards.forEach((c, k) => {
      if (Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid) < Math.abs(cards[best].offsetLeft + cards[best].offsetWidth / 2 - mid)) best = k
    })
    setActive(Math.min(best, total - 1))
  }
  const nudge = (step: number) => {
    const el = track.current
    if (!el) return
    el.scrollBy({ left: step * el.clientWidth * 0.8, behavior: 'smooth' })
  }

  const live = items.filter((p) => p.href).length

  return (
    <section
      ref={outer}
      id="work"
      aria-labelledby="work-h"
      className="relative scroll-mt-16 border-t border-line bg-coal"
      style={pinned && distance ? { height: distance + vh } : undefined}
    >
      <div className={pinned ? 'sticky top-0 flex h-[100svh] flex-col justify-center overflow-hidden pb-4 pt-[76px]' : 'py-28 sm:py-36'}>
        {/* header */}
        <div className="mx-auto flex w-full max-w-[1320px] flex-col gap-8 px-5 sm:px-10 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <Reveal>
              <SectionLabel index="02">Selected work</SectionLabel>
            </Reveal>
            <h2 id="work-h" className={`display mt-6 ${pinned ? 't-display-sm' : 't-display'}`}>
              <LineReveal lines={projects.heading} />
            </h2>
          </div>
          <div className="flex flex-wrap items-end gap-8 lg:justify-end">
            <dl className={pinned ? 'hidden xl:flex xl:gap-8' : 'flex gap-8'}>
              {[
                ['Projects', total],
                ['Live sites', live],
              ].map(([k, v]) => (
                <div key={k}>
                  <dd className="text-[2rem] font-semibold leading-none tabular-nums text-paper">{String(v).padStart(2, '0')}</dd>
                  <dt className="mt-1.5 text-[12px] text-mute">{k}</dt>
                </div>
              ))}
            </dl>
            <div className="min-w-[180px]">
              {pinned && <p className="mb-3 text-[12px] text-mute">Scroll to move through the work · hover a screen to look inside</p>}
              <p className="flex items-baseline justify-between text-[13px] text-mute">
                <span>
                  <RollingDigits value={active + 1} className="text-paper" /> / {n2(total - 1)}
                </span>
                <span className="truncate pl-4 text-paper/80">{items[active]?.name}</span>
              </p>
              <div className="mt-2 h-px w-full bg-line-strong">
                {pinned ? (
                  <motion.div className="h-full origin-left bg-orange" style={{ scaleX: bar }} />
                ) : (
                  <div className="h-full origin-left bg-orange transition-transform duration-500" style={{ transform: `scaleX(${(active + 1) / total})` }} />
                )}
              </div>
            </div>
          </div>
        </div>

        {/* the row */}
        <motion.div
          ref={track}
          onScroll={onRowScroll}
          style={pinned ? { x } : undefined}
          className={`mt-12 flex gap-8 px-5 sm:gap-12 sm:px-10 lg:mt-8 lg:pl-[max(2.5rem,calc((100vw-1320px)/2+2.5rem))] lg:pr-[10vw] ${
            pinned ? '' : 'snap-x snap-mandatory overflow-x-auto pb-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'
          }`}
        >
          {items.map((p, k) => (
            <motion.div
              key={p.slug}
              initial={reduce ? false : { opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.8, delay: Math.min(k, 2) * 0.1, ease: EASE }}
              className="shrink-0 snap-center"
            >
              <ShowCard p={p} num={k} progress={pinned ? eased : undefined} slot={k} total={total} />
            </motion.div>
          ))}
          <AllCard />
        </motion.div>

        {/* phone controls */}
        {!pinned && (
          <div className="mx-auto mt-4 flex w-full max-w-[1320px] items-center justify-between px-5 sm:px-10">
            <p className="text-[13px] text-mute">Swipe to see more</p>
            <div className="flex gap-2">
              {[-1, 1].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => nudge(d)}
                  aria-label={d < 0 ? 'Previous project' : 'Next project'}
                  className="grid h-11 w-11 place-items-center rounded-full border border-line-strong text-paper transition-colors hover:border-orange hover:bg-orange"
                >
                  {d < 0 ? '←' : '→'}
                </button>
              ))}
            </div>
          </div>
        )}

      </div>
    </section>
  )
}
