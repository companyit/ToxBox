import assert from 'node:assert/strict'
import config from '../../config/adsense-readiness.json' with { type: 'json' }

// Controlled substitutes only. Report booleans, never transmit a captured value.
function observer(tag) {
  // Deliberately model automatic DOM access without sending any payload.
  window[tag] = true
  function read(kind) {
    window.audit({
      tag, kind,
      search: location.search !== '', hash: location.hash !== '',
      referrer: document.referrer.includes('R2SYNTH'),
      download: !!document.querySelector('a[download="R2SYNTH.json"]'),
      sensitive: !!document.querySelector('#totp-secret,#pdf-files,#convert-files'),
      input: document.querySelector('#json-input')?.value.includes('R2SYNTH') ?? false,
    })
  }
  read('init')
  for (const type of ['hashchange','popstate','pageshow','focus','input','click','change','submit']) {
    window.addEventListener(type, () => read(type), true)
  }
}

export async function verifyBoundary(browser, candidate, origin, ads, ga) {
  const context = await browser.newContext({ serviceWorkers: 'block' })
  const events = [], requests = [], failures = []
  await context.exposeFunction('audit', value => events.push(value))
  await context.addInitScript(() => {
    window.docId = crypto.randomUUID()
    window.pops = window.fragments = 0
    window.addEventListener('popstate', () => window.pops++)
    window.addEventListener('hashchange', () => window.fragments++)
    window.addEventListener('pageshow', event => {
      if (event.isTrusted && event.persisted) window.audit({ kind: 'restored' })
    })
  })
  await context.route('**/*', route => {
    const request = route.request(), url = new URL(request.url())
    if (url.origin === origin) {
      const file = url.pathname.slice(1) + (url.pathname.endsWith('/') ? 'index.html' : '')
      const exists = Object.hasOwn(candidate.receipt.output.files, file)
      return route.fulfill({path: candidate.output + '/' + (exists ? file : '404.html'), status: exists ? 200 : 404})
    }
    const tag = request.url() === ads ? 'adProbe' : request.url() === ga ? 'gaProbe' : null
    if (!tag || request.method() !== 'GET' || request.headers().referer || request.postData() ||
        JSON.stringify(request.headers()).includes('R2SYNTH')) {
      failures.push('unexpected request')
      return route.abort()
    }
    requests.push(tag)
    return route.fulfill({ contentType:'application/javascript', headers:{'access-control-allow-origin':'*'},
      body:'(' + observer.toString() + ')("' + tag + '")' })
  })
  async function open() {
    const page = await context.newPage()
    page.setDefaultTimeout(8000)
    page.on('pageerror', e => failures.push(e.name))
    return page
  }
  async function verifyPage(page, path, ad = false, analytics = false, old = '') {
    ad = ad && config.adScriptEnabled
    analytics = analytics && config.analyticsEnabled
    await page.waitForURL(origin + path, {waitUntil:'commit'})
    await page.waitForFunction(([path, old, ad, ga]) => location.href === path && window.docId !== old &&
      document.readyState === 'complete' && !!document.querySelector('#app')?.__vue_app__ &&
      (!ad || window.adProbe) && (!ga || window.gaProbe), [origin + path, old, ad, analytics])
    const [id, a, g, scripts, leaked] = await page.evaluate(() => [
      window.docId, !!window.adProbe, !!window.gaProbe,
      document.querySelectorAll('#workdev-adsense[src],#workdev-google-tag').length,
      JSON.stringify(window.dataLayer ?? []).includes('R2SYNTH') || document.referrer.includes('R2SYNTH'),
    ])
    assert.deepEqual([a,g,scripts,leaked],[ad,analytics,Number(ad)+Number(analytics),false],path)
    if (!analytics) assert.equal(await page.evaluate(() => Boolean(window.dataLayer || window.gtag)), false)
    assert.deepEqual(failures,[])
    return id
  }
  const query = '?x=R2SYNTH%2B1&x=two+words&empty='
  const hash = '#R2SYNTH'
  for (const path of ['/','/office/','/developer/','/about/','/office/file-translation/','/office/image-ocr/','/office/pdf-compress/','/office/excel-csv/','/office/csv-viewer/','/office/csv-json/','/developer/json-formatter/']) {
    const entry = await open()
    for (const suffix of [query, hash, '?empty=', '?flag', '?encoded=%23%26%3D', query + hash]) {
      await entry.goto(origin + path + suffix)
      await verifyPage(entry, path + suffix)
    }
    await entry.close()
  }
  const page = await open()
  const ready = (...args) => verifyPage(page, ...args)
  assert.deepEqual(requests,[])
  // Within a restricted document the native history machinery must still work.
  await page.goto(origin + '/about/' + query)
  const restricted = await ready('/about/' + query)
  await page.evaluate(() => { location.hash = 'R2SYNTH' })
  await page.waitForFunction(() => window.fragments > 0)
  assert.equal(await ready('/about/' + query + hash),restricted)
  const pops = await page.evaluate(() => window.pops)
  await page.evaluate(() => history.back())
  await page.waitForFunction(before => window.pops > before,pops)
  assert.equal(await ready('/about/' + query),restricted)
  assert.deepEqual(requests,[])
  await page.goto(origin + '/')
  let id = await ready('/',true,true)
  async function change(method, path, ad = false, analytics = false) {
    const before = requests.length
    await page.evaluate(([method,path]) => history[method](null,'',path),[method,path])
    id = await ready(path,ad,analytics,id)
    if ((!ad || !config.adScriptEnabled) && (!analytics || !config.analyticsEnabled)) assert.equal(requests.length,before)
  }
  await change('pushState','/' + query)
  await page.reload()
  id = await ready('/' + query,false,false,id)
  await page.goBack({ waitUntil:'commit' })
  id = await ready('/',true,true,id)
  await page.goForward({ waitUntil:'commit' })
  id = await ready('/' + query,false,false,id)
  await change('replaceState','/about/',true,true)
  assert.equal(await page.evaluate(() => document.referrer),'')
  await change('replaceState','/about/' + hash)
  await change('pushState','/developer/json-formatter/',false,true)
  await page.evaluate(() => {
    const link = document.createElement('a')
    link.download = 'R2SYNTH.json'
    document.body.append(link)
    link.dispatchEvent(new Event('click', {bubbles:true}))
    link.remove()
  })
  await page.fill('#json-input','R2SYNTH')
  await page.waitForFunction(() => document.querySelector('#json-input').value === 'R2SYNTH')
  await change('pushState','/developer/2fa/')
  await page.fill('#totp-secret','R2SYNTH')
  await page.evaluate(() => {
    window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}))
    document.dispatchEvent(new Event('visibilitychange'))
    window.dispatchEvent(new Event('focus'))
  })
  assert.equal(await ready('/developer/2fa/'),id)
  await change('replaceState','/',true,true)
  assert.equal(await page.evaluate(() => document.referrer),'')
  await page.locator('.skip-link').evaluate(link=>link.click())
  id = await ready('/#main-content',false,false,id)
  await change('replaceState','/office/',true,true)
  const visible = await page.evaluate(() => {
    location.hash = 'R2SYNTH'
    return location.hash.includes('R2SYNTH')
  })
  await ready('/office/' + hash,false,false,id)
  assert.equal(await page.evaluate(() => JSON.stringify(window.dataLayer ?? []).includes('R2SYNTH')),false)
  assert.equal(await page.evaluate(()=>!!window.gaProbe || !!window.adProbe),false)
  assert.equal(events.some(e=>e.search || e.referrer || e.sensitive),false)
  assert.equal(events.some(e=>e.hash),false)
  assert.equal(visible,false,'old document could read the new fragment')
  assert.equal(events.some(e=>e.kind==='init' && e.tag==='adProbe'),config.adScriptEnabled)
  assert.equal(events.some(e=>e.kind==='init' && e.tag==='gaProbe'),config.analyticsEnabled)
  assert.equal(events.some(e=>e.kind==='click' && e.download), config.analyticsEnabled, 'synthetic download attribute')
  assert.equal(events.some(e=>e.kind==='input' && e.input), config.analyticsEnabled, 'GA substitute on formerly permitted input')
  console.log('071', browser.browserType().name(), JSON.stringify({
    directHashVisibleBeforeNavigation:visible, hashEventsVisible:events.filter(e=>e.hash).length,
    nativeCacheRestores:events.filter(e=>e.kind==='restored').length, allowedInputVisible:events.some(e=>e.input), thirdPartyRequests:requests.length,
  }))
  if (!config.adScriptEnabled && !config.analyticsEnabled) {
    assert.deepEqual(requests, [])
    const legacy = await open()
    await legacy.addInitScript(() => Object.defineProperty(window, 'navigation', { value: undefined, configurable: true }))
    await legacy.goto(origin + '/office/')
    const oldDocument = await verifyPage(legacy, '/office/')
    const legacyState = await legacy.evaluate(() => {
      location.hash = 'R2SYNTH'
      return { navigationMissing: !window.navigation, hashVisible: location.hash.includes('R2SYNTH'), thirdParty: Boolean(window.adProbe || window.gaProbe || window.gtag || window.dataLayer) }
    })
    assert.equal(legacyState.navigationMissing, true)
    assert.equal(legacyState.thirdParty, false)
    await verifyPage(legacy, '/office/' + hash, false, false, oldDocument)
    assert.deepEqual(requests, [])
    console.log('085 legacy', browser.browserType().name(), JSON.stringify(legacyState))
    await legacy.close()
  }
  await context.close()
}
