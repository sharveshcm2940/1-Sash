import { useCallback, useState } from 'react'
import { Navbar } from './components/Navbar'
import { Footer } from './components/Footer'
import { ConsentBanner } from './components/ConsentBanner'
import { SiteFx } from './components/SiteFx'
import type { Route } from './seo/routes'
import type { PageComponent } from './pages/registry'

/**
 * Shared layout. Each URL is prerendered to its own HTML file, so routing is
 * simply "render this route's page"; navigation uses normal crawlable links.
 */
export default function App({ route, Page }: { route: Route; Page: PageComponent }) {
  // inner pages show the nav immediately; the homepage reveals it after boot
  const [awake, setAwake] = useState(route.page !== 'home')
  const onAwake = useCallback(() => setAwake(true), [])

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:bg-amber focus:px-4 focus:py-2 focus:text-ink"
      >
        Skip to content
      </a>
      <Navbar visible={awake} path={route.path} />
      <main id="main">
        <Page route={route} onAwake={onAwake} />
      </main>
      <Footer />
      <ConsentBanner />
      <SiteFx />
    </>
  )
}
