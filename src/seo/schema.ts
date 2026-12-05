/**
 * JSON-LD builders. Only schema.org types that describe what is actually on
 * the page; only facts that are confirmed (see `verified` flags in
 * siteContent.ts). No ratings, reviews or invented attributes.
 */
import { contact, founders, services } from '../data/siteContent'
import type { Faq } from '../data/faq'
import type { Post } from '../data/blog'
import { SITE_URL, absoluteUrl, site } from './site'

type Json = Record<string, unknown>

export const ORG_ID = `${SITE_URL}/#organization`
export const WEBSITE_ID = `${SITE_URL}/#website`

export function organization(): Json {
  const sameAs = contact.socials.filter((s) => s.verified && /^https?:/.test(s.href)).map((s) => s.href)
  const points: Json[] = []
  const phones = contact.phones.filter((p) => p.verified)
  if (contact.email.verified || phones.length) {
    // one contact point per verified number; the email goes on the first
    ;(phones.length ? phones : [null]).forEach((p, i) =>
      points.push({
        '@type': 'ContactPoint',
        contactType: 'sales',
        ...(contact.email.verified && i === 0 ? { email: contact.email.value } : {}),
        ...(p ? { telephone: p.value } : {}),
        areaServed: 'IN',
        availableLanguage: ['English'],
      }),
    )
  }
  return {
    '@type': 'Organization',
    '@id': ORG_ID,
    name: site.name,
    ...(site.legalName ? { legalName: site.legalName } : {}),
    url: `${SITE_URL}/`,
    logo: { '@type': 'ImageObject', url: absoluteUrl(site.logoSquare), width: 512, height: 512 },
    image: absoluteUrl(site.ogImage),
    description: site.description,
    slogan: site.tagline,
    knowsAbout: services.items.map((s) => s.title),
    founder: founders.people.map((p) => ({ '@type': 'Person', name: p.name, jobTitle: p.role, ...(p.linkedin ? { sameAs: [p.linkedin] } : {}) })),
    ...(sameAs.length ? { sameAs } : {}),
    ...(points.length ? { contactPoint: points } : {}),
  }
}

export function website(): Json {
  return {
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    url: `${SITE_URL}/`,
    name: site.name,
    description: site.description,
    inLanguage: site.language,
    publisher: { '@id': ORG_ID },
  }
}

export type Crumb = { name: string; path: string }

export function breadcrumbs(list: Crumb[]): Json {
  return {
    '@type': 'BreadcrumbList',
    '@id': `${absoluteUrl(list[list.length - 1].path)}#breadcrumb`,
    itemListElement: list.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: absoluteUrl(c.path) })),
  }
}

export function webPage(o: { path: string; title: string; description: string; type?: string; crumbs?: boolean; extra?: Json }): Json {
  const url = absoluteUrl(o.path)
  return {
    '@type': o.type ?? 'WebPage',
    '@id': `${url}#webpage`,
    url,
    name: o.title,
    description: o.description,
    inLanguage: site.language,
    isPartOf: { '@id': WEBSITE_ID },
    about: { '@id': ORG_ID },
    primaryImageOfPage: { '@type': 'ImageObject', url: absoluteUrl(site.ogImage) },
    ...(o.crumbs ? { breadcrumb: { '@id': `${url}#breadcrumb` } } : {}),
    ...(o.extra ?? {}),
  }
}

export function serviceList(): Json {
  return {
    '@type': 'ItemList',
    '@id': `${absoluteUrl('/services/')}#services`,
    name: 'OneSash services',
    itemListElement: services.items.map((s, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      item: {
        '@type': 'Service',
        '@id': `${absoluteUrl('/services/')}#${s.slug}`,
        name: s.title,
        serviceType: s.title,
        description: s.summary,
        url: `${absoluteUrl('/services/')}#${s.slug}`,
        provider: { '@id': ORG_ID },
      },
    })),
  }
}

export function faqEntities(list: Faq[]): Json[] {
  return list.map((f) => ({
    '@type': 'Question',
    name: f.q,
    acceptedAnswer: { '@type': 'Answer', text: f.a },
  }))
}

export function blogPosting(p: Post): Json {
  const url = absoluteUrl(`/blog/${p.slug}/`)
  const isPerson = p.author && p.author !== site.name
  return {
    '@type': 'BlogPosting',
    '@id': `${url}#article`,
    headline: p.title,
    description: p.description,
    url,
    mainEntityOfPage: { '@id': `${url}#webpage` },
    image: absoluteUrl(site.ogImage),
    articleSection: p.category,
    inLanguage: site.language,
    ...(p.datePublished ? { datePublished: p.datePublished } : {}),
    ...(p.dateModified || p.datePublished ? { dateModified: p.dateModified || p.datePublished } : {}),
    author: isPerson ? { '@type': 'Person', name: p.author } : { '@id': ORG_ID },
    publisher: { '@id': ORG_ID },
  }
}

export function graph(nodes: Json[]): Json {
  return { '@context': 'https://schema.org', '@graph': nodes }
}
