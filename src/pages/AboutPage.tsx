import { AgencyQuestions, ByTheNumbers, StartingPoint } from '../components/AboutExtras'
import { Icon } from '../components/icons'
import { Signature } from '../components/Signature'
import { useEffect, useRef, useState } from 'react'
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react'
import { about, brand, commitments, founders, manifesto, process, services } from '../data/siteContent'
import { PageCta } from '../components/PageHeader'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { Reveal, SectionLabel } from '../components/ui'
import { LineReveal, RollingDigits, ScrollWords, useMediaQuery } from '../components/fx'
import type { Crumb } from '../seo/schema'

const EASE = [0.16, 1, 0.3, 1] as const

/* ---------------------------------------------------------------- hero */

/** Header with the "sash": an orange band that sweeps across and carries the tagline. */
function SashHero({ crumbs }: { crumbs: Crumb[] }) {
  const ref = useRef<HTMLElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const drift = useTransform(scrollYProgress, [0, 1], ['0%', '-22%'])
  const words = Array.from({ length: 6 }, () => brand.tagline.replace(/\.\s?/g, ' — ')).join('')

  return (
    <header ref={ref} className="relative overflow-hidden bg-ink pb-24 pt-36 sm:pb-32 sm:pt-44">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-10">
        <Breadcrumbs crumbs={crumbs} />
        <div className="mt-10 grid gap-10 lg:grid-cols-12 lg:items-end">
          {/* the page's LCP element: rendered without an entrance animation */}
          <h1 className="display t-display-xl lg:col-span-7">
            <span className="block">About</span>
            <span className="block text-orange">OneSash.</span>
          </h1>
          <p className="text-[1.15rem] font-medium leading-[1.6] text-paper/90 lg:col-span-5 lg:pb-3">{about.page.intro}</p>
        </div>
      </div>

      {/* the sash */}
      <motion.div
        aria-hidden="true"
        data-nosnippet
        initial={reduce ? false : { clipPath: 'inset(0 100% 0 0)' }}
        animate={{ clipPath: 'inset(0 0% 0 0)' }}
        transition={{ duration: 1.4, delay: 0.2, ease: EASE }}
        className="relative -mx-[5%] mt-20 -rotate-[3deg] bg-orange py-4 sm:mt-24 sm:py-5"
      >
        <motion.p style={{ x: reduce ? 0 : drift }} className="display whitespace-nowrap text-[clamp(1.4rem,2.6vw,2.4rem)] text-ink">
          {words}
        </motion.p>
      </motion.div>
    </header>
  )
}

/* ------------------------------------------------------------ founders */

