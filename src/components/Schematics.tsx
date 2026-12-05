import { useRef, type ReactNode } from 'react'
import { motion, useInView, useReducedMotion, useScroll, useTransform } from 'motion/react'

/**
 * Hand-built line schematics — technical drawings of what each thing actually
 * is (a browser layout, a phone, a deploy pipeline…), drawn with the site's
 * hairline stroke and one orange accent. They sketch themselves in when they
 * enter the viewport. No stock art, no generated imagery, no icons.
 */

const INK = 'rgb(242 238 230 / 0.42)' // paper @ 42%
const FAINT = 'rgb(242 238 230 / 0.16)'
const ACCENT = '#c9501c'

type Shape =
  | { k: 'r'; x: number; y: number; w: number; h: number; rx?: number; a?: boolean; f?: boolean; faint?: boolean }
  | { k: 'l'; d: string; a?: boolean; faint?: boolean; dash?: boolean }
  | { k: 'c'; cx: number; cy: number; r: number; a?: boolean; f?: boolean; faint?: boolean }
  | { k: 't'; x: number; y: number; s: string; size?: number; a?: boolean; anchor?: 'start' | 'middle' | 'end' }

function Drawing({ shapes, label, className = '', viewBox = '0 0 320 200' }: { shapes: Shape[]; label: string; className?: string; viewBox?: string }) {
  const ref = useRef<SVGSVGElement>(null)
  const inView = useInView(ref, { once: true, margin: '0px 0px -10% 0px' })
  const reduce = useReducedMotion()
  const play = inView || !!reduce
  const t = (i: number) => (reduce ? { duration: 0 } : { duration: 0.9, delay: 0.05 + i * 0.045, ease: [0.65, 0, 0.35, 1] as const })

  return (
    <svg ref={ref} viewBox={viewBox} role="img" aria-label={label} className={`block h-auto w-full overflow-visible ${className}`} fill="none" strokeWidth={1.25} strokeLinecap="round" strokeLinejoin="round">
      {shapes.map((s, i) => {
        const stroke = s.k !== 't' && 'a' in s && s.a ? ACCENT : 'faint' in s && s.faint ? FAINT : INK
        const common = {
          initial: { pathLength: 0, opacity: 0 },
          animate: play ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0 },
          transition: t(i),
          stroke,
          vectorEffect: 'non-scaling-stroke' as const,
        }
        if (s.k === 'r')
          return <motion.rect key={i} x={s.x} y={s.y} width={s.w} height={s.h} rx={s.rx ?? 3} fill={s.f ? (s.a ? 'rgb(201 80 28 / 0.18)' : 'rgb(242 238 230 / 0.05)') : 'none'} {...common} />
        if (s.k === 'l' && s.dash)
          // dashed lines fade in (pathLength drawing would replace the dash pattern)
          return (
            <motion.path
              key={i}
              d={s.d}
              stroke={stroke}
              strokeDasharray="3 4"
              vectorEffect="non-scaling-stroke"
              initial={{ opacity: 0 }}
              animate={{ opacity: play ? 1 : 0 }}
              transition={t(i)}
            />
          )
        if (s.k === 'l') return <motion.path key={i} d={s.d} {...common} />
        if (s.k === 'c') return <motion.circle key={i} cx={s.cx} cy={s.cy} r={s.r} fill={s.f ? (s.a ? ACCENT : INK) : 'none'} {...common} />
        return (
          <motion.text
            key={i}
            x={s.x}
            y={s.y}
            textAnchor={s.anchor ?? 'start'}
            fontSize={s.size ?? 9}
            fill={s.a ? ACCENT : INK}
            stroke="none"
            fontFamily="Inter, sans-serif"
            letterSpacing="0.06em"
            initial={{ opacity: 0 }}
            animate={{ opacity: play ? 1 : 0 }}
            transition={reduce ? { duration: 0 } : { duration: 0.6, delay: 0.4 + i * 0.03 }}
          >
            {s.s}
          </motion.text>
        )
      })}
    </svg>
  )
}

