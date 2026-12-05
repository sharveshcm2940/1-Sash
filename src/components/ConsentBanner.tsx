import { useEffect, useState } from 'react'
import { analyticsEnabled, getConsent, setConsent } from '../analytics/track'

/**
 * Shown only when an analytics ID is configured and the visitor has not
 * chosen yet. Equal-weight Accept / Decline; nothing loads before Accept.
 */
export function ConsentBanner() {
  const [show, setShow] = useState(false)
  useEffect(() => {
    if (analyticsEnabled() && getConsent() === null) setShow(true)
  }, [])
  if (!show) return null
  const choose = (v: 'granted' | 'denied') => {
    setConsent(v)
    setShow(false)
  }
  return (
    <div role="dialog" aria-label="Analytics consent" className="rounded-[22px] fixed inset-x-3 bottom-3 z-[90] border border-line-strong bg-ink p-5 sm:inset-x-auto sm:right-5 sm:bottom-5 sm:max-w-sm">
      <p className="text-[14px] leading-[1.6] text-paper/90">
        We would like to measure visits with analytics to improve this site. No advertising, and no names, emails or project details are sent.{' '}
        <a href="/privacy/" className="underline decoration-paper/30 underline-offset-4">Privacy notice</a>
      </p>
      <div className="mt-4 flex gap-3">
        <button type="button" onClick={() => choose('granted')} className="flex-1 rounded-full bg-paper px-4 py-2.5 text-[13px] font-semibold text-ink hover:bg-orange hover:text-paper">
          Accept
        </button>
        <button type="button" onClick={() => choose('denied')} className="flex-1 rounded-full border border-line-strong px-4 py-2.5 text-[13px] font-semibold text-paper hover:border-paper">
          Decline
        </button>
      </div>
    </div>
  )
}
