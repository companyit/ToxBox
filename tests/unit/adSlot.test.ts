import { describe, expect, it } from 'vitest'
import config from '../../config/adsense-readiness.json'
import { pages, notFoundPage } from '@/data/pages'
import { permitsAdSlot } from '@/utils/adSlot'

const production = { mode: 'production' as const, approvedOrigin: config.productionOrigin }

describe('E103 advertising slot policy', () => {
  it('denies all current routes with the actual disabled configuration', () => {
    expect(config.adScriptEnabled).toBe(false)
    expect(config.analyticsEnabled).toBe(false)
    for (const page of [...pages, notFoundPage]) {
      expect(permitsAdSlot(page.routeName, page.routeName, page.path, production)).toBe(false)
    }
  })

  it('shares the existing exact approved path and rejects all other routes even with hypothetically enabled flags', () => {
    for (const page of [...pages, notFoundPage]) {
      expect(permitsAdSlot(page.routeName, page.routeName, page.path, production, true))
        .toBe(config.allowedPaths.includes(page.path))
    }
    for (const path of ['/?q=1', '/#private', '/index.html', '/office', '//', undefined]) {
      expect(permitsAdSlot('home', 'home', path, production, true)).toBe(false)
    }
    expect(permitsAdSlot('home', 'office', '/', production, true)).toBe(false)
    expect(permitsAdSlot('home', 'home', '/', { mode: 'preview' }, true)).toBe(false)
    expect(permitsAdSlot('home', 'home', '/', { mode: 'local' }, true)).toBe(false)
    expect(permitsAdSlot('home', 'home', '/', { mode:'production', approvedOrigin:'https://other.example' }, true)).toBe(false)
  })

  it('forces every sensitive and permanent route off even if the allowlist is accidentally expanded', () => {
    const initial = [...config.allowedPaths]
    try {
      config.allowedPaths.push(...config.excludedPaths, '/contact/', '/privacy/', '/terms/')
      for (const page of pages.filter(page => config.excludedPaths.includes(page.path) || ['contact','privacy','terms'].includes(page.routeName))) {
        expect(permitsAdSlot(page.routeName, page.routeName, page.path, production, true), page.routeName).toBe(false)
      }
    } finally {
      config.allowedPaths.splice(0, config.allowedPaths.length, ...initial)
    }
  })
})
