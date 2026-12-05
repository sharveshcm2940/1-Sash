/**
 * Post-build SEO checks over dist/. Run: npm run validate:seo
 * Exits non-zero on errors; prints warnings for things to review.
 */
import { readFile, readdir, stat } from 'node:fs/promises'
import { join } from 'node:path'

const DIST = 'dist'
const errors = []
const warns = []
const err = (m) => errors.push(m)
const warn = (m) => warns.push(m)

async function walk(dir) {
  const out = []
  for (const f of await readdir(dir)) {
    const p = join(dir, f)
    if ((await stat(p)).isDirectory()) out.push(...(await walk(p)))
    else out.push(p)
  }
  return out
}
const exists = async (p) => stat(p).then(() => true, () => false)
const attr = (tag, name) => (tag.match(new RegExp(`${name}="([^"]*)"`)) || [])[1]

const files = (await walk(DIST)).filter((f) => f.endsWith('index.html') || f.endsWith('404.html'))
const titles = new Map()
const descs = new Map()
const indexable = []

for (const file of files) {
  const html = await readFile(file, 'utf8')
  const rel = '/' + file.slice(DIST.length + 1).replace(/\\/g, '/').replace(/index\.html$/, '')
  const title = (html.match(/<title>([^<]*)<\/title>/) || [])[1]
  const desc = attr(html.match(/<meta name="description"[^>]*>/)?.[0] || '', 'content')
  const robots = attr(html.match(/<meta name="robots"[^>]*>/)?.[0] || '', 'content') || ''
  const canonical = attr(html.match(/<link rel="canonical"[^>]*>/)?.[0] || '', 'href')
  const noindex = robots.includes('noindex')
  const is404 = file.endsWith('404.html')

  if (!title) err(`${rel}: missing <title>`)
  else {
    if (title.length > 65) warn(`${rel}: title is ${title.length} chars (may truncate)`)
    if (titles.has(title)) err(`${rel}: duplicate title with ${titles.get(title)}`)
    titles.set(title, rel)
  }
  if (!desc) err(`${rel}: missing meta description`)
  else {
    if (desc.length < 70 || desc.length > 165) warn(`${rel}: description is ${desc.length} chars`)
    if (descs.has(desc)) err(`${rel}: duplicate description with ${descs.get(desc)}`)
    descs.set(desc, rel)
  }
  if (!robots) err(`${rel}: missing robots meta`)
  if (!is404) {
    if (!canonical) err(`${rel}: missing canonical`)
    else if (!canonical.endsWith(rel)) err(`${rel}: canonical ${canonical} does not match path`)
  }
  if (!noindex) indexable.push(rel)

  const h1s = (html.match(/<h1[\s>]/g) || []).length
  if (h1s !== 1) err(`${rel}: ${h1s} <h1> elements`)

  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try {
      const data = JSON.parse(m[1])
      const nodes = data['@graph'] || [data]
      for (const n of nodes) if (!n['@type']) err(`${rel}: JSON-LD node without @type`)
      if (JSON.stringify(data).includes('aggregateRating') || JSON.stringify(data).includes('"review"')) err(`${rel}: ratings/reviews in JSON-LD`)
    } catch (e) {
      err(`${rel}: invalid JSON-LD (${e.message})`)
    }
  }
  if (!is404 && !html.includes('application/ld+json')) warn(`${rel}: no structured data`)

  for (const m of html.matchAll(/<img\b[^>]*>/g)) {
    const tag = m[0]
    if (!/\balt="/.test(tag)) err(`${rel}: <img> without alt: ${tag.slice(0, 80)}`)
    const src = attr(tag, 'src')
    if (src?.startsWith('/') && !(await exists(join(DIST, src)))) err(`${rel}: missing image ${src}`)
    if (!attr(tag, 'width') || !attr(tag, 'height')) warn(`${rel}: <img> without width/height: ${src}`)
  }
  for (const m of html.matchAll(/<a\b[^>]*href="(\/[^"#?]*)(#[^"]*)?"/g)) {
    const href = m[1]
    const target = href.endsWith('/') ? join(DIST, href, 'index.html') : join(DIST, href)
    if (!(await exists(target))) err(`${rel}: broken internal link ${href}`)
  }
  if (/href="#"/.test(html)) warn(`${rel}: placeholder href="#" links (social profiles not set)`)
}

// sitemap ↔ pages
const sitemap = await readFile(join(DIST, 'sitemap.xml'), 'utf8')
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname)
for (const l of locs) if (!indexable.includes(l)) err(`sitemap lists ${l}, which is missing or noindex`)
for (const p of indexable) if (!locs.includes(p) && p !== '/404.html') err(`indexable page ${p} missing from sitemap`)
if (!/^<\?xml/.test(sitemap) || !sitemap.includes('</urlset>')) err('sitemap.xml is not well-formed')

const robots = await readFile(join(DIST, 'robots.txt'), 'utf8')
if (!/^Sitemap: https?:\/\/.+\/sitemap\.xml$/m.test(robots)) err('robots.txt has no Sitemap line')
if (/User-agent: \*\s*\nDisallow: \/\s*$/m.test(robots)) err('robots.txt blocks everything')
if (/Disallow: \/(_app|assets|fonts)/.test(robots)) err('robots.txt blocks CSS/JS/images')
if (!(await exists(join(DIST, 'llms.txt')))) warn('no llms.txt')
if (sitemap.includes('YOUR-DOMAIN.com')) warn('VITE_SITE_URL not set: output uses the YOUR-DOMAIN.com placeholder')

console.log(`Checked ${files.length} HTML files · ${indexable.length} indexable · ${locs.length} sitemap URLs`)
warns.forEach((w) => console.log('  warn  ' + w))
errors.forEach((e) => console.log('  ERROR ' + e))
console.log(errors.length ? `\n${errors.length} error(s)` : '\nNo errors.')
process.exit(errors.length ? 1 : 0)
