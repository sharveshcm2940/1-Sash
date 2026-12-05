# Content strategy and editorial calendar

## Purpose
Attract people who are planning a website, app or software project and help them make better decisions. Every article should be something OneSash would be comfortable sending to a prospective client.

## Editorial rules
1. **Human review before publishing.** Posts live in `src/data/blog.ts` with `status: 'draft'`. Drafts are visible only in `npm run dev`. A person at OneSash reviews, edits and sets `status: 'published'` and `datePublished`.
2. **Only claims OneSash can stand behind.** No invented statistics, clients or results. Cite sources for any figure.
3. **Use real experience** wherever possible: anonymised project lessons, actual timelines, genuine trade-offs.
4. **Quality over frequency.** One genuinely useful article a month beats weekly filler. No bulk AI-generated publishing.
5. **Author:** set `author` to a real person once team members agree to be named; otherwise the organisation is credited.
6. **Every article** links to one related service section and at least one other article or FAQ.

## Categories
Web Development · Software Development · Business Automation · Digital Innovation · Project Insights · Development Guides
(Only use a category once at least two articles belong to it.)

## Workflow
Brief (this calendar) → draft → technical review → OneSash review → publish (status + date) → share on LinkedIn → check in Search Console after 4–6 weeks → refresh yearly.

## Calendar — 20 topics

Status key: **D** = drafted in `src/data/blog.ts`, awaiting review · **P** = planned.

| # | Status | Proposed title | Audience | Primary keyword | Secondary keywords | Intent | User problem | Related service | Internal links |
|---|---|---|---|---|---|---|---|---|---|
| 1 | D | Website or web application: what is the difference, and which do you need? | Business owners planning a project | website vs web application | web app development, business website | Informational | Unsure what to ask for or budget | Web development | Custom software, FAQ |
| 2 | D | What is custom software development, and when is it worth it? | Operations leads, founders | what is custom software development | custom vs off-the-shelf software | Informational | Outgrowing spreadsheets and SaaS | Custom software | #1, process |
| 3 | P | How to choose a software development partner: 12 questions to ask | Buyers comparing agencies | how to choose a software development company | questions to ask a developer | Commercial investigation | Fear of picking the wrong supplier | All services | About, contact |
| 4 | P | Agency, freelancer or in-house team: an honest comparison | Founders, SMEs | agency vs freelancer vs in-house | hire developers | Commercial investigation | Choosing a delivery model | All | #3 |
| 5 | P | What to prepare before you talk to a web developer | First-time buyers | how to prepare for a website project | website brief template | Informational | Unproductive first meetings | Web development | Contact |
| 6 | P | How to write a software project brief (with template) | Product owners | software project brief | requirements document | Informational | Vague scope leads to bad estimates | Custom software | #5 |
| 7 | P | How long does it take to build a web application? | Founders | how long to build a web app | web app timeline | Informational | Unrealistic expectations | Web development | #6 |
| 8 | P | What drives the cost of a website or app | Budget holders | website development cost factors | app development cost | Commercial investigation | Comparing quotes | Web / mobile | #3, #7 |
| 9 | P | Cross-platform or native: choosing how to build your mobile app | Product teams | cross-platform vs native app | React Native vs native | Informational | Platform decision | Mobile apps | #8 |
| 10 | P | Do you need an app, or will a mobile-friendly website do? | SMEs | do I need a mobile app | progressive web app | Informational | Avoiding unnecessary spend | Mobile / web | #1, #9 |
| 11 | P | Five business processes worth automating first | Operations managers | business process automation examples | workflow automation | Informational | Manual, error-prone work | Custom software | #2 |
| 12 | P | Connecting the tools you already use: a guide to integrations | SMEs with many SaaS tools | software integration | API integration for business | Informational | Copying data between systems | Custom software | #11 |
| 13 | P | What happens after launch: maintaining a website or app | Owners of live products | website maintenance | software maintenance plan | Informational | Neglected products decay | Cloud & delivery | #7 |
| 14 | P | CI/CD explained for non-engineers | Managers | what is CI/CD | automated deployment | Informational | Slow, risky releases | Cloud & delivery | #13 |
| 15 | P | Website speed: why it matters and what actually helps | Marketing leads | improve website speed | Core Web Vitals | Informational | Slow site, lost visitors | Web development | #13 |
| 16 | P | Accessibility basics every business website should meet | Site owners | website accessibility checklist | WCAG basics | Informational | Excluding users, legal exposure | Web / design | #15 |
| 17 | P | Prototyping before building: how to test an idea cheaply | Founders | product prototype | clickable prototype, usability testing | Informational | Building the wrong thing | UI/UX design | #6 |
| 18 | P | What a design system is and when a company needs one | Growing product teams | what is a design system | component library | Informational | Inconsistent UI | Digital identity | #17 |
| 19 | P | Keeping one brand identity across website, app and social | Marketing teams | consistent brand identity online | brand guidelines digital | Informational | Fragmented brand | Digital identity | #18 |
| 20 | P | Project insight: lessons from a real OneSash build | Prospects | (case-study specific) | (project-specific) | Commercial investigation | Proof of capability | Matching service | Projects |

### Outlines for planned articles (summary)
3. Why the choice matters → 12 questions (process, communication, ownership of code, testing, support, references, pricing model…) → red flags → what good answers sound like.
4. Definitions → comparison table (cost, speed, continuity, knowledge retention, management effort) → when each fits → hybrid models.
5. Goals and audience → current process → must-have vs nice-to-have → content and assets → integrations → budget range and deadline.
6. Why briefs matter → sections of a brief → template → common mistakes.
7. What determines duration → typical phases → why first releases should be small → how to speed up safely.
8. Cost drivers (scope, integrations, platforms, design depth, compliance, support) → why quotes differ → how to compare fairly. *No price figures unless OneSash publishes its own.*
9. Definitions → trade-offs table → when native is worth it → maintenance implications.
10. What apps add (offline, notifications, device features) → what a good mobile site already does → decision questions.
11. Criteria for automation candidates → five common examples → how to start small.
12. What integrations are → common patterns → risks (rate limits, data ownership) → maintenance.
13. What maintenance covers → security updates → monitoring → budgeting.
14. Plain-language CI/CD → benefits → what it takes to set up.
15. Why speed matters → Core Web Vitals in plain terms → practical fixes.
16. Who is affected → checklist → testing tools → ongoing practice.
17. Fidelity levels → how to test with users → what to measure.
18. Definition → signs you need one → how to start.
19. Elements of a digital identity → governance → tools.
20. Problem → approach → what was built → technology → measured results (with client permission).

## Content refresh
Review each published article once a year: update facts, links and `dateModified`.
