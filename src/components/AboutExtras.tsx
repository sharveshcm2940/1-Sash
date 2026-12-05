/**
 * About: "Where are you starting?", "Questions to ask any agency" and
 * "This site, opened up".
 */
import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, animate, motion, useInView, useReducedMotion } from 'motion/react'
import { audiences, founders, projects, services } from '../data/siteContent'
import { agencyQuestions } from '../data/nicheContent'
import { AudienceSchematic } from './Schematics'
import { Reveal, SectionLabel } from './ui'
import { LineReveal } from './fx'

const EASE = [0.16, 1, 0.3, 1] as const
const n2 = (i: number) => String(i + 1).padStart(2, '0')

/* ------------------------------------------------------------ where are you starting */

export function StartingPoint({ index }: { index: string }) {
  const [active, setActive] = useState(0)
  const reduce = useReducedMotion()
  const a = audiences.items[active]
  return (
    <section aria-labelledby="start-h" className="border-t border-line bg-ink py-24 sm:py-32">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-10">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <SectionLabel index={index}>{audiences.label}</SectionLabel>
            <h2 id="start-h" className="display t-display mt-6">
              <LineReveal lines={['Where are', 'you starting?']} />
            </h2>
          </div>
          <p className="text-[15px] leading-[1.7] text-fog lg:col-span-4 lg:col-start-9">{audiences.intro}</p>
        </div>

        <div role="tablist" aria-label="Where you are starting" className="mt-12 grid gap-2 sm:grid-cols-3">
          {audiences.items.map((x, i) => {
            const on = i === active
            return (
              <button
                key={x.key}
                type="button"
                role="tab"
                id={`aud-${x.key}`}
                aria-selected={on}
                aria-controls="aud-panel"
                onClick={() => setActive(i)}
                className={`relative overflow-hidden rounded-[18px] border p-5 text-left transition-colors duration-300 ${on ? 'border-orange bg-coal' : 'border-line hover:border-paper/40'}`}
              >
                <span className={`text-[12px] tabular-nums ${on ? 'text-amber' : 'text-mute'}`}>{n2(i)}</span>
                <span className={`mt-2 block text-[1.15rem] font-semibold tracking-[-0.02em] ${on ? 'text-paper' : 'text-paper/65'}`}>{x.tab}</span>
                {on && !reduce && <motion.span layoutId="aud-line" aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[3px] bg-orange" transition={{ duration: 0.45, ease: EASE }} />}
              </button>
            )
          })}
        </div>

        <div id="aud-panel" role="tabpanel" aria-labelledby={`aud-${a.key}`} className="mt-4">
          <AnimatePresence mode="wait">
            <motion.div
              key={a.key}
              initial={reduce ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: -8 }}
              transition={{ duration: 0.4, ease: EASE }}
              className="grid gap-4 rounded-[22px] border border-line bg-coal p-6 sm:p-10 lg:grid-cols-12 lg:gap-10"
            >
              <div className="lg:col-span-5">
                <div className="rounded-[18px] border border-line bg-ink p-6">
                  <AudienceSchematic k={a.key} />
                </div>
              </div>
              <div className="lg:col-span-7">
                <h3 className="label">Your situation</h3>
                <p className="mt-3 text-[1.2rem] leading-[1.6] text-paper/90">{a.situation}</p>
                <h3 className="label mt-8">Where we would start</h3>
                <p className="mt-3 border-l-2 border-orange pl-5 text-[16px] leading-[1.7] text-fog">{a.firstStep}</p>
                <h3 className="label mt-8">Usually involves</h3>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {a.helps.map((slug) => {
                    const s = services.items.find((x) => x.slug === slug)
                    return s ? (
                      <li key={slug}>
                        <a href={`/services/#${slug}`} className="inline-flex items-center gap-2 rounded-full border border-line-strong px-4 py-1.5 text-[13px] transition-colors hover:border-orange">
                          {s.title} <span aria-hidden="true" className="text-mute">→</span>
                        </a>
                      </li>
                    ) : null
                  })}
                </ul>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------ questions to ask */

function QuestionCard({ q, good, flag, i }: { q: string; good: string; flag: string; i: number }) {
  const [flipped, setFlipped] = useState(false)
  const reduce = useReducedMotion()
  return (
    <motion.li
      initial={reduce ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ duration: 0.6, delay: (i % 4) * 0.07, ease: EASE }}
      className="[perspective:1200px]"
    >
      <button
        type="button"
        aria-expanded={flipped}
        onClick={() => setFlipped((f) => !f)}
        className="group relative block h-[260px] w-full text-left"
      >
        <span className="sr-only">{flipped ? 'Show question' : 'Show answers'}: </span>
        <motion.span
          className="relative block h-full w-full [transform-style:preserve-3d]"
          animate={reduce ? undefined : { rotateY: flipped ? 180 : 0 }}
          transition={{ duration: 0.7, ease: EASE }}
        >
          {/* front */}
          <span
            aria-hidden={flipped}
            className={`absolute inset-0 flex flex-col justify-between rounded-[22px] border border-line bg-coal p-6 [backface-visibility:hidden] transition-colors duration-300 group-hover:border-orange/60 ${
              reduce && flipped ? 'invisible' : ''
            }`}
          >
            <span className="flex items-center justify-between text-[12px]">
              <span className="tabular-nums text-amber">Q{i + 1}</span>
              <span className="text-mute transition-colors group-hover:text-paper">Tap to flip ↻</span>
            </span>
            <span className="block text-[1.4rem] font-semibold leading-[1.2] tracking-[-0.02em]">{q}</span>
          </span>
          {/* back */}
          <span
            aria-hidden={!flipped}
            className={`absolute inset-0 flex flex-col gap-4 rounded-[22px] border border-orange/60 bg-paper p-6 text-ink [backface-visibility:hidden] ${
              reduce ? (flipped ? '' : 'invisible') : '[transform:rotateY(180deg)]'
            }`}
          >
            <span className="block">
              <span className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-ink/60">
                <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#2f8f5b]" /> A good answer
              </span>
              <span className="mt-1.5 block text-[15px] font-medium leading-[1.5]">{good}</span>
            </span>
            <span className="mt-auto block border-t border-ink/10 pt-4">
              <span className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-orange-deep">
                <span aria-hidden="true" className="h-2 w-2 rounded-full bg-orange-deep" /> Red flag
              </span>
              <span className="mt-1.5 block text-[14px] leading-[1.5] text-ink/70">{flag}</span>
            </span>
          </span>
        </motion.span>
      </button>
    </motion.li>
  )
}

export function AgencyQuestions({ index }: { index: string }) {
  return (
    <section aria-labelledby="aq-h" className="border-t border-line bg-coal py-24 sm:py-32">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-10">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <SectionLabel index={index}>{agencyQuestions.label}</SectionLabel>
            <h2 id="aq-h" className="display t-display mt-6">
              <LineReveal lines={agencyQuestions.heading} />
            </h2>
          </div>
          <p className="text-[15px] leading-[1.7] text-fog lg:col-span-4 lg:col-start-9">{agencyQuestions.intro}</p>
        </div>
        <ul className="mt-14 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {agencyQuestions.items.map((x, i) => (
            <QuestionCard key={x.q} {...x} i={i} />
          ))}
        </ul>
        <Reveal>
          <p className="mt-10 max-w-2xl text-[15px] leading-[1.7] text-fog">
            Ask us every one of these.{' '}
            <a href="/contact/#enquiry" data-track="agency_questions_cta" className="text-paper underline decoration-orange/60 underline-offset-4 hover:decoration-orange">
              Start a conversation
            </a>{' '}
            and we will answer them in writing.
          </p>
        </Reveal>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------ by the numbers */

