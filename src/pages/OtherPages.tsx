import { contact, enquiry, isChannel, process } from '../data/siteContent'
import { faqs, type Faq } from '../data/faq'
import { publishedPosts, type Block, type Post } from '../data/blog'
import { Contact } from '../components/Contact'
import { EnquiryForm } from '../components/EnquiryForm'
import { ReachCard } from '../components/ReachCard'
import { ArticleSchematic } from '../components/Schematics'
import { FaqList } from '../components/FaqList'
import { PageCta, PageHeader } from '../components/PageHeader'
import { Reveal, SectionLabel } from '../components/ui'
import type { Crumb } from '../seo/schema'

/* -------------------------------------------------------------- contact */
export function ContactPage({ crumbs }: { crumbs: Crumb[] }) {
  const startFaqs = faqs.filter((f) => f.group === 'Working together')
  return (
    <>
      <PageHeader
        crumbs={crumbs}
        title={['CONTACT', 'ONESASH.']}
        intro="Planning a website, app or piece of custom software? Tell us what you want to build and why. We reply to arrange a conversation, then send a written scope and estimate if we are the right fit."
        aside={
          <ReachCard />
        }
      >
        <p className="mt-8 flex flex-wrap gap-x-8 gap-y-3 text-[1.1rem] font-medium">
          <a href="#enquiry" data-track="contact_form_jump" className="border-b border-paper/30 pb-1 hover:border-orange">
            Fill in the project enquiry ↓
          </a>
          {isChannel(contact.whatsapp) && (
            <a href={`https://wa.me/${contact.whatsapp.value.replace(/\D/g, '')}`} target="_blank" rel="noopener" className="border-b border-paper/30 pb-1 hover:border-orange">
              WhatsApp {contact.whatsapp.value}
            </a>
          )}
          {isChannel(contact.email) && (
            <a href={`mailto:${contact.email.value}`} className="border-b border-paper/30 pb-1 hover:border-orange">
              {contact.email.value}
            </a>
          )}
          {contact.phones.filter(isChannel).map((p) => (
            <a key={p.value} href={`tel:${p.value.replace(/[^+\d]/g, '')}`} className="border-b border-paper/30 pb-1 hover:border-orange">
              {p.value}
            </a>
          ))}
        </p>
      </PageHeader>

      <section id="enquiry" aria-labelledby="enquiry-heading" className="scroll-mt-20 bg-ink py-24 sm:py-32">
        <div className="mx-auto grid max-w-[1320px] gap-14 px-5 sm:px-10 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5">
            <Reveal>
              <SectionLabel index="01">Project enquiry</SectionLabel>
              <h2 id="enquiry-heading" className="display mt-8 t-display-sm">
                {enquiry.heading.map((l) => (
                  <span key={l} className="block">
                    {l}
                  </span>
                ))}
              </h2>
              <p className="mt-6 max-w-md text-[16px] leading-[1.7] text-fog">{enquiry.intro}</p>
            </Reveal>
            <Reveal delay={0.1}>
              <p className="label mt-12">Helpful to mention</p>
              <ul className="mt-4">
                {[
                  'Who will use it, and the problem it solves for them.',
                  'Any deadline, budget range or existing systems involved.',
                  'Links to anything that already exists: a current site, designs or documents.',
                ].map((t, i) => (
                  <li key={t} className="grid grid-cols-[3rem_1fr] border-t border-line py-4 text-[15px] text-paper/85">
                    <span className="tabular-nums text-amber">{String(i + 1).padStart(2, '0')}</span>
                    {t}
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <EnquiryForm />
          </div>
        </div>
      </section>

      <section aria-labelledby="after" className="border-t border-line bg-coal py-24 sm:py-32">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-10">
          <SectionLabel index="02">What happens next</SectionLabel>
          <h2 id="after" className="display mt-8 t-display-sm">
            From first message to first release.
          </h2>
          <ol className="mt-14 grid border-t border-line md:grid-cols-2 lg:grid-cols-4">
            {process.map((s, i) => (
              <li key={s.title} className="border-b border-line py-8 md:px-6 lg:border-b-0 lg:border-r lg:first:pl-0 lg:last:border-r-0">
                <span className="text-sm tabular-nums text-amber">{String(i + 1).padStart(2, '0')}</span>
                <h3 className="mt-3 text-[1.35rem] font-semibold tracking-[-0.02em]">{s.title}</h3>
                <p className="mt-2 text-[15px] leading-[1.7] text-fog">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <Contact index="03" ctaHref="#enquiry" />

      <section aria-labelledby="contact-faq" className="border-t border-line bg-ink py-24 sm:py-32">
        <div className="mx-auto grid max-w-[1320px] gap-12 px-5 sm:px-10 lg:grid-cols-12 lg:gap-10">
          <h2 id="contact-faq" className="display t-display-sm lg:col-span-4">
            Working together.
          </h2>
          <div className="lg:col-span-8">
            <FaqList items={startFaqs} headingLevel="h3" />
          </div>
        </div>
      </section>
    </>
  )
}

/* ------------------------------------------------------------------ faq */
export function FaqPage({ crumbs }: { crumbs: Crumb[] }) {
  const groups = [...new Set(faqs.map((f) => f.group))]
  return (
    <>
      <PageHeader
        crumbs={crumbs}
        title={['QUESTIONS', '& ANSWERS.']}
        intro="Straight answers about OneSash: what we build, who it suits, how projects run and how to get started. If your question is not here, ask us directly."
        aside={
          <div className="rounded-[22px] border border-line-strong bg-coal p-6">
            <p className="flex items-end gap-3">
              <span className="display text-outline text-[5.5rem] leading-none">{String(faqs.length).padStart(2, '0')}</span>
              <span className="pb-2 text-[14px] text-fog">answers in {groups.length} topics</span>
            </p>
            <ul className="mt-6 border-t border-line">
              {groups.map((g, i) => (
                <li key={g} className="border-b border-line">
                  <a href={`#topic-${i + 1}`} className="group flex items-baseline justify-between py-3 text-[15px] text-paper/85 hover:text-paper">
                    <span>
                      <span className="mr-3 text-sm tabular-nums text-amber">{String(i + 1).padStart(2, '0')}</span>
                      {g}
                    </span>
                    <span aria-hidden="true" className="text-mute transition-transform group-hover:translate-y-0.5 group-hover:text-orange">
                      ↓
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        }
      />
      <section aria-label="Questions" className="bg-ink py-20 sm:py-28">
        <div className="mx-auto max-w-[1320px] space-y-20 px-5 sm:px-10">
          {groups.map((g, i) => (
            <div key={g} className="grid gap-10 lg:grid-cols-12 lg:gap-10">
              <div className="lg:col-span-4">
                <SectionLabel index={String(i + 1).padStart(2, '0')}>Topic</SectionLabel>
                <h2 id={`topic-${i + 1}`} className="display mt-6 t-display-sm scroll-mt-28">{g}</h2>
              </div>
              <div className="lg:col-span-8">
                <FaqList items={faqs.filter((f: Faq) => f.group === g)} headingLevel="h3" openFirst={false} />
              </div>
            </div>
          ))}
        </div>
      </section>
      <PageCta title="Still have a question?" text="Send it to us. If we can help, we will say so; if we cannot, we will tell you that too." />
    </>
  )
}

/* ----------------------------------------------------------------- blog */
export function BlogIndexPage({ crumbs }: { crumbs: Crumb[] }) {
  const posts = publishedPosts()
  return (
    <>
      <PageHeader
        crumbs={crumbs}
        title={['INSIGHTS.']}
        intro="Practical guides on planning and building websites, web applications, mobile apps and custom software, written for business owners and product teams."
        aside={
          <div className="rounded-[22px] border border-line bg-coal p-6">
            <ArticleSchematic />
          </div>
        }
      />
      <section aria-label="Articles" className="bg-ink py-20 sm:py-28">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-10">
          {posts.length === 0 ? (
            <p className="max-w-xl text-[16px] leading-[1.7] text-fog">
              The first articles are in editorial review and will appear here once published. In the meantime, the{' '}
              <a href="/faq/" className="text-paper underline decoration-paper/30 underline-offset-4">
                FAQ
              </a>{' '}
              answers the most common questions.
            </p>
          ) : (
            <ul className="border-b border-line">
              {posts.map((p) => (
                <li key={p.slug} className="group border-t border-line">
                  <a href={`/blog/${p.slug}/`} className="grid gap-3 py-10 md:grid-cols-[12rem_1fr_auto] md:gap-10">
                    <span className="text-[13px] text-mute">
                      {p.category}
                      <br />
                      {p.datePublished && <time dateTime={p.datePublished}>{formatDate(p.datePublished)}</time>}
                    </span>
                    <div>
                      <h2 className="text-[1.6rem] font-semibold leading-snug tracking-[-0.025em] transition-colors group-hover:text-amber sm:text-[2rem]">{p.title}</h2>
                      <p className="mt-3 max-w-2xl text-[15px] leading-[1.7] text-fog">{p.description}</p>
                    </div>
                    <span className="text-[13px] text-mute">{p.readingMinutes} min read</span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </>
  )
}

const formatDate = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })

function BlockView({ b }: { b: Block }) {
  switch (b.type) {
    case 'p':
      return <p>{b.text}</p>
    case 'h2':
      return <h2 className="!mt-14 text-[1.8rem] font-semibold leading-tight tracking-[-0.03em] text-paper sm:text-[2.2rem]">{b.text}</h2>
    case 'h3':
      return <h3 className="!mt-10 text-[1.35rem] font-semibold text-paper">{b.text}</h3>
    case 'ul':
    case 'ol': {
      const L = b.type
      return (
        <L className={`${b.type === 'ol' ? 'list-decimal' : 'list-disc'} space-y-2 pl-6 marker:text-orange`}>
          {b.items.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </L>
      )
    }
    case 'table':
      return (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] border-collapse text-left text-[15px]">
            <thead>
              <tr>
                {b.head.map((h, i) => (
                  <th key={i} scope="col" className="border-b border-line-strong py-3 pr-4 font-semibold text-paper">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {b.rows.map((r, i) => (
                <tr key={i}>
                  {r.map((c, j) =>
                    j === 0 ? (
                      <th key={j} scope="row" className="border-b border-line py-3 pr-4 font-medium text-paper/90">
                        {c}
                      </th>
                    ) : (
                      <td key={j} className="border-b border-line py-3 pr-4">
                        {c}
                      </td>
                    ),
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )
  }
}

export function BlogPostPage({ post, crumbs }: { post: Post; crumbs: Crumb[] }) {
  return (
    <>
      <article>
        <header className="border-b border-line bg-ink pb-16 pt-36 sm:pt-44">
          <div className="mx-auto max-w-[860px] px-5 sm:px-10">
            <nav aria-label="Breadcrumb">
              <ol className="flex flex-wrap gap-2 text-[13px] text-mute">
                {crumbs.slice(0, -1).map((c) => (
                  <li key={c.path} className="flex gap-2">
                    <a href={c.path} className="hover:text-paper">
                      {c.name}
                    </a>
                    <span aria-hidden="true">/</span>
                  </li>
                ))}
              </ol>
            </nav>
            {post.status !== 'published' && (
              <p className="mt-6 inline-block border border-amber/50 px-3 py-1 text-[12px] font-medium tracking-[0.08em] text-amber">DRAFT — NOT PUBLISHED</p>
            )}
            <h1 className="mt-8 text-[clamp(2.2rem,5vw,3.75rem)] font-semibold leading-[1.05] tracking-[-0.035em]">{post.title}</h1>
            <p className="mt-6 text-[1.2rem] leading-[1.6] text-fog">{post.description}</p>
            <p className="mt-8 flex flex-wrap gap-x-6 gap-y-1 text-[13px] text-mute">
              <span>{post.category}</span>
              <span>By {post.author}</span>
              {post.datePublished && (
                <time dateTime={post.datePublished}>{formatDate(post.datePublished)}</time>
              )}
              <span>{post.readingMinutes} min read</span>
            </p>
          </div>
        </header>
        <div className="bg-ink py-16 sm:py-24">
          <div className="mx-auto max-w-[860px] space-y-6 px-5 text-[17px] leading-[1.8] text-paper/80 sm:px-10">
            {post.body.map((b, i) => (
              <BlockView key={i} b={b} />
            ))}
          </div>
          <aside aria-label="Related" className="mx-auto mt-16 max-w-[860px] px-5 sm:px-10">
            <p className="label">Related</p>
            <ul className="mt-4 border-b border-line">
              {post.related.map((l) => (
                <li key={l.href} className="border-t border-line">
                  <a href={l.href} className="flex justify-between py-4 text-paper hover:text-amber">
                    {l.label} <span aria-hidden="true">→</span>
                  </a>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </article>
      <PageCta />
    </>
  )
}

/* ------------------------------------------------------------------ 404 */
export function NotFoundPage() {
  return (
    <section className="flex min-h-[80vh] items-center bg-ink pt-28">
      <div className="mx-auto w-full max-w-[1320px] px-5 sm:px-10">
        <p className="label">Error 404</p>
        <h1 className="display mt-8 t-display-xl">
          Lost, human?
        </h1>
        <p className="mt-8 max-w-lg text-[17px] leading-[1.7] text-fog">This page does not exist, or it has moved. These might help:</p>
        <ul className="mt-8 flex flex-wrap gap-x-8 gap-y-3 text-[15px]">
          {[
            ['Home', '/'],
            ['Services', '/services/'],
            ['About', '/about/'],
            ['Contact', '/contact/'],
          ].map(([l, h]) => (
            <li key={h}>
              <a href={h} className="border-b border-paper/30 pb-0.5 hover:border-orange">
                {l}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
