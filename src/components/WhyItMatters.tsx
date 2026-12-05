import { useEffect, useRef, useState } from 'react'
import { motion, useInView, useMotionValueEvent, useReducedMotion, useSpring } from 'motion/react'
import { beforeAfter, services } from '../data/siteContent'
import { track } from '../analytics/track'
import { Reveal, SectionLabel } from './ui'
import { LineReveal } from './fx'

const EASE = [0.16, 1, 0.3, 1] as const
const DAYS_PER_YEAR = 250 // working days, stated on the page as an assumption
const HOURS_PER_DAY = 8
const MAX_SQUARES = 300

/** A number that counts smoothly to its new value. */
function CountUp({ value, className }: { value: number; className?: string }) {
  const reduce = useReducedMotion()
  const mv = useSpring(value, { stiffness: 90, damping: 22 })
  const [shown, setShown] = useState(value)
  useEffect(() => {
    if (reduce) setShown(value)
    else mv.set(value)
  }, [value, reduce, mv])
  useMotionValueEvent(mv, 'change', (v) => setShown(v))
  return <span className={className}>{Math.round(shown).toLocaleString('en-IN')}</span>
}

function Slider({ label, value, min, max, step, unit, onChange }: { label: string; value: number; min: number; max: number; step: number; unit: string; onChange: (v: number) => void }) {
  const pct = ((value - min) / (max - min)) * 100
  return (
    <label className="block">
      <span className="flex items-baseline justify-between gap-4">
        <span className="label">{label}</span>
        <span className="text-[1.3rem] font-semibold tabular-nums text-paper">
          {value} <span className="text-[13px] font-normal text-mute">{unit}</span>
        </span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="cost-range mt-4 w-full"
        style={{ ['--pct' as string]: `${pct}%` }}
      />
    </label>
  )
}

/** Writes the visitor's own numbers into the enquiry draft and opens the form. */
function sendNumbers(text: string) {
  const service = services.items.find((x) => x.slug === 'custom-software-development')?.title ?? ''
  let draft: Record<string, string> = {}
  try {
    draft = JSON.parse(sessionStorage.getItem('onesash-enquiry-draft') || '{}')
  } catch {
    /* ignore */
  }
  try {
    sessionStorage.setItem('onesash-enquiry-draft', JSON.stringify({ ...draft, service, description: text }))
  } catch {
    /* ignore */
  }
  track('calculator_send_numbers', { page: location.pathname })
  location.href = '/contact/#enquiry'
}

const inr = (n: number) => '₹' + Math.round(n).toLocaleString('en-IN')

/**
 * "What manual work really costs": the visitor enters their own numbers and
 * sees what they add up to. Pure arithmetic on their inputs — the page makes
 * no claim about how much time OneSash would save; the "what if" share is the
 * visitor's own choice.
 */
