import { useCallback, useEffect, useRef, useState } from 'react'
import { BootScreen } from '../components/BootScreen'
import { Hero } from '../components/Hero'
import { FoundersQuote, HomeIntro, ProcessStrip, ServiceStage } from '../components/HomeSections'
import { WorkList } from '../components/WorkDeck'
import { BeforeAfter } from '../components/WhyItMatters'
import { IdeaPrompt, IndustryExplorer, SiteCheck } from '../components/HomeExtras'
import { Contact } from '../components/Contact'
import { FaqList } from '../components/FaqList'
import { Reveal, SectionLabel } from '../components/ui'
import { LineReveal } from '../components/fx'
import type { RobotCanvasHandle } from '../components/RobotCanvas'
import { faqs } from '../data/faq'
import { loadRobotAssets, type RobotAssets } from '../utils/frameLoader'
import { useCursorTracking, usePrefersReducedMotion } from '../hooks/useCursorTracking'
import type { EyeGeometry, RobotControl } from '../hooks/useRobotAnimation'

type Phase = 'loading' | 'handoff' | 'leaving' | 'done'

/** Minimum time on the boot screen so the wake-up can be seen. Progress is never faked. */
const MIN_BOOT_MS = 1600
const MIN_BOOT_MS_REDUCED = 300
/** The full boot plays once per browser session; later visits wake the robot directly. */
const SEEN_KEY = 'onesash-booted'

export function HomePage({ onAwake }: { onAwake: () => void }) {
  const [assets, setAssets] = useState<RobotAssets | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [progress, setProgress] = useState(0)
  const [phase, setPhase] = useState<Phase>('loading')
  const [target, setTarget] = useState<EyeGeometry | null>(null)
  const [awake, setAwake] = useState(false)

  const robotRef = useRef<RobotCanvasHandle>(null)
  const pointer = useCursorTracking()
  const reducedMotion = usePrefersReducedMotion()
  const control = useRef<RobotControl>({ tracking: false, eyes: false, wakeAt: 0 })

  const wake = useCallback(() => {
    control.current.eyes = true
    control.current.wakeAt = performance.now()
    setAwake(true)
    onAwake()
    setTimeout(() => (control.current.tracking = true), reducedMotion.current ? 0 : 900)
  }, [onAwake, reducedMotion])

  // 1. load the robot (real byte progress) + fonts
  useEffect(() => {
    const ac = new AbortController()
    const started = performance.now()
    let seen = false
    try {
      seen = sessionStorage.getItem(SEEN_KEY) === '1'
      sessionStorage.setItem(SEEN_KEY, '1')
    } catch {
      /* storage unavailable: play the boot */
    }
    if (seen) setPhase('done')
    else document.body.classList.add('is-booting')

    let last = 0
    const onProgress = (f: number) => {
      const v = Math.max(last, Math.min(1, f))
      if (v - last >= 0.01 || v === 1) {
        last = v
        setProgress(v)
      }
    }
    Promise.all([loadRobotAssets(onProgress, ac.signal), document.fonts?.ready.catch(() => undefined)])
      .then(([a]) => {
        setProgress(1)
        setAssets(a)
      })
      .catch((e: Error) => {
        if (e.name === 'AbortError') return
        console.error(e)
        setError(e.message)
      })
      .finally(() => {
        if (ac.signal.aborted) return
        if (seen) return wake()
        const min = reducedMotion.current ? MIN_BOOT_MS_REDUCED : MIN_BOOT_MS
        setTimeout(() => setPhase('handoff'), Math.max(0, min - (performance.now() - started)))
      })
    return () => ac.abort()
  }, [reducedMotion, wake])

  // 2. hand-off: once the canvas has the robot, fly the boot eyes onto it
  useEffect(() => {
    if (phase !== 'handoff') return
    const id = requestAnimationFrame(() => setTarget(robotRef.current?.getEyeGeometry() ?? null))
    return () => cancelAnimationFrame(id)
  }, [phase, assets])

  // 3. eyes are in place: light the robot and reveal the page
  const onEyesArrived = useCallback(() => {
    setPhase('leaving')
    wake()
  }, [wake])

  const onGone = useCallback(() => {
    setPhase('done')
    document.body.classList.remove('is-booting')
  }, [])

  const featured = faqs.filter((f) => f.featured)

  return (
    <>
      {phase !== 'done' && (
        <BootScreen
          progress={progress}
          phase={phase === 'loading' ? 'loading' : phase === 'handoff' ? 'handoff' : 'leaving'}
          target={target}
          error={error}
          onEyesArrived={onEyesArrived}
          onGone={onGone}
        />
      )}
      <Hero robotRef={robotRef} assets={assets} failed={!!error} awake={awake} pointer={pointer} reducedMotion={reducedMotion} control={control} />
      <HomeIntro />
      <WorkList />
      <ServiceStage />
      <IndustryExplorer index="04" />
      <BeforeAfter />
      <SiteCheck index="06" />
      <ProcessStrip />
      <FoundersQuote />

      {/* answers to the questions people actually ask, in plain HTML */}
      <section id="faq" aria-labelledby="faq-heading" className="relative border-t border-line bg-ink py-28 sm:py-40">
        <div className="mx-auto grid max-w-[1320px] gap-14 px-5 sm:px-10 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-28">
              <Reveal>
                <SectionLabel index="09">Questions</SectionLabel>
              </Reveal>
              <h2 id="faq-heading" className="display t-display mt-10">
                <LineReveal lines={['GOOD', 'QUESTIONS.']} />
              </h2>
              <Reveal delay={0.1}>
                <p className="mt-8 max-w-xs text-[15px] leading-[1.7] text-fog">The things people usually ask before starting a project, answered plainly.</p>
                <a href="/faq/" className="group mt-6 inline-flex items-center gap-2 border-b border-paper/30 pb-0.5 text-[14px] font-medium hover:border-orange">
                  All {faqs.length} questions and answers <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span>
                </a>
              </Reveal>
              <Reveal delay={0.2}>
                <div className="mt-10 border-l-2 border-orange pl-6">
                  <p className="text-[1.25rem] font-semibold tracking-[-0.02em]">Not covered here?</p>
                  <p className="mt-2 max-w-xs text-[14px] leading-[1.65] text-fog">Ask it as part of your enquiry and we will answer it directly.</p>
                  <a
                    href="/contact/#enquiry"
                    data-track="faq_cta_click"
                    className="mt-4 inline-flex items-center gap-2 border-b border-orange/60 pb-0.5 text-[14px] font-medium text-amber hover:border-amber"
                  >
                    Ask your question <span aria-hidden="true">→</span>
                  </a>
                </div>
              </Reveal>
            </div>
          </div>
          <div className="lg:col-span-8">
            <FaqList items={featured} headingLevel="h3" />
          </div>
        </div>
      </section>

      <IdeaPrompt index="10" />

      <Contact index="11" />
    </>
  )
}
