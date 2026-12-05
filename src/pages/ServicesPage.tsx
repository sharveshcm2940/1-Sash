import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { serviceGoals, services } from '../data/siteContent'
import { faqs } from '../data/faq'
import { BuildChooser, ServiceInAction } from '../components/ServicesExtras'
import { FaqList } from '../components/FaqList'
import { PageCta } from '../components/PageHeader'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { ServiceSchematic } from '../components/Schematics'
import { Reveal, SectionLabel } from '../components/ui'
import { LineReveal, RollText, Tilt } from '../components/fx'
import type { Crumb } from '../seo/schema'

const EASE = [0.16, 1, 0.3, 1] as const
const n2 = (i: number) => String(i + 1).padStart(2, '0')

/* ---------------------------------------------------------------- hero */

/** Header with a mosaic of the six services, each drawn as its schematic. */
function MosaicHero({ crumbs }: { crumbs: Crumb[] }) {
  const reduce = useReducedMotion()
  return (
    <header className="relative overflow-hidden bg-ink pb-24 pt-36 sm:pb-32 sm:pt-44">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-10">
        <Breadcrumbs crumbs={crumbs} />
        <div className="mt-10 grid gap-10 lg:grid-cols-12 lg:items-end">
          <h1 className="display t-display-xl lg:col-span-6">
            <span className="block">Six services.</span>
            <span className="block text-paper/45">One team.</span>
          </h1>
          <div className="lg:col-span-5 lg:col-start-8">
            <p className="text-[1.15rem] font-medium leading-[1.6] text-paper/90">
              OneSash builds websites, web applications, mobile apps and custom software, and looks after the design, infrastructure and brand systems
              around them.
            </p>
            <p className="mt-4 text-[15px] leading-[1.7] text-fog">
              Every engagement starts with a conversation and a written scope.{' '}
              <a href="/about/#process" className="text-paper underline decoration-paper/30 underline-offset-4 hover:decoration-orange">
                See how a project runs
              </a>
              .
            </p>
          </div>
        </div>

        <ul className="mt-16 grid grid-cols-1 gap-3 sm:mt-20 sm:grid-cols-2 lg:grid-cols-3">
          {services.items.map((s, i) => (
            <motion.li
              key={s.slug}
              initial={reduce ? false : { opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.15 + i * 0.07, ease: EASE }}
            >
              <Tilt max={5} className="h-full">
                <a href={`#${s.slug}`} className="rounded-[22px] group flex h-full flex-col border border-line bg-coal p-4 transition-colors duration-500 hover:border-orange/60 sm:p-6">
                  <div className="flex items-baseline justify-between text-[12px]">
                    <span className="tabular-nums text-amber">{n2(i)}</span>
                    <span className="hidden text-mute sm:inline">{s.scope}</span>
                  </div>
                  <div className="mx-auto mt-4 w-full max-w-[220px] opacity-80 transition-opacity duration-500 group-hover:opacity-100">
                    <ServiceSchematic slug={s.slug} title={s.title} />
                  </div>
                  <span className="mt-5 flex items-center justify-between gap-3 text-[1rem] font-semibold tracking-[-0.01em] sm:text-[1.15rem]">
                    <RollText text={s.title} />
                    <span aria-hidden="true" className="text-mute transition-[color,transform] duration-300 group-hover:translate-y-0.5 group-hover:text-orange">
                      ↓
                    </span>
                  </span>
                </a>
              </Tilt>
            </motion.li>
          ))}
        </ul>
      </div>
    </header>
  )
}

/* ------------------------------------------------------------ explorer */

/**
 * Scroll story: the drawing on the left belongs to whichever service is in
 * the middle of the screen, and redraws as you move on. Each chapter keeps
 * its #slug anchor (linked from across the site and the structured data).
 */
