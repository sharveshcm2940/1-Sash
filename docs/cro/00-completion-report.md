# OneSash — lead generation and conversion: completion report

Date: 2 December 2026. Frontend-only throughout: no backend, database, CMS, CRM, admin area, login or new third-party service was added.

## 1. Conversion issues identified
Full audit: `01-conversion-audit.md`. In short: every direct contact route pointed at placeholder data (`hello@your-domain.com`, `tel:+00…`); no enquiry form; no WhatsApp; the hero CTA only scrolled the page; service CTAs lost context; no privacy notice.

## 2. Improvements implemented
- **Project enquiry form** on `/contact/#enquiry`, in the existing two-column section layout and type/line styles (replaces the "What to include in your first message" section; its checklist is kept beside the form).
- **Every CTA now leads to the enquiry flow:**

| CTA | Label | Destination |
|---|---|---|
| Hero | [ START A PROJECT ] (was "Explore OneSash") | `/contact/#enquiry` |
| Navbar (desktop + mobile) | Let's Talk | `/contact/#enquiry` |
| Contact section (home) | START A PROJECT | `/contact/#enquiry` |
| Contact section (/contact/) | START A PROJECT | `#enquiry` |
| /services/ per service | Discuss your [service] project | `/contact/#enquiry-<slug>` — form opens with that service selected |
| Projects strip end | START A PROJECT | `/contact/#enquiry` |
| Inner page closing CTA | START A PROJECT | `/contact/#enquiry` |
| Footer | Send a project enquiry → | `/contact/#enquiry` |
| /contact/ header | Fill in the project enquiry ↓ | `#enquiry` |

  The `#enquiry-<slug>` fragment is not a separate URL, so no duplicate pages are created for search engines.
- **Contact details show only confirmed channels.** Unverified email/phone/location are no longer rendered as links anywhere; the Contact section lists the enquiry form, any confirmed channels and the next step ("A conversation, then a written scope and estimate.").
- **Copy:** hero summary now names the audience ("…for businesses that want one accountable team"); Contact section text says what happens next; services page links to the engagement process; FAQ "How do I start a project?" describes the real route.
- **Privacy notice** at `/privacy/` (in sitemap and footer), describing only what the site actually does, with a control to change the analytics choice. Linked from the form and the consent banner.
- **No testimonials, client names, figures or claims were added.**

## 3. Files
**New:** `src/components/EnquiryForm.tsx`, `src/utils/enquiry.ts`, `src/pages/PrivacyPage.tsx`, `scripts/tests/enquiry.test.ts`, `docs/cro/00–02`.
**Modified:** `src/data/siteContent.ts` (WhatsApp field, `enquiry` config, `isChannel`, hero/contact copy, footer nav), `src/data/faq.ts`, `src/components/Contact.tsx`, `Footer.tsx`, `Hero.tsx` (CTA label/tracking only), `Navbar.tsx` (CTA destination/tracking only), `PageHeader.tsx`, `Projects.tsx`, `ConsentBanner.tsx`, `src/pages/OtherPages.tsx` (contact page), `ServicesPage.tsx`, `registry.tsx`, `src/entry-server.tsx`, `src/seo/routes.ts` (privacy route), `src/analytics/track.ts`, `scripts/prerender.mjs` (channel warning), `docs/seo/05-tracking.md`, `package.json` (`npm test`).
**Not touched:** robot, boot sequence, hero layout, logo, theme tokens, fonts, section layouts, animations.

## 4. Enquiry form
Fields: full name*, business email*, phone with country code (optional, validated if given: must start with + and contain 7–15 digits), company (optional), service* (the six listed services + "Not sure yet / something else"), project details* (20–1500 characters, live counter), estimated budget (optional), expected timeline (optional).
Behaviour: inline errors shown on send and then live as fields are corrected; focus moves to the first problem; a summary is announced to screen readers; buttons disable briefly to prevent double sends; answers are kept in the tab's session storage so nothing is lost when switching to WhatsApp or reloading; every field has a real `<label>`; inputs use 17 px text (no zoom on iOS). After sending, a status panel explains exactly what happened ("Nothing has been sent yet — press Send in WhatsApp") and shows the full message for review/copy. **The site never says an enquiry was sent or received.**