/* ------------------------------------------------------------- services */

const SERVICE: Record<string, Shape[]> = {
  // a browser window with a page layout
  'web-development': [
    { k: 'r', x: 10, y: 10, w: 300, h: 180, rx: 6 },
    { k: 'l', d: 'M10 34 H310' },
    { k: 'c', cx: 24, cy: 22, r: 3 },
    { k: 'c', cx: 36, cy: 22, r: 3 },
    { k: 'c', cx: 48, cy: 22, r: 3 },
    { k: 'r', x: 76, y: 16, w: 160, h: 12, rx: 6, faint: true },
    { k: 'r', x: 26, y: 50, w: 150, h: 16, a: true, f: true },
    { k: 'l', d: 'M26 78 H160' },
    { k: 'l', d: 'M26 88 H136' },
    { k: 'r', x: 26, y: 100, w: 58, h: 14, rx: 7, a: true },
    { k: 'r', x: 196, y: 48, w: 98, h: 66, faint: true },
    { k: 'l', d: 'M196 114 L230 82 L252 100 L268 88 L294 114', faint: true },
    { k: 'r', x: 26, y: 130, w: 82, h: 46 },
    { k: 'r', x: 119, y: 130, w: 82, h: 46 },
    { k: 'r', x: 212, y: 130, w: 82, h: 46 },
  ],
  // a phone with an app screen, and a second screen behind it
  'mobile-app-development': [
    { k: 'r', x: 168, y: 26, w: 84, h: 160, rx: 14, faint: true },
    { k: 'r', x: 92, y: 8, w: 96, h: 184, rx: 16 },
    { k: 'l', d: 'M126 18 H154' },
    { k: 'r', x: 102, y: 32, w: 76, h: 40, rx: 4, a: true, f: true },
    { k: 'l', d: 'M102 84 H166' },
    { k: 'l', d: 'M102 94 H150' },
    { k: 'r', x: 102, y: 106, w: 34, h: 30, rx: 4 },
    { k: 'r', x: 144, y: 106, w: 34, h: 30, rx: 4 },
    { k: 'r', x: 102, y: 142, w: 76, h: 14, rx: 7 },
    { k: 'l', d: 'M92 170 H188' },
    { k: 'c', cx: 112, cy: 180, r: 3, a: true, f: true },
    { k: 'c', cx: 140, cy: 180, r: 3 },
    { k: 'c', cx: 168, cy: 180, r: 3 },
    { k: 'l', d: 'M180 48 H200', faint: true },
    { k: 'l', d: 'M180 64 H210', faint: true },
  ],
  // wireframe → interface → tested prototype
  'ui-ux-design': [
    { k: 'r', x: 12, y: 46, w: 76, h: 108, rx: 4, faint: true },
    { k: 'l', d: 'M12 46 L88 154 M88 46 L12 154', faint: true },
    { k: 'l', d: 'M96 100 H112', a: true },
    { k: 'l', d: 'M107 95 L112 100 L107 105', a: true },
    { k: 'r', x: 120, y: 46, w: 76, h: 108, rx: 4 },
    { k: 'r', x: 128, y: 56, w: 60, h: 22, rx: 2, f: true },
    { k: 'l', d: 'M128 88 H180' },
    { k: 'l', d: 'M128 98 H166' },
    { k: 'r', x: 128, y: 126, w: 40, h: 14, rx: 7, a: true },
    { k: 'l', d: 'M204 100 H220', a: true },
    { k: 'l', d: 'M215 95 L220 100 L215 105', a: true },
    { k: 'r', x: 228, y: 46, w: 80, h: 108, rx: 4 },
    { k: 'r', x: 236, y: 56, w: 64, h: 22, rx: 2, f: true },
    { k: 'r', x: 236, y: 126, w: 40, h: 14, rx: 7, a: true, f: true },
    { k: 'l', d: 'M262 138 L262 160 L267 155 L272 165 L276 163 L271 153 L278 152 Z' },
    { k: 't', x: 50, y: 172, s: 'WIREFRAME', size: 8, anchor: 'middle' },
    { k: 't', x: 158, y: 172, s: 'INTERFACE', size: 8, anchor: 'middle' },
    { k: 't', x: 268, y: 182, s: 'TESTED', size: 8, anchor: 'middle', a: true },
  ],
  // an internal dashboard: sidebar, KPIs, a trend line
  'custom-software-development': [
    { k: 'r', x: 10, y: 10, w: 300, h: 180, rx: 6 },
    { k: 'l', d: 'M70 10 V190' },
    { k: 'l', d: 'M22 30 H58' },
    { k: 'l', d: 'M22 46 H52', faint: true },
    { k: 'l', d: 'M22 58 H56', faint: true },
    { k: 'l', d: 'M22 70 H48', faint: true },
    { k: 'r', x: 84, y: 24, w: 62, h: 34, rx: 3 },
    { k: 'r', x: 156, y: 24, w: 62, h: 34, rx: 3 },
    { k: 'r', x: 228, y: 24, w: 68, h: 34, rx: 3, a: true },
    { k: 'l', d: 'M84 176 H296', faint: true },
    { k: 'l', d: 'M84 74 V176', faint: true },
    { k: 'l', d: 'M90 160 L124 142 L156 150 L190 118 L224 126 L258 96 L292 82', a: true },
    { k: 'c', cx: 292, cy: 82, r: 3, a: true, f: true },
  ],
  // commit → test → build → deploy, with a monitoring loop back
  'cloud-devops': [
    { k: 'c', cx: 40, cy: 100, r: 14 },
    { k: 'c', cx: 120, cy: 100, r: 14 },
    { k: 'c', cx: 200, cy: 100, r: 14 },
    { k: 'c', cx: 280, cy: 100, r: 14, a: true },
    { k: 'l', d: 'M54 100 H106' },
    { k: 'l', d: 'M134 100 H186' },
    { k: 'l', d: 'M214 100 H266', a: true },
    { k: 'l', d: 'M280 86 C 280 30, 40 30, 40 86', dash: true },
    { k: 'l', d: 'M35 80 L40 86 L45 80', faint: true },
    { k: 'r', x: 252, y: 140, w: 56, h: 14, rx: 2 },
    { k: 'r', x: 252, y: 158, w: 56, h: 14, rx: 2 },
    { k: 'r', x: 252, y: 176, w: 56, h: 14, rx: 2 },
    { k: 'l', d: 'M280 114 V140', faint: true },
    { k: 't', x: 40, y: 134, s: 'COMMIT', size: 8, anchor: 'middle' },
    { k: 't', x: 120, y: 134, s: 'TEST', size: 8, anchor: 'middle' },
    { k: 't', x: 200, y: 134, s: 'BUILD', size: 8, anchor: 'middle' },
    { k: 't', x: 160, y: 26, s: 'MONITOR', size: 8, anchor: 'middle' },
  ],
  // colour, type and components: one system
  'digital-identity': [
    { k: 'r', x: 12, y: 22, w: 46, h: 46, rx: 2, a: true, f: true },
    { k: 'r', x: 64, y: 22, w: 46, h: 46, rx: 2, f: true },
    { k: 'r', x: 116, y: 22, w: 46, h: 46, rx: 2 },
    { k: 't', x: 12, y: 132, s: 'Aa', size: 56 },
    { k: 'l', d: 'M12 150 H160', faint: true },
    { k: 'l', d: 'M12 164 H120', faint: true },
    { k: 'r', x: 186, y: 22, w: 122, h: 78, rx: 4 },
    { k: 'l', d: 'M198 40 H270' },
    { k: 'l', d: 'M198 52 H250', faint: true },
    { k: 'r', x: 198, y: 70, w: 50, h: 16, rx: 8, a: true },
    { k: 'r', x: 186, y: 112, w: 58, h: 70, rx: 4 },
    { k: 'r', x: 250, y: 112, w: 58, h: 70, rx: 4 },
    { k: 'c', cx: 215, cy: 138, r: 12, faint: true },
    { k: 'c', cx: 279, cy: 138, r: 12, a: true },
  ],
}

