/**
 * Services: "What should I build?" (four questions → a recommendation)
 * and "Jargon, decoded" (a searchable glossary).
 */
import { useMemo, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { projects, services } from '../data/siteContent'
import { buildKinds, buildQuiz, type BuildKind } from '../data/nicheContent'
import { SectionLabel } from './ui'
import { LineReveal } from './fx'
import { startBrief } from '../utils/brief'

const EASE = [0.16, 1, 0.3, 1] as const
const n2 = (i: number) => String(i + 1).padStart(2, '0')
const KINDS = Object.keys(buildKinds) as BuildKind[]

/* ------------------------------------------------------------ build chooser */

export function BuildChooser({ index }: { index: string }) {
  const [answers, setAnswers] = useState<(number | null)[]>(() => buildQuiz.map(() => null))
  const [step, setStep] = useState(0)
  const reduce = useReducedMotion()

  const scores = useMemo(() => {
    const s: Record<BuildKind, number> = { website: 0, webapp: 0, mobile: 0, custom: 0 }
    answers.forEach((a, qi) => {
      if (a === null) return
      const sc = buildQuiz[qi].options[a].score
      for (const k of KINDS) s[k] += sc[k] ?? 0
    })
    return s
  }, [answers])
  const answered = answers.filter((a) => a !== null).length
  const finished = answered === buildQuiz.length
  const max = Math.max(1, ...KINDS.map((k) => scores[k]))
  const best = KINDS.reduce((a, b) => (scores[b] > scores[a] ? b : a), KINDS[0])
  const result = buildKinds[best]
  const qi = Math.min(step, buildQuiz.length - 1)
  const q = buildQuiz[qi]

  const choose = (qi: number, oi: number) => {
    const next = answers.map((x, i) => (i === qi ? oi : x))
    setAnswers(next)
    // go to the next unanswered question, or the result when all are done
    const after = next.findIndex((x, i) => x === null && i > qi)
    const any = next.findIndex((x) => x === null)
    setStep(after >= 0 ? after : any >= 0 ? any : buildQuiz.length)
  }
  const reset = () => {
    setAnswers(buildQuiz.map(() => null))
    setStep(0)
  }
  const send = () => {
    const lines = buildQuiz.map((x, i) => `- ${x.q} ${answers[i] !== null ? x.options[answers[i]!].label : '—'}`).join('\n')
    startBrief(`Build chooser suggested: ${result.name.toLowerCase()}.\n${lines}\n\nAbout my business: `, 'build_chooser_brief', result.services[0])
  }

  return (
    <section id="what-to-build" aria-labelledby="bc-h" className="scroll-mt-16 border-t border-line bg-coal py-24 sm:py-32">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-10">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <SectionLabel index={index}>Not sure where to start?</SectionLabel>
            <h2 id="bc-h" className="display t-display mt-6">
              <LineReveal lines={['What should', 'you build?']} />
            </h2>
          </div>
          <p className="text-[15px] leading-[1.7] text-fog lg:col-span-4 lg:col-start-9">
            Website, web app, mobile app or custom software? Four quick questions, and we will point you at the right starting place.
          </p>
        </div>

        <div className="mt-14 grid gap-4 lg:grid-cols-12">
          {/* question / result */}
          <div className="rounded-[22px] border border-line-strong bg-ink p-6 sm:p-10 lg:col-span-7">
            {/* step dots */}
            <div className="flex items-center gap-2">
              {buildQuiz.map((x, i) => (
                <button
                  key={x.q}
                  type="button"
                  aria-label={`Question ${i + 1}: ${x.q}`}
                  aria-current={i === step}
                  onClick={() => setStep(i)}
                  disabled={i > answered}
                  className="h-1.5 flex-1 overflow-hidden rounded-full bg-paper/10 disabled:cursor-not-allowed"
                >
                  <span
                    className={`block h-full rounded-full transition-[transform,background-color] duration-500 ${answers[i] !== null ? 'bg-orange' : i === step ? 'bg-paper/50' : 'bg-transparent'}`}
                    style={{ transform: `scaleX(${answers[i] !== null || i === step ? 1 : 0})`, transformOrigin: 'left' }}
                  />
                </button>
              ))}
            </div>

            <AnimatePresence mode="wait">
              {step < buildQuiz.length ? (
                <motion.div
                  key={`q${step}`}
                  initial={reduce ? false : { opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={reduce ? undefined : { opacity: 0, x: -24 }}
                  transition={{ duration: 0.4, ease: EASE }}
                  className="mt-8"
                >
                  <p className="text-[12px] tabular-nums text-amber">
                    Question {step + 1} of {buildQuiz.length}
                  </p>
                  <h3 className="mt-3 text-[clamp(1.5rem,2.6vw,2.1rem)] font-semibold leading-[1.15] tracking-[-0.03em]">{q.q}</h3>
                  <div role="radiogroup" aria-label={q.q} className="mt-8 grid gap-2">
                    {q.options.map((o, oi) => {
                      const on = answers[qi] === oi
                      return (
                        <button
                          key={o.label}
                          type="button"
                          role="radio"
                          aria-checked={on}
                          onClick={() => choose(qi, oi)}
                          className={`group flex items-center gap-4 rounded-[16px] border px-5 py-4 text-left text-[15px] transition-colors duration-300 ${
                            on ? 'border-orange bg-orange/10 text-paper' : 'border-line-strong text-paper/80 hover:border-paper/50 hover:text-paper'
                          }`}
                        >
                          <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full border text-[12px] font-semibold ${on ? 'border-orange bg-orange text-paper' : 'border-line-strong text-mute group-hover:border-paper/50'}`}>
                            {String.fromCharCode(65 + oi)}
                          </span>
                          {o.label}
                          <span aria-hidden="true" className="ml-auto text-mute transition-[color,transform] group-hover:translate-x-1 group-hover:text-orange">
                            →
                          </span>
                        </button>
                      )
                    })}
                  </div>
                  {step > 0 && (
                    <button type="button" onClick={() => setStep((s) => s - 1)} className="mt-6 text-[13px] text-mute hover:text-paper">
                      ← Back
                    </button>
                  )}
                </motion.div>
              ) : (
                <motion.div
                  key="result"
                  initial={reduce ? false : { opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduce ? undefined : { opacity: 0 }}
                  transition={{ duration: 0.5, ease: EASE }}
                  className="mt-8"
                  aria-live="polite"
                >
                  <p className="text-[12px] text-amber">Our suggestion</p>
                  <h3 className="display mt-3 text-[clamp(2rem,4vw,3.2rem)] leading-[1.02]">{result.name}.</h3>
                  <p className="mt-5 max-w-xl text-[16px] leading-[1.7] text-paper/85">{result.what}</p>
                  <p className="mt-3 text-[14px] text-fog">Examples: {result.examples}</p>
                  <ul className="mt-6 flex flex-wrap gap-2">
                    {result.services.map((slug) => {
                      const s = services.items.find((x) => x.slug === slug)
                      return s ? (
                        <li key={slug}>
                          <a href={`#${slug}`} className="inline-flex rounded-full border border-line-strong px-4 py-1.5 text-[13px] hover:border-orange">
                            {s.title}
                          </a>
                        </li>
                      ) : null
                    })}
                  </ul>
                  {result.projects.length > 0 && (
                    <div className="mt-6 flex flex-wrap items-center gap-2">
                      <span className="label mr-2">See it in our work</span>
                      {result.projects.map((slug) => {
                        const p = projects.items.find((x) => x.slug === slug)
                        return p ? (
                          <a key={slug} href={`/projects/#${slug}`} className="text-[13px] text-paper underline decoration-paper/30 underline-offset-4 hover:decoration-orange">
                            {p.name}
                          </a>
                        ) : null
                      })}
                    </div>
                  )}
                  <div className="mt-8 flex flex-wrap gap-3">
                    <button type="button" onClick={send} className="rounded-full bg-orange-deep px-5 py-3 text-[14px] font-semibold text-paper transition-colors hover:bg-orange">
                      Send this with an enquiry →
                    </button>
                    <button type="button" onClick={reset} className="rounded-full border border-line-strong px-5 py-3 text-[14px] text-paper/80 hover:border-paper">
                      Start again
                    </button>
                  </div>
                  <p className="mt-5 text-[12px] leading-[1.6] text-mute">A starting point, not a verdict. Many projects combine two of these.</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* live leaning */}
          <div className="rounded-[22px] border border-line bg-ink/50 p-6 sm:p-8 lg:col-span-5">
            <p className="label">Leaning towards</p>
            <ul className="mt-6 space-y-5">
              {KINDS.map((k) => {
                const lead = answered > 0 && k === best
                return (
                  <li key={k}>
                    <div className="flex items-baseline justify-between text-[14px]">
                      <span className={`font-semibold transition-colors ${lead ? 'text-paper' : 'text-paper/60'}`}>{buildKinds[k].name}</span>
                      {lead && <span className="text-[11px] text-amber">{finished ? 'Best fit' : 'Leading'}</span>}
                    </div>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-paper/10">
                      <span
                        className={`block h-full origin-left rounded-full transition-[transform,background-color] duration-700 ${lead ? 'bg-orange' : 'bg-paper/30'}`}
                        style={{ transform: `scaleX(${answered ? scores[k] / max : 0})` }}
                      />
                    </div>
                  </li>
                )
              })}
            </ul>
            <ol className="mt-8 space-y-2 border-t border-line pt-6 text-[13px]">
              {buildQuiz.map((x, i) => (
                <li key={x.q} className="flex gap-3">
                  <span className="tabular-nums text-mute">{n2(i)}</span>
                  <span className={answers[i] !== null ? 'text-paper/85' : 'text-mute'}>{answers[i] !== null ? x.options[answers[i]!].label : x.q}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------ services in action */

/** Pick a service, see the real projects that used it as a fanned stack of screenshots. */
export function ServiceInAction({ index }: { index: string }) {
  const [active, setActive] = useState(0)
  const [front, setFront] = useState(0)
  const reduce = useReducedMotion()
  const s = services.items[active]
  const used = projects.items.filter((p) => p.services?.includes(s.slug))
  const withShots = used.filter((p) => p.shots)
  const stack = withShots.slice(0, 4)
  const order = stack.map((_, i) => (i - front + stack.length) % stack.length) // 0 = front
  const top = stack[front % Math.max(1, stack.length)]

  const pick = (i: number) => {
    setActive(i)
    setFront(0)
  }

  return (
    <section id="in-action" aria-labelledby="sia-h" className="scroll-mt-16 overflow-hidden border-t border-line bg-ink py-24 sm:py-32">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-10">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <SectionLabel index={index}>Proof</SectionLabel>
            <h2 id="sia-h" className="display t-display mt-6">
              <LineReveal lines={['Services,', 'in action.']} />
            </h2>
          </div>
          <p className="text-[15px] leading-[1.7] text-fog lg:col-span-4 lg:col-start-9">Choose a service to see the real projects it went into. Click the stack to shuffle through them.</p>
        </div>

        <div className="mt-14 grid gap-10 lg:grid-cols-12 lg:items-center">
          {/* service list */}
          <div role="tablist" aria-label="Services" aria-orientation="vertical" className="lg:col-span-4">
            {services.items.map((x, i) => {
              const on = i === active
              const n = projects.items.filter((p) => p.services?.includes(x.slug)).length
              return (
                <button
                  key={x.slug}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  aria-controls="sia-panel"
                  onClick={() => pick(i)}
                  onPointerEnter={(e) => e.pointerType === 'mouse' && !on && pick(i)}
                  className="group relative flex w-full items-center gap-4 border-b border-line py-4 text-left"
                >
                  {on && !reduce && <motion.span layoutId="sia-dot" aria-hidden="true" className="absolute -left-4 top-1/2 h-2 w-2 -translate-y-1/2 rounded-full bg-orange" />}
                  <span className={`flex-1 text-[1.2rem] font-semibold tracking-[-0.02em] transition-colors ${on ? 'text-paper' : 'text-paper/50 group-hover:text-paper/80'}`}>{x.title}</span>
                  <span className={`rounded-full border px-2.5 py-0.5 text-[11px] tabular-nums ${on ? 'border-orange/60 text-amber' : 'border-line-strong text-mute'}`}>
                    {n} {n === 1 ? 'project' : 'projects'}
                  </span>
                </button>
              )
            })}
          </div>

          {/* stack */}
          <div id="sia-panel" role="tabpanel" className="lg:col-span-8">
            {stack.length > 0 ? (
              <div className="grid gap-10 md:grid-cols-[minmax(0,1fr)_15rem] md:items-center">
                <button
                  type="button"
                  onClick={() => setFront((f) => (f + 1) % stack.length)}
                  aria-label={stack.length > 1 ? `Show the next project (${stack.length} in this stack)` : `${top?.name}`}
                  className="relative mx-auto block aspect-[16/11] w-full max-w-[620px] md:mr-0 md:w-[calc(100%-2.5rem)]"
                >
                  {stack.map((p, i) => {
                    const o = order[i]
                    return (
                      <motion.div
                        key={`${s.slug}-${p.slug}`}
                        className="absolute inset-0 origin-bottom"
                        style={{ zIndex: stack.length - o }}
                        initial={reduce ? false : { opacity: 0, y: 40, rotate: 0 }}
                        animate={{ opacity: o > 2 ? 0 : 1 - o * 0.18, y: o * -20, x: o * -24, rotate: o * -3, scale: 1 - o * 0.06 }}
                        transition={reduce ? { duration: 0 } : { duration: 0.6, ease: EASE }}
                      >
                        <div className="h-full overflow-hidden rounded-[18px] border border-line-strong bg-coal shadow-[0_40px_80px_-40px_rgba(0,0,0,0.95)]">
                          <div className="flex items-center gap-1.5 border-b border-line px-4 py-2.5">
                            <span className="h-2 w-2 rounded-full bg-paper/15" />
                            <span className="h-2 w-2 rounded-full bg-paper/15" />
                            <span className="h-2 w-2 rounded-full bg-paper/15" />
                            <span className="ml-3 truncate text-[11px] text-mute">{p.href?.replace('https://', '') ?? p.name}</span>
                          </div>
                          <img src={p.shots!.desktop[0]} alt="" width={1440} height={900} loading="lazy" decoding="async" className="h-full w-full object-cover object-top" />
                        </div>
                      </motion.div>
                    )
                  })}
                </button>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={`${s.slug}-${top?.slug}`}
                    initial={reduce ? false : { opacity: 0, x: 12 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={reduce ? undefined : { opacity: 0, x: -12 }}
                    transition={{ duration: 0.35, ease: EASE }}
                    aria-live="polite"
                  >
                    <p className="text-[12px] tabular-nums text-amber">
                      {String((front % stack.length) + 1).padStart(2, '0')} / {String(stack.length).padStart(2, '0')}
                    </p>
                    <p className="mt-2 text-[1.6rem] font-semibold leading-tight tracking-[-0.03em]">{top?.name}</p>
                    <p className="mt-1 text-[13px] text-mute">{top?.category}</p>
                    <p className="mt-3 line-clamp-4 text-[14px] leading-[1.6] text-fog">{top?.description}</p>
                    <div className="mt-5 flex flex-col gap-2 text-[14px]">
                      <a href={`/projects/#${top?.slug}`} className="font-medium text-paper hover:text-amber">
                        Explore project →
                      </a>
                      {top?.href && (
                        <a href={top.href} target="_blank" rel="noopener" className="text-amber hover:text-paper">
                          Visit live site ↗
                        </a>
                      )}
                    </div>
                    {used.length > withShots.length && (
                      <p className="mt-5 border-t border-line pt-4 text-[12px] text-mute">
                        Also: {used.filter((p) => !p.shots).map((p) => p.name).join(', ')} (screenshots coming)
                      </p>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>
            ) : (
              <div className="grid min-h-[340px] place-items-center rounded-[22px] border border-dashed border-line-strong p-10 text-center">
                <div>
                  <p className="text-[1.6rem] font-semibold tracking-[-0.03em]">{used.length ? `${used.map((p) => p.name).join(', ')}` : 'Your project could be first.'}</p>
                  <p className="mx-auto mt-3 max-w-md text-[15px] leading-[1.65] text-fog">
                    {used.length
                      ? 'Screenshots of this work are being prepared.'
                      : `We have no public ${s.title.toLowerCase()} project to show yet. Tell us about yours and we will walk you through how we would build it.`}
                  </p>
                  <a href={`/contact/#enquiry-${s.slug}`} className="mt-6 inline-flex rounded-full bg-orange-deep px-6 py-3 text-[14px] font-semibold text-paper hover:bg-orange">
                    Discuss a {s.title.toLowerCase()} project →
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
