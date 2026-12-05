import { motion, useReducedMotion } from 'motion/react'
import { contact, isChannel } from '../data/siteContent'
import { Icon, type IconName } from './icons'

const EASE = [0.16, 1, 0.3, 1] as const

function Row({ icon, label, value, href, external, i }: { icon: IconName; label: string; value: string; href: string; external?: boolean; i: number }) {
  const reduce = useReducedMotion()
  return (
    <motion.li initial={reduce ? false : { opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, delay: 0.35 + i * 0.08, ease: EASE }}>
      <a
        href={href}
        {...(external ? { target: '_blank', rel: 'noopener' } : {})}
        data-track={label === 'Enquiry form' ? 'contact_form_jump' : undefined}
        className="group flex items-center gap-4 rounded-[16px] px-3 py-3 transition-colors duration-300 hover:bg-paper/[0.05]"
      >
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-line-strong text-paper/80 transition-colors duration-300 group-hover:border-orange group-hover:bg-orange group-hover:text-paper">
          <Icon name={icon} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[11px] text-mute">{label}</span>
          <span className="block truncate text-[14px] font-medium text-paper">{value}</span>
        </span>
        <span aria-hidden="true" className="-translate-x-1 text-mute opacity-0 transition-[opacity,transform,color] duration-300 group-hover:translate-x-0 group-hover:text-orange group-hover:opacity-100">
          {external ? '↗' : '→'}
        </span>
      </a>
    </motion.li>
  )
}

/** Contact page header card: every confirmed way to reach OneSash, and what happens after. */
export function ReachCard() {
  const reduce = useReducedMotion()
  const rows: { icon: IconName; label: string; value: string; href: string; external?: boolean }[] = [
    ...(isChannel(contact.whatsapp)
      ? [{ icon: 'chat' as const, label: 'WhatsApp', value: contact.whatsapp.value, href: `https://wa.me/${contact.whatsapp.value.replace(/\D/g, '')}`, external: true }]
      : []),
    ...(isChannel(contact.email) ? [{ icon: 'mail' as const, label: 'Email', value: contact.email.value, href: `mailto:${contact.email.value}` }] : []),
    ...contact.phones.filter(isChannel).map((p) => ({ icon: 'phone' as const, label: 'Call', value: p.value, href: `tel:${p.value.replace(/[^+\d]/g, '')}` })),
    ...contact.socials
      .filter((x) => x.verified)
      .map((x) => ({ icon: (x.label === 'Instagram' ? 'instagram' : 'linkedin') as IconName, label: x.label, value: x.handle || x.label, href: x.href, external: true })),
    { icon: 'form' as const, label: 'Enquiry form', value: 'About two minutes to fill in', href: '#enquiry' },
  ]
  const steps = ['You tell us', 'A conversation', 'Written scope']

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.9, delay: 0.2, ease: EASE }}
      className="rounded-[26px] border border-line-strong bg-coal p-3 shadow-[0_40px_90px_-50px_rgba(0,0,0,0.9)]"
    >
      <div className="flex items-center justify-between px-3 pb-2 pt-3">
        <p className="text-[13px] font-semibold">Talk to us directly</p>
        <span className="flex items-center gap-2 text-[11px] text-mute">
          <span className="relative flex h-2 w-2" aria-hidden="true">
            {!reduce && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-orange opacity-60" />}
            <span className="relative inline-flex h-2 w-2 rounded-full bg-orange" />
          </span>
          Open for projects
        </span>
      </div>
      <ul>
        {rows.map((r, i) => (
          <Row key={r.label + r.value} {...r} i={i} />
        ))}
      </ul>

      {/* what happens next */}
      <div className="mt-2 rounded-[18px] bg-ink p-5">
        <p className="text-[11px] text-mute">What happens next</p>
        <ol className="relative mt-4 grid grid-cols-3 gap-2">
          <span aria-hidden="true" className="absolute left-[8%] right-[8%] top-[7px] h-px bg-paper/10" />
          <motion.span
            aria-hidden="true"
            className="absolute left-[8%] right-[8%] top-[7px] h-px origin-left bg-orange"
            initial={reduce ? false : { scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 1.6, delay: 0.8, ease: EASE }}
          />
          {steps.map((s, i) => (
            <li key={s} className="relative flex flex-col items-center text-center">
              <motion.span
                aria-hidden="true"
                className="grid h-[15px] w-[15px] place-items-center rounded-full border border-orange bg-ink"
                initial={reduce ? false : { scale: 0.4, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.4, delay: 0.8 + i * 0.5, ease: EASE }}
              >
                <span className="h-[5px] w-[5px] rounded-full bg-orange" />
              </motion.span>
              <span className="mt-2.5 text-[12px] leading-tight text-paper/85">{s}</span>
            </li>
          ))}
        </ol>
      </div>
    </motion.div>
  )
}