export function ServiceSchematic({ slug, title, className }: { slug: string; title: string; className?: string }) {
  const shapes = SERVICE[slug]
  if (!shapes) return null
  // keyed by slug so switching services redraws from scratch
  return <Drawing key={slug} shapes={shapes} label={`Schematic: ${title}`} className={className} />
}

/* ------------------------------------------------------------ audiences */

const AUDIENCE: Record<string, Shape[]> = {
  // idea → prototype → product
  founders: [
    { k: 'c', cx: 44, cy: 70, r: 20, faint: true },
    { k: 'l', d: 'M40 62 Q44 54 48 62 Q44 70 44 76', faint: true },
    { k: 'l', d: 'M72 70 H104', a: true },
    { k: 'l', d: 'M99 65 L104 70 L99 75', a: true },
    { k: 'r', x: 114, y: 40, w: 70, h: 60, rx: 4, faint: true },
    { k: 'l', d: 'M114 40 L184 100 M184 40 L114 100', faint: true },
    { k: 'l', d: 'M194 70 H226', a: true },
    { k: 'l', d: 'M221 65 L226 70 L221 75', a: true },
    { k: 'r', x: 236, y: 40, w: 74, h: 60, rx: 4 },
    { k: 'r', x: 244, y: 48, w: 58, h: 14, rx: 2, a: true, f: true },
    { k: 'l', d: 'M244 72 H290' },
    { k: 'l', d: 'M244 82 H276' },
    { k: 't', x: 44, y: 120, s: 'IDEA', size: 8, anchor: 'middle' },
    { k: 't', x: 149, y: 120, s: 'PROTOTYPE', size: 8, anchor: 'middle' },
    { k: 't', x: 273, y: 120, s: 'PRODUCT', size: 8, anchor: 'middle', a: true },
  ],
  // spreadsheet → system
  growing: [
    { k: 'r', x: 12, y: 30, w: 110, h: 80, rx: 2, faint: true },
    { k: 'l', d: 'M12 50 H122 M12 70 H122 M12 90 H122', faint: true },
    { k: 'l', d: 'M48 30 V110 M85 30 V110', faint: true },
    { k: 'l', d: 'M134 70 H178', a: true },
    { k: 'l', d: 'M173 65 L178 70 L173 75', a: true },
    { k: 'r', x: 190, y: 30, w: 120, h: 80, rx: 4 },
    { k: 'l', d: 'M222 30 V110' },
    { k: 'l', d: 'M230 94 L248 80 L264 86 L284 60 L302 54', a: true },
    { k: 'r', x: 230, y: 38, w: 32, h: 12, rx: 2 },
    { k: 'r', x: 268, y: 38, w: 34, h: 12, rx: 2 },
    { k: 't', x: 67, y: 128, s: 'SPREADSHEETS', size: 8, anchor: 'middle' },
    { k: 't', x: 250, y: 128, s: 'ONE SYSTEM', size: 8, anchor: 'middle', a: true },
  ],
  // your team + OneSash, one shared piece of work
  teams: [
    { k: 'c', cx: 126, cy: 70, r: 50 },
    { k: 'c', cx: 194, cy: 70, r: 50, a: true },
    { k: 'l', d: 'M160 34 V106', faint: true, dash: true },
    { k: 't', x: 104, y: 74, s: 'YOUR TEAM', size: 8, anchor: 'middle' },
    { k: 't', x: 216, y: 74, s: 'ONESASH', size: 8, anchor: 'middle', a: true },
    { k: 't', x: 160, y: 136, s: 'SHARED SCOPE', size: 8, anchor: 'middle' },
  ],
}

