import { test, expect, pages, hydrated } from './helpers'
import { build } from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'node:path'
import config from '../config/adsense-readiness.json' with { type: 'json' }

const adElements = '.ad-slot,[data-ad-slot],[data-ad-client],ins.adsbygoogle,iframe[src*="googlesyndication"],#workdev-adsense,#workdev-google-tag'

test('E103 all static and hydrated routes have zero ad elements or space', async ({page}, info) => {
  test.setTimeout(120000)
  const measurements = []
  for (const item of [...pages, {routeName:'not-found',path:'/missing-ad-slot/'}]) {
    const response = await page.goto(item.path)
    expect(await response!.text()).not.toMatch(/class="ad-slot"|data-ad-slot=|data-ad-client=|<ins[^>]*adsbygoogle/)
    await hydrated(page)
    await expect(page.locator(adElements)).toHaveCount(0)
    expect(await page.evaluate(() => !Reflect.has(window,'gtag') && !Reflect.has(window,'dataLayer'))).toBe(true)
    const operation = page.locator('#tool-operation')
    if (await operation.count()) {
      for (const width of [375,1440]) {
        await page.setViewportSize({width,height:900})
        const gap = await operation.evaluate(el => {
          const sibling = el.nextElementSibling
          if (!sibling?.matches('.related-tools, .preset-links, .english-related')) return null
          const parentStyle = getComputedStyle(el.parentElement!)
          const gridGap = parentStyle.display === 'grid' ? parseFloat(parentStyle.rowGap) || 0 : 0
          return { actual:sibling.getBoundingClientRect().top-el.getBoundingClientRect().bottom, expected:parseFloat(getComputedStyle(sibling).marginTop) + gridGap }
        })
        expect(gap,item.path).not.toBeNull()
        expect(gap!.actual,item.path).toBeCloseTo(gap!.expected,0)
        measurements.push({route:item.routeName,width,...gap})
      }
    }
  }
  expect(measurements).toHaveLength(80)
  await info.attach('slot-gap-measurements',{body:JSON.stringify(measurements),contentType:'application/json'})
})

test('E103 navigation, sensitive tool and hash changes never insert an ad slot',async ({page})=>{
  await page.goto('/'); await hydrated(page)
  await page.getByRole('navigation',{name:'主导航'}).getByRole('link',{name:'办公工具'}).click()
  await expect(page).toHaveURL('/office/')
  await expect(page.locator(adElements)).toHaveCount(0)
  await Promise.all([page.waitForURL('**/office/pdf-merge/',{waitUntil:'load'}),page.locator('main a[href="/office/pdf-merge/"]').click()])
  await hydrated(page)
  await expect(page.locator(adElements)).toHaveCount(0)
  await page.getByRole('link',{name:'查看使用指南'}).click()
  await expect(page).toHaveURL(/#tool-guide$/)
  await expect(page.locator(adElements)).toHaveCount(0)
  await page.goBack()
  await expect(page.locator(adElements)).toHaveCount(0)
})

// Compile the actual component into an isolated in-memory fixture. Only this
// fixture substitutes the config; no release configuration or file is written.
async function enabledFixture() {
  const root = process.cwd()
  const result = await build({
    configFile:false,
    define:{'process.env.NODE_ENV':JSON.stringify('production')},
    logLevel:'silent',
    plugins:[vue(),{
      name:'e103-fixture',
      enforce:'pre',
      resolveId(id) {
        if (id.endsWith('config/adsense-readiness.json')) return '\0e103-test-config'
      },
      load(id) {
        if (id === '\0e103-test-config') return 'export default '+JSON.stringify({...config,adScriptEnabled:true})
      },
    }],
    resolve:{alias:{'@':path.join(root,'src')}},
    build:{write:false, lib:{entry:path.join(root,'tests/helpers/adSlotBrowserFixture.ts'),name:'AdSlotFixture',formats:['iife']},cssCodeSplit:false},
  })
  const outputs = Array.isArray(result) ? result : [result]
  const assets = outputs.flatMap(output => 'output' in output ? output.output : [])
  const js = assets.find(item=>item.type==='chunk')
  const css = assets.find(item=>item.type==='asset' && item.fileName.endsWith('.css'))
  if (!js || js.type!=='chunk' || !css || css.type!=='asset') throw Error('Fixture assets missing')
  return {js:js.code,css:typeof css.source==='string'?css.source:new TextDecoder().decode(css.source)}
}

test('E103 locally enabled synthetic slot reserves stable geometry before and after content',async ({page},info)=>{
  const fixture=await enabledFixture()
  const geometry=[]
  for (const width of [320,375,768,1440]) {
    await page.setViewportSize({width,height:900})
    await page.setContent('<style>body{margin:0}*{box-sizing:border-box}'+fixture.css+'</style><div id="fixture"></div>')
    await page.addScriptTag({content:fixture.js})
    const region=page.locator('[data-ad-slot="inline"]')
    await expect(region).toHaveCount(1)
    const before=(await region.boundingBox())!
    const afterBefore=(await page.locator('#after').boundingBox())!
    expect(before.height).toBe(width<768?100:120)
    expect(before.y-(await page.locator('#before').boundingBox())!.height).toBe(32)
    await page.evaluate(async () => {
      await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())))
      if (!PerformanceObserver.supportedEntryTypes.includes('layout-shift')) return
      const state = { value:0, observer:new PerformanceObserver(list => {
        for (const entry of list.getEntries()) {
          const shift = entry as PerformanceEntry & { value:number; hadRecentInput:boolean }
          if (!shift.hadRecentInput) state.value += shift.value
        }
      }) }
      state.observer.observe({ type:'layout-shift' })
      Reflect.set(window,'slotShiftMeasure',state)
    })
    await page.evaluate(()=>Reflect.get(window,'fillFixture')())
    await expect(page.locator('#fixture-content')).toBeVisible()
    const after=(await region.boundingBox())!
    const afterAfter=(await page.locator('#after').boundingBox())!
    expect(after).toEqual(before)
    expect(afterAfter).toEqual(afterBefore)
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
    const measuredCLS = await page.evaluate(async () => {
      await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())))
      const state = Reflect.get(window,'slotShiftMeasure') as {value:number;observer:PerformanceObserver}|undefined
      if (!state) return null
      for (const entry of state.observer.takeRecords()) {
        const shift = entry as PerformanceEntry & {value:number;hadRecentInput:boolean}
        if (!shift.hadRecentInput) state.value += shift.value
      }
      state.observer.disconnect()
      Reflect.deleteProperty(window,'slotShiftMeasure')
      return state.value
    })
    if (measuredCLS !== null) expect(measuredCLS).toBe(0)
    geometry.push({width,height:before.height,downstreamBefore:afterBefore.y,downstreamAfter:afterAfter.y,measuredCLS})
  }
  await info.attach('enabled-fixture-geometry',{body:JSON.stringify(geometry),contentType:'application/json'})
})
