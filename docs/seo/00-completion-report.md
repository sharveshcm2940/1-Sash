# OneSash SEO / AEO / GEO — completion report

Date: 2 December 2026. Nothing here claims the site is indexed, ranking or cited anywhere — it has not been deployed.

## 1. Issues identified
See `01-seo-audit.md`. Headline problems: client-side-only rendering (empty HTML), a single URL using `#` fragments, no metadata beyond one title, no canonical/OG/structured data, no sitemap or robots.txt, third-party render-blocking fonts, a boot screen on every visit, no analytics, placeholder business data.

## 2. Issues fixed
All critical and high items in the audit, plus most medium/low ones (see the audit for each status).

## 3. Files created or modified

**New — SEO core:** `src/seo/site.ts` (config, crawler policy, env), `src/seo/routes.ts` (route registry: titles, descriptions, indexing, sitemap data), `src/seo/meta.ts` (head tags), `src/seo/schema.ts` (JSON-LD builders), `src/seo/files.ts` (sitemap, robots, llms).
**New — rendering:** `src/entry-server.tsx`, `src/pages/registry.tsx`, `scripts/prerender.mjs`, `scripts/validate-seo.mjs`.
**New — pages and content:** `src/pages/HomePage.tsx`, `AboutPage.tsx`, `ServicesPage.tsx`, `OtherPages.tsx` (projects, contact, FAQ, blog index, article, 404), `src/components/PageHeader.tsx`, `FaqList.tsx`, `src/data/faq.ts`, `src/data/blog.ts`.
**New — analytics:** `src/analytics/track.ts`, `src/components/ConsentBanner.tsx`.
**New — assets/config:** `scripts/build-brand-assets.mjs`, `public/assets/og/onesash-og.jpg`, logo PNG/AVIF, favicons, `public/favicon.ico`, `public/site.webmanifest`, `public/fonts/*` (+ licences), `public/_headers`, `public/_redirects`, `.env.example`.
**New — docs:** `docs/seo/00`–`08`.
**Modified:** `index.html` (template markers, icons, font preload, no-JS fallback), `src/main.tsx` (hydration + per-page loading), `src/App.tsx` (layout), `src/data/siteContent.ts` (page URLs, service details, verified flags, process), `Navbar`, `Footer`, `Contact`, `Hero` (one-line description), `About`/`Services`/`Projects` (internal links), `BootScreen` (session-once, `data-nosnippet`, hydration-safe), `fx.tsx` (accessibility, hydration-safe media query), `globals.css` (self-hosted fonts, contrast tokens), `vite.config.ts`, `package.json` scripts.

## 4. Technical SEO
- Every route prerendered to static HTML: full content, headings and links without JavaScript; the app hydrates on top. Content never waits for the robot animation; a `<noscript>` style removes the boot overlay and entrance-animation states.
- URLs: `/`, `/about/`, `/services/` (+ `#service` anchors), `/projects/`, `/contact/`, `/faq/`, `/blog/`, `/blog/<slug>/`, `404.html`. Lowercase, hyphenated, trailing slash.
- Unique title, description, canonical, robots, Open Graph, Twitter card per page from one utility (`renderHead`).
- `sitemap.xml` (with image entries), `robots.txt` and `llms.txt` regenerated on every build from the route registry; noindex/draft pages are excluded automatically.
- Placeholder-only `/projects/` and empty `/blog/` are `noindex, follow` until they have real content; they switch to indexable automatically.
- Breadcrumb navigation visible on inner pages, mirrored in BreadcrumbList.
- No hreflang (single language).

## 5. Keyword strategy
`02-keyword-map.md`: page-level primary/secondary keywords, intent, long-tail/question targets, local pattern (pending location), cannibalisation rules. No invented volumes.

## 6. AEO
- `/faq/` with 9 questions in three groups; homepage "Good questions" section with the 5 featured ones; service and contact pages carry relevant subsets. Built on `<details>`, so answers are in the HTML.
- Pages open with a plain statement of what they cover; service sections answer "what it includes" and "who it suits".
- Two articles answering real questions are drafted (awaiting OneSash review).

