import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import './styles/globals.css'
import App from './App.tsx'
import { matchRoute } from './seo/routes'
import { applyClientMeta } from './seo/meta'
import { loadPage } from './pages/registry'
import { initAnalytics } from './analytics/track'

const route = matchRoute(location.pathname)
const container = document.getElementById('root')!

// Only this page's code is downloaded; it resolves before hydration so the
// prerendered HTML is adopted rather than re-rendered.
loadPage[route.page]().then((Page) => {
  const tree = (
    <StrictMode>
      <App route={route} Page={Page} />
    </StrictMode>
  )
  // element children = prerendered markup (the dev template only has a comment)
  if (container.firstElementChild) {
    hydrateRoot(container, tree)
  } else {
    // dev server: no prerendered HTML
    applyClientMeta(route)
    createRoot(container).render(tree)
  }
  initAnalytics()
})