function CostCalculator() {
  const [people, setPeople] = useState(3)
  const [hours, setHours] = useState(2)
  const [rate, setRate] = useState(0)
  const [share, setShare] = useState(50)
  const used = useRef(false)
  const use = (fn: (v: number) => void) => (v: number) => {
    if (!used.current) {
      used.current = true
      track('cost_calculator_use', { page: location.pathname })
    }
    fn(v)
  }

  const hoursYear = people * hours * DAYS_PER_YEAR
  const days = Math.round(hoursYear / HOURS_PER_DAY)
  const freedHours = Math.round((hoursYear * share) / 100)
  const freedDays = Math.round(freedHours / HOURS_PER_DAY)
  const cost = hoursYear * rate
  const freedCost = freedHours * rate
  const scale = days > MAX_SQUARES ? MAX_SQUARES / days : 1
  const shownSquares = Math.min(days, MAX_SQUARES)
  const backSquares = Math.round(freedDays * scale)

  const summary = [
    'My numbers from the OneSash calculator:',
    `- ${people} ${people === 1 ? 'person' : 'people'} doing manual admin, about ${hours} hours each per day`,
    `- Roughly ${hoursYear.toLocaleString('en-IN')} hours (${days.toLocaleString('en-IN')} working days) a year`,
    ...(rate > 0 ? [`- At about ${inr(rate)} an hour, that is ${inr(cost)} a year`] : []),
    `- I'd like to see if software could take over around ${share}% of it`,
    '',
    'The work involved: ',
  ].join('\n')

  return (
    <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
      <div className="space-y-9 lg:col-span-5">
        <Slider label="People doing manual admin" value={people} min={1} max={30} step={1} unit={people === 1 ? 'person' : 'people'} onChange={use(setPeople)} />
        <Slider label="Hours each, per day" value={hours} min={0.5} max={6} step={0.5} unit="hours" onChange={use(setHours)} />
        <Slider label="Cost per hour (optional)" value={rate} min={0} max={2000} step={50} unit={rate === 0 ? 'skip' : '₹ / hour'} onChange={use(setRate)} />
        <div className="border-t border-line pt-8">
          <Slider label="What if software took over" value={share} min={0} max={90} step={5} unit="% of it" onChange={use(setShare)} />
          <p className="mt-3 text-[12px] leading-[1.6] text-mute">Your own what-if. The right share depends on the work; we'd tell you honestly after seeing it.</p>
        </div>
        <p className="border-t border-line pt-5 text-[13px] leading-[1.6] text-mute">
          Paperwork, record keeping, chasing customers, copying data between files. Assumes {DAYS_PER_YEAR} working days a year and {HOURS_PER_DAY}-hour days.
        </p>
      </div>

      <div className="lg:col-span-6 lg:col-start-7">
        <div className="rounded-[22px] border border-line-strong bg-ink p-6 sm:p-8">
          <p className="label">Your team spends</p>
          <p className="mt-3 flex flex-wrap items-baseline gap-x-4">
            <CountUp value={hoursYear} className="display text-[clamp(3rem,6vw,5rem)] leading-none text-paper" />
            <span className="text-[1.1rem] text-fog">hours a year on manual work</span>
          </p>
          <p className="mt-2 text-[15px] text-fog">
            ≈ <CountUp value={days} className="font-semibold tabular-nums text-paper" /> full working days
            {rate > 0 && (
              <>
                {' '}· <span className="font-semibold tabular-nums text-paper">₹<CountUp value={cost} /></span> a year
              </>
            )}
          </p>

          <div className="mt-6 grid grid-cols-2 border-y border-line">
            <div className="border-r border-line py-4 pr-4">
              <p className="text-[11px] font-medium tracking-[0.08em] text-amber">TIME BACK AT {share}%</p>
              <p className="mt-1.5 text-[1.6rem] font-semibold leading-none tabular-nums text-paper">
                <CountUp value={freedDays} /> <span className="text-[13px] font-normal text-mute">days / yr</span>
              </p>
              <p className="mt-1 text-[12px] tabular-nums text-mute">{freedHours.toLocaleString('en-IN')} hours</p>
            </div>
            <div className="py-4 pl-4">
              <p className="text-[11px] font-medium tracking-[0.08em] text-amber">{rate > 0 ? 'VALUE OF THAT TIME' : 'PER PERSON'}</p>
              <p className="mt-1.5 text-[1.6rem] font-semibold leading-none tabular-nums text-paper">
                {rate > 0 ? (
                  <>
                    ₹<CountUp value={freedCost} />
                  </>
                ) : (
                  <>
                    <CountUp value={Math.round(freedDays / people)} /> <span className="text-[13px] font-normal text-mute">days / yr</span>
                  </>
                )}
              </p>
              <p className="mt-1 text-[12px] text-mute">{rate > 0 ? 'a year, at your rate' : 'freed for each person'}</p>
            </div>
          </div>

          {/* one square per working day: amber = time back, orange = still manual */}
          <div className="mt-6 grid grid-cols-[repeat(25,minmax(0,1fr))] gap-[3px]" aria-hidden="true">
            {Array.from({ length: MAX_SQUARES }, (_, k) => (
              <span
                key={k}
                className="aspect-square transition-colors duration-300"
                style={{
                  backgroundColor: k < backSquares ? '#ffad33' : k < shownSquares ? '#c9501c' : 'rgb(242 238 230 / 0.07)',
                  transitionDelay: `${Math.min(k, 150) * 3}ms`,
                }}
              />
            ))}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-[12px] text-mute">
            <span className="flex items-center gap-2"><span aria-hidden="true" className="h-2.5 w-2.5 bg-amber" />Time back</span>
            <span className="flex items-center gap-2"><span aria-hidden="true" className="h-2.5 w-2.5 bg-orange" />Still manual</span>
            <span>
              One square = one working day{days > MAX_SQUARES ? ` (scaled: ${MAX_SQUARES} of ${days.toLocaleString('en-IN')})` : ''}
            </span>
          </div>
        </div>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <p className="max-w-xs text-[14px] leading-[1.6] text-fog">Send these numbers with your enquiry and we'll tell you what is realistic.</p>
          <button
            type="button"
            onClick={() => sendNumbers(summary)}
            data-cursor="Send"
            className="rounded-full group inline-flex items-center gap-3 bg-orange-deep px-6 py-3.5 text-[13px] font-semibold tracking-[0.06em] text-paper transition-colors hover:bg-paper hover:text-ink"
          >
            SEND US THESE NUMBERS <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span>
          </button>
        </div>
      </div>
    </div>
  )
}

