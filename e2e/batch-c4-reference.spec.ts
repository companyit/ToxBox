import { readFile, readdir } from 'node:fs/promises'
import { expect, hydrated, pages, test } from './helpers'
import { relatedWorkflows } from '../src/data/relatedTools'
import type { ToolPageName } from '../src/data/pages'

const targets = ['json-formatter', 'csv-json', 'image-convert', 'pdf-merge', 'pdf-compress', 'excel-csv', 'csv-viewer', 'cron-preview', 'ipv4-subnet', 'url-encoder']

test('全部35工具链接角色及10参考区在320px可阅读', async ({ page }) => {
  test.setTimeout(120_000)
  await page.setViewportSize({ width: 320, height: 900 })
  for (const definition of pages.filter(p => p.routeName in relatedWorkflows)) {
    await test.step(definition.path, async () => {
      await page.goto(definition.path)
      await hydrated(page)
      const links = page.locator('.related-tools a')
      await expect(links.locator('.related-role')).toHaveText(relatedWorkflows[definition.routeName as ToolPageName].map(([, role]) => role))
      const section = page.locator('#tool-reference')
      if (targets.includes(definition.routeName)) {
        await expect(section.getByRole('table')).toHaveCount(2)
        await expect(section.getByRole('heading', { name: '处理边界' })).toBeVisible()
        await section.scrollIntoViewIfNeeded()
        expect(await section.evaluate(node => node.scrollWidth <= node.clientWidth)).toBe(true)
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
      } else await expect(section).toHaveCount(0)
    })
  }
})

test('路由按需加载参考正文且打印隐藏', async ({ page }) => {
  test.setTimeout(120_000)
  const files = await readdir('dist-ssg/assets')
  const scripts = files.filter(file => file.endsWith('.js'))
  const requested = new Set<string>()
  page.on('request', request => requested.add(new URL(request.url()).pathname.split('/').at(-1)!))
  const owners = new Map<string, string>()
  for (const name of targets) {
    const path = pages.find(p => p.routeName === name)!.path
    const html = await readFile('dist-ssg/' + path.slice(1) + 'index.html', 'utf8')
    const intro = html.match(/<section id="tool-reference"[^>]*>[\s\S]*?<p[^>]*>([^<]+)<\/p>/)?.[1]
    expect(intro).toBeTruthy()
    const files = await Promise.all(scripts.map(async file => (await readFile('dist-ssg/assets/' + file, 'utf8')).includes(intro!) ? file : ''))
    const matches = files.filter(Boolean)
    expect(matches).toHaveLength(1)
    owners.set(name, matches[0]!)
  }
  for (const name of [...targets, 'home', 'text-cleanup']) {
    requested.clear()
    await page.goto(pages.find(p => p.routeName === name)!.path)
    await hydrated(page)
    expect([...owners.values()].filter(file => requested.has(file))).toEqual(owners.has(name) ? [owners.get(name)] : [])
  }
  await page.goto('/developer/json-formatter/#tool-reference')
  await hydrated(page)
  await expect(page.locator('#tool-reference')).toBeVisible()
  await page.emulateMedia({ media: 'print' })
  await expect(page.locator('#tool-reference')).toBeHidden()
})
