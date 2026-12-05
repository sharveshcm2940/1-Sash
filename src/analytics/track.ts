/**
 * Consent-gated analytics (GA4 + Microsoft Clarity).
 *
 * - Nothing loads unless an ID is configured AND the visitor accepts.
 * - Google Consent Mode v2 defaults are "denied" until then.
 * - Events carry no personal data: no email addresses, phone numbers or
 *   free text — only event names and page/section identifiers.
 *
 * Declarative tracking: add data-track="event_name" (and optional
 * data-service / data-label) to any link or button. mailto:/tel: links are
 * tracked automatically. See docs/seo/tracking.md.
 */
import { analyticsConfig } from '../seo/site'

declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: (...args: unknown[]) => void
    clarity?: (...args: unknown[]) => void
  }
}

const CONSENT_KEY = 'onesash-consent' // 'granted' | 'denied'

export const analyticsEnabled = () => !!(analyticsConfig.ga4 || analyticsConfig.clarity)

export function getConsent(): 'granted' | 'denied' | null {
  try {
    const v = localStorage.getItem(CONSENT_KEY)
    return v === 'granted' || v === 'denied' ? v : null
  } catch {
    return null
  }
}

function inject(src: string) {
  const s = document.createElement('script')
  s.async = true
  s.src = src
  document.head.appendChild(s)
}

let loaded = false
function load() {
  if (loaded) return
  loaded = true
  const { ga4, clarity } = analyticsConfig
  if (ga4) {
    window.dataLayer = window.dataLayer || []
    window.gtag = function gtag() {
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer!.push(arguments)
    }
    window.gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied' })
    window.gtag('consent', 'update', { analytics_storage: 'granted' })
    window.gtag('js', new Date())
    window.gtag('config', ga4, { anonymize_ip: true })
    inject(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga4)}`)
  }
  if (clarity) {
    window.clarity = window.clarity || function (...args: unknown[]) {
      ;((window.clarity as unknown as { q?: unknown[] }).q ||= []).push(args)
    }
    inject(`https://www.clarity.ms/tag/${encodeURIComponent(clarity)}`)
  }
}

export function setConsent(v: 'granted' | 'denied') {
  try {
    localStorage.setItem(CONSENT_KEY, v)
  } catch {
    /* ignore */
  }
  if (v === 'granted') load()
}

export function track(event: string, params: Record<string, string | number> = {}) {
  if (!loaded) return
  window.gtag?.('event', event, params)
  window.clarity?.('event', event)
}

/** Start: load if previously granted, and listen for tracked clicks. */
export function initAnalytics() {
  if (!analyticsEnabled()) return
  if (getConsent() === 'granted') load()
  document.addEventListener(
    'click',
    (e) => {
      const el = (e.target as Element | null)?.closest('a, button') as HTMLElement | null
      if (!el || el.hasAttribute('data-track-skip')) return
      const href = el.getAttribute('href') || ''
      const page = location.pathname
      if (el.dataset.track) {
        track(el.dataset.track, { page, ...(el.dataset.service ? { service: el.dataset.service } : {}), ...(href.startsWith('/') ? { destination: href } : {}) })
      } else if (href.startsWith('mailto:')) {
        track('email_click', { page })
      } else if (href.startsWith('tel:')) {
        track('phone_click', { page })
      } else if (href.startsWith('https://wa.me/')) {
        track('whatsapp_click', { page, source: 'link' })
      }
    },
    { capture: true },
  )
}
