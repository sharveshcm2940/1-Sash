/**
 * Build-time entry (vite build --ssr). The prerenderer imports this to render
 * every route to static HTML and to generate the crawler files. Pages are
 * imported statically here; the browser loads them per page (registry.tsx).
 */
import { renderToString } from 'react-dom/server'
import App from './App'
import { HomePage } from './pages/HomePage'
import { AboutPage } from './pages/AboutPage'
import { ServicesPage } from './pages/ServicesPage'
import { PrivacyPage } from './pages/PrivacyPage'
import { BlogIndexPage, BlogPostPage, ContactPage, FaqPage, NotFoundPage } from './pages/OtherPages'
import { ProjectsPage } from './pages/ProjectsPage'
import type { PageComponent, PageProps } from './pages/registry'
import { getRoutes, notFoundRoute, type PageKey, type Route } from './seo/routes'
import { renderHead } from './seo/meta'
import { llmsTxt, robotsTxt, sitemapXml } from './seo/files'
import { SITE_URL, SITE_URL_IS_PLACEHOLDER } from './seo/site'
import { contact, isChannel } from './data/siteContent'

/** Which enquiry channels are live (for the build report). */
export const ENQUIRY_CHANNELS = { whatsapp: isChannel(contact.whatsapp), email: isChannel(contact.email) }

const c = (p: PageProps) => p.route.crumbs ?? []
const pages: Record<PageKey, PageComponent> = {
  home: (p) => <HomePage onAwake={p.onAwake} />,
  about: (p) => <AboutPage crumbs={c(p)} />,
  services: (p) => <ServicesPage crumbs={c(p)} />,
  projects: (p) => <ProjectsPage crumbs={c(p)} />,
  contact: (p) => <ContactPage crumbs={c(p)} />,
  faq: (p) => <FaqPage crumbs={c(p)} />,
  blog: (p) => <BlogIndexPage crumbs={c(p)} />,
  post: (p) => <BlogPostPage post={p.route.post!} crumbs={c(p)} />,
  privacy: (p) => <PrivacyPage crumbs={c(p)} />,
  notfound: () => <NotFoundPage />,
}

export function render(route: Route) {
  return { html: renderToString(<App route={route} Page={pages[route.page]} />), head: renderHead(route) }
}

export { getRoutes, notFoundRoute, sitemapXml, robotsTxt, llmsTxt, SITE_URL, SITE_URL_IS_PLACEHOLDER }