Tested: logic unit tests (`npm test` — validation, message format, URL encoding round-trips, refusal of a missing/malformed number); in the browser: empty submit, invalid email/phone, live correction, draft restore after reload, service preselection from a service CTA, copy flow, WhatsApp and email flows (with temporary test values, intercepted so nothing was opened or sent, then reverted), keyboard order, mobile layout.

## 5. WhatsApp — **awaiting the official number**
Implemented with the official click-to-chat format `https://wa.me/<digits>?text=<encoded message>`, opened in a new tab (falls back to the same tab if pop-ups are blocked), message prefilled in the requested format, visitor reviews and sends. **Currently hidden** because no verified number exists. To enable: in `src/data/siteContent.ts` set `contact.whatsapp = { value: '+<country code> <number>', verified: true }`. The WhatsApp button then appears as the primary action, and WhatsApp links appear in the Contact section, contact header and footer.

## 6. Email — **awaiting the official address**
Implemented: `mailto:` with subject "New Project Enquiry — OneSash", the full message in the body (RFC 6068 encoding, CRLF line breaks). **Currently hidden** (the placeholder address is unverified). To enable: set `contact.email = { value: 'real@address', verified: true }`.

Until at least one channel is confirmed, the form prepares and copies the message, and **every build prints a warning**. Do not launch in that state.

## 7. Contact CTA status
All CTAs work and lead to the enquiry form (table above). No CTA points at placeholder data. `tel:` links appear only once a phone number is verified.

## 8. Client-side analytics
Implemented events: `hero_cta_click`, `navbar_contact_click`, `service_cta_click`, `project_cta_click`, `contact_cta_click`, `enquiry_form_start`, `enquiry_form_validation_error` (field names only), `whatsapp_click`, `email_click`, `enquiry_copy_click`, `phone_click`, `nav_click`. All are consent-gated and send no personal data. They record that WhatsApp/email was *opened*, never that an enquiry was delivered. **Inactive until `VITE_GA4_ID` (and optionally `VITE_CLARITY_ID`) is set.** Details: `docs/seo/05-tracking.md`.

## 9. SEO preservation
`npm run validate:seo`: no errors. Titles, descriptions, canonicals, Open Graph, JSON-LD, robots.txt, llms.txt and internal links unchanged except: `/privacy/` added to the sitemap (6 URLs), contact FAQ answer updated (also in FAQPage markup — consistent with visible text), no placeholder contact data in any markup. The form is in the prerendered HTML. Lighthouse (local production build, simulated mobile, several runs): SEO 100, accessibility 100, best practices 100 on home, contact and privacy; CLS 0; performance home 86–92, contact 87–94, privacy 97 — in line with the previous runs (variance comes from machine load).

## 10. Remaining configuration (requires OneSash)
| Item | Where | Effect |
|---|---|---|
| Official WhatsApp Business number | `contact.whatsapp` | Enables WhatsApp sending and links |
| Official email address | `contact.email` | Enables email sending and links |
| Phone, location, social profiles (optional) | `contact.*` | Shown and added to structured data once verified |
| Budget ranges (currently draft INR ranges) | `enquiry.budgets` | Confirm or replace to match real project sizes and currency |
| Service list | `services.items` | Form options follow it automatically |
| GA4 / Clarity IDs | `.env.production` | Activates consent-gated tracking |
| Privacy notice review | `src/pages/PrivacyPage.tsx` | Add legal entity and enquiry retention practice; legal check for your markets |
| Terms and conditions | — | Not created: they need company-specific legal terms that cannot be written without OneSash |
| Real case studies and testimonials (with permission) | `projects.items` | Strongest remaining trust gap |

Team reply templates for the five conversation stages: `02-message-templates.md`.
