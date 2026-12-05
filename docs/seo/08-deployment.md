# Deployment checklist (SEO-critical)

## Before the first production build
1. Create `.env.production` from `.env.example` and set `VITE_SITE_URL` to the real origin, e.g. `https://www.onesash.com` (choose **one** form: with or without `www`).
2. Confirm contact details and social URLs in `src/data/siteContent.ts` and set `verified: true` for each confirmed field.
3. Review all copy marked DRAFT (services, process, FAQ) with OneSash.
4. `npm run build && npm run validate:seo` — must report "No errors" and no placeholder-domain warning.

## Hosting configuration
The build is static (`dist/`). Any static host works.

| Requirement | Netlify / Cloudflare Pages | Other hosts (Vercel, nginx, S3+CloudFront…) |
| --- | --- | --- |
| Cache + security headers | `dist/_headers` is applied automatically | Recreate the rules in `public/_headers` in the host's config |
| `/about` → `/about/` (301) | Automatic for folder pages | Enable "trailing slash" redirects |
| 404 page | `dist/404.html` used automatically | Configure `404.html` as the error document with HTTP status 404 |
| HTTP → HTTPS (301) | Enable "Force HTTPS" | Configure at the server/CDN |
| www ↔ apex (301 to the canonical host) | Add both domains, set primary | Configure at DNS/CDN |
| Query-string duplicates | Canonical tags handle these; do not create links with parameters | Same |

Do not serve the SPA `index.html` for unknown paths with status 200 (soft 404s); return `404.html` with status 404.

## After deployment
1. Fetch `https://<domain>/robots.txt`, `/sitemap.xml`, `/llms.txt` — check they show the real domain.
2. Validate structured data: paste each live URL into Google's Rich Results Test and the Schema.org Validator (validator.schema.org). Locally, `npm run validate:seo` already checks JSON-LD syntax and consistency.
3. Run PageSpeed Insights on `/`, `/services/`, `/about/` (mobile and desktop).
4. Search Console + Bing Webmaster Tools: verify, submit sitemap, inspect key URLs (see `05-tracking.md`).
5. Check social previews with LinkedIn Post Inspector and the X card preview.

## Publishing a blog post
Edit the post in `src/data/blog.ts`: set `status: 'published'`, `datePublished: 'YYYY-MM-DD'`, and a real `author` if agreed. Rebuild and deploy — the post, blog index, sitemap and llms.txt update together.

## Replacing placeholder projects
Add real projects (with images in `public/assets/projects/`, width/height known) and remove `placeholder: true`. When no placeholders remain, `/projects/` becomes indexable automatically.