export function AudienceSchematic({ k, className }: { k: string; className?: string }) {
  const shapes = AUDIENCE[k]
  if (!shapes) return null
  return <Drawing key={k} shapes={shapes} viewBox="0 0 320 140" label="Diagram of the typical starting point" className={className} />
}

/* ------------------------------------------------ project placeholders */

/** A neutral page wireframe for project slots that do not have an image yet. */
export function WireframePlaceholder({ className }: { className?: string }) {
  return <Drawing shapes={SERVICE['web-development']} label="Placeholder wireframe — project image to be added" className={className} />
}

/* ----------------------------------------------------------------- why */

/**
 * Many directions becoming one: five lines enter from the left at different
 * heights and are drawn together into a single orange line as you scroll.
 */
export function ConvergingLines({ className = '' }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 90%', 'end 40%'] })
  const scrolled = useTransform(scrollYProgress, [0, 1], [0.05, 1])
  const full = useTransform(scrollYProgress, () => 1)
  const len = reduce ? full : scrolled
  const ys = [8, 34, 60, 86, 112]
  return (
    <div ref={ref} aria-hidden="true" className={className}>
      <svg viewBox="0 0 1200 120" preserveAspectRatio="none" className="block h-[90px] w-full sm:h-[120px]" fill="none" strokeWidth={1.25}>
        {ys.map((y) => (
          <motion.path
            key={y}
            d={`M0 ${y} C 360 ${y}, 520 60, 760 60`}
            stroke={INK}
            vectorEffect="non-scaling-stroke"
            style={{ pathLength: len }}
          />
        ))}
        <motion.path d="M760 60 H1188" stroke={ACCENT} strokeWidth={2} vectorEffect="non-scaling-stroke" style={{ pathLength: len }} />
        <motion.path d="M1176 52 L1188 60 L1176 68" stroke={ACCENT} strokeWidth={2} vectorEffect="non-scaling-stroke" style={{ opacity: len }} />
      </svg>
    </div>
  )
}

