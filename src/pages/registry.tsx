/**
 * Page registry. The browser loads only the code for the current page (one
 * dynamic import, resolved before hydration so the prerendered HTML is
 * reused). The server build imports everything statically — see
 * entry-server.tsx.
 */
import type { ComponentType } from 'react'
import type { PageKey, Route } from '../seo/routes'

export type PageProps = { route: Route; onAwake: () => void }
export type PageComponent = ComponentType<PageProps>

export const loadPage: Record<PageKey, () => Promise<PageComponent>> = {
  home: () => import('./HomePage').then((m) => (p: PageProps) => <m.HomePage onAwake={p.onAwake} />),
  about: () => import('./AboutPage').then((m) => (p: PageProps) => <m.AboutPage crumbs={p.route.crumbs ?? []} />),
  services: () => import('./ServicesPage').then((m) => (p: PageProps) => <m.ServicesPage crumbs={p.route.crumbs ?? []} />),
  projects: () => import('./ProjectsPage').then((m) => (p: PageProps) => <m.ProjectsPage crumbs={p.route.crumbs ?? []} />),
  contact: () => import('./OtherPages').then((m) => (p: PageProps) => <m.ContactPage crumbs={p.route.crumbs ?? []} />),
  faq: () => import('./OtherPages').then((m) => (p: PageProps) => <m.FaqPage crumbs={p.route.crumbs ?? []} />),
  blog: () => import('./OtherPages').then((m) => (p: PageProps) => <m.BlogIndexPage crumbs={p.route.crumbs ?? []} />),
  post: () => import('./OtherPages').then((m) => (p: PageProps) => <m.BlogPostPage post={p.route.post!} crumbs={p.route.crumbs ?? []} />),
  privacy: () => import('./PrivacyPage').then((m) => (p: PageProps) => <m.PrivacyPage crumbs={p.route.crumbs ?? []} />),
  notfound: () => import('./OtherPages').then((m) => () => <m.NotFoundPage />),
}
