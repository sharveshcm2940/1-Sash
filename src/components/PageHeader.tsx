import type { ReactNode } from 'react'
import type { Crumb } from '../seo/schema'
import { Breadcrumbs } from './Breadcrumbs'

/**
 * Opening block for inner pages: visible breadcrumb trail (mirrors the
 * BreadcrumbList structured data), the page's single H1 and a plain-language
 * introduction that says exactly what the page covers.
 */
export function PageHeader({
  crumbs,
  title,
  intro,
  children,
  aside,
}: {
  crumbs: Crumb[]
  title: string[]
  intro: string
  children?: ReactNode
  /** optional visual shown beside the heading on wide screens */
  aside?: ReactNode
}) {
  const heading = (
    <h1 className="display t-display-xl mt-10">
      {/* rendered immediately (no entrance animation): this is the page's LCP element */}
      {title.map((l, i) => (
        <span key={i} className={i > 0 ? 'block text-cream/45' : 'block'}>
          {l}
        </span>
      ))}
    </h1>
  )
  const lead = <p className="text-[1.2rem] font-medium leading-[1.55] tracking-[-0.015em] text-paper sm:text-[1.4rem]">{intro}</p>
  return (
    <header className="relative overflow-hidden border-b border-line bg-ink pb-20 pt-36 sm:pb-28 sm:pt-44">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-10">
        <Breadcrumbs crumbs={crumbs} />
        {aside ? (
          <div className="grid gap-14 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              {heading}
              <div className="mt-10 max-w-2xl">
                {lead}
                {children}
              </div>
            </div>
            <div className="lg:col-span-4 lg:col-start-9">{aside}</div>
          </div>
        ) : (
          <>
            {heading}
            <div className="mt-12 grid gap-10 lg:grid-cols-12">
              <div className="lg:col-span-7 lg:col-start-6">
                {lead}
                {children}
              </div>
            </div>
          </>
        )}
      </div>
    </header>
  )
}

/** Closing call to action used at the end of inner pages. */
export function PageCta({
  title = 'Have something in mind?',
  text = 'Tell us what you want to build. The enquiry form takes about two minutes.',
  tone = 'coal',
}: {
  title?: string
  text?: string
  tone?: 'coal' | 'ink'
}) {
  return (
    <section aria-labelledby="page-cta" className={`border-t border-line py-24 sm:py-32 ${tone === 'ink' ? 'bg-ink' : 'bg-coal'}`}>
      <div className="mx-auto flex max-w-[1320px] flex-col gap-10 px-5 sm:px-10 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2 id="page-cta" className="display t-display">
            {title}
          </h2>
          <p className="mt-5 max-w-lg text-[16px] leading-[1.7] text-fog">{text}</p>
        </div>
        <a
          href="/contact/#enquiry"
          data-track="contact_cta_click"
          className="rounded-full group inline-flex shrink-0 items-center gap-4 bg-orange-deep px-9 py-5 text-[14px] font-semibold tracking-[0.06em] text-paper transition-colors hover:bg-paper hover:text-ink"
        >
          START A PROJECT <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span>
        </a>
      </div>
    </section>
  )
}
