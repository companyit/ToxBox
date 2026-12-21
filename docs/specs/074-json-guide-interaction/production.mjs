// Run against the local dist after npm run build. No requests pass through to the network.
import assert from 'node:assert/strict'
import { chromium, firefox, webkit } from '@playwright/test'
import config from '../../../config/adsense-readiness.json' with { type: 'json' }

const origin = config.productionOrigin
const base = origin + '/developer/json-formatter/'
const draft = '{"key":"SYNTH_GUIDE_074"}'
async function inspect(engine) {
  const browser = await engine.launch()
  try {
    const ctx = await browser.newContext({serviceWorkers:'block'})
    const external = [], errors = []
    await ctx.route('**/*', route => {
      const req = route.request()
      const url = new URL(req.url())
      if (req.postData() || req.url().includes('SYNTH_GUIDE_074')) errors.push('payload')
      if (url.origin !== origin) {
        external.push(url.hostname)
        if (url.hostname !== 'www.googletagmanager.com' || url.pathname !== '/gtag/js' || req.headers().referer) {
          errors.push('unexpected request')
          return route.abort()
        }
        return route.fulfill({contentType:'application/javascript',body:'window.stubLoaded = true'})
      }
      const file = url.pathname.endsWith('/') ? url.pathname+'index.html' : url.pathname
      return route.fulfill({path:'dist'+file})
    })
    const page = await ctx.newPage()
    page.setDefaultTimeout(8000)
    page.on('pageerror',()=>errors.push('pageerror'))
    const baseline = async () => page.evaluate(() => ({
      href:location.href, length:history.length, time:performance.timeOrigin,
      queue:JSON.stringify(window.dataLayer ?? []), cookie:document.cookie,
      local:JSON.stringify(localStorage), session:JSON.stringify(sessionStorage),
    }))
    for (const suffix of ['', '?test=', '#tool-guide']) {
      await page.goto(base+suffix)
      const trigger = page.locator('button[aria-controls=tool-guide]')
      await trigger.waitFor()
      if (!suffix) await page.waitForFunction(()=>window.stubLoaded)
      assert.deepEqual(external.splice(0),suffix ? [] : ['www.googletagmanager.com'])
      const before = await baseline()
      await page.fill('#json-input', draft)
      await page.locator('#tool-operation .action-primary').click()
      const output = JSON.stringify(JSON.parse(draft),null,2)
      if (suffix.startsWith('#')) await page.locator('.guide-header button').click()
      await trigger.click()
      await page.waitForFunction(()=>document.activeElement.id==='tool-guide')
      await page.keyboard.press('Escape')
      await page.waitForFunction(()=>document.activeElement.getAttribute('aria-expanded')==='false')
      assert.equal(await page.inputValue('#json-input'),draft)
      assert.equal(await page.inputValue('#json-output'),output)
      assert.deepEqual(await baseline(),before)
      assert.deepEqual(external,[])
      assert.deepEqual(errors,[])
    }
    // Same browser, native controls only. Distinguish engine policy from Vue handlers.
    const control = await ctx.newPage()
    await control.setContent('<textarea></textarea><button>Help</button><textarea></textarea>')
    const keys = {}
    for (const key of ['Tab','Shift+Tab','Alt+Tab']) {
      await control.locator('textarea').nth(key==='Shift+Tab'?1:0).focus()
      await control.keyboard.press(key)
      keys[key] = await control.evaluate(()=>document.activeElement.tagName)
    }
    console.log(JSON.stringify({engine:engine.name(),pairs:3,errors,external,control:keys}))
  } finally { await browser.close() }
}
for (const engine of [chromium,firefox,webkit]) await inspect(engine)
