import { pages } from '../data/pages'
import type { SeoEnvironment } from '../types/seo'
import { adSenseScriptFor } from './adsense'
import { analyticsPage } from './analytics'
import { isSensitivePath } from './sensitivePages'

// A loaded tag cannot be unloaded by deleting its element. Bind the policy to
// the original document, never to the previous SPA route or mutable history state.
function group(url: URL, environment: SeoEnvironment) {
  if (isSensitivePath(url.pathname)) return 'sensitive'
  if (url.href !== url.origin + url.pathname) return 'restricted'
  const page = pages.find(p => p.path === url.pathname)
  if (!page) return 'restricted'
  // Preserve the approved document groups while third-party loading is paused.
  if (adSenseScriptFor(page.path, environment, true)) return 'advertising'
  return analyticsPage(page.routeName) ? 'analytics' : 'restricted'
}

export function installDocumentBoundary(environment: SeoEnvironment) {
  const initial = group(new URL(location.href), environment)
  const crosses = (url: URL) => url.origin === location.origin && group(url, environment) !== initial
  function navigate(url: URL, replace: boolean) {
    // Assigning only a fragment may reuse the running document. The known
    // file alias forces a document request and is canonicalized before mount.
    if (url.pathname === location.pathname && url.search === location.search &&
        pages.some(page => page.path === url.pathname)) url.pathname += 'index.html'
    if (replace) location.replace(url.href)
    else location.assign(url.href)
  }
  for (const method of ['pushState', 'replaceState'] as const) {
    const original = history[method].bind(history)
    history[method] = (state, title, value) => {
      if (value != null && value !== '') {
        const url = new URL(value, document.baseURI)
        if (crosses(url)) return navigate(url, method === 'replaceState')
      }
      original(state, title, value)
    }
  }

  // Where supported, intercept same-document fragment changes before commit.
  window.navigation?.addEventListener('navigate', event => {
    if (!event.hashChange || !event.cancelable || !event.destination.url) return
    const url = new URL(event.destination.url)
    if (!crosses(url)) return
    event.preventDefault()
    event.stopImmediatePropagation()
    navigate(url, event.navigationType === 'replace')
  })

  // Native anchors also bypass the Vue guard. Preserve modified/new-tab clicks.
  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return
    const link = event.target instanceof Element && event.target.closest<HTMLAnchorElement>('a[href]')
    if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return
    const url = new URL(link.href)
    if (url.pathname !== location.pathname || !crosses(url)) return
    event.preventDefault()
    event.stopImmediatePropagation()
    navigate(url, false)
  }, true)

  // A browser-initiated traversal can already have committed the URL. Prevent
  // further SPA handling and rebuild the document. This is not pre-write isolation.
  function recheck(event: Event) {
    if (!crosses(new URL(location.href))) return
    event.stopImmediatePropagation()
    location.reload()
  }
  for (const name of ['popstate', 'hashchange', 'pageshow', 'focus']) window.addEventListener(name, recheck, true)
  document.addEventListener('visibilitychange', recheck, true)
  return (fullPath: string) => {
    const url = new URL(fullPath, location.origin)
    if (!crosses(url)) return false
    navigate(url, false)
    return true
  }
}
