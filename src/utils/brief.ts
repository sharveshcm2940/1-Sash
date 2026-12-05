import { enquiry, services, solutions, type Project } from '../data/siteContent'
import { track } from '../analytics/track'

/** Opens the enquiry form with a brief for "something like this project". */
export function startSimilar(p: Project) {
  const sol = p.solution ? solutions[p.solution] : null
  const service = services.items.find((x) => x.slug === p.services?.[0])?.title ?? enquiry.otherService
  const brief = `I'm interested in a ${sol?.short ?? 'project'} similar to ${p.name}.\n\nAbout my business: `
  let draft: Record<string, string> = {}
  try {
    draft = JSON.parse(sessionStorage.getItem('onesash-enquiry-draft') || '{}')
  } catch {
    /* ignore */
  }
  const description = draft.description?.trim() ? `${draft.description.trim()}\n\n${brief}` : brief
  try {
    sessionStorage.setItem('onesash-enquiry-draft', JSON.stringify({ ...draft, service, description }))
  } catch {
    /* ignore */
  }
  track('similar_project_click', { page: location.pathname, project: p.slug ?? '' })
  location.href = '/contact/#enquiry'
}

/** Selects a project in the carousel on /projects/ (or jumps there from elsewhere). */
export function showProject(slug: string) {
  if (location.pathname.startsWith('/projects')) {
    history.replaceState(null, '', `#${slug}`)
    dispatchEvent(new HashChangeEvent('hashchange'))
  } else {
    location.href = `/projects/#${slug}`
  }
}

/** Adds a note to the enquiry draft (keeping anything already typed) and opens the form. */
export function startBrief(note: string, event: string, serviceSlug?: string) {
  let draft: Record<string, string> = {}
  try {
    draft = JSON.parse(sessionStorage.getItem('onesash-enquiry-draft') || '{}')
  } catch {
    /* ignore */
  }
  const service = services.items.find((x) => x.slug === serviceSlug)?.title ?? draft.service ?? ''
  const description = draft.description?.trim() ? `${draft.description.trim()}\n\n${note}` : note
  try {
    sessionStorage.setItem('onesash-enquiry-draft', JSON.stringify({ ...draft, ...(service ? { service } : {}), description }))
  } catch {
    /* ignore */
  }
  track(event, { page: location.pathname })
  location.href = '/contact/#enquiry'
}
