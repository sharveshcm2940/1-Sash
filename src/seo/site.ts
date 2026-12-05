/**
 * Site-wide SEO configuration.
 *
 * Everything environment-specific comes from build-time env vars (see
 * .env.example). Nothing here invents a domain, an ID or a business fact:
 * unknown values stay empty and are simply left out of the output.
 */

const env = import.meta.env

const PLACEHOLDER_URL = 'https://YOUR-DOMAIN.com'

/** Production origin without trailing slash, e.g. https://www.onesash.com */
export const SITE_URL = String(env.VITE_SITE_URL || PLACEHOLDER_URL).replace(/\/+$/, '')
export const SITE_URL_IS_PLACEHOLDER = SITE_URL === PLACEHOLDER_URL

export const site = {
  name: 'OneSash',
  legalName: '', // fill in once confirmed (registered company name)
  tagline: 'One Vision. One Force. One Identity.',
  description:
    'OneSash is a technology company that designs and builds websites, web applications, mobile apps and custom software, with strategy, design and engineering in one team.',
  language: 'en',
  locale: 'en_IN', // confirm; switch to en_US / en_GB if the primary market differs
  themeColor: '#050505',
  logo: '/assets/branding/onesash-logo.png',
  logoSquare: '/assets/branding/onesash-mark-512.png',
  ogImage: '/assets/og/onesash-og.jpg',
  ogImageAlt: 'The OneSash robot beside the OneSash logo on a black background',
  twitterHandle: String(env.VITE_TWITTER_HANDLE || ''), // e.g. @onesash, only if the account exists
}

/** Search-engine verification tokens (rendered as meta tags when set). */
export const verification = {
  google: String(env.VITE_GOOGLE_SITE_VERIFICATION || ''),
  bing: String(env.VITE_BING_SITE_VERIFICATION || ''),
}

/** Analytics IDs. Loaded only after the visitor consents. */
export const analyticsConfig = {
  ga4: String(env.VITE_GA4_ID || ''),
  clarity: String(env.VITE_CLARITY_ID || ''),
}

/**
 * Crawler access policy, rendered into robots.txt.
 *
 * "search" crawlers fetch pages so they can appear (and be cited) in search
 * and answer engines. "training" crawlers collect content to train models.
 * These are separate decisions. Defaults: allow both, which maximises
 * discoverability; set VITE_ALLOW_AI_TRAINING=false to opt out of training
 * without affecting search visibility.
 *
 * User-agent tokens change over time — re-check each vendor's documentation
 * before relying on this list.
 */
export const crawlerPolicy = {
  allowAiTraining: String(env.VITE_ALLOW_AI_TRAINING ?? 'true') !== 'false',
  search: [
    { agent: 'Googlebot', owner: 'Google Search' },
    { agent: 'Bingbot', owner: 'Microsoft Bing (also powers Copilot search results)' },
    { agent: 'OAI-SearchBot', owner: 'OpenAI — ChatGPT search results' },
    { agent: 'ChatGPT-User', owner: 'OpenAI — pages fetched for a user request' },
    { agent: 'PerplexityBot', owner: 'Perplexity — search index' },
    { agent: 'Perplexity-User', owner: 'Perplexity — pages fetched for a user request' },
    { agent: 'Claude-SearchBot', owner: 'Anthropic — search results' },
    { agent: 'Claude-User', owner: 'Anthropic — pages fetched for a user request' },
    { agent: 'DuckDuckBot', owner: 'DuckDuckGo' },
    { agent: 'Applebot', owner: 'Apple — Siri and Spotlight search' },
  ],
  training: [
    { agent: 'GPTBot', owner: 'OpenAI — model training' },
    { agent: 'Google-Extended', owner: 'Google — Gemini training and grounding (does not affect Google Search)' },
    { agent: 'ClaudeBot', owner: 'Anthropic — model training' },
    { agent: 'Applebot-Extended', owner: 'Apple — model training' },
    { agent: 'CCBot', owner: 'Common Crawl — public dataset used for training' },
    { agent: 'meta-externalagent', owner: 'Meta — model training' },
  ],
  /** Paths no crawler should fetch. Keep CSS/JS/images crawlable. */
  disallow: [] as string[],
}

export const absoluteUrl = (path: string) => (/^https?:/.test(path) ? path : SITE_URL + (path.startsWith('/') ? path : `/${path}`))
