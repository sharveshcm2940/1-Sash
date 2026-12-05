import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react'
import { caseStudyAnatomy, commitments, projects, services } from '../data/siteContent'
import { PageCta } from '../components/PageHeader'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { BrowserFrame, PhoneFrame, ProjectChapters, ProjectIndex, ProjectMatrix, ShotMarquee, ShotViewer, withShots } from '../components/ProjectShowcase'
import { SectionLabel } from '../components/ui'
import { LineReveal } from '../components/fx'
import type { Crumb } from '../seo/schema'

const EASE = [0.16, 1, 0.3, 1] as const
const n2 = (i: number) => String(i + 1).padStart(2, '0')

/* ---------------------------------------------------------------- hero */

/** Three live sites stacked in depth; they follow the pointer and fan out as you scroll. */
function StackHero({ crumbs, onOpen }: { crumbs: Crumb[]; onOpen: (i: number) => void }) {
  const front = withShots.find((p) => p.slug === 'raaga-boutique') ?? withShots[0]
  const mid = withShots.find((p) => p.slug === 'pulp-smoothies') ?? withShots[1]
  const back = withShots.find((p) => p.slug === 'melanist') ?? withShots[2]
  const ref = useRef<HTMLElement>(null)
  const reduce = useReducedMotion()
  const rx = useSpring(0, { stiffness: 90, damping: 18 })
  const ry = useSpring(0, { stiffness: 90, damping: 18 })
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const fan = useTransform(scrollYProgress, [0, 1], [0, 1])
  const backX = useTransform(fan, [0, 1], [0, -70])
  const frontX = useTransform(fan, [0, 1], [0, 70])
  const frontY = useTransform(fan, [0, 1], [0, 40])

  const onMove = (e: PointerEvent<HTMLElement>) => {
    if (reduce || e.pointerType === 'touch') return
    const r = e.currentTarget.getBoundingClientRect()
    ry.set(((e.clientX - r.left) / r.width - 0.5) * 16)
    rx.set(-((e.clientY - r.top) / r.height - 0.5) * 12)
  }

  return (
    <header ref={ref} onPointerMove={onMove} onPointerLeave={() => (rx.set(0), ry.set(0))} className="relative overflow-hidden bg-ink pb-20 pt-36 sm:pb-24 sm:pt-44">
      <div className="mx-auto grid max-w-[1320px] gap-14 px-5 sm:px-10 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-5">
          <Breadcrumbs crumbs={crumbs} />
          <h1 className="display t-display-xl mt-10">
            <span className="block">Projects.</span>
          </h1>
          <p className="mt-8 text-[1.15rem] font-medium leading-[1.6] text-paper/90">{projects.intro}</p>
          <p className="mt-5 text-[15px] leading-[1.7] text-fog">
            Each case study will follow the same structure, so you can compare like with like.{' '}
            <a href="#anatomy" className="text-paper underline decoration-paper/30 underline-offset-4 hover:decoration-orange">
              See what they will include
            </a>
            .
          </p>
        </div>

        <div aria-hidden="true" className="relative h-[320px] sm:h-[440px] lg:col-span-6 lg:col-start-7" style={{ perspective: 1200 }}>
          <motion.div className="absolute inset-0 [transform-style:preserve-3d]" style={reduce ? undefined : { rotateX: rx, rotateY: ry }}>
            {back && (
              <motion.div
                initial={reduce ? false : { opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1, delay: 0.1, ease: EASE }}
                style={{ x: reduce ? 0 : backX, translateZ: -80 }}
                className="absolute left-[0%] top-[2%] w-[64%] opacity-60"
              >
                <BrowserFrame url={back.href}>
                  <img src={back.shots!.thumb} alt="" width={720} height={450} className="block aspect-[16/10] w-full object-cover object-top" />
                </BrowserFrame>
              </motion.div>
            )}
            {mid && (
              <motion.div
                initial={reduce ? false : { opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1, delay: 0.25, ease: EASE }}
                style={{ translateZ: 0 }}
                className="absolute left-[16%] top-[18%] w-[68%]"
              >
                <BrowserFrame url={mid.href}>
                  <img src={mid.shots!.thumb} alt="" width={720} height={450} fetchPriority="high" className="block aspect-[16/10] w-full object-cover object-top" />
                </BrowserFrame>
              </motion.div>
            )}
            {front && (
              <motion.div
                initial={reduce ? false : { opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1, delay: 0.4, ease: EASE }}
                style={{ x: reduce ? 0 : frontX, y: reduce ? 0 : frontY, translateZ: 90 }}
                className="absolute right-[0%] top-[24%] w-[24%] min-w-[110px]"
              >
                <PhoneFrame src={front.shots!.mobile} alt="" />
              </motion.div>
            )}
          </motion.div>
        </div>
      </div>

      {/* live sites drifting past */}
      <div className="mt-20 sm:mt-24">
        <ShotMarquee onOpen={onOpen} />
      </div>
    </header>
  )
}

