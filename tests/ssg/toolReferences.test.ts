// @vitest-environment jsdom
import { expect, test } from 'vitest'
import { readFile, readdir } from 'node:fs/promises'
import { pages, getPage } from '../../src/data/pages'
import { relatedWorkflows } from '../../src/data/relatedTools'
import type { ToolPageName } from '../../src/data/pages'

const referenceModules = import.meta.glob('../../src/data/toolReferences/*.ts', { eager: true, import: 'reference' }) as Record<string, import('../../src/data/toolReferences/types').ToolReference | undefined>
const references = Object.fromEntries(Object.entries(referenceModules).filter(([, value]) => value).map(([path, reference]) => [
  path.split('/').at(-1)!.replace('.ts', '').replace(/[A-Z]/g, letter => '-' + letter.toLowerCase()), reference!,
]))

test('10个专属参考区与35个工作流在静态HTML完整呈现', async () => {
  expect(Object.keys(references)).toHaveLength(10)
  for (const page of pages) {
    const html = await readFile('dist-ssg/' + page.path.slice(1) + 'index.html', 'utf8')
    const doc = new DOMParser().parseFromString(html, 'text/html')
    const reference = references[page.routeName]
    const section = doc.querySelector('#tool-reference')
    if (reference) {
      expect(section?.querySelector('p')?.textContent).toBe(reference.intro)
      expect([...section!.querySelectorAll('caption')].map(node => node.textContent)).toEqual(['常见用法速查', '常见错误与解决方法'])
      expect([...section!.querySelectorAll('tbody tr')].map(row => [...row.children].map(cell => cell.textContent))).toEqual([...reference.quick, ...reference.troubleshooting])
      expect(section!.querySelectorAll('th[scope=row]')).toHaveLength(reference.quick.length + reference.troubleshooting.length)
      expect([...section!.querySelectorAll('li')].map(node => node.textContent)).toEqual(reference.boundaries)
    } else expect(section).toBeNull()
    const workflow = relatedWorkflows[page.routeName as ToolPageName]
    if (!workflow) continue
    const links = [...doc.querySelectorAll('.related-tools a')]
    expect(links.map(link => [link.getAttribute('href'), link.querySelector('.related-role')?.textContent])).toEqual(workflow.map(([target, role]) => [getPage(target).path, role]))
    for (const link of links) {
      for (const id of link.getAttribute('aria-describedby')!.split(' ')) expect(doc.getElementById(id)).not.toBeNull()
    }
  }
})

test('参考正文只进入各自路由脚本', async () => {
  const assets = await readdir('dist-ssg/assets')
  const scripts = await Promise.all(assets.filter(file => file.endsWith('.js')).map(async file => [file, await readFile('dist-ssg/assets/' + file, 'utf8')] as const))
  const owners = Object.values(references).map(reference => scripts.filter(([, source]) => source.includes(reference.intro)).map(([file]) => file))
  expect(owners.every(files => files.length === 1)).toBe(true)
  expect(new Set(owners.flat()).size).toBe(10)
})
