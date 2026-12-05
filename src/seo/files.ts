/**
 * Generators for sitemap.xml, robots.txt and llms.txt. Called by the
 * prerenderer on every build, so they always match the route registry.
 */
import { contact, founders, services } from '../data/siteContent'
import { faqs } from '../data/faq'
import { publishedPosts } from '../data/blog'
import type { Route } from './routes'
import { SITE_URL, absoluteUrl, crawlerPolicy, site } from './site'

const xmlEsc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

export function sitemapXml(routes: Route[], buildDate: string): string {
  const urls = routes
    .filter((r) => r.index)
    .map((r) => {
      const img = r.page === 'home' || r.page === 'about'
        ? `\n    <image:image><image:loc>${absoluteUrl('/assets/robot/robot-reference.webp')}</image:loc></image:image>`
        : ''
      return `  <url>
    <loc>${xmlEsc(absoluteUrl(r.path))}</loc>
    <lastmod>${r.lastmod || buildDate}</lastmod>${r.changefreq ? `\n    <changefreq>${r.changefreq}</changefreq>` : ''}${r.priority != null ? `\n    <priority>${r.priority.toFixed(1)}</priority>` : ''}${img}
  </url>`
    })
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls.join('\n')}
</urlset>
`
}

export function robotsTxt(): string {
  const lines: string[] = [
    '# robots.txt for OneSash — generated at build time from src/seo/site.ts',
    '# Policy: public content is open to search engines and answer engines.',
    `# AI model-training crawlers: ${crawlerPolicy.allowAiTraining ? 'ALLOWED' : 'BLOCKED'} (set VITE_ALLOW_AI_TRAINING to change).`,
    '# See docs/seo/crawler-policy.md for what each agent does.',
    '',
    '# Search and answer engines',
  ]
  for (const c of crawlerPolicy.search) {
    lines.push(`# ${c.owner}`, `User-agent: ${c.agent}`, 'Allow: /', ...crawlerPolicy.disallow.map((d) => `Disallow: ${d}`), '')
  }
  lines.push('# Model-training crawlers')
  for (const c of crawlerPolicy.training) {
    lines.push(`# ${c.owner}`, `User-agent: ${c.agent}`, crawlerPolicy.allowAiTraining ? 'Allow: /' : 'Disallow: /', '')
  }
  lines.push('# Everyone else', 'User-agent: *', 'Allow: /', ...crawlerPolicy.disallow.map((d) => `Disallow: ${d}`), '', `Sitemap: ${SITE_URL}/sitemap.xml`, '')
  return lines.join('\n')
}

/**
 * llms.txt (https://llmstxt.org) — a plain-language map of the site for
 * language-model tools. It is a convention, not a ranking factor, and does
 * not guarantee citations. Only confirmed facts are included.
 */
export function llmsTxt(routes: Route[]): string {
  const page = (p: string) => routes.find((r) => r.path === p && r.index)
  const link = (p: string, label: string, note: string) => (page(p) ? `- [${label}](${absoluteUrl(p)}): ${note}` : null)
  const facts: string[] = [`- Website: ${SITE_URL}/`, `- Founders: ${founders.people.map((p) => p.name).join(' and ')}`]
  if (contact.email.verified) facts.push(`- Email: ${contact.email.value}`)
  const phones = contact.phones.filter((p) => p.verified).map((p) => p.value)
  if (phones.length) facts.push(`- Phone: ${phones.join(', ')}`)
  if (contact.location.verified) facts.push(`- Location: ${contact.location.value}`)
  contact.socials.filter((s) => s.verified).forEach((s) => facts.push(`- ${s.label}: ${s.href}`))

  const posts = publishedPosts()
  return [
    `# ${site.name}`,
    '',
    `> ${site.description}`,
    '',
    `Tagline: "${site.tagline}"`,
    '',
    '## Key facts',
    ...facts,
    '',
    '## Main pages',
    link('/', 'Home', 'introduction to OneSash'),
    link('/about/', 'About', 'what OneSash does, principles and project process'),
    link('/services/', 'Services', 'what each service includes and who it suits'),
    link('/projects/', 'Projects', 'case studies'),
    link('/contact/', 'Contact', 'how to start a project'),
    link('/faq/', 'FAQ', 'answers to common questions'),
    link('/blog/', 'Insights', 'guides on planning and building software'),
    '',
    '## Services',
    ...services.items.map((s) => `- [${s.title}](${absoluteUrl(`/services/#${s.slug}`)}): ${s.summary}`),
    '',
    ...(posts.length ? ['## Articles', ...posts.map((p) => `- [${p.title}](${absoluteUrl(`/blog/${p.slug}/`)}): ${p.description}`), ''] : []),
    '## Frequently asked questions',
    ...faqs.filter((f) => f.featured).map((f) => `- ${f.q} ${f.a}`),
    '',
  ]
    .filter((l): l is string => l !== null)
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
}
