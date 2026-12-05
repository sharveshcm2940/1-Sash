/**
 * Homepage sections (everything below the robot hero). Each section has one
 * job in the visitor's journey: understand → see proof → explore services →
 * recognise the problem → trust the process → hear from the founders.
 */
import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useInView, useReducedMotion } from 'motion/react'
import { contact, founders, isChannel, process, projects, services } from '../data/siteContent'
import { Reveal, SectionLabel } from './ui'
import { LineReveal, RollText } from './fx'
import { ServiceSchematic } from './Schematics'
import { Icon } from './icons'
import { Signature } from './Signature'

const EASE = [0.16, 1, 0.3, 1] as const
const n2 = (i: number) => String(i + 1).padStart(2, '0')

/* ------------------------------------------------------------ 01 intro */

/** A phrase whose orange underline draws in as it enters view. */
function Mark({ children }: { children: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const seen = useInView(ref, { once: true, margin: '0px 0px -20% 0px' })
  return (
    <span
      ref={ref}
      className="text-paper transition-[background-size] duration-[1.1s] ease-[cubic-bezier(0.16,1,0.3,1)]"
      style={{
        backgroundImage: 'linear-gradient(#c9501c, #c9501c)',
        backgroundRepeat: 'no-repeat',
        backgroundPosition: '0 92%',
        backgroundSize: `${seen ? 100 : 0}% 3px`,
        boxDecorationBreak: 'clone',
        WebkitBoxDecorationBreak: 'clone',
      }}
    >
      {children}
    </span>
  )
}

export function HomeIntro() {
  const phones = contact.phones.filter(isChannel)
  return (
    <section id="about" aria-labelledby="intro-h" className="relative border-t border-line bg-ink py-28 sm:py-36">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-10">
        <Reveal>
          <SectionLabel index="01">Who we are</SectionLabel>
        </Reveal>
        <h2 id="intro-h" className="sr-only">
          About OneSash
        </h2>
        <Reveal delay={0.05}>
          <p className="mt-10 max-w-5xl text-[clamp(1.6rem,3.3vw,3rem)] font-semibold leading-[1.22] tracking-[-0.03em] text-paper/55">
            OneSash builds practical software that takes <Mark>paperwork</Mark>, <Mark>record keeping</Mark> and <Mark>repetitive daily work</Mark> off
            your plate — so you can spend your time on <Mark>growth and customers</Mark>.
          </p>
        </Reveal>

        <dl className="mt-16 grid border-t border-line sm:mt-20 md:grid-cols-3">
          {[
            {
              k: 'Founded by',
              v: (
                <>
                  {founders.people.map((p) => p.name).join(' & ')}
                  <a href="/about/" className="mt-2 block text-[13px] text-amber hover:underline">
                    Read their message →
                  </a>
                </>
              ),
            },
            {
              k: 'Work so far',
              v: (
                <>
                  {projects.items.length} projects — CRM, ERP and websites
                  <a href="#work" className="mt-2 block text-[13px] text-amber hover:underline">
                    See the work ↓
                  </a>
                </>
              ),
            },
            {
              k: 'Talk to us',
              v: (
                <>
                  {isChannel(contact.email) && (
                    <a href={`mailto:${contact.email.value}`} className="block break-words hover:text-amber">
                      {contact.email.value}
                    </a>
                  )}
                  {phones.map((p) => (
                    <a key={p.value} href={`tel:${p.value.replace(/[^+\d]/g, '')}`} className="block hover:text-amber">
                      {p.value}
                    </a>
                  ))}
                </>
              ),
            },
          ].map((f, i) => (
            <Reveal key={f.k} delay={0.08 * i} className="border-b border-line py-8 md:border-b-0 md:border-r md:px-8 md:first:pl-0 md:last:border-r-0">
              <dt className="label">{f.k}</dt>
              <dd className="mt-3 text-[1.05rem] font-medium leading-[1.5] text-paper">{f.v}</dd>
            </Reveal>
          ))}
        </dl>
      </div>
    </section>
  )
}

/* ------------------------------------------------------ 03 service stage */

/**
 * Six tabs over one stage. It advances by itself (with a progress bar on the
 * active tab) until the visitor picks one; then it stays where they put it.
 */
export function ServiceStage() {
  const [active, setActive] = useState(0)
  const [auto, setAuto] = useState(true)
  const [paused, setPaused] = useState(false)
  const reduce = useReducedMotion()
  const ref = useRef<HTMLElement>(null)
  const visible = useInView(ref, { margin: '-20% 0px -20% 0px' })
  const DURATION = 6000
  const running = auto && !paused && visible && !reduce

  useEffect(() => {
    if (!running) return
    const t = setTimeout(() => setActive((a) => (a + 1) % services.items.length), DURATION)
    return () => clearTimeout(t)
  }, [running, active])

  const s = services.items[active]
  const choose = (i: number) => {
    setAuto(false)
    setActive(i)
  }

  return (
    <section ref={ref} id="services" aria-labelledby="stage-h" className="relative border-t border-line bg-ink py-28 sm:py-36">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-10">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Reveal>
              <SectionLabel index="03">What we do</SectionLabel>
            </Reveal>
            <h2 id="stage-h" className="display t-display mt-6">
              <LineReveal lines={services.heading} />
            </h2>
          </div>
          <p className="max-w-xs text-[15px] leading-[1.7] text-fog">{services.intro}</p>
        </div>

        <div role="tablist" aria-label="Services" className="mt-14 grid grid-cols-2 gap-px border border-line bg-line sm:grid-cols-3 lg:grid-cols-6" onPointerEnter={() => setPaused(true)} onPointerLeave={() => setPaused(false)}>
          {services.items.map((x, i) => {
            const on = i === active
            return (
              <button
                key={x.slug}
                role="tab"
                aria-selected={on}
                aria-controls="stage-panel"
                onClick={() => choose(i)}
                className={`relative bg-ink px-4 py-4 text-left transition-colors duration-300 ${on ? 'text-paper' : 'text-paper/50 hover:text-paper/80'}`}
              >
                <span className={`block text-[12px] tabular-nums ${on ? 'text-amber' : 'text-mute'}`}>{n2(i)}</span>
                <span className="mt-1 block text-[14px] font-semibold leading-tight">{x.title}</span>
                <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[2px] bg-line">
                  <span
                    key={on && running ? `run-${active}` : `stop-${active}-${on}`}
                    className="block h-full origin-left bg-orange"
                    style={
                      on
                        ? running
                          ? { animation: `stage-fill ${DURATION}ms linear forwards` }
                          : { transform: 'scaleX(1)' }
                        : { transform: 'scaleX(0)' }
                    }
                  />
                </span>
              </button>
            )
          })}
        </div>

        <div id="stage-panel" role="tabpanel" aria-live="polite" className="grid gap-10 border-x border-b border-line p-6 sm:p-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <div className="rounded-[22px] mx-auto max-w-[380px] border border-line bg-coal p-5">
              <ServiceSchematic slug={s.slug} title={s.title} />
            </div>
          </div>
          <AnimatePresence mode="wait">
            <motion.div
              key={s.slug}
              initial={reduce ? false : { opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={reduce ? undefined : { opacity: 0, x: -12 }}
              transition={{ duration: 0.45, ease: EASE }}
              className="lg:col-span-6 lg:col-start-7"
            >
              <p className="label">{s.scope}</p>
              <h3 className="mt-3 text-[clamp(1.7rem,2.6vw,2.4rem)] font-semibold leading-tight tracking-[-0.03em]">{s.title}</h3>
              <p className="mt-4 text-[16px] leading-[1.7] text-fog">{s.summary}</p>
              <ul className="mt-6 grid gap-x-6 sm:grid-cols-2">
                {s.includes.map((x) => (
                  <li key={x} className="flex gap-3 border-t border-line py-3 text-[14px] text-paper/90">
                    <span aria-hidden="true" className="mt-[0.5em] h-1.5 w-1.5 shrink-0 bg-orange" />
                    {x}
                  </li>
                ))}
              </ul>
              <p className="mt-8 flex flex-wrap gap-x-8 gap-y-3 text-[14px] font-medium">
                <a href={`/services/#${s.slug}`} className="group border-b border-paper/30 pb-0.5 hover:border-orange">
                  <RollText text="Learn more" /> <span aria-hidden="true">→</span>
                </a>
                <a href={`/contact/#enquiry-${s.slug}`} data-track="service_cta_click" data-service={s.slug} className="border-b border-orange/60 pb-0.5 text-amber hover:border-amber">
                  Discuss this project →
                </a>
              </p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}

/* --------------------------------------------------------- 05 process */

export function ProcessStrip() {
  const reduce = useReducedMotion()
  return (
    <section aria-labelledby="ps-h" className="relative border-t border-line bg-ink py-28 sm:py-36">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-10">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Reveal>
              <SectionLabel index="07">How we work</SectionLabel>
            </Reveal>
            <h2 id="ps-h" className="display t-display mt-6">
              <LineReveal lines={['Four steps.', 'No surprises.']} />
            </h2>
          </div>
          <a href="/about/#process" className="inline-flex items-center gap-2 self-start border-b border-paper/30 pb-0.5 text-[14px] font-medium hover:border-orange sm:self-auto">
            The full process <span aria-hidden="true">→</span>
          </a>
        </div>
        <ol className="relative mt-16 grid gap-10 md:grid-cols-4 md:gap-6">
          <motion.span
            aria-hidden="true"
            initial={reduce ? false : { scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, margin: '0px 0px -20% 0px' }}
            transition={{ duration: 1.6, ease: EASE }}
            className="absolute left-0 right-0 top-[2.6rem] hidden h-px origin-left bg-orange md:block"
          />
          {process.map((st, i) => (
            <motion.li
              key={st.title}
              initial={reduce ? false : { opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '0px 0px -15% 0px' }}
              transition={{ duration: 0.7, delay: 0.25 + i * 0.15, ease: EASE }}
              className="group relative"
            >
              <span className="display text-outline relative z-10 block bg-ink pr-3 text-[4.5rem] leading-none transition-colors duration-500 group-hover:text-orange/40 md:inline-block">
                {n2(i)}
              </span>
              <h3 className="mt-6 text-[1.3rem] font-semibold tracking-[-0.02em]">{st.title}</h3>
              <p className="mt-2 text-[14px] leading-[1.65] text-fog">{st.youGet}</p>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  )
}

/* ------------------------------------------------------- 06 founders */

export function FoundersQuote() {
  const reduce = useReducedMotion()
  return (
    <section aria-labelledby="fq-h" className="relative overflow-hidden border-t border-line bg-coal py-28 sm:py-36">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-10">
        <Reveal>
          <SectionLabel index="08">From the founders</SectionLabel>
        </Reveal>
        <h2 id="fq-h" className="sr-only">
          A message from our founders
        </h2>
        <motion.figure
          initial={reduce ? false : { opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '0px 0px -15% 0px' }}
          transition={{ duration: 1, ease: EASE }}
          className="relative mt-12 max-w-5xl"
        >
          <span aria-hidden="true" className="display absolute -left-2 -top-14 text-[9rem] leading-none text-orange/80 sm:-top-16 sm:text-[11rem]">
            “
          </span>
          <blockquote className="relative pt-10 text-[clamp(1.6rem,3.4vw,3rem)] font-semibold leading-[1.2] tracking-[-0.03em]">{founders.quote}</blockquote>
          <figcaption className="mt-10 flex flex-wrap items-end justify-between gap-6 border-t border-line pt-6">
            <span>
              <Signature className="-ml-1 mb-2 h-16 w-44" />
              <span className="block text-[15px] font-semibold">{founders.signOff}</span>
              <span className="mt-1 block text-[13px] text-mute">{founders.signOffRole}</span>
              <span className="mt-4 flex flex-wrap gap-2">
                {founders.people
                  .filter((p) => p.linkedin)
                  .map((p) => (
                    <a
                      key={p.name}
                      href={p.linkedin}
                      target="_blank"
                      rel="noopener"
                      data-track="founder_linkedin_click"
                      className="inline-flex items-center gap-2 rounded-full border border-line-strong py-1.5 pl-2 pr-3.5 text-[12px] text-paper/80 transition-colors hover:border-orange hover:text-paper"
                    >
                      <Icon name="linkedin" className="h-4 w-4" />
                      {p.name}
                    </a>
                  ))}
              </span>
            </span>
            <a href="/about/" className="inline-flex items-center gap-2 border-b border-paper/30 pb-0.5 text-[14px] font-medium hover:border-orange">
              Read the full message <span aria-hidden="true">→</span>
            </a>
          </figcaption>
        </motion.figure>
      </div>
    </section>
  )
}
