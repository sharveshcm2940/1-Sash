import { useEffect, useState } from 'react'
import { brand, nav } from '../data/siteContent'

export function Navbar({ visible, path }: { visible: boolean; path: string }) {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const isActive = (href: string) => (href === '/' ? path === '/' : path.startsWith(href))

  useEffect(() => {
    const onScroll = () => setScrolled(scrollY > 24)
    onScroll()
    addEventListener('scroll', onScroll, { passive: true })
    return () => removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [open])

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,opacity,transform] duration-700 ease-out ${
        scrolled || open ? 'border-b border-line bg-[rgb(22_22_23/0.8)] backdrop-blur-xl backdrop-saturate-150' : 'border-b border-transparent bg-transparent'
      } ${visible ? 'translate-y-0 opacity-100' : 'pointer-events-none -translate-y-3 opacity-0'}`}
    >
      <nav className="mx-auto flex h-[68px] max-w-[1320px] items-center justify-between px-5 sm:px-10" aria-label="Primary">
        <a href="/" className="flex shrink-0 items-center gap-2.5" aria-label="OneSash home" onClick={() => setOpen(false)}>
          <picture>
            <source srcSet="/assets/branding/onesash-logo-nav.avif" type="image/avif" />
            <img src={brand.logoNav} alt="" width={143} height={160} fetchPriority="high" className="h-9 w-auto sm:h-10" />
          </picture>
          <span className="text-[1.15rem] font-semibold tracking-[-0.02em] text-paper sm:text-[1.25rem]">OneSash</span>
        </a>

        <ul className="hidden items-center gap-1 md:flex">
          {nav.map((n) => (
            <li key={n.href}>
              <a
                href={n.href}
                data-track="nav_click"
                aria-current={isActive(n.href) ? 'page' : undefined}
                className={`group relative px-3.5 py-2 text-[14px] font-medium transition-colors duration-300 ${
                  isActive(n.href) ? 'text-paper' : 'text-fog hover:text-paper'
                }`}
              >
                {n.label}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-3.5 bottom-0.5 h-px origin-left bg-orange transition-transform duration-500 ease-out ${
                    isActive(n.href) ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                  }`}
                />
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-3">
          <a
            href="/contact/#enquiry" data-track="navbar_contact_click"
            className="rounded-full hidden items-center gap-2 bg-orange-deep px-5 py-2.5 text-[14px] font-semibold text-paper transition-colors duration-300 hover:bg-paper hover:text-ink sm:inline-flex"
          >
            Let&apos;s Talk
            <span aria-hidden="true">→</span>
          </a>
          <button
            type="button"
            className="relative grid h-10 w-10 place-items-center md:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((o) => !o)}
          >
            <span className={`absolute h-px w-6 bg-white transition-transform duration-300 ${open ? 'rotate-45' : '-translate-y-1.5'}`} />
            <span className={`absolute h-px w-6 bg-white transition-transform duration-300 ${open ? '-rotate-45' : 'translate-y-1.5'}`} />
          </button>
        </div>
      </nav>

      {/* mobile menu */}
      <div
        id="mobile-menu"
        className={`fixed inset-x-0 top-[68px] h-[calc(100dvh-68px)] bg-ink transition-[opacity,visibility] duration-500 md:hidden ${
          open ? 'visible opacity-100' : 'invisible opacity-0'
        }`}
      >
        <ul className="flex flex-col gap-1 px-6 pt-8">
          {nav.map((n, i) => (
            <li
              key={n.href}
              className="border-b border-line transition-[opacity,transform] duration-500"
              style={{ transitionDelay: open ? `${80 + i * 50}ms` : '0ms', opacity: open ? 1 : 0, transform: open ? 'none' : 'translateY(8px)' }}
            >
              <a href={n.href} onClick={() => setOpen(false)} className="flex items-baseline justify-between py-5">
                <span className="text-[2rem] font-semibold tracking-[-0.03em]">{n.label}</span>
                <span className="text-xs tabular-nums text-mute">0{i + 1}</span>
              </a>
            </li>
          ))}
        </ul>
        <div className="px-6 pt-10">
          <a
            href="/contact/#enquiry" data-track="navbar_contact_click"
            onClick={() => setOpen(false)}
            className="rounded-full flex items-center justify-center gap-2 bg-orange-deep px-6 py-4 text-[15px] font-semibold text-paper"
          >
            Let&apos;s Talk →
          </a>
        </div>
      </div>
    </header>
  )
}
