import { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { brand, contact, footerNav, founders, isChannel, services } from '../data/siteContent'
import { Icon } from './icons'
import { Magnetic } from './fx'

/** Orange button with a slowly rotating ring of text around it. */
function SpinBadge() {
  const text = 'START A PROJECT · START A PROJECT · '
  return (
    <Magnetic strength={0.3}>
      <a
        href="/contact/#enquiry"
        data-track="contact_cta_click"
        data-cursor="Start"
        aria-label="Start a project"
        className="group relative grid h-40 w-40 place-items-center rounded-full sm:h-44 sm:w-44"
      >
        <svg viewBox="0 0 200 200" aria-hidden="true" className="spin-slow absolute inset-0 h-full w-full">
          <defs>
            <path id="badge-circle" d="M100 100 m-82 0 a82 82 0 1 1 164 0 a82 82 0 1 1 -164 0" />
          </defs>
          <text fill="rgb(242 238 230 / 0.75)" fontSize="13.5" fontWeight="600" letterSpacing="3.2" fontFamily="Inter, sans-serif">
            <textPath href="#badge-circle">{text}</textPath>
          </text>
        </svg>
        <span className="grid h-24 w-24 place-items-center rounded-full bg-orange-deep text-[1.6rem] text-paper transition-[transform,background-color] duration-500 group-hover:scale-110 group-hover:bg-orange sm:h-28 sm:w-28">
          <span aria-hidden="true" className="transition-transform duration-500 group-hover:-rotate-45">→</span>
        </span>
      </a>
    </Magnetic>
  )
}

/** Giant wordmark (typed, not the logo) that fills from outline to solid as it scrolls in. */
function Wordmark() {
  const ref = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] })
  const clip = useTransform(scrollYProgress, [0.1, 1], ['inset(0 100% 0 0)', 'inset(0 0% 0 0)'])
  return (
    <div ref={ref} aria-hidden="true" data-nosnippet className="relative select-none overflow-hidden px-5 pb-4 sm:px-10">
      <p className="display text-outline whitespace-nowrap text-center text-[clamp(3rem,9vw,8rem)] leading-[0.8]">ONESASH</p>
      <motion.p
        style={{ clipPath: reduce ? 'none' : clip }}
        className="display absolute inset-x-5 top-0 whitespace-nowrap text-center text-[clamp(3rem,9vw,8rem)] leading-[0.8] text-orange/90 sm:inset-x-10"
      >
        ONESASH
      </motion.p>
    </div>
  )
}

const tel = (v: string) => `tel:${v.replace(/[^+\d]/g, '')}`

export function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-line bg-coal">
      {/* closing call to action */}
      <div className="mx-auto flex max-w-[1320px] flex-col gap-10 border-b border-line px-5 py-20 sm:px-10 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="label">Next step</p>
          <p className="display t-display mt-5 max-w-2xl">
            Have a project in mind? <span className="text-paper/45">Let’s talk it through.</span>
          </p>
        </div>
        <SpinBadge />
      </div>
      <div className="mx-auto grid max-w-[1320px] gap-14 px-5 py-20 sm:px-10 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <a href="/" aria-label="OneSash home" className="inline-flex items-center gap-5">
            <picture>
              <source srcSet="/assets/branding/onesash-logo.avif" type="image/avif" />
              <img src={brand.logo} alt="OneSash logo" width={1022} height={1147} loading="lazy" decoding="async" className="h-auto w-[92px] sm:w-[108px]" />
            </picture>
            <span>
              <span className="block text-[1.9rem] font-semibold leading-none tracking-[-0.03em] text-paper sm:text-[2.2rem]">OneSash</span>
              <span className="mt-2 block text-[11px] font-medium tracking-[0.14em] text-mute">ONE VISION. ONE FORCE. ONE IDENTITY.</span>
            </span>
          </a>
          <p className="mt-6 max-w-xs text-[14px] leading-[1.7] text-fog">
            Websites, web applications, mobile apps and custom software, designed and built by one team.
          </p>
        </div>

        <nav aria-label="Footer" className="lg:col-span-2">
          <p className="label">Company</p>
          <ul className="mt-5 space-y-3">
            {footerNav.map((n) => (
              <li key={n.href}>
                <a href={n.href} className="text-paper/85 transition-colors hover:text-amber">
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Services" className="lg:col-span-3">
          <p className="label">Services</p>
          <ul className="mt-5 space-y-3">
            {services.items.map((s) => (
              <li key={s.slug}>
                <a href={`/services/#${s.slug}`} className="text-paper/85 transition-colors hover:text-amber">
                  {s.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="lg:col-span-3">
          <p className="label">Contact</p>
          <ul className="mt-5 space-y-3 text-paper/85">
            <li>
              <a href="/contact/#enquiry" data-track="contact_cta_click" className="transition-colors hover:text-amber">
                Send a project enquiry →
              </a>
            </li>
            {/* only confirmed details are shown (see verified flags in siteContent.ts) */}
            {isChannel(contact.whatsapp) && (
              <li>
                <a href={`https://wa.me/${contact.whatsapp.value.replace(/\D/g, '')}`} target="_blank" rel="noopener" className="transition-colors hover:text-amber">
                  WhatsApp {contact.whatsapp.value}
                </a>
              </li>
            )}
            {isChannel(contact.email) && (
              <li>
                <a href={`mailto:${contact.email.value}`} className="break-words transition-colors hover:text-amber">
                  {contact.email.value}
                </a>
              </li>
            )}
            {contact.phones.filter(isChannel).map((p) => (
              <li key={p.value}>
                <a href={tel(p.value)} className="transition-colors hover:text-amber">
                  {p.value}
                </a>
              </li>
            ))}
            {isChannel(contact.location) && <li className="text-fog">{contact.location.value}</li>}
          </ul>
          <ul className="mt-8 flex flex-wrap gap-x-5 gap-y-2">
            {contact.socials.filter((s) => s.verified).map((s) => (
              <li key={s.label}>
                <a href={s.href} target="_blank" rel="noopener" className="inline-flex items-center gap-2 text-paper/85 transition-colors hover:text-amber">
                  <Icon name={s.label === 'Instagram' ? 'instagram' : 'linkedin'} className="h-4 w-4" />
                  {s.label}
                </a>
              </li>
            ))}
            {founders.people
              .filter((p) => p.linkedin)
              .map((p) => (
                <li key={p.name}>
                  <a href={p.linkedin} target="_blank" rel="noopener" className="inline-flex items-center gap-2 text-paper/85 transition-colors hover:text-amber">
                    <Icon name="linkedin" className="h-4 w-4" />
                    {p.name}
                  </a>
                </li>
              ))}
          </ul>
        </div>
      </div>
      <Wordmark />
      <div className="border-t border-line">
        <div className="mx-auto flex max-w-[1320px] flex-col gap-3 px-5 py-6 text-[13px] text-mute sm:flex-row sm:items-center sm:justify-between sm:px-10">
          <p>
            © {new Date().getFullYear()} {brand.name}. All rights reserved.
          </p>
          <p>{brand.tagline}</p>
        </div>
      </div>
    </footer>
  )
}
