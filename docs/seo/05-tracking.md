# Analytics, events and measurement

## Setup
Set in `.env.production` (see `.env.example`) — never commit real values:

| Variable | Purpose |
| --- | --- |
| `VITE_GA4_ID` | Google Analytics 4 measurement ID (`G-…`) |
| `VITE_CLARITY_ID` | Microsoft Clarity project ID (optional — session recordings; consider privacy before enabling) |
| `VITE_GOOGLE_SITE_VERIFICATION` | Search Console HTML-tag verification token |
| `VITE_BING_SITE_VERIFICATION` | Bing Webmaster Tools `msvalidate.01` token |

Verification via DNS record is preferable when you control the domain; then leave the meta tokens empty.

## Consent and privacy
- Analytics code is **not loaded** unless an ID is set **and** the visitor clicks Accept in the consent banner. Declining loads nothing. The choice is stored in `localStorage` (`onesash-consent`).
- Google Consent Mode v2 defaults are set to `denied`, then `analytics_storage` is granted on Accept. Advertising storage stays denied.
- Events contain no personal data — never send email addresses, phone numbers or form text.
- Before enabling, publish a privacy notice describing analytics use, and confirm requirements for your markets (e.g. India's DPDP Act, GDPR for EU visitors).
- Visitors can change their choice at any time on `/privacy/` (Turn analytics off / Allow analytics).

## Events (implemented)
Tracking is declarative: any link or button with `data-track="name"` sends that event; `mailto:` and `tel:` links are tracked automatically. Code: `src/analytics/track.ts`.

| Event | Where | Parameters |
| --- | --- | --- |
| `hero_cta_click` | Hero [ START A PROJECT ] | `page`, `destination` |
| `navbar_contact_click` | Nav "Let's Talk" (desktop and mobile) | `page`, `destination` |
| `nav_click` | Primary navigation links | `page`, `destination` |
| `service_cta_click` | "Discuss your … project" on /services/ | `page`, `service` (slug) |
| `project_cta_click` | "Start a project" at the end of the projects strip | `page`, `destination` |
| `contact_cta_click` | Contact section button, page-end CTAs, footer enquiry link | `page`, `destination` |
| `enquiry_form_start` | First change in the enquiry form (once per page view) | `page` |
| `enquiry_form_validation_error` | Send attempted with problems | `page`, `fields` (field **names** only, e.g. `email,description`) |
| `whatsapp_click` | Form "Send via WhatsApp" (`source: enquiry_form`) or any wa.me link (`source: link`) | `page`, `source` |
| `email_click` | Form "Send via email" (`source: enquiry_form`) or any mailto link | `page`, `source` |
| `enquiry_copy_click` | Form "copy message" | `page` |
| `phone_click` | Any tel: link | `page` |

These record that the visitor **opened** WhatsApp or their email app with a prepared message. They do not and cannot confirm the message was sent or received, so do not report them as leads; count real enquiries from the WhatsApp/email inbox.

No event contains names, email addresses, phone numbers, company names or project text.

**GA4 configuration after launch:** mark `whatsapp_click` and `email_click` (with `source = enquiry_form`) as key events labelled "enquiry opened" — not "lead". Build a funnel exploration: page view → `*_cta_click` → `enquiry_form_start` → `enquiry_form_validation_error` (friction) → `whatsapp_click` / `email_click`.

## Search Console and Bing Webmaster Tools — checklist
1. Verify the domain property (DNS) in Search Console.
2. Submit `https://<domain>/sitemap.xml`.
3. URL-inspect `/`, `/services/`, `/about/` and request indexing.
4. Verify in Bing Webmaster Tools (can import from Search Console); submit the sitemap. Optionally enable IndexNow.
5. Link Search Console to GA4.

## KPIs
**Search:** organic clicks, impressions, average position, CTR (by page and query), indexed pages vs sitemap URLs, organic landing pages, branded vs non-branded query share.
**Business:** key events per organic session, qualified enquiries (tagged manually in your inbox/CRM), referral traffic.
**AEO / GEO** — measure only what can be observed:
- Referral sessions from `chatgpt.com`, `perplexity.ai`, `copilot.microsoft.com`, `gemini.google.com`, `claude.ai` (GA4 → Traffic acquisition → session source). Create a GA4 channel group "AI assistants" with these sources.
- Growth in branded searches ("onesash") in Search Console.
- Manual spot checks: ask a fixed set of questions in each assistant monthly and record whether OneSash is mentioned or cited, with date and screenshot. Treat as qualitative.
Never report AI citations or rankings without this kind of evidence.

## Reporting cadence
Monthly: Search Console performance, top queries and pages, key events, AI referral sessions, new indexed pages, Core Web Vitals report (field data appears once traffic is sufficient).