/** Counts up once when it scrolls into view. */
function Count({ to }: { to: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  const seen = useInView(ref, { once: true, margin: '0px 0px -15% 0px' })
  const reduce = useReducedMotion()
  const [n, setN] = useState(0)
  useEffect(() => {
    if (!seen || reduce) return
    const c = animate(0, to, { duration: 1.4, ease: EASE, onUpdate: (v) => setN(Math.round(v)) })
    return () => c.stop()
  }, [seen, to, reduce])
  return (
    <span ref={ref} className="tabular-nums">
      {String(seen ? (reduce ? to : n) : 0).padStart(2, '0')}
    </span>
  )
}

/** Figures taken straight from the site content, so they stay true as it changes. */
export function ByTheNumbers({ index }: { index: string }) {
  const reduce = useReducedMotion()
  const items = projects.items
  const live = items.filter((p) => p.href).length
  const industries = new Set(items.map((p) => p.industry?.split(' & ')[0]).filter(Boolean)).size
  const stats = [
    { n: items.length, label: 'Projects', text: 'Websites, CRMs and finance software, from first idea to launch.', href: '/projects/' },
    { n: live, label: 'Live sites', text: 'Running in public right now. Open any of them and look around.', href: '/projects/' },
    { n: industries, label: 'Industries', text: 'Legal, fashion, food, culture, construction and finance.', href: '/projects/' },
    { n: services.items.length, label: 'Services', text: 'Design, web, mobile, custom software, cloud and identity.', href: '/services/' },
    { n: founders.people.length, label: 'Founders', text: founders.people.map((p) => p.name).join(' and ') + ', who started OneSash.', href: '#founders-h' },
  ]

  return (
    <section aria-labelledby="num-h" className="overflow-hidden border-t border-line bg-ink py-24 sm:py-32">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-10">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <SectionLabel index={index}>So far</SectionLabel>
            <h2 id="num-h" className="display t-display mt-6">
              <LineReveal lines={['OneSash,', 'by the numbers.']} />
            </h2>
          </div>
          <p className="text-[15px] leading-[1.7] text-fog lg:col-span-4 lg:col-start-9">Small numbers, all real. Every one of them links to the work behind it.</p>
        </div>

        <ul className="mt-14 grid grid-cols-2 gap-px overflow-hidden rounded-[22px] border border-line bg-line md:grid-cols-3 lg:grid-cols-5">
          {stats.map((s, i) => (
            <motion.li
              key={s.label}
              initial={reduce ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '0px 0px -10% 0px' }}
              transition={{ duration: 0.6, delay: i * 0.08, ease: EASE }}
              className={`bg-ink ${i === stats.length - 1 ? 'col-span-2 md:col-span-1' : ''}`}
            >
              <a href={s.href} className="group relative flex h-full flex-col p-6 transition-colors duration-500 hover:bg-coal sm:p-8">
                <span aria-hidden="true" className="absolute inset-x-0 top-0 h-[3px] origin-left scale-x-0 bg-orange transition-transform duration-500 group-hover:scale-x-100" />
                <span className="display text-[clamp(3.4rem,6vw,5.2rem)] leading-none text-paper transition-colors duration-500 group-hover:text-orange">
                  <Count to={s.n} />
                </span>
                <span className="mt-4 text-[1.05rem] font-semibold tracking-[-0.01em]">{s.label}</span>
                <span className="mt-1.5 text-[13px] leading-[1.55] text-fog">{s.text}</span>
              </a>
            </motion.li>
          ))}
        </ul>
      </div>

      {/* every project, sliding past */}
      <div className="group/m relative mt-14 flex overflow-hidden border-y border-line py-5">
        {[0, 1].map((copy) => (
          <div
            key={copy}
            aria-hidden={copy === 1 || undefined}
            className={`flex shrink-0 items-center gap-10 pr-10 ${reduce ? '' : 'animate-[marquee-x_38s_linear_infinite] group-hover/m:[animation-play-state:paused]'}`}
          >
            {items.map((p) => (
              <a
                key={p.slug}
                href={`/projects/#${p.slug}`}
                tabIndex={copy === 1 ? -1 : undefined}
                className="flex shrink-0 items-center gap-3 text-[clamp(1.4rem,2.6vw,2.2rem)] font-semibold tracking-[-0.03em] text-paper/40 transition-colors hover:text-paper"
              >
                <span aria-hidden="true" className={`h-2.5 w-2.5 rounded-full ${p.href ? 'bg-orange' : 'border border-paper/30'}`} />
                {p.name}
              </a>
            ))}
          </div>
        ))}
      </div>
      <p className="mx-auto mt-4 max-w-[1320px] px-5 text-[12px] text-mute sm:px-10">
        <span aria-hidden="true" className="mr-2 inline-block h-2 w-2 rounded-full bg-orange" />
        live site · hover to pause, click to open
      </p>
    </section>
  )
}
