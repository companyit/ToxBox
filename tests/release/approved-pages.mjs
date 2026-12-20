// 发布验收使用独立批准清单，避免路由和输出同时遗漏时相互印证。
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { JSDOM } from 'jsdom'
import { pages } from '../../src/data/pages.ts'
import { routes } from '../../src/router/routes.ts'

const office = names => names.map(name => '/office/' + name + '/')
const developer = names => names.map(name => '/developer/' + name + '/')
export const indexedTools = [
  ...office(['image-crop', 'pdf-organizer', 'text-workbench', 'text-diff', 'image-convert',
    'images-to-pdf', 'date-calculator', 'pdf-merge', 'word-to-pdf', 'pdf-split', 'csv-json',
    'text-cleanup', 'text-statistics']),
  ...developer(['json-yaml', 'json-formatter', 'url-encoder', 'base64', 'timestamp', 'uuid']),
]
export const excludedTools = [
  ...office(['file-diff', 'markdown-table', 'record-diff']),
  ...developer(['2fa', 'cron-preview', 'ipv4-subnet', 'json-diff', 'json-redact', 'ndjson', 'regex-tester', 'url-query']),
]
export const tools = [...indexedTools, ...excludedTools]
export const adPages = ['/', '/office/', '/developer/', '/about/']
const indexed = [...adPages, '/privacy/', ...indexedTools]
export const directories = [...indexed, '/contact/', '/terms/', ...excludedTools]
const origin = 'https://www.v7luck.com'

export function exactPaths(actual, approved) {
  assert.equal(new Set(actual).size, actual.length, '重复路径')
  assert.deepEqual([...actual].sort(), [...approved].sort(), '页面集合不一致')
}

export function checkHead(path, robots, canonical) {
  const allow = indexed.includes(path)
  assert.deepEqual(robots, [allow ? 'index,follow' : 'noindex,follow'], path)
  assert.deepEqual(canonical, allow ? [origin + path] : [], path)
}

export function checkRedirect(status, location, target) {
  assert.equal(status, 308)
  assert.equal(location, target)
}

export async function checkProduction(htmlFiles) {
  assert.deepEqual([indexedTools.length, excludedTools.length, indexed.length, htmlFiles.length], [19, 11, 24, 38])
  exactPaths(pages.map(p => p.path), directories)
  exactPaths(routes.filter(r => r.name !== 'not-found').map(r => r.path), directories)
  exactPaths(pages.filter(p => p.indexable).map(p => p.path), indexed)
  exactPaths(htmlFiles, [...directories.map(p => p.slice(1) + 'index.html'), '404.html'])
  const sitemap = new JSDOM(await readFile('dist/sitemap.xml', 'utf8'), { contentType: 'application/xml' })
  exactPaths([...sitemap.window.document.querySelectorAll('urlset > url > loc')].map(n => n.textContent),
    indexed.map(p => origin + p))
  sitemap.window.close()
  for (const path of [...directories, '/404.html']) {
    const dom = new JSDOM(await readFile('dist' + path + (path.endsWith('/') ? 'index.html' : ''), 'utf8'))
    const doc = dom.window.document
    const attrs = (selector, key) => [...doc.querySelectorAll(selector)].map(n => n.getAttribute(key))
    checkHead(path, attrs('meta[name=robots]', 'content'), attrs('link[rel=canonical]', 'href'))
    if (path === '/') exactPaths(attrs('.tool-card a', 'href'), tools)
    if (['/about/', '/terms/', '/privacy/'].includes(path)) {
      const content = doc.querySelector('main').textContent
      assert.match(content, /脚本加载不保证广告展示，也不证明账户或网站审核已通过/)
      assert.doesNotMatch(content, /尚未加载 AdSense|未知页面使用统一路径/)
      if (path === '/privacy/') {
        for (const topic of ['按字段对比记录', '表格转 Markdown', 'JSON 字段脱敏', 'NDJSON', 'IPv4', '往返缓存', '临时下载链接']) {
          assert.ok(content.includes(topic), topic)
        }
      }
    }
    if (tools.includes(path)) {
      assert.equal(doc.querySelectorAll('#tool-operation').length, 1, path)
      assert.equal(doc.querySelector('h1')?.textContent, pages.find(p => p.path === path).heading, path)
    }
    dom.window.close()
  }
}

export async function checkHttp(base) {
  const get = path => fetch(base + path, { redirect: 'manual' })
  const query = '?tag=one&tag=two&empty=&x=a%2Bb+z'
  for (const path of directories) {
    const canonical = await get(path)
    assert.equal(canonical.status, 200, path)
    assert.equal(await canonical.text(), await readFile('dist' + path + 'index.html', 'utf8'))
    for (const source of [path + 'index.html', ...(path === '/' ? [] : [path.slice(0, -1)])]) {
      const response = await get(source + query)
      checkRedirect(response.status, response.headers.get('location'), path + query)
    }
  }
  for (const path of ['/404.html', '/unknown/', '/unknown/index.html', '/Office/index.html',
    '/developer/2fa/index.html/index.html', '/assets/missing.js', '/pdf-assets/missing.wasm']) {
    assert.equal((await get(path)).status, 404, path)
  }
}
