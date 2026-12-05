import { useEffect, useState, type ReactNode } from 'react'
import { contact, isChannel } from '../data/siteContent'
import { PageHeader } from '../components/PageHeader'
import { analyticsEnabled, getConsent, setConsent } from '../analytics/track'
import type { Crumb } from '../seo/schema'

/**
 * Privacy notice. Describes what this website actually does — no more.
 * REVIEW: OneSash should add its legal entity, registered address and data
 * retention practice for enquiries, and have the notice checked for the
 * markets it serves (e.g. India's DPDP Act, GDPR for EU visitors).
 */
const UPDATED = '2026-12-02'

function ConsentControl() {
  const [state, setState] = useState<'granted' | 'denied' | null | 'off'>('off')
  useEffect(() => setState(analyticsEnabled() ? getConsent() : 'off'), [])
  if (state === 'off') return <p>Analytics is not currently active on this website.</p>
  return (
    <div className="flex flex-wrap items-center gap-4">
      <span>Current choice: {state === 'granted' ? 'analytics allowed' : state === 'denied' ? 'analytics declined' : 'not chosen yet'}.</span>
      <button
        type="button"
        onClick={() => {
          setConsent(state === 'granted' ? 'denied' : 'granted')
          location.reload()
        }}
        className="border border-paper/30 px-4 py-2 text-[14px] font-semibold text-paper hover:border-amber hover:text-amber"
      >
        {state === 'granted' ? 'Turn analytics off' : 'Allow analytics'}
      </button>
    </div>
  )
}

export function PrivacyPage({ crumbs }: { crumbs: Crumb[] }) {
  const sections: { h: string; body: ReactNode }[] = [
    {
      h: 'The enquiry form',
      body: (
        <>
          <p>
            The project enquiry form does not send or store your details on any server. When you choose to send your enquiry, the website
            prepares a message in your browser and opens WhatsApp or your own email app with that message filled in. Nothing reaches
            OneSash until you send it yourself from that app.
          </p>
          <p>
            While you fill in the form, your answers are kept in your browser’s session storage so they are not lost if you switch apps
            or reload the page. They are deleted when you close the browser tab, and they never leave your device unless you send them.
          </p>
          <p>
            Messages you send by WhatsApp or email are handled by those services under their own privacy terms. OneSash uses the details
            you send only to reply to your enquiry and discuss your project.
          </p>
        </>
      ),
    },
    {
      h: 'Analytics',
      body: (
        <>
          <p>
            If analytics is enabled, it loads only after you select Accept in the consent banner. We use it to understand which pages are
            useful — for example, page views and clicks on contact buttons. We do not send your name, email address, phone number or
            project details to analytics, and advertising features are switched off.
          </p>
          <p>Your choice is stored in your browser. You can change it at any time:</p>
          <ConsentControl />
        </>
      ),
    },
    {
      h: 'Fonts, cookies and other data',
      body: (
        <>
          <p>Fonts and images are served from this website itself; no third-party font services are used.</p>
          <p>
            This website does not use advertising cookies. Apart from analytics (only with consent), it stores two small values in your
            browser: your analytics choice, and whether you have already seen the opening animation in this session.
          </p>
          <p>Like any website, the hosting provider may keep short-term technical logs (such as IP addresses) to operate and secure the service.</p>
        </>
      ),
    },
    {
      h: 'Contact',
      body: (
        <p>
          For questions about privacy or to ask what information OneSash holds from your enquiries,{' '}
          {isChannel(contact.email) ? (
            <>
              email <a href={`mailto:${contact.email.value}`} className="text-paper underline decoration-paper/30 underline-offset-4">{contact.email.value}</a>.
            </>
          ) : (
            <>
              contact us through the <a href="/contact/#enquiry" className="text-paper underline decoration-paper/30 underline-offset-4">enquiry form</a>.
            </>
          )}
        </p>
      ),
    },
  ]

  return (
    <>
      <PageHeader
        crumbs={crumbs}
        title={['PRIVACY.']}
        intro="How this website handles your information: what the enquiry form does, when analytics runs, and what is stored in your browser."
      >
        <p className="mt-6 text-[14px] text-mute">
          Last updated <time dateTime={UPDATED}>2 December 2026</time>
        </p>
      </PageHeader>
      <section aria-label="Privacy notice" className="bg-ink py-20 sm:py-28">
        <div className="mx-auto max-w-[860px] space-y-16 px-5 sm:px-10">
          {sections.map((s) => (
            <div key={s.h}>
              <h2 className="text-[1.8rem] font-semibold tracking-[-0.03em] sm:text-[2.2rem]">{s.h}</h2>
              <div className="mt-6 space-y-5 text-[16px] leading-[1.75] text-fog">{s.body}</div>
            </div>
          ))}
        </div>
      </section>
    </>
  )
}
