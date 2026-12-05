/**
 * Static prerendering (runs after the client and SSR builds).
 *
 * For every route in src/seo/routes.ts it writes dist/<path>/index.html with
 * the full page content and the complete <head> already in the HTML, so
 * search engines and answer engines read the content without running
 * JavaScript. Then it writes sitemap.xml, robots.txt and llms.txt from the
 * same registry. Drafts and noindex pages never reach the sitemap.
 */
import { readFile, writeFile, mkdir, rm } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { pathToFileURL } from 'node:url'

const DIST = 'dist'
const SSR = 'dist-ssr'

const ssr = await import(pathToFileURL(join(process.cwd(), SSR, 'entry-server.js')).href)
const template = await readFile(join(DIST, 'index.html'), 'utf8')
for (const marker of ['<!--app-head-->', '<!--app-html-->', '<!--app-preload-->']) {
  if (!template.includes(marker)) throw new Error(`index.html is missing ${marker}`)
}

// Homepage only: request the robot's resting pose before any script runs.
const HOME_PRELOAD = [
  '<link rel="preload" as="fetch" href="/assets/robot/layers.json" crossorigin />',
  '<link rel="preload" as="image" href="/assets/robot/eye-left.webp" fetchpriority="high" />',
  '<link rel="preload" as="image" href="/assets/robot/eye-right.webp" fetchpriority="high" />',
].join('\n    ')

// Inline the (single, ~10 KB gzipped) stylesheet: removes a render-blocking
// request so text paints on the first round trip.
let shell = template
for (const m of template.matchAll(/<link rel="stylesheet"[^>]*href="(\/[^"]+\.css)"[^>]*>/g)) {
  const css = await readFile(join(DIST, m[1]), 'utf8')
  shell = shell.replace(m[0], `<style>${css}</style>`)
}

const page = (route) => {
  const { html, head } = ssr.render(route)
  return shell
    .replace('<!--app-head-->', head)
    .replace('<!--app-preload-->', route.page === 'home' ? HOME_PRELOAD : '')
    .replace('<!--app-html-->', html)
}

const routes = ssr.getRoutes({ includeDrafts: false })
const out = []
for (const route of routes) {
  const file = join(DIST, route.path, 'index.html')
  await mkdir(dirname(file), { recursive: true })
  await writeFile(file, page(route))
  out.push(`${route.index ? 'index  ' : 'NOINDEX'} ${route.path}${route.noindexReason ? `  (${route.noindexReason})` : ''}`)
}
await writeFile(join(DIST, '404.html'), page(ssr.notFoundRoute))

const today = new Date().toISOString().slice(0, 10)
await writeFile(join(DIST, 'sitemap.xml'), ssr.sitemapXml(routes, today))
await writeFile(join(DIST, 'robots.txt'), ssr.robotsTxt())
await writeFile(join(DIST, 'llms.txt'), ssr.llmsTxt(routes))
await rm(SSR, { recursive: true, force: true })

console.log('\nPrerendered pages:\n  ' + out.join('\n  '))
console.log(`  404.html\n\nsitemap.xml: ${routes.filter((r) => r.index).length} URLs · robots.txt · llms.txt`)
const ch = ssr.ENQUIRY_CHANNELS
console.log(`enquiry channels: WhatsApp ${ch.whatsapp ? 'on' : 'OFF'} · email ${ch.email ? 'on' : 'OFF'}`)
if (!ch.whatsapp && !ch.email) {
  console.warn(
    '[33mWARNING: no verified WhatsApp number or email in src/data/siteContent.ts — the enquiry form can only copy the message. ' +
      'Set contact.whatsapp / contact.email with verified: true before launch.[0m',
  )
}
if (ssr.SITE_URL_IS_PLACEHOLDER) {
  console.warn(
    '\n\x1b[33mWARNING: VITE_SITE_URL is not set — canonical URLs, sitemap and Open Graph use the placeholder ' +
      `${ssr.SITE_URL}. Set it in .env.production before deploying.\x1b[0m\n`,
  )
}
