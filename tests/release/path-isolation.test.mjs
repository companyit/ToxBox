import assert from 'node:assert/strict'
import { readFile, readdir } from 'node:fs/promises'
import { test } from 'node:test'
import { chromium, firefox, webkit } from '@playwright/test'
import { preview } from 'vite'
import config from '../../config/adsense-readiness.json' with { type: 'json' }
import { pages } from '../../src/data/pages.ts'
import { isSensitivePath, isSensitiveRoute } from '../../src/utils/sensitivePages.ts'
import { verifyBoundary } from './privacy-boundary.mjs'
import { verifyCandidate } from '../../scripts/release-candidate.mjs'
import { adPages, checkHttp, directories, exactPaths, tools, indexedPresets, indexedEnglish } from './approved-pages.mjs'

const origin = config.productionOrigin
const query = '?x=PRIVATE%2B1&x=two+words&empty='
const ads = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + config.publisherId
const analytics = 'https://www.googletagmanager.com/gtag/js?id=G-FT0EKJ0B5K'
const isolated = config.excludedPaths
const toolPaths = [...tools, ...indexedPresets, ...indexedEnglish.filter(path => path !== '/en/')]
const engines = [chromium, firefox, webkit]
const requestedEngines = process.env.WORKDEV_RELEASE_ENGINES?.split(',') ?? engines.map(engine => engine.name())
assert(requestedEngines.length && requestedEngines.every(name => engines.some(engine => engine.name() === name)), 'Invalid release test engines')
const aliases = path => [path + 'index.html', ...(path === '/' ? [] : [path.slice(0, -1)])]
const definition = path => pages.find(p => p.path === path)
const heading = path => path === '/' ? '让日常工作，轻松一点。' : definition(path)?.heading ?? '页面不存在'
const loaded = page => page.waitForFunction(() => Boolean(document.querySelector('#app')?.__vue_app__))

// 只允许回环地址。使用候选的真实 HTTP 响应验证无脚本访问，不依赖 JS 跳转。
async function staticNavigation(browser, base) {
  const context = await browser.newContext({ javaScriptEnabled: false, serviceWorkers: 'block' })
  const external = []
  await context.route('**/*', route => {
    if (new URL(route.request().url()).origin === base) return route.continue()
    external.push(route.request().url())
    return route.abort()
  })
  const page = await context.newPage()
  for (const path of directories) {
    for (const source of [path, ...aliases(path)]) {
      const response = await page.goto(base + source + query + '#main-content')
      assert.equal(response.status(), 200, source)
      assert.equal(page.url(), base + path + query + '#main-content', source)
      const previous = response.request().redirectedFrom()
      assert.equal(previous !== null, source !== path)
      if (previous) {
        assert.equal(previous.redirectedFrom(), null)
        assert.equal((await previous.response()).status(), 308)
      }
      assert.equal(await page.locator('h1').textContent(), heading(path))
    }
  }
  for (const path of ['/unknown/index.html', '/404.html', '/assets/missing.js']) {
    assert.equal((await page.goto(base + path)).status(), 404)
  }
  assert.deepEqual(external, [])
  await context.close()
}

