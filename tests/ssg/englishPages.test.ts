// @vitest-environment jsdom
import { expect, test } from 'vitest'
import { readFile } from 'node:fs/promises'
import { englishPages } from '../../src/data/englishPages'

test('three English static pages have language, English content, reciprocal navigation and no production tags', async () => {
  for (const [name, entry] of Object.entries(englishPages)) {
    const doc = new DOMParser().parseFromString(await readFile('dist-ssg'+entry.path+'index.html','utf8'),'text/html')
    expect(doc.documentElement.lang).toBe('en')
    expect(doc.title).toBe(entry.title)
    expect(doc.querySelector('h1')?.textContent).toBe(entry.heading)
    expect(doc.querySelector('meta[name=robots]')?.getAttribute('content')).toBe('noindex,follow')
    expect(doc.querySelectorAll('link[rel=canonical],link[rel=alternate][hreflang]')).toHaveLength(0)
    expect(doc.querySelector('a[hreflang="zh-CN"]')?.getAttribute('href')).toBe(entry.chinesePath)
    const chinese = new DOMParser().parseFromString(await readFile('dist-ssg'+entry.chinesePath+'index.html','utf8'),'text/html')
    expect(chinese.querySelector('a[hreflang=en]')?.getAttribute('href')).toBe(entry.path)
    if (name !== 'en-home') {
      expect(doc.querySelector('#tool-operation')?.hasAttribute('disabled')).toBe(true)
      expect([...doc.querySelectorAll('#tool-guide h4')].map(node=>node.textContent)).toEqual(entry.questions.map(q=>q.question))
    }
  }
})