/** Four cards that flip from the manual way to the OneSash way. */
function FlipCards() {
  const ref = useRef<HTMLDivElement>(null)
  const seen = useInView(ref, { once: true, margin: '0px 0px -20% 0px' })
  const reduce = useReducedMotion()
  const [flipped, setFlipped] = useState<boolean[]>(() => beforeAfter.map(() => false))

  // on first view, turn them over one after another
  useEffect(() => {
    if (!seen) return
    const timers = beforeAfter.map((_, k) => setTimeout(() => setFlipped((f) => f.map((x, j) => (j === k ? true : x))), reduce ? 0 : 500 + k * 350))
    return () => timers.forEach(clearTimeout)
  }, [seen, reduce])

  const toggle = (k: number) => setFlipped((f) => f.map((x, j) => (j === k ? !x : x)))

  return (
    <div ref={ref} className="mt-20 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {beforeAfter.map((r, k) => (
        <button
          key={r.after}
          type="button"
          onClick={() => toggle(k)}
          aria-pressed={flipped[k]}
          aria-label={`${r.before} becomes ${r.after}`}
          data-cursor="Flip"
          className="group h-[220px] text-left [perspective:1000px]"
        >
          <span
            className="relative block h-full w-full transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] [transform-style:preserve-3d]"
            style={{ transform: `rotateY(${flipped[k] ? 180 : 0}deg)` }}
          >
            {/* front: before */}
            <span className="rounded-[22px] absolute inset-0 flex flex-col justify-between border border-line bg-ink p-6 [backface-visibility:hidden]">
              <span className="flex justify-between text-[11px] font-medium tracking-[0.08em] text-mute">
                <span>BEFORE</span>
                <span className="tabular-nums">{String(k + 1).padStart(2, '0')}</span>
              </span>
              <span className="text-[1.2rem] font-semibold leading-snug text-paper/55 line-through decoration-orange/70">{r.before}</span>
            </span>
            {/* back: after */}
            <span className="absolute inset-0 flex flex-col justify-between rounded-[22px] border border-orange/70 bg-orange/10 p-6 [backface-visibility:hidden] [transform:rotateY(180deg)]">
              <span className="flex justify-between text-[11px] font-medium tracking-[0.08em] text-amber">
                <span>WITH ONESASH</span>
                <span className="tabular-nums">{String(k + 1).padStart(2, '0')}</span>
              </span>
              <span>
                <span className="block text-[1.25rem] font-semibold leading-snug text-paper">{r.after}</span>
                {r.how && <span className="mt-2 block text-[13px] leading-[1.5] text-paper/70">{r.how}</span>}
              </span>
            </span>
          </span>
        </button>
      ))}
    </div>
  )
}

export function BeforeAfter() {
  return (
    <section aria-labelledby="ba-h" className="relative border-t border-line bg-coal py-28 sm:py-36">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-10">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Reveal>
              <SectionLabel index="05">Why it matters</SectionLabel>
            </Reveal>
            <h2 id="ba-h" className="display t-display mt-6">
              <LineReveal lines={['What manual work', 'really costs.']} />
            </h2>
          </div>
          <Reveal delay={0.1}>
            <p className="max-w-sm text-[15px] leading-[1.7] text-fog">Move the sliders to match your team. The total is worked out from your numbers only.</p>
          </Reveal>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '0px 0px -10% 0px' }}
          transition={{ duration: 0.9, ease: EASE }}
          className="mt-14"
        >
          <CostCalculator />
        </motion.div>

        <FlipCards />
        <p className="mt-5 text-[13px] text-mute">Tap or click a card to compare.</p>
      </div>
    </section>
  )
}
