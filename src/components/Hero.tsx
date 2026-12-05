import { useCallback, useRef, type Ref, type RefObject } from 'react'
import { hero } from '../data/siteContent'
import type { RobotAssets } from '../utils/frameLoader'
import type { PointerSample } from '../hooks/useCursorTracking'
import type { RobotControl } from '../hooks/useRobotAnimation'
import { RobotCanvas, type RobotCanvasHandle } from './RobotCanvas'

type Props = {
  robotRef: Ref<RobotCanvasHandle>
  assets: RobotAssets | null
  failed: boolean
  awake: boolean
  pointer: RefObject<PointerSample>
  reducedMotion: RefObject<boolean>
  control: RefObject<RobotControl>
}

const shoulderFade = 'linear-gradient(to bottom, #000 62%, transparent 97%)'

export function Hero({ robotRef, assets, failed, awake, pointer, reducedMotion, control }: Props) {
  const lightRef = useRef<HTMLDivElement>(null)

  // The only light in the scene: a warm key light behind the robot that
  // leans a little toward the visitor, as if the robot turned into it.
  const onAmbient = useCallback((x: number, y: number) => {
    const el = lightRef.current
    if (!el) return
    el.style.setProperty('--kx', `${(x - innerWidth / 2) * 0.06}px`)
    el.style.setProperty('--ky', `${(y - innerHeight / 2) * 0.04}px`)
  }, [])

  const words = hero.headline.split(' ')
  const offsets = words.map((_, i) => words.slice(0, i).join('').length + i)

  return (
    <section
      id="home"
      aria-label="Introduction"
      className={`relative isolate h-[100svh] min-h-[600px] overflow-hidden bg-ink ${awake ? 'is-awake' : ''}`}
    >
      <div
        ref={lightRef}
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[60%] -z-10 h-[100vmin] w-[130vmin] transition-opacity duration-[2000ms]"
        style={{
          opacity: awake ? 1 : 0,
          transform: 'translate(calc(-50% + var(--kx, 0px)), calc(-50% + var(--ky, 0px)))',
          background: 'radial-gradient(closest-side, rgba(201,80,28,0.2), rgba(201,80,28,0.06) 50%, transparent 78%)',
        }}
      />

      {/* headline, set behind the robot */}
      <div className="pointer-events-none absolute inset-x-0 top-[15svh] z-10 px-5 text-center sm:top-[13svh]">
        <h1
          aria-label={hero.headline}
          className="display text-paper text-[clamp(3.6rem,18vw,5.75rem)] sm:text-[clamp(4rem,10.5vw,12.5rem)] sm:portrait:text-[16vw]"
        >
          {words.map((word, w) => (
            <span key={w} className="block whitespace-nowrap sm:inline sm:portrait:block">
              {w > 0 && <span className="hidden sm:inline sm:portrait:hidden">{' '}</span>}
              {word.split('').map((ch, i) => (
                <span
                  key={i}
                  aria-hidden="true"
                  className="letter"
                  style={{ transitionDelay: `${0.35 + (offsets[w] + i) * 0.06}s` }}
                >
                  {ch}
                </span>
              ))}
            </span>
          ))}
        </h1>
      </div>

      {/* the robot */}
      <div className="pointer-events-none absolute bottom-[calc(150px+env(safe-area-inset-bottom))] left-1/2 z-20 w-[max(640px,min(100vw,calc((100svh-60px)*1.6),1320px))] -translate-x-1/2 sm:bottom-0 sm:w-[max(720px,min(100vw,calc((100svh-60px)*1.6),1320px))] sm:portrait:w-[min(135vw,1320px)]">
        {failed ? (
          <img
            src="/assets/robot/robot-reference.webp"
            alt="OneSash retro robot"
            className="block w-full"
            style={{ maskImage: shoulderFade, WebkitMaskImage: shoulderFade }}
          />
        ) : (
          <RobotCanvas
            ref={robotRef}
            assets={assets}
            pointer={pointer}
            reducedMotion={reducedMotion}
            control={control}
            onAmbient={onAmbient}
            className="block w-full"
          />
        )}
      </div>

      {/* lower deck: legibility fade over the shoulders, then the copy */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[32svh] bg-gradient-to-t from-ink via-ink/85 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 z-30 px-5 pb-[max(1.75rem,env(safe-area-inset-bottom))] sm:px-10 sm:pb-10">
        <div className="mx-auto flex max-w-[1320px] flex-col items-center gap-6 text-center md:flex-row md:items-end md:justify-between md:text-left">
          <div className="reveal" style={{ transitionDelay: '1.3s' }}>
            <p className="text-[13px] font-semibold tracking-[0.06em] text-paper sm:text-sm">{hero.subheading}</p>
            <p className="mt-1.5 text-sm text-fog sm:text-[15px]">{hero.tagline}</p>
            <p className="mt-1 text-sm text-fog sm:text-[15px]">{hero.summary}</p>
          </div>
          <div className="reveal" style={{ transitionDelay: '1.5s' }}>
            <a
              href={hero.cta.href}
              data-track="hero_cta_click"
              className="pointer-events-auto inline-flex items-center gap-2.5 border border-paper/30 px-6 py-3.5 text-[13px] font-semibold tracking-[0.06em] text-paper transition-colors duration-300 hover:border-amber hover:text-amber"
            >
              <span aria-hidden="true" className="text-fog">[</span>
              {hero.cta.label}
              <span aria-hidden="true" className="text-fog">]</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