export function Figure({ children, caption, className = '' }: { children: ReactNode; caption?: string; className?: string }) {
  return (
    <figure className={className}>
      {children}
      {caption && <figcaption className="mt-3 text-[12px] tracking-[0.04em] text-mute">{caption}</figcaption>}
    </figure>
  )
}

/* ------------------------------------------------------------- contact */

const NEXT: Shape[] = [
  { k: 'c', cx: 14, cy: 20, r: 6, a: true, f: true },
  { k: 'l', d: 'M24 20 H96', a: true },
  { k: 'c', cx: 106, cy: 20, r: 6 },
  { k: 'l', d: 'M116 20 H188' },
  { k: 'c', cx: 198, cy: 20, r: 6 },
  { k: 'l', d: 'M208 20 H280' },
  { k: 'c', cx: 290, cy: 20, r: 6 },
  { k: 't', x: 14, y: 48, s: 'ENQUIRY', size: 8.5, anchor: 'start', a: true },
  { k: 't', x: 106, y: 48, s: 'CONVERSATION', size: 8.5, anchor: 'middle' },
  { k: 't', x: 198, y: 48, s: 'SCOPE', size: 8.5, anchor: 'middle' },
  { k: 't', x: 300, y: 48, s: 'BUILD', size: 8.5, anchor: 'end' },
]

/** Enquiry → conversation → scope → build: what happens after "Start a project". */
export function NextSteps({ className }: { className?: string }) {
  return <Drawing shapes={NEXT} viewBox="0 0 304 56" label="What happens next: enquiry, conversation, scope, build" className={className} />
}

/* ---------------------------------------------------------------- blog */

