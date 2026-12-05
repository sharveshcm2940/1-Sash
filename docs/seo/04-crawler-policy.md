# Crawler access policy (search, answer engines and AI)

`robots.txt` is generated on every build from `crawlerPolicy` in `src/seo/site.ts`.

## Current policy
| Group | Agents | Default | Why |
| --- | --- | --- | --- |
| Search engines | Googlebot, Bingbot, DuckDuckBot, Applebot | Allowed | Core organic visibility. Bing also feeds Microsoft Copilot answers. |
| AI search / answer engines | OAI-SearchBot (ChatGPT search), PerplexityBot, Claude-SearchBot | Allowed | These fetch pages so they can appear and be cited in AI answers. Blocking them removes OneSash from those results. |
| User-initiated fetchers | ChatGPT-User, Perplexity-User, Claude-User | Allowed | Fetch a page because a person asked about it. |
| Model-training crawlers | GPTBot, Google-Extended, ClaudeBot, Applebot-Extended, CCBot, meta-externalagent | **Allowed** (configurable) | Owner's choice. Allowing may help models know the brand; blocking keeps content out of training data. **Blocking these does not affect Google Search or the search crawlers above.** |

To block training crawlers only, set `VITE_ALLOW_AI_TRAINING=false` and rebuild.

Notes:
- `Google-Extended` is a robots.txt control token, not a separate crawler; it governs use in Gemini models and does not affect Google Search ranking or inclusion.
- Vendors add and rename agents. Re-check each vendor's crawler documentation every few months and update the list in `site.ts`.
- robots.txt is a request, not access control. Nothing private is published on this site, and there are no admin routes to protect.
- CSS, JavaScript, fonts and images are never disallowed (search engines need them to render pages).

## llms.txt
`/llms.txt` is generated from the same data: a short description, main pages, services, published articles and featured FAQs. Only confirmed contact facts are included.

It is an emerging convention. It is **not** a Google ranking factor and does **not** guarantee that any AI system will read or cite the site. It is kept because it costs nothing to maintain (generated automatically) and gives tools that do read it an accurate summary.
