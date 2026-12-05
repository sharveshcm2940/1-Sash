import type { Faq } from '../data/faq'

/**
 * Question/answer list built on <details>: answers are in the HTML for
 * crawlers and screen readers, and open without JavaScript. Opening animates
 * smoothly where the browser supports ::details-content (see globals.css),
 * and instantly elsewhere. The heading level is set by the page.
 */
export function FaqList({ items, headingLevel = 'h3', openFirst = true, numbered = true }: { items: Faq[]; headingLevel?: 'h2' | 'h3'; openFirst?: boolean; numbered?: boolean }) {
  const H = headingLevel
  return (
    <div className="border-b border-line">
      {items.map((f, i) => (
        <details key={f.q} open={openFirst && i === 0} className="faq group/faq relative border-t border-line">
          {/* sweep on hover, orange rule when open */}
          <span aria-hidden="true" className="pointer-events-none absolute inset-0 origin-left scale-x-0 bg-paper/[0.025] transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/faq:scale-x-100" />
          <span aria-hidden="true" className="pointer-events-none absolute -top-px left-0 h-px w-full origin-left scale-x-0 bg-orange transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-open/faq:scale-x-100" />
          <summary className="relative flex cursor-pointer list-none items-start gap-5 py-7 sm:gap-8 sm:py-8 [&::-webkit-details-marker]:hidden">
            {numbered && (
              <span className="w-8 shrink-0 pt-1.5 text-sm tabular-nums text-mute transition-colors group-open/faq:text-amber">{String(i + 1).padStart(2, '0')}</span>
            )}
            <H className="flex-1 text-[1.15rem] font-semibold leading-snug tracking-[-0.02em] text-paper/80 transition-[color,transform] duration-500 group-hover/faq:translate-x-1 group-hover/faq:text-paper group-open/faq:text-paper sm:text-[1.35rem]">
              {f.q}
            </H>
            <span
              aria-hidden="true"
              className="mt-1 grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line-strong text-fog transition-all duration-500 group-hover/faq:border-paper/50 group-open/faq:rotate-45 group-open/faq:border-orange group-open/faq:bg-orange group-open/faq:text-paper"
            >
              +
            </span>
          </summary>
          <div className={`faq-body relative max-w-2xl pb-9 pr-14 ${numbered ? 'pl-[3.25rem] sm:pl-[4rem]' : ''}`}>
            <p className="text-[16px] leading-[1.75] text-fog">{f.a}</p>
            {f.links && (
              <p className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-[14px]">
                {f.links.map((l) => (
                  <a key={l.href} href={l.href} className="border-b border-paper/25 pb-0.5 font-medium text-paper hover:border-orange">
                    {l.label} <span aria-hidden="true">→</span>
                  </a>
                ))}
              </p>
            )}
          </div>
        </details>
      ))}
    </div>
  )
}