const ARTICLE: Shape[] = [
  { k: 'r', x: 60, y: 10, w: 200, h: 180, rx: 4 },
  { k: 'l', d: 'M80 34 H200', a: true },
  { k: 'l', d: 'M80 46 H170', a: true },
  { k: 'l', d: 'M80 66 H240', faint: true },
  { k: 'l', d: 'M80 76 H232', faint: true },
  { k: 'l', d: 'M80 86 H220', faint: true },
  { k: 'r', x: 80, y: 100, w: 160, h: 44, rx: 2 },
  { k: 'l', d: 'M80 100 H240 M80 114 H240 M80 129 H240', faint: true },
  { k: 'l', d: 'M133 100 V144 M186 100 V144', faint: true },
  { k: 'l', d: 'M80 160 H236', faint: true },
  { k: 'l', d: 'M80 170 H210', faint: true },
  { k: 'r', x: 12, y: 40, w: 36, h: 46, rx: 2, faint: true },
  { k: 'r', x: 272, y: 112, w: 36, h: 46, rx: 2, faint: true },
]

/** A drawn article page: headline, body copy and a comparison table. */
export function ArticleSchematic({ className }: { className?: string }) {
  return <Drawing shapes={ARTICLE} label="Drawing of an article page" className={className} />
}

/* ------------------------------------------------- before / after (home) */

const MANUAL: Shape[] = [
  // stacked paper
  { k: 'r', x: 22, y: 34, w: 74, h: 96, rx: 2, faint: true },
  { k: 'r', x: 16, y: 40, w: 74, h: 96, rx: 2, faint: true },
  { k: 'r', x: 10, y: 46, w: 74, h: 96, rx: 2 },
  { k: 'l', d: 'M20 62 H70 M20 74 H64 M20 86 H72 M20 98 H58 M20 110 H66', faint: true },
  // spreadsheet
  { k: 'r', x: 108, y: 30, w: 112, h: 84, rx: 2 },
  { k: 'l', d: 'M108 51 H220 M108 72 H220 M108 93 H220', faint: true },
  { k: 'l', d: 'M145 30 V114 M183 30 V114', faint: true },
  // sticky notes
  { k: 'r', x: 236, y: 26, w: 34, h: 34, rx: 1, a: true },
  { k: 'r', x: 274, y: 40, w: 34, h: 34, rx: 1, a: true },
  { k: 'r', x: 244, y: 78, w: 34, h: 34, rx: 1, a: true },
  { k: 'l', d: 'M242 38 H262 M280 52 H300 M250 90 H270', faint: true },
  // tangled hand-offs
  { k: 'l', d: 'M84 160 C 120 130, 140 190, 180 150 S 240 120, 290 170', dash: true },
  { k: 't', x: 47, y: 166, s: 'PAPERWORK', size: 8, anchor: 'middle' },
  { k: 't', x: 164, y: 132, s: 'SPREADSHEETS', size: 8, anchor: 'middle' },
  { k: 't', x: 272, y: 132, s: 'REMINDERS', size: 8, anchor: 'middle' },
]

const SYSTEM: Shape[] = [
  ...SERVICE['custom-software-development'],
  { k: 't', x: 115, y: 50, s: 'RECORDS', size: 7.5, anchor: 'middle' },
  { k: 't', x: 187, y: 50, s: 'CUSTOMERS', size: 7.5, anchor: 'middle' },
  { k: 't', x: 262, y: 50, s: 'TASKS', size: 7.5, anchor: 'middle', a: true },
]

export function ManualWorkSchematic({ className }: { className?: string }) {
  return <Drawing shapes={MANUAL} label="Before: paperwork, spreadsheets and sticky-note reminders" className={className} />
}
export function OneSystemSchematic({ className }: { className?: string }) {
  return <Drawing shapes={SYSTEM} label="After: records, customers and tasks in one system" className={className} />
}
