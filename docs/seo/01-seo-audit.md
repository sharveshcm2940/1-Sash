# OneSash — SEO audit (before implementation)

Audit date: 2 December 2026 · Scope: the whole repository as it stood before this work.

## Project as found

| Area | Finding |
| --- | --- |
| Framework | React 19 + TypeScript, Vite 8, Tailwind CSS 4, Motion. No router. |
| Rendering | Client-side only. The built `index.html` contained an empty `<div id="root"></div>`; all content appeared only after JavaScript ran. |
| URL structure | One URL (`/`). Sections reached through `#about`, `#services`, `#projects`, `#contact` fragments, which search engines treat as the same page. |
| Titles / descriptions | One static title and description for the entire site. |
| Canonical / robots meta | None. |
| Open Graph / Twitter | None; no share image. |
| Structured data | None. |
| Sitemap / robots.txt | Neither existed (`/robots.txt` and `/sitemap.xml` returned the SPA shell). |
| Headings | One `<h1>` ("HELLO, HUMAN.") that does not describe the business; `<h2>`/`<h3>` used correctly below it. |
| Images | WebP only, no AVIF; logo images had dimensions; robot rendered on `<canvas>` (not indexable, which is fine). Favicon WebP only — no ICO, Apple touch icon or manifest. |
| Internal links | Navigation used `#fragment` links; no links to distinct pages existed. |
| Fonts | Loaded from Google Fonts (third-party, render-blocking stylesheet, privacy implications for EU visitors). |
| Performance | Single 137 KB (gzip) JS bundle for everything; a 2.3 s minimum boot screen on every visit. |
| Analytics | None. No Search Console / Bing verification. |
| Business data | Email, phone, location and social URLs are placeholders. Services are editable drafts not yet confirmed by OneSash. |
| Admin / CMS | None (and none will be added). |
| Languages | English only — hreflang not applicable. |

## Issues by priority

### Critical
1. **No server-rendered content.** Crawlers that do not execute JavaScript (most AI crawlers, social previews) saw an empty page. → *Fixed: static prerendering of every route.*
2. **Single URL for all content.** Services, about and contact could not rank independently. → *Fixed: `/about/`, `/services/`, `/projects/`, `/contact/`, `/faq/`, `/blog/`.*
3. **No sitemap or robots.txt.** → *Fixed: generated on every build.*
4. **No canonical tags.** → *Fixed (requires `VITE_SITE_URL`).*

### High
5. Non-descriptive `<h1>` on the homepage. → *Mitigated: kept the brand headline (design requirement) but added a visible one-line description in the hero; the title tag, about section and inner pages carry the descriptive keywords. Inner pages each have a descriptive `<h1>`.*
6. No structured data. → *Fixed: Organization, WebSite, WebPage/AboutPage/ContactPage/FAQPage/CollectionPage, BreadcrumbList, Service list, BlogPosting.*
7. No Open Graph / Twitter metadata or share image. → *Fixed.*
8. Third-party render-blocking fonts. → *Fixed: self-hosted Inter and JetBrains Mono (Latin subsets), preloaded.*
9. Boot screen delayed content on every visit. → *Mitigated: plays once per browser session, minimum shortened to 1.6 s; boot text excluded from snippets (`data-nosnippet`); content is present in the HTML from the first byte.*

### Medium
10. No FAQ or question-oriented content. → *Fixed: `/faq/`, homepage questions section, per-page FAQs.*
11. No blog architecture. → *Fixed: `/blog/` with draft/published workflow.*
12. Single JS bundle. → *Fixed: per-page code splitting; the robot engine loads only on the homepage.*
13. Missing favicon formats and web manifest. → *Fixed.*
14. Placeholder `href="#"` social links. → *Fixed: unverified profiles are hidden until real URLs are added.*
15. Colour-contrast failures for small grey and orange text. → *Fixed via token adjustments.*

### Low
16. No AVIF variants. → *Added for logos (the robot is a canvas, not an `<img>`).*
17. No caching or security headers. → *Added `public/_headers` (Netlify/Cloudflare format).*
18. No analytics. → *Added consent-gated GA4/Clarity framework (IDs not set).*

## Things deliberately not changed
- The cinematic hero, robot, boot sequence and visual identity.
- The headline "IDEAS, ALIVE." (formerly "HELLO, HUMAN.") stays the homepage `<h1>`.
- No admin dashboard or CMS was added.
