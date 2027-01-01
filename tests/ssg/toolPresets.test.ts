// @vitest-environment jsdom
import { expect, test } from 'vitest'
import { readFile } from 'node:fs/promises'
import { toolPresets } from '../../src/data/toolPresets'
import { getPage } from '../../src/data/pages'

test('三个预设静态内容、可抓取双向链接及明确的默认控件', async () => {
  for (const [name, preset] of Object.entries(toolPresets)) {
    const doc = new DOMParser().parseFromString(await readFile('dist-ssg' + preset.path + 'index.html', 'utf8'), 'text/html')
    expect(doc.querySelector('h1')?.textContent).toBe(preset.heading)
    expect(doc.title).toBe(getPage(name).title)
    expect(doc.querySelector('meta[name=description]')?.getAttribute('content')).toBe(preset.description)
    expect(doc.querySelector('meta[name=robots]')?.getAttribute('content')).toBe('noindex,follow')
    expect(doc.querySelector('link[rel=canonical]')).toBeNull()
    expect(doc.querySelector('a[href="' + getPage(preset.parent).path + '"]')).not.toBeNull()
    expect([...doc.querySelectorAll('#tool-guide details h4')].map(node => node.textContent)).toEqual(preset.guide.questions.map(item => item.question))
    const parent = new DOMParser().parseFromString(await readFile('dist-ssg' + getPage(preset.parent).path + 'index.html','utf8'),'text/html')
    expect(parent.querySelector('a[href="' + preset.path + '"]')).not.toBeNull()
    if (name === 'json-bigint-formatter') expect(doc.querySelector('#json-mode-exact')?.hasAttribute('checked')).toBe(true)
    else if (name === 'nested-json-to-csv') {
      expect(doc.querySelector<HTMLSelectElement>('#table-direction')?.value).toBe('json-to-csv')
      expect(doc.querySelector<HTMLSelectElement>('#table-nested-mode')?.selectedIndex).toBe(1)
    } else expect(doc.querySelector<HTMLSelectElement>('#table-csv-output')?.value).toBe('objects')
  }
})