function Explorer() {
  const [active, setActive] = useState(0)
  const refs = useRef<(HTMLElement | null)[]>([])
  const reduce = useReducedMotion()
  const s = services.items[active]

  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setActive(Number((e.target as HTMLElement).dataset.i))),
      { rootMargin: '-45% 0px -45% 0px' },
    )
    refs.current.forEach((el) => el && io.observe(el))
    return () => io.disconnect()
  }, [])

  return (
    <section aria-label="Service details" className="border-t border-line bg-coal">
      <div className="mx-auto grid max-w-[1320px] gap-10 px-5 sm:px-10 lg:grid-cols-12">
        {/* sticky visual */}
        <div className="hidden lg:col-span-5 lg:block">
          <div className="sticky top-0 flex h-screen flex-col justify-center py-24">
            <div className="rounded-[22px] relative border border-line-strong bg-ink p-8">
              <div className="flex items-baseline justify-between border-b border-line pb-4">
                <span className="text-sm tabular-nums text-amber">{n2(active)} / 06</span>
                <span className="text-[12px] text-mute">{s.scope}</span>
              </div>
              <div className="mx-auto mt-8 max-w-[340px]">
                <ServiceSchematic slug={s.slug} title={s.title} />
              </div>
              <AnimatePresence mode="wait">
                <motion.p
                  key={s.slug}
                  initial={reduce ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduce ? undefined : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.4, ease: EASE }}
                  className="mt-8 text-[1.4rem] font-semibold tracking-[-0.02em]"
                >
                  {s.title}
                </motion.p>
              </AnimatePresence>
            </div>
            {/* rail */}
            <ol className="mt-6 grid grid-cols-6 gap-1.5">
              {services.items.map((x, i) => (
                <li key={x.slug}>
                  <a href={`#${x.slug}`} aria-label={x.title} className="group block py-2">
                    <span className="block h-[3px] overflow-hidden bg-line">
                      <span
                        className="block h-full origin-left bg-orange transition-transform duration-500"
                        style={{ transform: `scaleX(${i <= active ? 1 : 0})` }}
                      />
                    </span>
                    <span className={`mt-2 block truncate text-[11px] transition-colors ${i === active ? 'text-paper' : 'text-mute group-hover:text-fog'}`}>
                      {x.title}
                    </span>
                  </a>
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* chapters */}
        <div className="lg:col-span-6 lg:col-start-7">
          {services.items.map((x, i) => (
            <article
              key={x.slug}
              id={x.slug}
              data-i={i}
              ref={(el) => {
                refs.current[i] = el
              }}
              aria-labelledby={`${x.slug}-h`}
              className="flex min-h-[85vh] scroll-mt-16 flex-col justify-center border-b border-line py-20 last:border-b-0"
            >
              <Reveal>
                <SectionLabel index={n2(i)}>{x.scope}</SectionLabel>
                <h2 id={`${x.slug}-h`} className="display t-display mt-6">
                  {x.title}
                </h2>
                <p className="mt-6 text-[1.15rem] leading-[1.65] text-paper/90">{x.summary}</p>
              </Reveal>
              <div className="rounded-[22px] mt-8 border border-line bg-ink p-5 lg:hidden">
                <ServiceSchematic slug={x.slug} title={x.title} />
              </div>
              <Reveal delay={0.1}>
                <h3 className="label mt-10">What it includes</h3>
                <ul className="mt-4 grid gap-x-6 sm:grid-cols-2">
                  {x.includes.map((inc, k) => (
                    <motion.li
                      key={inc}
                      initial={reduce ? false : { opacity: 0, x: -10 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.5, delay: 0.1 + k * 0.07, ease: EASE }}
                      className="flex gap-3 border-t border-line py-3.5 text-[15px] text-paper/90"
                    >
                      <span aria-hidden="true" className="mt-[0.55em] h-1.5 w-1.5 shrink-0 bg-orange" />
                      {inc}
                    </motion.li>
                  ))}
                </ul>
              </Reveal>
              <Reveal delay={0.15}>
                <div className="mt-10 border-l-2 border-orange pl-6">
                  <div>
                    <h3 className="label">A good fit for</h3>
                    <p className="mt-2 text-[16px] leading-[1.7] text-fog">{x.goodFor}</p>
                  </div>
                  <a
                    href={`/contact/#enquiry-${x.slug}`}
                    data-track="service_cta_click"
                    data-service={x.slug}
                    className="mt-5 inline-flex items-center gap-2 border-b border-orange/60 pb-0.5 text-[14px] font-medium text-amber hover:border-amber"
                  >
                    Discuss your {x.title.toLowerCase()} project <span aria-hidden="true">→</span>
                  </a>
                </div>
              </Reveal>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------- combiner */

/** "What are you trying to do?" — lights up the services that work together for that goal, in order. */
function GoalCombiner() {
  const [goal, setGoal] = useState(0)
  const g = serviceGoals[goal]
  const reduce = useReducedMotion()
  return (
    <section aria-labelledby="goals-h" className="border-t border-line bg-ink py-24 sm:py-32">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-10">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <SectionLabel index="07">Combinations</SectionLabel>
            <h2 id="goals-h" className="display t-display mt-6">
              <LineReveal lines={['What are you', 'trying to do?']} />
            </h2>
          </div>
          <p className="text-[15px] leading-[1.7] text-fog lg:col-span-4 lg:col-start-9">
            Most projects need more than one service. Pick a goal to see the combination we would usually start with.
          </p>
        </div>

        <div role="radiogroup" aria-label="Choose a goal" className="mt-12 flex flex-wrap gap-2">
          {serviceGoals.map((x, i) => (
            <button
              key={x.key}
              type="button"
              role="radio"
              aria-checked={i === goal}
              onClick={() => setGoal(i)}
              className={`border px-5 py-3 text-[14px] font-medium transition-colors duration-300 ${
                i === goal ? 'border-orange bg-orange/15 text-paper' : 'border-line-strong text-paper/70 hover:border-paper/50 hover:text-paper'
              }`}
            >
              {x.label}
            </button>
          ))}
        </div>

        <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {services.items.map((s) => {
            const order = g.services.indexOf(s.slug)
            const on = order >= 0
            return (
              <motion.a
                key={s.slug}
                href={`#${s.slug}`}
                layout={!reduce}
                className={`relative flex items-center gap-5 border p-5 transition-[border-color,background-color,opacity] duration-500 ${
                  on ? 'border-orange/70 bg-coal opacity-100' : 'border-line opacity-35 hover:opacity-60'
                }`}
              >
                <span
                  className={`grid h-9 w-9 shrink-0 place-items-center text-sm font-semibold tabular-nums transition-colors duration-500 ${
                    on ? 'bg-orange text-paper' : 'border border-line-strong text-mute'
                  }`}
                >
                  {on ? order + 1 : '·'}
                </span>
                <span>
                  <span className="block text-[1.05rem] font-semibold">{s.title}</span>
                  <span className="block text-[12px] text-mute">{s.scope}</span>
                </span>
              </motion.a>
            )
          })}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={g.key}
            initial={reduce ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0 }}
            transition={{ duration: 0.45, ease: EASE }}
            className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-line pt-6 text-[15px]"
          >
            <span className="label mr-2">Typical order</span>
            {g.services.map((slug, i) => (
              <span key={slug} className="flex items-center gap-3">
                {i > 0 && <span aria-hidden="true" className="text-orange">→</span>}
                <span className="text-paper">{services.items.find((s) => s.slug === slug)?.title}</span>
              </span>
            ))}
            <span className="w-full pt-2 text-fog">{g.note}</span>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  )
}

export function ServicesPage({ crumbs }: { crumbs: Crumb[] }) {
  const related = faqs.filter((f) => f.group === 'Services')
  return (
    <>
      <MosaicHero crumbs={crumbs} />
      <Explorer />
      <GoalCombiner />
      <BuildChooser index="08" />
      <ServiceInAction index="09" />
      <section aria-labelledby="svc-faq" className="border-t border-line bg-coal py-24 sm:py-32">
        <div className="mx-auto grid max-w-[1320px] gap-12 px-5 sm:px-10 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-4">
            <SectionLabel index="10">FAQ</SectionLabel>
            <h2 id="svc-faq" className="display t-display-sm mt-6">
              Questions about our services.
            </h2>
            <a href="/faq/" className="mt-6 inline-flex border-b border-paper/30 pb-0.5 text-[14px] font-medium hover:border-orange">
              All questions →
            </a>
          </div>
          <div className="lg:col-span-8">
            <FaqList items={related} headingLevel="h3" />
          </div>
        </div>
      </section>
      <PageCta />
    </>
  )
}