/** The founders' message: lead line, short letter, pull quote and a drawn sign-off. */
function FoundersMessage() {
  const reduce = useReducedMotion()
  return (
    <section aria-labelledby="founders-h" className="border-t border-line bg-coal py-24 sm:py-32">
      <div className="mx-auto grid max-w-[1320px] gap-14 px-5 sm:px-10 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-32">
            <Reveal>
              <SectionLabel index="01">From the founders</SectionLabel>
            </Reveal>
            <h2 id="founders-h" className="display t-display mt-6">
              <LineReveal lines={founders.heading} />
            </h2>
            <ul className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
              {founders.people.map((p, i) => (
                <motion.li
                  key={p.name}
                  initial={reduce ? false : { opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.8, delay: 0.15 + i * 0.12, ease: EASE }}
                  className="rounded-[22px] group relative border border-line bg-ink p-5 transition-colors duration-500 hover:border-orange/60"
                >
                  <span aria-hidden="true" className="absolute right-0 top-0 h-3 w-3 bg-orange transition-transform duration-500 group-hover:scale-150" />
                  <span className="flex items-center justify-between gap-4">
                    <span>
                      <span className="block text-[1.05rem] font-semibold leading-tight">{p.name}</span>
                      <span className="mt-1 block text-[12px] text-mute">{p.role}</span>
                    </span>
                    {p.linkedin && (
                      <a
                        href={p.linkedin}
                        target="_blank"
                        rel="noopener"
                        data-track="founder_linkedin_click"
                        aria-label={`${p.name} on LinkedIn`}
                        className="mr-3 inline-flex items-center gap-2 rounded-full border border-line-strong py-1.5 pl-2 pr-3 text-[12px] text-paper/80 transition-colors hover:border-orange hover:bg-orange hover:text-paper"
                      >
                        <Icon name="linkedin" className="h-4 w-4" /> LinkedIn
                      </a>
                    )}
                  </span>
                </motion.li>
              ))}
            </ul>
          </div>
        </div>

        <div className="lg:col-span-7 lg:col-start-6">
          <p className="display t-display-sm">
            <LineReveal lines={founders.lead} lineClassName={(i) => (i === 1 ? 'text-orange' : '')} />
          </p>
          <div className="mt-10 space-y-6">
            <ScrollWords text={founders.body[0]} className="text-[1.2rem] font-medium leading-[1.6] text-paper sm:text-[1.3rem]" />
            {founders.body.slice(1).map((t, i) => (
              <Reveal key={i} delay={0.05 * i}>
                <p className="text-[16px] leading-[1.8] text-fog">{t}</p>
              </Reveal>
            ))}
          </div>

          <motion.figure
            initial={reduce ? false : { opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '0px 0px -10% 0px' }}
            transition={{ duration: 1, ease: EASE }}
            className="relative mt-14 border-l-2 border-orange pl-8 sm:pl-10"
          >
            <span aria-hidden="true" className="display absolute -top-10 left-6 text-[7rem] leading-none text-orange/80 sm:left-8">
              “
            </span>
            <blockquote className="relative pt-8 text-[1.5rem] font-semibold leading-[1.35] tracking-[-0.02em] text-paper sm:text-[1.85rem]">
              {founders.quote}
            </blockquote>
            <figcaption className="mt-8">
              <Signature className="-ml-1 h-20 w-52" />
              <span className="mt-2 block text-[15px] font-semibold text-paper">{founders.signOff}</span>
              <span className="mt-1 block text-[13px] text-mute">{founders.signOffRole}</span>
            </figcaption>
          </motion.figure>
        </div>
      </div>
    </section>
  )
}

/* ----------------------------------------------------------- manifesto */

function Chapter({ m, i }: { m: (typeof manifesto)[number]; i: number }) {
  return (
    <>
      <p className="label text-amber">
        {String(i + 1).padStart(2, '0')} / {String(manifesto.length).padStart(2, '0')} · One {m.word.toLowerCase()}
      </p>
      <h3 className="display t-display mt-5">{m.title}</h3>
      <p className="mt-6 max-w-lg text-[16px] leading-[1.75] text-fog">{m.text}</p>
      <p className="label mt-10">In practice</p>
      <ul className="mt-3 max-w-lg border-t border-line">
        {m.inPractice.map((x) => (
          <li key={x} className="flex gap-3 border-b border-line py-3.5 text-[15px] text-paper/90">
            <span aria-hidden="true" className="mt-[0.55em] h-1.5 w-1.5 shrink-0 bg-orange" />
            {x}
          </li>
        ))}
      </ul>
    </>
  )
}

/**
 * The tagline as three chapters. On wide screens the section pins and the
 * chapters change as you scroll, with the words lighting up on the left.
 * On phones (or with reduced motion) the chapters are simply stacked.
 */