## 7. GEO
- One consistent entity description reused in metadata, Organization schema, llms.txt, footer and docs.
- Crawler policy separates search/answer crawlers (allowed) from training crawlers (owner's choice, allowed by default) — `04-crawler-policy.md`.
- `llms.txt` generated with only confirmed facts.
- Content uses definitions, lists and comparison tables (articles), not vague claims.

## 8. Structured data
Every page: Organization (`@id` reused), WebSite, and a WebPage of the right subtype (AboutPage, ContactPage, FAQPage, CollectionPage). Plus BreadcrumbList on inner pages, an ItemList of `Service` on `/services/`, `mainEntity` Questions on `/faq/`, BlogPosting on published articles. No ratings, reviews, LocalBusiness or unconfirmed contact data. Validated locally for syntax and consistency (`npm run validate:seo`); external validation (Rich Results Test, Schema.org Validator) needs the live URL.

## 9. Performance
Self-hosted, preloaded Latin font subsets; inlined CSS; per-page code splitting (inner pages do not download the robot engine); hashed assets under `/_app/` with year-long caching rules; boot plays once per session and its minimum dropped from 2.3 s to 1.6 s; robot frames still load progressively.

Lighthouse 12 on the local production build (simulated throttling — lab data, not field data):

| Page | Device | Performance | Accessibility | Best practices | SEO | LCP | CLS | TBT |
|---|---|---|---|---|---|---|---|---|
| `/` | mobile | 90 | 100 | 100 | 100 | 3.5 s | 0 | 30 ms |
| `/` | desktop | 100 | 100 | 100 | 100 | 0.7 s | 0.01 | 0 ms |
| `/services/` | mobile | 95 | 100 | 100 | 100 | 2.8 s | 0 | 30 ms |
| `/contact/` | mobile | 94 | 100 | 100 | 100 | 3.0 s | 0 | 40 ms |

Mobile LCP is above the 2.5 s target in the lab. Inner pages: the delay is the web font under simulated slow 4G; switching Inter to `font-display: optional` would fix the metric at the cost of a fallback typeface on slow first visits (not done, to protect the brand). Homepage: the deliberate boot sequence (design requirement) holds the headline back on first visit. Field data from real users (Search Console Core Web Vitals) after launch is the number that matters.

## 10. Requires verified company information
- Production domain (`VITE_SITE_URL`).
- Confirmed service list (services and process copy are drafts).
- Email, phone, location — set `verified: true` after confirming.
- Official social profile URLs.
- Registered legal name (`site.legalName`).
- Real projects / case studies (unlocks `/projects/` indexing).
- Article review, author names and publish dates.
- Target markets (confirm `en_IN` locale and India focus).

## 11. External accounts requiring owner authorisation
Google Search Console, Bing Webmaster Tools, Google Analytics 4, Microsoft Clarity (optional), Google Business Profile and Bing Places (only if eligible), LinkedIn company page, GitHub organisation, hosting/DNS (HTTPS, canonical host redirect).

## 12. Recommended next steps
1. Confirm business facts and domain; rebuild; `npm run validate:seo` with no warnings.
2. Deploy (`08-deployment.md`), then Search Console / Bing setup and sitemap submission.
3. Review and publish the two drafted articles.
4. Add the first two real case studies.
5. Publish privacy notice; configure analytics IDs.
6. Monthly reporting per `05-tracking.md`; follow the editorial calendar (`03-content-strategy.md`).

## Status summary

| Status | Items |
|---|---|
| **Implemented and tested** (local production build) | Prerendering, URL structure, metadata, canonical logic, sitemap/robots/llms generation, structured data (local validation), FAQ/AEO content, internal linking, image assets & alt text, self-hosted fonts, code splitting, caching rules file, accessibility fixes, consent-gated analytics code path (no IDs), blog publishing path (tested with a temporarily published post, then reverted), validation script, Lighthouse runs. |
| **Implemented, awaiting deployment** | Canonical/OG URLs on the real domain, `_headers` / `_redirects` behaviour, HTTPS and host redirects, external schema validation, PageSpeed Insights field data. |
| **Requires external account access** | Search Console, Bing Webmaster Tools, GA4, Clarity, GBP, Bing Places, LinkedIn, GitHub. |
| **Requires verified company information** | See section 10. |
| **Recommended for the future** | Dedicated `/services/<slug>/` pages once confirmed and supported by case studies; case-study pages with CreativeWork markup; Person markup for named authors; IndexNow; a privacy-settings link; revisiting `font-display` if field LCP is poor. |