// 模拟托管层直接交付 index.html 的情况。所有请求都由本机文件或无副作用替身响应。
async function scriptNavigation(browser, candidate) {
  const context = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 375, height: 812 } })
  const external = []
  const errors = []
  await context.route('**/*', async route => {
    const request = route.request()
    const url = new URL(request.url())
    if (url.origin !== origin) {
      external.push(request.url())
      if (![ads, analytics].includes(request.url()) || request.headers().referer || request.postData()) {
        errors.push('意外外部请求或携带来源/正文')
        return route.abort()
      }
      const marker = request.url() === ads ? 'ad' : 'ga'
      return route.fulfill({
        contentType: 'application/javascript', headers: { 'access-control-allow-origin': '*' },
        body: `window.${marker}LoadedAt = location.pathname`,
      })
    }
    const file = url.pathname.slice(1) + (url.pathname.endsWith('/') ? 'index.html' : '')
    const found = Object.hasOwn(candidate.receipt.output.files, file)
    return route.fulfill({
      path: candidate.output + '/' + (found ? file : '404.html'),
      status: found && file !== '404.html' ? 200 : 404,
    })
  })
  async function openPage() {
    const page = await context.newPage()
    page.setDefaultTimeout(8000)
    page.on('pageerror', e => errors.push(e.message))
    page.on('console', msg => { if (/hydration.*mismatch/i.test(msg.text())) errors.push('hydration') })
    return page
  }

  async function check(page, path, suffix = '') {
    await page.waitForURL(origin + path + suffix, { waitUntil: 'load' })
    await loaded(page)
    const known = definition(path)
    const hasAds = config.adScriptEnabled && adPages.includes(path) && !suffix
    const hasAnalytics = Boolean(config.analyticsEnabled && known && !isolated.includes(path) && !suffix)
    if (hasAds) await page.waitForFunction(() => window.adLoadedAt !== undefined)
    if (hasAnalytics) await page.waitForFunction(() => window.gaLoadedAt !== undefined)
    const state = await page.evaluate(() => ({
      ad: window.adLoadedAt ?? null, ga: window.gaLoadedAt ?? null,
      queue: JSON.stringify(window.dataLayer ?? []),
      initialized: Boolean(window.dataLayer || window.gtag),
      loaders: document.querySelectorAll('script#workdev-google-tag, script#workdev-adsense[src]').length,
    }))
    assert.equal(state.ad, hasAds ? path : null, path)
    assert.equal(state.ga, hasAnalytics ? path : null, path)
    assert.equal(state.loaders, Number(hasAds) + Number(hasAnalytics), path)
    assert.doesNotMatch(state.queue, /PRIVATE|#tool-guide/)
    if (!hasAnalytics) {
      assert.equal(state.queue, '[]')
      assert.equal(state.initialized, false)
    }
    assert.equal(await page.locator('h1').textContent(), heading(path))
    if (toolPaths.includes(path)) assert.equal(await page.locator('#tool-operation').isEnabled(), true)
    assert.deepEqual(external.splice(0).sort(), [...(hasAds ? [ads] : []), ...(hasAnalytics ? [analytics] : [])].sort(), path)
    assert.deepEqual(errors, [], path)
  }
  // 单独验证每个直达入口。连续导航的状态与历史另用同一标签验证。
  for (const path of directories) {
    const page = await openPage()
    await page.goto(origin + path)
    await check(page, path)
    const suffix = query + (toolPaths.includes(path) ? '#tool-guide' : '#main-content')
    await page.goto(origin + path + 'index.html' + suffix, { waitUntil: 'commit' })
    await check(page, path, suffix)
    // 不带查询再验一次，避免查询限制掩盖隔离判断。
    await page.goto(origin + path + 'index.html', { waitUntil: 'commit' })
    await check(page, path)
    await page.close()
  }
  const page = await openPage()
  for (const path of ['/404.html', '/unknown/', '/unknown/index.html', '/Office/index.html']) {
    await page.goto(origin + path)
    await check(page, path)
  }
  await page.goto(origin + '/index.html#totp', { waitUntil: 'commit' })
  await check(page, '/developer/2fa/')
  await page.goto(origin + '/')
  await check(page, '/')
  await page.locator('.tool-card a[href="/developer/2fa/"]').click()
  await check(page, '/developer/2fa/')
  await page.goBack({ waitUntil: 'commit' })
  await check(page, '/')
  await page.goForward({ waitUntil: 'commit' })
  await check(page, '/developer/2fa/')
  await page.locator('.breadcrumbs a[href="/developer/"]').click()
  await check(page, '/developer/')
  await page.locator('.tool-card a[href="/developer/json-formatter/"]').click()
  await check(page, '/developer/json-formatter/')
  await page.fill('#json-input', '{"sample":1}')
  await page.getByRole('button', { name: '压缩', exact: true }).click()
  assert.equal(await page.inputValue('#json-output'), '{"sample":1}')
  await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true })))
  assert.equal(await page.inputValue('#json-output'), '')
  assert.equal(await page.inputValue('#json-input'), '{"sample":1}')
  await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true })))
  assert.equal(await page.inputValue('#json-input'), '')
  await page.evaluate(() => { window.releaseBoundaryProbe = true })
  await page.getByRole('link', { name: 'English', exact: true }).click()
  await check(page, '/en/developer/json-formatter/')
  assert.equal(await page.evaluate(() => window.releaseBoundaryProbe), undefined)
  assert.equal(await page.inputValue('#en-input'), '')
  await page.fill('#en-input', '{"synthetic":9007199254740993}')
  await page.evaluate(() => { window.releaseBoundaryProbe = true })
  await page.getByRole('link', { name: '中文', exact: true }).click()
  await check(page, '/developer/json-formatter/')
  assert.equal(await page.evaluate(() => window.releaseBoundaryProbe), undefined)
  assert.equal(await page.inputValue('#json-input'), '')
  await page.goto(origin + '/office/csv-json/')
  await check(page, '/office/csv-json/')
  await page.evaluate(() => {
    const revoke = URL.revokeObjectURL.bind(URL)
    window.revoked = 0
    URL.revokeObjectURL = url => { window.revoked++; revoke(url) }
  })
  await page.fill('#table-input', 'id\n001')
  await page.getByRole('button', { name: '转换表格', exact: true }).click()
  await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: '下载 JSON' }).click()])
  await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true })))
  assert.equal(await page.evaluate(() => window.revoked), 1)
  for (const id of ['#table-input', '#table-result']) assert.equal(await page.inputValue(id), '')
  assert.deepEqual(errors, [])
  assert.deepEqual(external, [])
  await context.close()
}

test('070 发布候选全路径、无脚本、裸文件接管及第三方隔离', async t => {
  const id = (await readdir('.ci/handoff')).filter(name => /^toolhug-\d{17}-[a-f0-9]+$/.test(name)).sort().at(-1)
  const handoff = JSON.parse(await readFile('.ci/handoff/' + id + '/handoff.json', 'utf8'))
  const candidate = await verifyCandidate(handoff.receipt, handoff.receiptSha256)
  assert.equal(isolated.length, 33)
  exactPaths(pages.filter(p => isSensitiveRoute(p.routeName)).map(p => p.path), isolated)
  for (const path of directories) {
    for (const source of [path, ...aliases(path)]) assert.equal(isSensitivePath(source), isolated.includes(path))
  }
  process.env.WORKDEV_CANDIDATE_RECEIPT = handoff.receipt
  process.env.WORKDEV_CANDIDATE_RECEIPT_SHA = handoff.receiptSha256
  const server = await preview({
    configLoader: 'native', build: { outDir: candidate.output },
    preview: { host: '127.0.0.1', port: 0 },
  })
  try {
    const base = 'http://127.0.0.1:' + server.httpServer.address().port
    await checkHttp(base)
    for (const engine of engines.filter(engine => requestedEngines.includes(engine.name()))) {
      await t.test(engine.name(), async () => {
        const browser = await engine.launch()
        try {
          await staticNavigation(browser, base)
          await scriptNavigation(browser, candidate)
          await verifyBoundary(browser, candidate, origin, ads, analytics)
        } finally { await browser.close() }
      })
    }
  } finally {
    await server.close()
    delete process.env.WORKDEV_CANDIDATE_RECEIPT
    delete process.env.WORKDEV_CANDIDATE_RECEIPT_SHA
  }
})