function Manifesto() {
  const reduce = useReducedMotion()
  const wide = useMediaQuery('(min-width: 1024px)')
  const pinned = wide && !reduce
  const ref = useRef<HTMLElement>(null)
  const [active, setActive] = useState(0)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const bar = useSpring(scrollYProgress, { stiffness: 120, damping: 30 })
  useMotionValueEvent(scrollYProgress, 'change', (p) => {
    const i = Math.min(manifesto.length - 1, Math.floor(p * manifesto.length * 0.999))
    setActive((c) => (c === i ? c : i))
  })

  const heading = (
    <div>
      <SectionLabel index="02">What we stand for</SectionLabel>
      <h2 className="display t-display-sm mt-6 max-w-md">
        One vision. One force. One identity. <span className="text-paper/45">What the words mean for your project.</span>
      </h2>
    </div>
  )

  if (!pinned) {
    return (
      <section ref={ref} aria-label="What we stand for" className="border-t border-line bg-ink py-24 sm:py-32">
        <div className="mx-auto max-w-[1320px] space-y-20 px-5 sm:px-10">
          <Reveal>{heading}</Reveal>
          {manifesto.map((m, i) => (
            <Reveal key={m.word}>
              <p className="display text-outline text-[clamp(3.5rem,14vw,7rem)] leading-none">{m.word}</p>
              <div className="mt-6">
                <Chapter m={m} i={i} />
              </div>
            </Reveal>
          ))}
        </div>
      </section>
    )
  }

  return (
    <section ref={ref} aria-label="What we stand for" className="relative border-t border-line bg-ink" style={{ height: `${manifesto.length * 90 + 30}vh` }}>
      <div className="sticky top-0 flex h-screen items-center overflow-hidden">
        <div className="mx-auto grid w-full max-w-[1320px] grid-cols-12 gap-10 px-10">
          <div className="col-span-6 flex flex-col justify-between">
            {heading}
            <ul className="mt-14 space-y-1" aria-hidden="true">
              {manifesto.map((m, i) => (
                <li
                  key={m.word}
                  className={`display text-[clamp(3.5rem,7vw,7rem)] leading-[0.95] transition-[color,opacity,transform] duration-700 ${
                    i === active ? 'translate-x-0 text-paper' : 'text-outline -translate-x-2 opacity-60'
                  }`}
                >
                  {m.word}
                  <span className={`text-orange transition-opacity duration-700 ${i === active ? 'opacity-100' : 'opacity-0'}`}>.</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="relative col-span-5 col-start-8 min-h-[460px]">
            {/* all chapters stay in the HTML; only the active one is shown */}
            {manifesto.map((m, i) => (
              <div
                key={m.word}
                aria-hidden={i !== active}
                className={`absolute inset-0 transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  i === active ? 'translate-y-0 opacity-100' : i < active ? 'pointer-events-none -translate-y-6 opacity-0' : 'pointer-events-none translate-y-6 opacity-0'
                }`}
              >
                <Chapter m={m} i={i} />
              </div>
            ))}
          </div>
        </div>
        <div className="absolute inset-x-10 bottom-10 mx-auto h-px max-w-[1240px] bg-line">
          <motion.div className="h-full origin-left bg-orange" style={{ scaleX: bar }} />
        </div>
      </div>
    </section>
  )
}

/* ---------------------------------------------------------- principles */

/** Four principles as a gallery of panels; the chosen one opens wide. */
function Principles() {
  const [open, setOpen] = useState(0)
  const items = about.page.principles
  return (
    <section aria-labelledby="principles-h" className="border-t border-line bg-coal py-24 sm:py-32">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-10">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <Reveal>
            <SectionLabel index="03">Principles</SectionLabel>
            <h2 id="principles-h" className="display t-display mt-6">
              <LineReveal lines={['How we', 'behave.']} />
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="max-w-xs text-[15px] leading-[1.7] text-fog">Four habits that shape every project. Hover or tap to open one.</p>
          </Reveal>
        </div>

        <ul className="mt-14 flex flex-col gap-3 lg:h-[420px] lg:flex-row">
          {items.map((p, i) => {
            const on = i === open
            return (
              <li
                key={p.title}
                onPointerEnter={(e) => e.pointerType === 'mouse' && setOpen(i)}
                className={`relative overflow-hidden border transition-[flex-grow,border-color,background-color] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] lg:min-w-0 ${
                  on ? 'border-orange/70 bg-ink lg:flex-[3.2]' : 'border-line bg-coal lg:flex-1'
                }`}
              >
                <button type="button" aria-expanded={on} onClick={() => setOpen(i)} className="flex h-full w-full flex-col p-6 text-left sm:p-8">
                  <span className={`text-sm tabular-nums ${on ? 'text-amber' : 'text-mute'}`}>{String(i + 1).padStart(2, '0')}</span>
                  {/* big outline numeral, drifting in when open */}
                  <span
                    aria-hidden="true"
                    className={`display text-outline pointer-events-none absolute -bottom-6 -right-2 hidden select-none text-[10rem] leading-none transition-[opacity,transform] duration-700 lg:block ${
                      on ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
                    }`}
                  >
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span
                    className={`mt-6 block text-[1.4rem] font-semibold leading-tight tracking-[-0.02em] transition-colors lg:mt-auto ${on ? 'text-paper' : 'text-paper/60'} ${
                      on ? '' : 'lg:[writing-mode:vertical-rl] lg:rotate-180'
                    }`}
                  >
                    {p.title}
                  </span>
                  <span
                    className={`relative mt-3 block max-w-sm text-[15px] leading-[1.7] text-fog transition-[opacity,transform] duration-500 ${
                      on ? 'translate-y-0 opacity-100 delay-200' : 'lg:hidden'
                    }`}
                  >
                    {p.text}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

/* -------------------------------------------------------------- process */

/** Vertical timeline: a spine fills as you read, a rolling counter tracks the stage. */
function VerticalProcess() {
  const ref = useRef<HTMLElement>(null)
  const reduce = useReducedMotion()
  const [active, setActive] = useState(0)
  const items = useRef<(HTMLLIElement | null)[]>([])
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 60%', 'end 70%'] })
  const fill = useSpring(scrollYProgress, { stiffness: 120, damping: 30 })

  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setActive(Number((e.target as HTMLElement).dataset.i))),
      { rootMargin: '-45% 0px -45% 0px' },
    )
    items.current.forEach((el) => el && io.observe(el))
    return () => io.disconnect()
  }, [])

  return (
    <section id="process" ref={ref} aria-labelledby="process-h" className="scroll-mt-20 border-t border-line bg-ink py-24 sm:py-32">
      <div className="mx-auto grid max-w-[1320px] gap-14 px-5 sm:px-10 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-32">
            <SectionLabel index="04">Process</SectionLabel>
            <h2 id="process-h" className="display t-display mt-6">
              <LineReveal lines={['How a project', 'runs.']} />
            </h2>
            <div className="mt-12 hidden items-end gap-3 lg:flex" aria-hidden="true">
              <RollingDigits value={active + 1} className="display text-[4.5rem] text-paper" />
              <span className="pb-2.5 text-sm text-mute">/ {String(process.length).padStart(2, '0')}</span>
            </div>
            <p className="mt-3 hidden text-[15px] text-amber lg:block">{process[active].title}</p>
          </div>
        </div>

        <ol className="relative lg:col-span-7 lg:col-start-6">
          <span aria-hidden="true" className="absolute left-[7px] top-2 h-[calc(100%-1rem)] w-px bg-line-strong" />
          <motion.span aria-hidden="true" className="absolute left-[7px] top-2 h-[calc(100%-1rem)] w-px origin-top bg-orange" style={{ scaleY: reduce ? 1 : fill }} />
          {process.map((s, i) => {
            const on = i === active
            return (
              <li
                key={s.title}
                data-i={i}
                ref={(el) => {
                  items.current[i] = el
                }}
                className={`relative pb-16 pl-12 transition-opacity duration-500 last:pb-0 ${on ? 'opacity-100' : 'opacity-100 lg:opacity-45'}`}
              >
                <span
                  aria-hidden="true"
                  className={`absolute left-0 top-1.5 h-[15px] w-[15px] rotate-45 border transition-colors duration-500 ${i <= active ? 'border-orange bg-orange' : 'border-line-strong bg-ink'}`}
                />
                <p className="text-sm tabular-nums text-amber">Stage {String(i + 1).padStart(2, '0')}</p>
                <h3 className="mt-2 text-[1.6rem] font-semibold tracking-[-0.025em]">{s.title}</h3>
                <p className="mt-3 max-w-xl text-[16px] leading-[1.75] text-fog">{s.text}</p>
                <dl className="mt-6 grid gap-4 border-t border-line pt-5 text-[14px] leading-[1.6] sm:grid-cols-2">
                  <div>
                    <dt className="label">You get</dt>
                    <dd className="mt-1 text-paper/90">{s.youGet}</dd>
                  </div>
                  <div>
                    <dt className="label">Your part</dt>
                    <dd className="mt-1 text-paper/90">{s.yourPart}</dd>
                  </div>
                </dl>
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}

/* ----------------------------------------------------------- agreement */

/** Commitments on a cream sheet, like the written scope every project starts with. */
function Agreement() {
  const reduce = useReducedMotion()
  return (
    <section aria-labelledby="agree-h" className="border-t border-line bg-coal py-24 sm:py-32">
      <div className="mx-auto grid max-w-[1320px] gap-14 px-5 sm:px-10 lg:grid-cols-12 lg:gap-10">
        <Reveal className="lg:col-span-4">
          <SectionLabel index="05">Commitments</SectionLabel>
          <h2 id="agree-h" className="display t-display mt-6">
            In writing, <span className="text-orange">every time.</span>
          </h2>
          <p className="mt-6 max-w-xs text-[15px] leading-[1.7] text-fog">What every engagement includes, before the first line of code.</p>
          <p className="mt-6 text-[14px]">
            Services involved:{' '}
            {services.items.slice(0, 3).map((s, i) => (
              <span key={s.slug}>
                {i > 0 && ', '}
                <a href={`/services/#${s.slug}`} className="underline decoration-paper/30 underline-offset-4 hover:decoration-orange">
                  {s.title.toLowerCase()}
                </a>
              </span>
            ))}{' '}
            and <a href="/services/" className="underline decoration-paper/30 underline-offset-4 hover:decoration-orange">more</a>.
          </p>
        </Reveal>

        <motion.div
          initial={reduce ? false : { opacity: 0, y: 40, rotate: 1.5 }}
          whileInView={{ opacity: 1, y: 0, rotate: 0 }}
          viewport={{ once: true, margin: '0px 0px -15% 0px' }}
          transition={{ duration: 1, ease: EASE }}
          className="rounded-[28px] bg-paper p-8 text-ink shadow-[0_30px_80px_-30px_rgba(0,0,0,0.8)] sm:p-12 lg:col-span-7 lg:col-start-6"
        >
          <div className="flex items-baseline justify-between border-b border-ink/15 pb-5">
            <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-ink/60">Project terms — summary</p>
            <p className="text-[12px] text-ink/50">{brand.name}</p>
          </div>
          <ol className="mt-2">
            {commitments.map((c, i) => (
              <motion.li
                key={c.title}
                initial={reduce ? false : { opacity: 0, x: -10 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.3 + i * 0.1, ease: EASE }}
                className="grid grid-cols-[3rem_1fr] gap-2 border-b border-ink/10 py-5"
              >
                <span className="text-[13px] font-semibold tabular-nums text-orange-deep">1.{i + 1}</span>
                <div>
                  <h3 className="text-[1.2rem] font-semibold tracking-[-0.02em]">{c.title}</h3>
                  <p className="mt-1 text-[15px] leading-[1.65] text-ink/70">{c.text}</p>
                </div>
              </motion.li>
            ))}
          </ol>
          <div className="mt-8 flex flex-wrap items-end justify-between gap-6">
            <p className="max-w-xs text-[13px] leading-[1.6] text-ink/60">Agreed in the written scope at the start of every project.</p>
            <svg viewBox="0 0 200 40" className="h-10 w-48" fill="none" aria-hidden="true">
              <motion.path
                d="M4 30 C 30 6, 44 36, 66 20 S 100 8, 118 24 S 160 34, 196 14"
                stroke="#b0441a"
                strokeWidth={2}
                strokeLinecap="round"
                initial={reduce ? false : { pathLength: 0 }}
                whileInView={{ pathLength: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 1.6, delay: 0.8, ease: 'easeInOut' }}
              />
            </svg>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

export function AboutPage({ crumbs }: { crumbs: Crumb[] }) {
  return (
    <>
      <SashHero crumbs={crumbs} />
      <FoundersMessage />
      <Manifesto />
      <Principles />
      <VerticalProcess />
      <Agreement />
      <StartingPoint index="06" />
      <AgencyQuestions index="07" />
      <ByTheNumbers index="08" />
      <PageCta tone="ink" title="Start with a conversation." text="Tell us about the project. The enquiry form takes about two minutes." />
    </>
  )
}
