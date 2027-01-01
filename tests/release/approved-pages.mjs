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
    'text-cleanup', 'text-statistics', 'image-ocr', 'pdf-compress', 'excel-csv', 'csv-viewer', 'file-diff', 'markdown-table', 'record-diff']),
  ...developer(['json-yaml', 'json-formatter', 'url-encoder', 'base64', 'timestamp', 'uuid', 'cron-preview', 'ipv4-subnet', 'json-diff', 'json-redact', 'ndjson', 'regex-tester', 'url-query']),
]
export const indexedPresets = [...office(['csv-to-json-leading-zeros', 'nested-json-to-csv']), ...developer(['json-bigint-formatter'])]
export const excludedTools = [
  ...office(['file-translation']),
  ...developer(['2fa']),
]
export const tools = [...indexedTools, ...excludedTools]
export const adPages = ['/', '/office/', '/developer/', '/about/']
export const indexedEnglish = ['/en/', '/en/developer/json-formatter/', '/en/office/csv-json/']
const indexed = [...adPages, '/privacy/', ...indexedTools, ...indexedPresets, ...indexedEnglish]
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
  assert.deepEqual([indexedTools.length, excludedTools.length, indexed.length, htmlFiles.length], [33, 2, 44, 49])
  exactPaths(pages.map(p => p.path), directories)
  exactPaths(routes.filter(r => r.name !== 'not-found').map(r => r.path), directories)
  exactPaths(pages.filter(p => p.indexable).map(p => p.path), indexed)
  exactPaths(htmlFiles, [...directories.map(p => p.slice(1) + 'index.html'), '404.html'])
  const sitemap = new JSDOM(await readFile('dist/sitemap.xml', 'utf8'), { contentType: 'application/xml' })
  exactPaths([...sitemap.window.document.querySelectorAll('urlset > url > loc')].map(n => n.textContent),
    indexed.map(p => origin + p))
  for (const node of sitemap.window.document.querySelectorAll('urlset > url')) {
    const page = pages.find(page => origin + page.path === node.querySelector('loc')?.textContent)
    assert.equal(node.querySelector('lastmod')?.textContent, page.lastModified)
    assert.equal(node.children.length, 2)
  }
  sitemap.window.close()
  for (const path of [...directories, '/404.html']) {
    const dom = new JSDOM(await readFile('dist' + path + (path.endsWith('/') ? 'index.html' : ''), 'utf8'))
    const doc = dom.window.document
    const attrs = (selector, key) => [...doc.querySelectorAll(selector)].map(n => n.getAttribute(key))
    checkHead(path, attrs('meta[name=robots]', 'content'), attrs('link[rel=canonical]', 'href'))
    if (path === '/') exactPaths(attrs('.tool-card a', 'href'), tools)
    if (['/about/', '/terms/', '/privacy/'].includes(path)) {
      const content = doc.querySelector('main').textContent
      assert.match(content, /当前版本暂停 Google AdSense 广告脚本|当前版本暂停 Google Analytics 页面访问统计及 Google AdSense 广告脚本/)
      assert.match(content, /账户与网站审核状态仍待核验/)
      assert.doesNotMatch(content, /尚未加载 AdSense|未知页面使用统一路径/)
      if (path === '/privacy/') {
        for (const topic of ['按字段对比记录', '表格转 Markdown', 'JSON 字段脱敏', 'NDJSON', 'IPv4', '往返缓存', '临时下载链接']) {
          assert.ok(content.includes(topic), topic)
        }
      }
    }
    const languagePairs = [['/', '/en/'], ['/developer/json-formatter/', '/en/developer/json-formatter/'], ['/office/csv-json/', '/en/office/csv-json/']]
    const pair = languagePairs.find(paths => paths.includes(path))
    assert.equal(doc.documentElement.lang, indexedEnglish.includes(path) ? 'en' : 'zh-CN')
    const alternate = [...doc.head.querySelectorAll('link[rel=alternate][hreflang]')].map(node => [node.getAttribute('hreflang'), node.getAttribute('href')])
    assert.deepEqual(alternate, pair ? [['en', origin + pair[1]], ['zh-CN', origin + pair[0]], ['x-default', origin + pair[0]]] : [], path)
    if (tools.includes(path) || indexedPresets.includes(path) || (indexedEnglish.includes(path) && path !== '/en/')) {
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
