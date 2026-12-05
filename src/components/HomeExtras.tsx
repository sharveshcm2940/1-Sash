/**
 * Home: "Built for your trade" (industry explorer) and "Is your site
 * launch-ready?" (a self-check that can be sent with an enquiry).
 */
import { useEffect, useMemo, useState, type KeyboardEvent } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { projects, services } from '../data/siteContent'
import { industries, siteCheck } from '../data/nicheContent'
import { Reveal, SectionLabel } from './ui'
import { LineReveal, RollingDigits } from './fx'
import { startBrief } from '../utils/brief'

const EASE = [0.16, 1, 0.3, 1] as const
const n2 = (i: number) => String(i + 1).padStart(2, '0')

/** Arrow / Home / End keys for a row of tabs. */
function tabKeys(e: KeyboardEvent, i: number, count: number, go: (i: number) => void, vertical = false) {
  const prev = vertical ? 'ArrowUp' : 'ArrowLeft'
  const next = vertical ? 'ArrowDown' : 'ArrowRight'
  let to = -1
  if (e.key === next || (vertical && e.key === 'ArrowRight')) to = (i + 1) % count
  else if (e.key === prev || (vertical && e.key === 'ArrowLeft')) to = (i - 1 + count) % count
  else if (e.key === 'Home') to = 0
  else if (e.key === 'End') to = count - 1
  if (to < 0) return
  e.preventDefault()
  go(to)
  const list = (e.currentTarget as HTMLElement).parentElement?.parentElement
  list?.querySelectorAll<HTMLElement>('[role=tab]')[to]?.focus()
}

/* ------------------------------------------------------------ industries */