/* ------------------------------------------------------------- anatomy */

/**
 * "Anatomy of a case study": a drawn case-study page on the left whose parts
 * light up as you read (or hover) the matching item on the right.
 */
function Anatomy() {
  const [active, setActive] = useState(0)
  const refs = useRef<(HTMLLIElement | null)[]>([])
  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setActive(Number((e.target as HTMLElement).dataset.i))),
      { rootMargin: '-45% 0px -45% 0px' },
    )
    refs.current.forEach((el) => el && io.observe(el))
    return () => io.disconnect()
  }, [])

  const block = (i: number, cls: string, inner: ReactNode) => (
    <div
      className={`relative border transition-[border-color,background-color] duration-500 ${i === active ? 'border-orange bg-orange/10' : 'border-line bg-ink/40'} ${cls}`}
    >
      <span className={`absolute -top-2.5 left-3 bg-coal px-1.5 text-[10px] font-medium tracking-[0.08em] transition-colors ${i === active ? 'text-amber' : 'text-mute'}`}>
        {caseStudyAnatomy[i].title.toUpperCase()}
      </span>
      {inner}
    </div>
  )
  const lines = (n: number, w = ['92%', '78%', '85%', '60%']) => (
    <div className="space-y-2 p-4">
      {Array.from({ length: n }, (_, k) => (
        <span key={k} className="block h-1.5 bg-paper/15" style={{ width: w[k % w.length] }} />
      ))}
    </div>
  )

  return (
    <section id="anatomy" aria-labelledby="anatomy-h" className="scroll-mt-20 border-t border-line bg-ink py-24 sm:py-32">
      <div className="mx-auto grid max-w-[1320px] gap-14 px-5 sm:px-10 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-6">
          <div className="lg:sticky lg:top-28">
            <SectionLabel index="04">What to expect</SectionLabel>
            <h2 id="anatomy-h" className="display t-display mt-6">
              <LineReveal lines={['Anatomy of a', 'case study.']} />
            </h2>
            {/* the drawn case-study page */}
            <div aria-hidden="true" className="rounded-[22px] mt-10 border border-line-strong bg-coal p-5 sm:p-6">
              <div className="flex items-center gap-1.5 border-b border-line pb-3">
                <span className="h-2 w-2 rounded-full bg-paper/20" />
                <span className="h-2 w-2 rounded-full bg-paper/20" />
                <span className="h-2 w-2 rounded-full bg-paper/20" />
              </div>
              <div className="mt-6 grid grid-cols-6 gap-4">
                {block(0, 'col-span-6', lines(2))}
                {block(1, 'col-span-3', lines(3))}
                {block(2, 'col-span-3', lines(3))}
                {block(
                  3,
                  'col-span-4',
                  <div className="grid grid-cols-3 gap-2 p-4">
                    {[0, 1, 2].map((k) => (
                      <span key={k} className="block aspect-[3/4] border border-paper/15" />
                    ))}
                  </div>,
                )}
                {block(
                  4,
                  'col-span-2',
                  <div className="flex flex-wrap gap-1.5 p-4">
                    {[40, 28, 34, 22].map((w, k) => (
                      <span key={k} className="block h-3 border border-paper/20" style={{ width: w }} />
                    ))}
                  </div>,
                )}
                {block(
                  5,
                  'col-span-6',
                  <div className="flex items-end gap-2 p-4">
                    {[30, 42, 38, 55, 64].map((h, k) => (
                      <span key={k} className={`block w-full transition-colors duration-500 ${active === 5 ? 'bg-orange/70' : 'bg-paper/15'}`} style={{ height: h }} />
                    ))}
                  </div>,
                )}
              </div>
            </div>
          </div>
        </div>

        <ol className="lg:col-span-5 lg:col-start-8">
          {caseStudyAnatomy.map((a, i) => (
            <li
              key={a.title}
              data-i={i}
              ref={(el) => {
                refs.current[i] = el
              }}
              onPointerEnter={(e) => e.pointerType === 'mouse' && setActive(i)}
              className={`grid grid-cols-[3rem_1fr] border-t border-line py-10 transition-opacity duration-500 lg:py-16 ${i === active ? 'opacity-100' : 'opacity-100 lg:opacity-45'}`}
            >
              <span className="pt-1 text-sm tabular-nums text-amber">{n2(i)}</span>
              <div>
                <h3 className="text-[1.5rem] font-semibold tracking-[-0.02em]">{a.title}</h3>
                <p className="mt-2 text-[16px] leading-[1.7] text-fog">{a.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

/* ---------------------------------------------------------- commitments */

function Included() {
  const reduce = useReducedMotion()
  return (
    <section aria-labelledby="incl-h" className="border-t border-line bg-coal py-24 sm:py-32">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-10">
        <SectionLabel index="05">Every project</SectionLabel>
        <h2 id="incl-h" className="display t-display-sm mt-6">
          What you can count on.
        </h2>
        <ul className="mt-14 grid border-t border-line sm:grid-cols-2 lg:grid-cols-4">
          {commitments.map((c, i) => (
            <motion.li
              key={c.title}
              initial={reduce ? false : { opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: i * 0.1, ease: EASE }}
              className="group relative overflow-hidden border-b border-line py-10 sm:pr-8 lg:border-b-0 lg:border-r lg:px-8 lg:first:pl-0 lg:last:border-r-0"
            >
              <span className="display text-outline block text-[4.5rem] leading-none transition-colors duration-500 group-hover:text-orange/30">{n2(i)}</span>
              <h3 className="mt-6 text-[1.2rem] font-semibold">{c.title}</h3>
              <p className="mt-2 text-[15px] leading-[1.65] text-fog">{c.text}</p>
            </motion.li>
          ))}
        </ul>
        <p className="mt-10 text-[14px] text-fog">
          Related:{' '}
          {services.items.slice(0, 4).map((s, i) => (
            <span key={s.slug}>
              {i > 0 && ', '}
              <a href={`/services/#${s.slug}`} className="text-paper underline decoration-paper/30 underline-offset-4 hover:decoration-orange">
                {s.title.toLowerCase()}
              </a>
            </span>
          ))}
          .
        </p>
      </div>
    </section>
  )
}

export function ProjectsPage({ crumbs }: { crumbs: Crumb[] }) {
  const [viewer, setViewer] = useState<number | null>(null)
  return (
    <>
      <StackHero crumbs={crumbs} onOpen={setViewer} />
      <ProjectIndex />
      <ProjectChapters onOpen={setViewer} />
      <ProjectMatrix />
      <AnimatePresence>{viewer !== null && <ShotViewer key="viewer" index={viewer} onIndex={setViewer} onClose={() => setViewer(null)} />}</AnimatePresence>
      <Anatomy />
      <Included />
      <PageCta title="Have a similar project in mind?" text="Tell us what you want to build. The enquiry form takes about two minutes." />
    </>
  )
}
