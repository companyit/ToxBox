import { expect, test } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'
import { pages, notFoundPage } from '../../src/data/pages'
import { applyPageHead, createPageHead } from '../../src/utils/seo'
import { adSenseScriptFor } from '../../src/utils/adsense'
import { startAnalytics } from '../../src/utils/analytics'

const production = { mode: 'production' as const, approvedOrigin: 'https://www.v7luck.com' }

test('PRODUCT-022 正式所有页面双停，保留首页所有权与SEO；显式带加载器的head也不会执行', async () => {
  const original = document.head.innerHTML
  const url = window.location.href
  try {
    for (const page of [...pages, notFoundPage]) {
      const head = createPageHead(page, production)
      expect(head.adsenseScript).toBeUndefined()
      expect(head.adsenseAccount).toBe(page.routeName === 'home' ? 'ca-pub-2420716265318225' : undefined)
      const path = page.path || '/404.html'
      const router = createRouter({ history: createMemoryHistory(), routes: [{ path, name: page.routeName, component: {} }] })
      await router.push(path)
      const target = { document, location: new URL(path, production.approvedOrigin) } as unknown as Window
      startAnalytics(router, true, target)
      expect(Reflect.has(target, 'gtag')).toBe(false)
      expect(Reflect.has(target, 'dataLayer')).toBe(false)
      expect(document.querySelector('#workdev-google-tag')).toBeNull()
    }
    history.replaceState(null, '', '/')
    const home = createPageHead(pages.find(page => page.routeName === 'home')!, production)
    applyPageHead(document, { ...home, adsenseScript: adSenseScriptFor('/', production, true) })
    expect(document.querySelector('#workdev-adsense')).toBeNull()
    expect(document.querySelector('link[rel=canonical]')?.getAttribute('href')).toBe(production.approvedOrigin + '/')
  } finally {
    history.replaceState(null, '', url)
    document.head.innerHTML = original
  }
})
