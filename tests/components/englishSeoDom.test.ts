// @vitest-environment jsdom
import { expect, test } from 'vitest'
import { createPageHead, applyPageHead } from '../../src/utils/seo'
import { getPage } from '../../src/data/pages'

test('language, canonical, and hreflang synchronize and clear on navigation', () => {
  const doc = document.implementation.createHTMLDocument()
  const production = {mode:'production',approvedOrigin:'https://test.invalid'} as const
  applyPageHead(doc,createPageHead(getPage('en-json-formatter'),production))
  expect(doc.documentElement.lang).toBe('en')
  expect(doc.head.querySelectorAll('link[rel=alternate][hreflang]')).toHaveLength(3)
  expect(doc.head.querySelector('link[hreflang="zh-CN"]')?.getAttribute('href')).toBe('https://test.invalid/developer/json-formatter/')
  applyPageHead(doc,createPageHead(getPage('uuid'),production))
  expect(doc.documentElement.lang).toBe('zh-CN')
  expect(doc.head.querySelectorAll('link[rel=alternate][hreflang]')).toHaveLength(0)
  applyPageHead(doc,createPageHead(getPage('en-home'),{mode:'preview'}))
  expect(doc.documentElement.lang).toBe('en')
  expect(doc.head.querySelectorAll('link[rel=canonical],link[rel=alternate]')).toHaveLength(0)
})
