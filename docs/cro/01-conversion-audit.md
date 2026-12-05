# OneSash — conversion audit (before implementation)

Date: 2 December 2026. Site: static React/Vite build, prerendered pages, no backend (and none will be added).

## CTA inventory as found

| Location | Label | Destination | Problem |
| --- | --- | --- | --- |
| Hero | [ EXPLORE ONESASH ] | `#about` (scroll) | No conversion path from the most-viewed screen. |
| Navbar (desktop + mobile) | Let's Talk | `/contact/` | Lands at the top of a long page, not at an action. |
| Contact section (home + /contact/) | START A PROJECT | `mailto:hello@your-domain.com` | **Broken in production** — placeholder address. Opens a blank email with no structure. |
| /contact/ header | hello@your-domain.com | `mailto:` placeholder | Broken. |
| Footer | email / phone | `mailto:` / `tel:+00…` placeholders | Broken. |
| /services/ per service | Discuss … | `/contact/` | Loses the service context the visitor just chose. |
| Projects strip end | START A PROJECT | `/contact/` | Same as above. |
| Inner page ends | START A PROJECT | `/contact/` | Same as above. |

## Issues

**Critical**
1. Every direct contact route points at placeholder data — a visitor ready to enquire has no working channel.
2. No enquiry form: prospects cannot send structured project details (service, budget, timeline), so the first reply has to ask basic questions.

**High**
3. Hero CTA explores instead of inviting a conversation.
4. No WhatsApp channel — for many markets the lowest-friction route.
5. CTAs drop context (which service, which page).
6. No privacy notice, although analytics and contact handling are mentioned.

**Medium**
7. Contact page asks visitors to write a structured first message by hand ("What to include") instead of giving them a form that does it.
8. "How do I start a project?" FAQ answer doesn't describe the actual route.
9. Projects are placeholders — the evaluation step relies on process transparency until real case studies exist. *(Requires real projects; not fixable in code.)*
10. No testimonials — correct, none exist; must not be invented.

**Low**
11. Analytics event names don't match the requested funnel vocabulary; no form-start or validation-error events.

## Constraints that shape the solution
- Frontend-only: the form cannot store or deliver anything itself. It prepares a message the visitor sends through WhatsApp or their own email app — and the UI must say exactly that, never "sent" or "received".
- The official WhatsApp number and email are not yet confirmed: channels appear only when configured; until then a "copy message" fallback keeps the form useful, and the build warns loudly.
- Design must not change: reuse existing section, type, line and button patterns.
