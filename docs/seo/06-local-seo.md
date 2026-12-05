# Local SEO

**Status: blocked on confirmed business information.** OneSash's address, service area, phone number and operating hours are not confirmed, so no local pages, LocalBusiness markup or location keywords have been added. Nothing below should be implemented with assumed data.

## Information needed from OneSash
- Registered business name (exactly as it should appear everywhere).
- Whether there is a physical office customers can visit, or a service area only.
- Full address (if public), phone number, email, opening hours.
- Cities / regions / countries actually served.

## Once confirmed — implementation
1. Fill `contact.email/phone/location` in `src/data/siteContent.ts` and set `verified: true`. Organization structured data, llms.txt and the footer update automatically.
2. If there is a staffed public office: add a `ProfessionalService` (a LocalBusiness subtype) node with `address`, `telephone`, `openingHoursSpecification` and `areaServed` in `src/seo/schema.ts`, and show the same NAP text on `/contact/`.
3. If service-area only: add `areaServed` to Organization; do not publish an address.
4. A dedicated location page only for a place where OneSash genuinely operates and can say something specific. **No near-duplicate "web development in <city>" doorway pages.**
5. Keep name, address and phone identical (character for character) across the site, Google Business Profile, Bing Places, LinkedIn and directories.

## Google Business Profile checklist (requires owner authorisation — do not create or claim on OneSash's behalf)
- [ ] Eligibility: GBP requires in-person contact with customers (office or service area). Online-only businesses are not eligible.
- [ ] Business name: exactly the real name, no keywords added.
- [ ] Primary category: the closest genuine match (e.g. "Software company" or "Website designer"); add secondary categories only if accurate.
- [ ] Description (750 characters max): what OneSash builds, for whom, how — same facts as the website.
- [ ] Services: list only confirmed services, matching `/services/`.
- [ ] Website link: `https://<domain>/` (optionally with UTM `?utm_source=gbp&utm_medium=organic`).
- [ ] Phone and hours: real and maintained.
- [ ] Photos: genuine photos of the team, workspace and work. No stock imagery.
- [ ] Reviews: ask satisfied clients directly; reply to every review; never buy, incentivise or write reviews.
- [ ] Posts: share new case studies and articles.
- [ ] Bing Places: import from GBP once live.
