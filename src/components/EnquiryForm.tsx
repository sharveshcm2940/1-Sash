import { useEffect, useId, useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react'
import { contact, enquiry, isChannel, services } from '../data/siteContent'
import { LIMITS, buildMessage, emptyEnquiry, mailtoUrl, validate, whatsappUrl, type EnquiryValues, type Errors, type FieldName } from '../utils/enquiry'
import { track } from '../analytics/track'

type Channel = 'whatsapp' | 'email' | 'copy'

const DRAFT_KEY = 'onesash-enquiry-draft'
const FIELD_ORDER: FieldName[] = ['name', 'email', 'phone', 'company', 'service', 'description', 'budget', 'timeline']

const inputCls =
  'peer w-full rounded-none border-0 border-b border-line-strong bg-transparent px-0 py-3 text-[17px] text-paper placeholder:text-mute transition-colors focus:border-amber focus:outline-none focus-visible:outline-none aria-[invalid=true]:border-amber'

/**
 * Project enquiry form. Nothing is stored or sent by the website: on submit
 * it builds a message and opens the visitor's own WhatsApp or email app with
 * it prefilled, or copies it. The UI never claims a message was delivered.
 */
export function EnquiryForm() {
  const uid = useId()
  const id = (f: string) => `${uid}-${f}`
  const formRef = useRef<HTMLFormElement>(null)
  const started = useRef(false)
  const [v, setV] = useState<EnquiryValues>(emptyEnquiry)
  const [errors, setErrors] = useState<Errors>({})
  const [attempted, setAttempted] = useState(false)
  const [busy, setBusy] = useState<Channel | null>(null)
  const [status, setStatus] = useState<{ channel: Channel; message: string; text: string } | null>(null)
  const [summary, setSummary] = useState('')

  const hasWhatsApp = isChannel(contact.whatsapp)
  const hasEmail = isChannel(contact.email)
  const serviceOptions = [...services.items.map((s) => s.title), enquiry.otherService]

  // Restore an unfinished draft (e.g. after returning from WhatsApp) and
  // preselect a service passed as #enquiry-<slug>. Runs after hydration.
  useEffect(() => {
    let next = { ...emptyEnquiry }
    try {
      const saved = sessionStorage.getItem(DRAFT_KEY)
      if (saved) next = { ...next, ...JSON.parse(saved) }
    } catch {
      /* storage unavailable */
    }
    const m = location.hash.match(/^#enquiry(?:-([a-z0-9-]+))?$/)
    if (m) {
      const s = m[1] ? services.items.find((x) => x.slug === m[1]) : undefined
      if (s) next.service = s.title
      // re-run the jump once the page has fully loaded (sections above may have moved
      // it, and the browser's own scroll restoration runs at load); instant, not smooth
      const jump = () => requestAnimationFrame(() => document.getElementById('enquiry')?.scrollIntoView({ behavior: 'instant' as ScrollBehavior }))
      if (document.readyState === 'complete') jump()
      else addEventListener('load', jump, { once: true })
    }
    setV(next)
  }, [])

  useEffect(() => {
    try {
      if (v !== emptyEnquiry) sessionStorage.setItem(DRAFT_KEY, JSON.stringify(v))
    } catch {
      /* ignore */
    }
  }, [v])

  const onChange = (f: FieldName) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    if (!started.current) {
      started.current = true
      track('enquiry_form_start', { page: location.pathname })
    }
    const next = { ...v, [f]: e.target.value }
    setV(next)
    setStatus(null)
    // once the visitor has tried to submit, re-check as they correct things
    if (attempted) setErrors(validate(next))
  }
  const onBlur = (f: FieldName) => () => {
    if (!attempted && !v[f]) return
    const e = validate(v)
    setErrors((prev) => ({ ...prev, [f]: e[f] }))
  }

  /** Validate; on failure focus the first problem and announce it. */
  const check = (): boolean => {
    setAttempted(true)
    const e = validate(v)
    setErrors(e)
    const bad = FIELD_ORDER.filter((f) => e[f])
    if (bad.length) {
      setSummary(`${bad.length} ${bad.length === 1 ? 'field needs' : 'fields need'} attention.`)
      formRef.current?.querySelector<HTMLElement>(`#${CSS.escape(id(bad[0]))}`)?.focus()
      track('enquiry_form_validation_error', { page: location.pathname, fields: bad.join(',') })
      return false
    }
    setSummary('')
    return true
  }

  const send = (channel: Channel) => {
    if (busy) return // guard against double clicks
    if (!check()) return
    const text = buildMessage(v)
    setBusy(channel)
    setTimeout(() => setBusy(null), 1200)

    if (channel === 'whatsapp') {
      // opened synchronously inside the click so pop-up blockers allow it
      // (the 'noopener' feature would make open() return null, so detach manually)
      const url = whatsappUrl(contact.whatsapp.value, text)
      const w = window.open(url, '_blank')
      if (w) w.opener = null
      else location.href = url // pop-up blocked: open in this tab instead
      track('whatsapp_click', { page: location.pathname, source: 'enquiry_form' })
      setStatus({
        channel,
        text,
        message:
          'WhatsApp should now be open with your message ready. Nothing has been sent yet — check it and press Send in WhatsApp. If WhatsApp did not open, copy the message below.',
      })
    } else if (channel === 'email') {
      // a real link click (not location.href) so the browser treats it as
      // user-initiated; data-track-skip avoids double-counting the event
      const a = document.createElement('a')
      a.href = mailtoUrl(contact.email.value, enquiry.emailSubject, text)
      a.setAttribute('data-track-skip', '')
      document.body.appendChild(a)
      a.click()
      a.remove()
      track('email_click', { page: location.pathname, source: 'enquiry_form' })
      setStatus({
        channel,
        text,
        message:
          'Your email app should now be open with the message ready. It is not sent until you press Send there. If no email app opened, copy the message below and send it to ' +
          contact.email.value +
          '.',
      })
    } else {
      const done = (ok: boolean) =>
        setStatus({
          channel,
          text,
          message: ok
            ? 'Message copied. Paste it into WhatsApp, email or any channel you use to reach OneSash.'
            : 'Select the message below and copy it.',
        })
      navigator.clipboard?.writeText(text).then(() => done(true), () => done(false)) ?? done(false)
      track('enquiry_copy_click', { page: location.pathname })
    }
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    send(hasWhatsApp ? 'whatsapp' : hasEmail ? 'email' : 'copy')
  }

  const field = (f: FieldName, label: string, control: ReactNode, opts: { optional?: boolean; hint?: string } = {}) => (
    <div className="group/field">
      <label htmlFor={id(f)} className="label flex items-baseline justify-between gap-4">
        <span>{label}</span>
        {opts.optional && (
          <>
            <span className="sr-only">, optional</span>
            <span aria-hidden="true" className="normal-case tracking-normal text-mute">
              Optional
            </span>
          </>
        )}
      </label>
      {control}
      {opts.hint && !errors[f] && (
        <p id={id(f) + '-hint'} className="mt-2 text-[13px] text-mute">
          {opts.hint}
        </p>
      )}
      {errors[f] && (
        <p id={id(f) + '-err'} className="mt-2 text-[13px] text-amber">
          {errors[f]}
        </p>
      )}
    </div>
  )
  const aria = (f: FieldName, hint = false) => ({
    'aria-invalid': errors[f] ? true : undefined,
    'aria-describedby': errors[f] ? id(f) + '-err' : hint ? id(f) + '-hint' : undefined,
  })

  return (
    <form ref={formRef} noValidate onSubmit={onSubmit} aria-labelledby="enquiry-heading" className="space-y-9">
      <div className="grid gap-9 sm:grid-cols-2 sm:gap-x-8">
        {field(
          'name',
          'Full name',
          <input id={id('name')} name="name" type="text" autoComplete="name" required maxLength={LIMITS.name} value={v.name} onChange={onChange('name')} onBlur={onBlur('name')} className={inputCls} {...aria('name')} />,
        )}
        {field(
          'email',
          'Business email',
          <input id={id('email')} name="email" type="email" inputMode="email" autoComplete="email" required value={v.email} onChange={onChange('email')} onBlur={onBlur('email')} className={inputCls} {...aria('email')} />,
        )}
        {field(
          'phone',
          'Phone with country code',
          <input id={id('phone')} name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="+ country code and number" value={v.phone} onChange={onChange('phone')} onBlur={onBlur('phone')} className={inputCls} {...aria('phone')} />,
          { optional: true },
        )}
        {field(
          'company',
          'Company',
          <input id={id('company')} name="company" type="text" autoComplete="organization" maxLength={LIMITS.company} value={v.company} onChange={onChange('company')} onBlur={onBlur('company')} className={inputCls} {...aria('company')} />,
          { optional: true },
        )}
      </div>

      {field(
        'service',
        'Service required',
        <select id={id('service')} name="service" required value={v.service} onChange={onChange('service')} onBlur={onBlur('service')} className={`${inputCls} cursor-pointer appearance-none`} {...aria('service')}>
          <option value="" disabled>
            Choose a service
          </option>
          {serviceOptions.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>,
      )}

      {field(
        'description',
        'Project details',
        <textarea
          id={id('description')}
          name="description"
          required
          rows={5}
          maxLength={LIMITS.description}
          value={v.description}
          onChange={onChange('description')}
          onBlur={onBlur('description')}
          placeholder="What do you want to build, who is it for, and what problem should it solve?"
          className={`${inputCls} resize-y leading-[1.6]`}
          {...aria('description', true)}
        />,
        { hint: `${v.description.trim().length} / ${LIMITS.description} characters` },
      )}

      <div className="grid gap-9 sm:grid-cols-2 sm:gap-x-8">
        {field(
          'budget',
          'Estimated budget',
          <select id={id('budget')} name="budget" value={v.budget} onChange={onChange('budget')} className={`${inputCls} cursor-pointer appearance-none`}>
            <option value="">Prefer not to say</option>
            {enquiry.budgets.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>,
          { optional: true },
        )}
        {field(
          'timeline',
          'Expected timeline',
          <select id={id('timeline')} name="timeline" value={v.timeline} onChange={onChange('timeline')} className={`${inputCls} cursor-pointer appearance-none`}>
            <option value="">Prefer not to say</option>
            {enquiry.timelines.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>,
          { optional: true },
        )}
      </div>

      <p role="alert" className="text-[14px] text-amber empty:hidden">
        {summary}
      </p>

      {/* send options — only channels that are configured and verified appear */}
      <div className="flex flex-col gap-4 border-t border-line pt-8 sm:flex-row sm:flex-wrap sm:items-center">
        {hasWhatsApp && (
          <button
            type="submit"
            disabled={busy !== null}
            className="rounded-full group inline-flex items-center justify-center gap-4 bg-orange-deep px-8 py-5 text-[14px] font-semibold tracking-[0.06em] text-paper transition-colors hover:bg-paper hover:text-ink disabled:cursor-wait disabled:opacity-70"
          >
            {busy === 'whatsapp' ? 'OPENING WHATSAPP…' : 'SEND VIA WHATSAPP'}
            <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span>
          </button>
        )}
        {hasEmail && (
          <button
            type={hasWhatsApp ? 'button' : 'submit'}
            onClick={hasWhatsApp ? () => send('email') : undefined}
            disabled={busy !== null}
            className={
              hasWhatsApp
                ? 'inline-flex items-center justify-center gap-3 border border-paper/30 px-7 py-[1.15rem] text-[14px] font-semibold tracking-[0.06em] text-paper transition-colors hover:border-amber hover:text-amber disabled:cursor-wait disabled:opacity-70'
                : 'rounded-full group inline-flex items-center justify-center gap-4 bg-orange-deep px-8 py-5 text-[14px] font-semibold tracking-[0.06em] text-paper transition-colors hover:bg-paper hover:text-ink disabled:cursor-wait disabled:opacity-70'
            }
          >
            {busy === 'email' ? 'OPENING EMAIL…' : 'SEND VIA EMAIL'}
          </button>
        )}
        <button
          type={hasWhatsApp || hasEmail ? 'button' : 'submit'}
          onClick={hasWhatsApp || hasEmail ? () => send('copy') : undefined}
          disabled={busy !== null}
          className={
            hasWhatsApp || hasEmail
              ? 'self-start border-b border-paper/30 pb-0.5 text-[14px] font-medium text-paper hover:border-orange sm:self-auto disabled:opacity-70'
              : 'rounded-full group inline-flex items-center justify-center gap-4 bg-orange-deep px-8 py-5 text-[14px] font-semibold tracking-[0.06em] text-paper transition-colors hover:bg-paper hover:text-ink disabled:opacity-70'
          }
        >
          {hasWhatsApp || hasEmail ? 'Copy message instead' : 'PREPARE AND COPY MESSAGE'}
        </button>
      </div>

      <div role="status" aria-live="polite">
        {status && (
          <div className="border border-line-strong p-5 sm:p-6">
            <p className="text-[15px] leading-[1.65] text-paper">{status.message}</p>
            <label htmlFor={id('preview')} className="label mt-5 block">
              Your message
            </label>
            <textarea
              id={id('preview')}
              readOnly
              rows={8}
              value={status.text}
              onFocus={(e) => e.currentTarget.select()}
              className="rounded-xl mt-2 w-full resize-y border border-line bg-ink p-3 text-[14px] leading-[1.6] text-paper/85 focus:border-amber focus:outline-none"
            />
          </div>
        )}
      </div>

      <p className="max-w-xl text-[13px] leading-[1.7] text-mute">
        {enquiry.privacy.replace(' Read our privacy notice.', '')}{' '}
        <a href="/privacy/" className="text-fog underline decoration-paper/30 underline-offset-4 hover:text-paper">
          Read our privacy notice
        </a>
        .
      </p>
    </form>
  )
}
