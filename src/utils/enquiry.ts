/**
 * Enquiry message logic — pure functions, no DOM, no network.
 * The site never sends or stores an enquiry; it only builds a message and a
 * link that opens the visitor's own WhatsApp or email app.
 */

export type EnquiryValues = {
  name: string
  email: string
  phone: string
  company: string
  service: string
  description: string
  budget: string
  timeline: string
}

export type FieldName = keyof EnquiryValues
export type Errors = Partial<Record<FieldName, string>>

export const emptyEnquiry: EnquiryValues = {
  name: '',
  email: '',
  phone: '',
  company: '',
  service: '',
  description: '',
  budget: '',
  timeline: '',
}

export const LIMITS = { name: 100, company: 120, description: 1500, descriptionMin: 20 }

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

/** Phone is optional; if given it must include a country code (+) and 7–15 digits (E.164). */
export function phoneError(raw: string): string | undefined {
  const v = raw.trim()
  if (!v) return undefined
  if (!/^\+/.test(v)) return 'Start with your country code, for example +44 or +91.'
  if (/[^\d\s()+-]/.test(v) || v.indexOf('+', 1) !== -1) return 'Use digits, spaces or hyphens only.'
  const digits = v.replace(/\D/g, '')
  if (digits.length < 7 || digits.length > 15) return 'This number looks too short or too long.'
  return undefined
}

export function validate(v: EnquiryValues): Errors {
  const e: Errors = {}
  if (!v.name.trim()) e.name = 'Please tell us your name.'
  else if (v.name.trim().length > LIMITS.name) e.name = 'Please shorten your name.'
  if (!v.email.trim()) e.email = 'We need an email address to reply to.'
  else if (!EMAIL_RE.test(v.email.trim())) e.email = 'This email address does not look complete.'
  const p = phoneError(v.phone)
  if (p) e.phone = p
  if (v.company.trim().length > LIMITS.company) e.company = 'Please shorten the company name.'
  if (!v.service) e.service = 'Choose the closest option, or "Not sure yet".'
  const d = v.description.trim()
  if (!d) e.description = 'A few sentences about the project help us reply usefully.'
  else if (d.length < LIMITS.descriptionMin) e.description = `Please add a little more detail (at least ${LIMITS.descriptionMin} characters).`
  else if (d.length > LIMITS.description) e.description = `Please keep it under ${LIMITS.description} characters.`
  return e
}

/** Plain-text message used for WhatsApp, email and copy. */
export function buildMessage(v: EnquiryValues): string {
  const line = (label: string, value: string) => (value.trim() ? `${label}: ${value.trim()}` : null)
  return [
    'Hello OneSash Team,',
    '',
    'I would like to discuss a project.',
    '',
    line('Name', v.name),
    line('Company', v.company),
    line('Email', v.email),
    line('Phone', v.phone),
    line('Service required', v.service),
    line('Budget', v.budget),
    line('Timeline', v.timeline),
    '',
    'Project details:',
    v.description.trim(),
    '',
    'I look forward to discussing this with your team.',
    'Thank you.',
  ]
    .filter((l): l is string => l !== null)
    .join('\n')
}

/** Official click-to-chat format: https://wa.me/<digits>?text=<url-encoded> */
export function whatsappUrl(number: string, message: string): string {
  const digits = number.replace(/\D/g, '')
  if (digits.length < 7) throw new Error('WhatsApp number is not configured')
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`
}

/** mailto with RFC 6068 encoding (spaces as %20, line breaks as %0D%0A). */
export function mailtoUrl(to: string, subject: string, body: string): string {
  const enc = (s: string) => encodeURIComponent(s.replace(/\r?\n/g, '\r\n'))
  return `mailto:${to}?subject=${enc(subject)}&body=${enc(body)}`
}
