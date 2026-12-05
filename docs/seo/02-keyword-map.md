# Keyword strategy and keyword-to-page map

**Status: research framework, not measured data.** No search volumes, difficulty scores or rankings are given, because none were available from a verified source during this work. Validate every keyword in Google Keyword Planner and, after launch, in Google Search Console before investing in it.

**Precondition:** OneSash has not yet confirmed its service list or target markets. The six services on the site are editable drafts (`src/data/siteContent.ts`). Remove any keyword group below whose service OneSash does not actually offer.

## Principles
- One primary keyword per page; secondary keywords support it rather than compete with other pages.
- Keywords go where they read naturally: title, H1, intro, one or two subheadings. No stuffing.
- Location terms only once a real location / service area is confirmed (see `06-local-seo.md`).
- India is a candidate market (`og:locale` is `en_IN`); confirm or change it.

## Page map

| Page | Primary keyword | Secondary | Intent |
| --- | --- | --- | --- |
| `/` | OneSash (brand) · software development company | web and app development company, digital product company | Navigational + commercial |
| `/about/` | about OneSash | technology company, one team design and development | Navigational / informational |
| `/services/` | software development services | web, mobile and custom software development services | Commercial |
| `/services/#web-development` | web development company | website development services, web application development, business website development | Commercial / transactional |
| `/services/#mobile-app-development` | mobile app development company | iOS and Android app development, cross-platform app development | Commercial |
| `/services/#ui-ux-design` | UI/UX design services | product design agency, app interface design, prototyping | Commercial |
| `/services/#custom-software-development` | custom software development | bespoke business software, internal tools development, workflow automation | Commercial |
| `/services/#cloud-devops` | cloud and DevOps services | CI/CD setup, cloud hosting migration, application monitoring | Commercial |
| `/services/#digital-identity` | design system development | digital brand guidelines, brand consistency across platforms | Commercial |
| `/projects/` *(noindex until real case studies)* | OneSash projects · case studies | web development case study, app development portfolio | Commercial investigation |
| `/contact/` | contact OneSash | start a software project, hire a development team | Transactional / navigational |
| `/faq/` | OneSash FAQ | questions about software development projects | Informational |
| `/blog/` | software development insights | web development guides | Informational |

### Long-tail and question queries (target via FAQ and articles, not service sections)
| Query | Target |
| --- | --- |
| what is the difference between a website and a web application | `/blog/website-vs-web-application/` (draft) + FAQ |
| what is custom software development | `/blog/what-is-custom-software-development/` (draft) + FAQ |
| when should a business build custom software | custom-software article |
| how to choose a software development company | planned article #3 (`03-content-strategy.md`) |
| what to prepare before hiring a web developer | website-vs-web-app article + planned article #5 |
| how long does it take to build a web app | planned article #7 |
| cross-platform vs native app | planned article #9 |
| how does a software project start | `/contact/` and FAQ |

### Local variations (only after a location is confirmed)
Pattern: `<service> company in <city>` / `<service> <city>`, e.g. "web development company in <city>". Use a real city only, on the contact page and Organization data, and a dedicated location page only if OneSash genuinely operates there. No doorway pages for nearby cities.

### Competitor terms
Do not target competitor brand names. Instead, track which competitors rank for the primary keywords above (manually or with a licensed tool) to understand content depth, and publish comparison content only where OneSash can give an honest, useful comparison (e.g. "agency vs freelancer vs in-house team").

## Cannibalisation rules
- Service keywords live **only** on `/services/` sections. Articles link to them and target *questions*, not the commercial term.
- The homepage targets the brand and the broad category, not individual services.
- When a service section is split into its own page (`/services/<slug>/`), move its keywords with it, 301 the anchor is not needed (anchors are not separate URLs), and update this table.

## When to split services into dedicated pages
Split a section into `/services/<slug>/` once OneSash has, for that service: a confirmed offering, at least one real case study, and enough specific content (process, deliverables, FAQs) to make a page that is genuinely more useful than the section. Add the route to `src/seo/routes.ts`; sitemap, llms.txt and metadata follow automatically.