export function IndustryExplorer({ index }: { index: string }) {
  const [active, setActive] = useState(0)
  const reduce = useReducedMotion()
  const ind = industries.items[active]
  const related = ind.projects.map((s) => projects.items.find((p) => p.slug === s)).filter((p) => !!p)

  return (
    <section id="industries" aria-labelledby="ind-h" className="relative border-t border-line bg-coal py-28 sm:py-36">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-10">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <Reveal>
              <SectionLabel index={index}>{industries.label}</SectionLabel>
            </Reveal>
            <h2 id="ind-h" className="display t-display mt-6">
              <LineReveal lines={industries.heading} />
            </h2>
          </div>
          <Reveal delay={0.1} className="lg:col-span-4 lg:col-start-9">
            <p className="text-[15px] leading-[1.7] text-fog">{industries.intro}</p>
          </Reveal>
        </div>

        <div className="mt-14 grid gap-8 lg:grid-cols-12 lg:gap-10">
          {/* industry list */}
          <div role="tablist" aria-label="Industries" aria-orientation="vertical" className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-2 lg:col-span-4 lg:mx-0 lg:flex-col lg:gap-0 lg:overflow-visible lg:px-0 lg:pb-0">
            {industries.items.map((x, i) => {
              const on = i === active
              return (
                <div key={x.key} className="shrink-0 lg:border-b lg:border-line">
                  <button
                    type="button"
                    role="tab"
                    id={`ind-tab-${x.key}`}
                    aria-selected={on}
                    aria-controls="ind-panel"
                    tabIndex={on ? 0 : -1}
                    onClick={() => setActive(i)}
                    onPointerEnter={(e) => e.pointerType === 'mouse' && setActive(i)}
                    onKeyDown={(e) => tabKeys(e, i, industries.items.length, setActive, true)}
                    className={`group relative flex w-full items-center gap-4 rounded-full border px-4 py-2.5 text-left transition-colors duration-300 lg:rounded-none lg:border-0 lg:px-0 lg:py-5 ${
                      on ? 'border-orange bg-orange/10 lg:bg-transparent' : 'border-line-strong hover:border-paper/40'
                    }`}
                  >
                    {on && !reduce && (
                      <motion.span layoutId="ind-bar" aria-hidden="true" className="absolute -left-5 top-0 hidden h-full w-[3px] bg-orange lg:block" transition={{ duration: 0.5, ease: EASE }} />
                    )}
                    <span className={`hidden text-[12px] tabular-nums lg:inline ${on ? 'text-amber' : 'text-mute'}`}>{n2(i)}</span>
                    <span
                      className={`whitespace-nowrap text-[14px] font-semibold tracking-[-0.02em] transition-[color,transform] duration-500 lg:text-[clamp(1.35rem,2.1vw,1.85rem)] ${
                        on ? 'text-paper lg:translate-x-1' : 'text-paper/55 group-hover:text-paper/80'
                      }`}
                    >
                      {x.name}
                    </span>
                    <span aria-hidden="true" className={`ml-auto hidden transition-[opacity,transform] duration-300 lg:inline ${on ? 'translate-x-0 text-orange opacity-100' : '-translate-x-2 opacity-0'}`}>
                      →
                    </span>
                  </button>
                </div>
              )
            })}
          </div>

          {/* panel */}
          <div id="ind-panel" role="tabpanel" aria-labelledby={`ind-tab-${ind.key}`} className="lg:col-span-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={ind.key}
                initial={reduce ? false : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? undefined : { opacity: 0, y: -10 }}
                transition={{ duration: 0.45, ease: EASE }}
                className="grid gap-4 md:grid-cols-5"
              >
                {/* what we hear */}
                <div className="rounded-[22px] border border-line bg-ink p-6 md:col-span-2 sm:p-7">
                  <h3 className="label">What we usually hear</h3>
                  <ul className="mt-5 space-y-4">
                    {ind.pains.map((p, k) => (
                      <motion.li
                        key={p}
                        initial={reduce ? false : { opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.5, delay: 0.1 + k * 0.08, ease: EASE }}
                        className="relative pl-5 text-[15px] leading-[1.55] text-paper/85"
                      >
                        <span aria-hidden="true" className="absolute left-0 top-0 text-[1.4rem] leading-none text-orange">“</span>
                        {p}
                      </motion.li>
                    ))}
                  </ul>
                  <div className="mt-7 border-t border-line pt-5">
                    <p className="label">Services involved</p>
                    <ul className="mt-3 flex flex-wrap gap-1.5">
                      {ind.services.map((slug) => {
                        const s = services.items.find((x) => x.slug === slug)
                        return s ? (
                          <li key={slug}>
                            <a href={`/services/#${slug}`} className="inline-block rounded-full border border-line-strong px-3 py-1 text-[12px] text-paper/80 transition-colors hover:border-orange hover:text-paper">
                              {s.title}
                            </a>
                          </li>
                        ) : null
                      })}
                    </ul>
                  </div>
                </div>

                {/* what we would build */}
                <div className="md:col-span-3">
                  <h3 className="label px-1">What we would build</h3>
                  <ol className="mt-4 grid gap-3 sm:grid-cols-2">
                    {ind.builds.map((b, k) => (
                      <motion.li
                        key={b.title}
                        initial={reduce ? false : { opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.15 + k * 0.07, ease: EASE }}
                        className="group rounded-[18px] border border-line bg-ink/60 p-5 transition-colors duration-300 hover:border-orange/60"
                      >
                        <span className="text-[12px] tabular-nums text-amber">{n2(k)}</span>
                        <p className="mt-2 text-[1.05rem] font-semibold tracking-[-0.01em]">{b.title}</p>
                        <p className="mt-1.5 text-[14px] leading-[1.6] text-fog">{b.text}</p>
                      </motion.li>
                    ))}
                  </ol>

                  {related.length > 0 && (
                    <div className="mt-5 flex flex-wrap items-center gap-3">
                      <span className="label mr-1">Our work here</span>
                      {related.map((p) => (
                        <a
                          key={p.slug}
                          href={`/projects/#${p.slug}`}
                          className="group flex items-center gap-3 rounded-full border border-line-strong py-1 pl-1 pr-4 transition-colors hover:border-orange"
                        >
                          {p.shots ? (
                            <img src={p.shots.thumb} alt="" width={160} height={100} loading="lazy" className="h-8 w-12 rounded-full object-cover object-top" />
                          ) : (
                            <span aria-hidden="true" className="grid h-8 w-12 place-items-center rounded-full bg-paper/5 text-[10px] text-mute">
                              soon
                            </span>
                          )}
                          <span className="text-[13px] font-medium">{p.name}</span>
                          <span aria-hidden="true" className="text-mute transition-[color,transform] group-hover:translate-x-0.5 group-hover:text-orange">
                            →
                          </span>
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------ site check */

const allChecks = siteCheck.groups.flatMap((g) => g.items.map((it) => ({ ...it, group: g.name })))

function verdict(score: number, total: number) {
  const r = score / total
  if (score === total) return { title: 'Launch-ready.', text: 'Every box ticked. The next step is usually growth: content, campaigns and new features.' }
  if (r >= 0.75) return { title: 'Nearly there.', text: 'A strong base with a few gaps. Most of these are quick fixes rather than a rebuild.' }
  if (r >= 0.4) return { title: 'Solid start, clear gaps.', text: 'The basics are in place. Fixing the gaps below would make a visible difference to visitors and search.' }
  return { title: 'Worth a proper look.', text: 'Several fundamentals are missing. It may be simpler to plan a fresh build than to patch the current site.' }
}

function Ring({ value, total }: { value: number; total: number }) {
  const reduce = useReducedMotion()
  const R = 54
  const C = 2 * Math.PI * R
  return (
    <div className="relative h-40 w-40 shrink-0">
      <svg viewBox="0 0 128 128" className="h-full w-full -rotate-90" aria-hidden="true">
        <circle cx="64" cy="64" r={R} fill="none" stroke="rgb(255 255 255 / 0.08)" strokeWidth="8" />
        <motion.circle
          cx="64"
          cy="64"
          r={R}
          fill="none"
          stroke="#c9501c"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={C}
          initial={false}
          animate={{ strokeDashoffset: C * (1 - value / total) }}
          transition={reduce ? { duration: 0 } : { duration: 0.8, ease: EASE }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        <div>
          <RollingDigits value={value} className="text-[2.6rem] font-semibold leading-none tracking-[-0.03em]" />
          <p className="mt-1 text-[12px] text-mute">of {total}</p>
        </div>
      </div>
    </div>
  )
}

export function SiteCheck({ index }: { index: string }) {
  const [done, setDone] = useState<Set<string>>(() => new Set())
  const [open, setOpen] = useState<string | null>(null)
  const reduce = useReducedMotion()
  const total = allChecks.length
  const score = done.size
  const v = verdict(score, total)
  const gaps = useMemo(() => allChecks.filter((c) => !done.has(c.id)), [done])

  const toggle = (id: string) =>
    setDone((d) => {
      const n = new Set(d)
      if (n.has(id)) n.delete(id)
      else n.add(id)
      return n
    })

  const send = () => {
    const lines = gaps.map((g) => `- ${g.label} (${g.group})`).join('\n')
    startBrief(`Site check: my current website scores ${score} of ${total}. Missing:\n${lines}\n\nMy current site: `, 'site_check_brief', 'web-development')
  }

  return (
    <section id="site-check" aria-labelledby="sc-h" className="relative border-t border-line bg-ink py-28 sm:py-36">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-10">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <Reveal>
              <SectionLabel index={index}>{siteCheck.label}</SectionLabel>
            </Reveal>
            <h2 id="sc-h" className="display t-display mt-6">
              <LineReveal lines={siteCheck.heading} />
            </h2>
          </div>
          <Reveal delay={0.1} className="lg:col-span-4 lg:col-start-9">
            <p className="text-[15px] leading-[1.7] text-fog">{siteCheck.intro}</p>
          </Reveal>
        </div>

        <div className="mt-14 grid gap-10 lg:grid-cols-12">
          {/* checklist */}
          <div className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:col-span-7">
            {siteCheck.groups.map((g) => {
              const got = g.items.filter((it) => done.has(it.id)).length
              return (
                <fieldset key={g.key} className="min-w-0">
                  <legend className="flex w-full items-baseline justify-between gap-3 border-b border-line pb-3">
                    <span className="text-[1.05rem] font-semibold tracking-[-0.01em]">{g.name}</span>
                    <span className="text-[12px] tabular-nums text-mute">
                      {got}/{g.items.length}
                    </span>
                  </legend>
                  <ul className="mt-1">
                    {g.items.map((it) => {
                      const on = done.has(it.id)
                      const why = open === it.id
                      return (
                        <li key={it.id} className="border-b border-line">
                          <div className="flex items-start gap-3 py-3">
                            <button
                              type="button"
                              role="checkbox"
                              aria-checked={on}
                              onClick={() => toggle(it.id)}
                              className="group flex flex-1 items-start gap-3 text-left"
                            >
                              <span
                                aria-hidden="true"
                                className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md border transition-colors duration-300 ${
                                  on ? 'border-orange bg-orange' : 'border-line-strong group-hover:border-paper/60'
                                }`}
                              >
                                <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none">
                                  <motion.path
                                    d="M3 8.5 L6.5 12 L13 4.5"
                                    stroke="#f5f5f7"
                                    strokeWidth="2.2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    initial={false}
                                    animate={{ pathLength: on ? 1 : 0, opacity: on ? 1 : 0 }}
                                    transition={{ duration: reduce ? 0 : 0.3 }}
                                  />
                                </svg>
                              </span>
                              <span className={`text-[14px] leading-[1.5] transition-colors ${on ? 'text-paper' : 'text-paper/75 group-hover:text-paper'}`}>{it.label}</span>
                            </button>
                            <button
                              type="button"
                              aria-expanded={why}
                              aria-controls={`why-${it.id}`}
                              onClick={() => setOpen(why ? null : it.id)}
                              className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] transition-colors ${why ? 'border-orange text-amber' : 'border-line-strong text-mute hover:text-paper'}`}
                            >
                              Why?
                            </button>
                          </div>
                          <AnimatePresence initial={false}>
                            {why && (
                              <motion.p
                                id={`why-${it.id}`}
                                initial={reduce ? false : { height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={reduce ? undefined : { height: 0, opacity: 0 }}
                                transition={{ duration: 0.3, ease: EASE }}
                                className="overflow-hidden pl-8 text-[13px] leading-[1.6] text-fog"
                              >
                                <span className="block pb-3">{it.why}</span>
                              </motion.p>
                            )}
                          </AnimatePresence>
                        </li>
                      )
                    })}
                  </ul>
                </fieldset>
              )
            })}
          </div>

          {/* result */}
          <div className="lg:col-span-4 lg:col-start-9">
            <div className="rounded-[22px] border border-line-strong bg-coal p-6 sm:p-8 lg:sticky lg:top-28">
              <div className="flex items-center gap-6">
                <Ring value={score} total={total} />
                <div aria-live="polite">
                  <AnimatePresence mode="wait">
                    <motion.p
                      key={v.title}
                      initial={reduce ? false : { opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={reduce ? undefined : { opacity: 0, y: -6 }}
                      transition={{ duration: 0.3 }}
                      className="text-[1.3rem] font-semibold leading-tight tracking-[-0.02em]"
                    >
                      {score === 0 ? 'Start ticking.' : v.title}
                    </motion.p>
                  </AnimatePresence>
                  <p className="mt-1 text-[12px] text-mute">{score === 0 ? 'Nothing is sent anywhere.' : `${gaps.length} gap${gaps.length === 1 ? '' : 's'} left`}</p>
                </div>
              </div>

              {/* per-group bars */}
              <ul className="mt-7 space-y-2.5">
                {siteCheck.groups.map((g) => {
                  const got = g.items.filter((it) => done.has(it.id)).length
                  return (
                    <li key={g.key} className="grid grid-cols-[5rem_1fr_2rem] items-center gap-3 text-[12px]">
                      <span className="text-fog">{g.name}</span>
                      <span className="h-1.5 overflow-hidden rounded-full bg-paper/10">
                        <span className="block h-full origin-left rounded-full bg-orange transition-transform duration-500" style={{ transform: `scaleX(${got / g.items.length})` }} />
                      </span>
                      <span className="text-right tabular-nums text-mute">
                        {got}/{g.items.length}
                      </span>
                    </li>
                  )
                })}
              </ul>

              <p className="mt-7 text-[14px] leading-[1.65] text-fog">{score === 0 ? 'Tick each item your current website already handles. Tap “Why?” to see why it matters.' : v.text}</p>

              <div className="mt-7 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={send}
                  disabled={score === 0}
                  className="rounded-full bg-orange-deep px-5 py-3 text-[14px] font-semibold text-paper transition-colors hover:bg-orange disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Send my gaps with an enquiry →
                </button>
                {score > 0 && (
                  <button type="button" onClick={() => setDone(new Set())} className="rounded-full border border-line-strong px-4 py-3 text-[13px] text-paper/80 hover:border-paper">
                    Reset
                  </button>
                )}
              </div>
              <p className="mt-4 text-[12px] leading-[1.6] text-mute">Your answers stay in this browser until you choose to send them.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------ idea prompt */

const IDEAS = [
  'a booking site for my boutique’s fittings',
  'a CRM to track my law firm’s cases and hearings',
  'online ordering for my juice bar',
  'a launch page for our next collection',
  'a dashboard that replaces our month-end spreadsheets',
  'an app for our field staff to log site visits',
]

/** Types the example ideas into the placeholder, one character at a time. */
function useTypedPlaceholder(active: boolean) {
  const reduce = useReducedMotion()
  const [text, setText] = useState(IDEAS[0])
  useEffect(() => {
    if (!active || reduce) return
    let i = 0
    let n = 0
    let dir = 1
    let t: ReturnType<typeof setTimeout>
    const tick = () => {
      const full = IDEAS[i]
      n += dir
      setText(full.slice(0, n))
      if (dir === 1 && n >= full.length) {
        dir = -1
        t = setTimeout(tick, 1800)
        return
      }
      if (dir === -1 && n <= 0) {
        dir = 1
        i = (i + 1) % IDEAS.length
      }
      t = setTimeout(tick, dir === 1 ? 45 : 18)
    }
    t = setTimeout(tick, 600)
    return () => clearTimeout(t)
  }, [active, reduce])
  return text
}

export function IdeaPrompt({ index }: { index: string }) {
  const [idea, setIdea] = useState('')
  const [focused, setFocused] = useState(false)
  const reduce = useReducedMotion()
  const placeholder = useTypedPlaceholder(!focused && idea === '')
  const MAX = 400

  const send = () => {
    const t = idea.trim()
    if (!t) return
    startBrief(`We want to build ${t.replace(/^we want to build\s*/i, '')}\n\nAbout my business: `, 'idea_prompt_submit')
  }

  return (
    <section id="idea" aria-labelledby="idea-h" className="relative overflow-hidden border-t border-line bg-coal py-28 sm:py-40">
      {/* oversized outline word in the background */}
      <p aria-hidden="true" className="display text-outline pointer-events-none absolute -right-6 bottom-6 select-none whitespace-nowrap text-[clamp(7rem,20vw,19rem)] leading-none opacity-[0.35]">
        BUILD
      </p>
      <div className="relative mx-auto max-w-[1320px] px-5 sm:px-10">
        <Reveal>
          <SectionLabel index={index}>Your idea</SectionLabel>
        </Reveal>
        <h2 id="idea-h" className="display t-display mt-6 max-w-4xl">
          <LineReveal lines={['Tell us what', 'you want to build.']} />
        </h2>

        <Reveal delay={0.1}>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              send()
            }}
            className={`mt-14 max-w-4xl rounded-[28px] border bg-ink p-5 transition-colors duration-500 sm:p-8 ${focused ? 'border-orange/70' : 'border-line-strong'}`}
          >
            <label htmlFor="idea-input" className="flex items-baseline gap-3 text-[clamp(1.25rem,2.4vw,1.9rem)] font-semibold tracking-[-0.025em] text-paper/45">
              We want to build
              <motion.span aria-hidden="true" animate={reduce ? undefined : { opacity: [1, 0, 1] }} transition={{ duration: 1.1, repeat: Infinity }} className="text-orange">
                _
              </motion.span>
            </label>
            <textarea
              id="idea-input"
              rows={2}
              maxLength={MAX}
              value={idea}
              onChange={(e) => setIdea(e.target.value)}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  send()
                }
              }}
              placeholder={placeholder}
              className="mt-2 block w-full resize-none bg-transparent text-[clamp(1.25rem,2.4vw,1.9rem)] font-semibold leading-[1.3] tracking-[-0.025em] text-paper placeholder:text-paper/25 focus:outline-none"
            />
            <div className="mt-6 flex flex-col gap-4 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-[12px] text-mute">
                {idea.length}/{MAX} · Enter to continue · it opens the enquiry form with this filled in
              </p>
              <button
                type="submit"
                disabled={!idea.trim()}
                className="group inline-flex items-center justify-center gap-3 rounded-full bg-orange-deep px-7 py-3.5 text-[14px] font-semibold text-paper transition-colors hover:bg-orange disabled:cursor-not-allowed disabled:opacity-40"
              >
                Continue to enquiry
                <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span>
              </button>
            </div>
          </form>
        </Reveal>

        <Reveal delay={0.15}>
          <div className="mt-8 max-w-4xl">
            <p className="label">Or start from one of these</p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {IDEAS.map((x) => (
                <li key={x}>
                  <button
                    type="button"
                    onClick={() => {
                      setIdea(x)
                      document.getElementById('idea-input')?.focus()
                    }}
                    className={`rounded-full border px-4 py-2 text-[13px] transition-colors duration-300 ${idea === x ? 'border-orange bg-orange/15 text-paper' : 'border-line-strong text-paper/70 hover:border-paper/50 hover:text-paper'}`}
                  >
                    {x}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
