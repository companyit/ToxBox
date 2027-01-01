import { expect, test } from 'vitest'
import { englishPages, languagePair, pageLanguage } from '../../src/data/englishPages'
import { getPage, pages } from '../../src/data/pages'
import { createPageHead } from '../../src/utils/seo'
import { isSensitiveRoute } from '../../src/utils/sensitivePages'
import { tools } from '../../src/data/tools'
import config from '../../config/site-release.json'

test('three reciprocal language pairs have self canonical and matching alternates only in production', () => {
  const production = { mode: 'production', approvedOrigin: config.productionOrigin } as const
  expect(tools).toHaveLength(35)
  for (const [name, entry] of Object.entries(englishPages)) {
    const expected = { en: config.productionOrigin + entry.path, 'zh-CN': config.productionOrigin + entry.chinesePath, 'x-default': config.productionOrigin + entry.chinesePath }
    for (const routeName of [name, entry.counterpart]) {
      const page = getPage(routeName)
      const head = createPageHead(page, production)
      expect(head.canonical).toBe(config.productionOrigin + page.path)
      expect(head.alternate).toEqual(expected)
      expect(head.lang).toBe(pageLanguage(routeName))
      const preview = createPageHead(page, {mode:'preview'})
      expect(preview.canonical).toBeUndefined()
      expect(preview.alternate).toBeUndefined()
      expect(preview.robots).toBe('noindex,follow')
    }
    const head = createPageHead(getPage(name), { ...production, indexableRouteNames: [name as keyof typeof englishPages] })
    expect(head.alternate).toBeUndefined()
    expect(head.openGraph?.['og:locale']).toBe('en_US')
    if (name !== 'en-home') {
      expect(isSensitiveRoute(name)).toBe(true)
      expect(createPageHead(getPage(name), production).structuredData?.['@graph']).toEqual(expect.arrayContaining([expect.objectContaining({
        '@type': 'FAQPage', mainEntity: entry.questions.map(({question,answer}) => ({'@type':'Question',name:question,acceptedAnswer:{'@type':'Answer',text:answer}})),
      })]))
    }
  }
  for (const page of pages.filter(page => !languagePair(page.routeName))) expect(createPageHead(page, production).alternate).toBeUndefined()
})
