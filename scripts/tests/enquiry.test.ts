// Run: node scripts/tests/enquiry.test.ts  (Node ≥ 23 strips TypeScript types natively)
import assert from 'node:assert/strict'
import { buildMessage, mailtoUrl, phoneError, validate, whatsappUrl, emptyEnquiry } from '../../src/utils/enquiry.ts'

const ok = { ...emptyEnquiry, name: 'Asha Rao', email: 'asha@example.com', phone: '+91 98765-43210', company: 'Rao & Sons', service: 'Web development', description: 'We need a new site with a booking flow & payments: 50% deposit?', budget: '₹1–5 lakh', timeline: 'Within 1–3 months' }

// validation
assert.deepEqual(validate(ok), {})
const empty = validate(emptyEnquiry)
assert.ok(empty.name && empty.email && empty.service && empty.description)
assert.equal(empty.phone, undefined, 'phone optional')
assert.ok(validate({ ...ok, email: 'asha@example' }).email)
assert.ok(validate({ ...ok, email: 'not an email' }).email)
assert.ok(validate({ ...ok, description: 'too short' }).description)
assert.ok(validate({ ...ok, description: 'x'.repeat(1501) }).description)
assert.ok(phoneError('98765 43210'), 'needs country code')
assert.ok(phoneError('+91 9876abc'), 'letters rejected')
assert.ok(phoneError('+1 23'), 'too short')
assert.ok(phoneError('+1 2+34567890'), 'second plus rejected')
assert.equal(phoneError('+44 (20) 7946-0000'), undefined)

// message
const msg = buildMessage(ok)
assert.ok(msg.startsWith('Hello OneSash Team,\n\nI would like to discuss a project.'))
assert.ok(msg.includes('Service required: Web development'))
assert.ok(!buildMessage({ ...ok, company: '', phone: '' }).includes('Company:'), 'empty optional lines omitted')

// WhatsApp: digits only, fully encoded, round-trips exactly
const wa2 = whatsappUrl('+1 (555) 555-0100', msg)
assert.ok(wa2.startsWith('https://wa.me/15555550100?text='))
assert.equal(decodeURIComponent(new URL(wa2).search.slice(6)), msg)
assert.ok(!/[ &\n#]/.test(wa2.split('?text=')[1]), 'no raw spaces, ampersands, newlines or hashes')
assert.throws(() => whatsappUrl('', msg))
assert.throws(() => whatsappUrl('+91 98xx', msg), 'malformed number refused')

// mailto: CRLF line breaks, encoded subject/body, round-trips
const mt = mailtoUrl('team@example.com', 'New Project Enquiry — OneSash', msg)
assert.ok(mt.startsWith('mailto:team@example.com?subject=New%20Project%20Enquiry%20%E2%80%94%20OneSash&body='))
const body = decodeURIComponent(mt.split('&body=')[1])
assert.equal(body, msg.replace(/\n/g, '\r\n'))
assert.ok(!mt.includes('+'), 'spaces are %20, not +')

console.log('enquiry: all tests passed')
