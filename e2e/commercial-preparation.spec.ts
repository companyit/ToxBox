import { test, expect, pages, hydrated } from './helpers'
const businessElements = '.recommendation-slot,[data-recommendation-slot],a[rel~="sponsored"],[data-ad-slot],#workdev-adsense,#workdev-google-tag,script[src*="fundingchoices"],script[src*="cookiebot"]'

test('E104 disabled commercial configuration across every preview route',async({page},info)=>{
  test.setTimeout(120000)
  const checked=[]
  for(const item of [...pages,{routeName:'not-found',path:'/missing-e104/'}]){
    const response=await page.goto(item.path)
    expect(await response!.text()).not.toMatch(/data-recommendation-slot=|data-ad-slot=|rel="sponsored|fundingchoicesmessages\.google\.com/)
    await hydrated(page)
    await expect(page.locator(businessElements)).toHaveCount(0)
    expect(await page.evaluate(()=>!Reflect.has(window,'gtag')&&!Reflect.has(window,'dataLayer')&&!Reflect.has(window,'__tcfapi'))).toBe(true)
    checked.push(item.routeName)
  }
  expect(checked).toHaveLength(49)
  await info.attach('checked-routes',{body:JSON.stringify(checked),contentType:'application/json'})
})

test('E104 about page has no commercial placeholder and unpublished ads.txt is absent',async({page},info)=>{
  for(const width of [375,1440]){
    await page.setViewportSize({width,height:900})
    await page.goto('/about/');await hydrated(page)
    const evidence=await page.evaluate(()=>{
      const heading=[...document.querySelectorAll('main h2')].find(item=>item.textContent==='网站如何持续维护')!
      const paragraph=heading.nextElementSibling!
      const next=paragraph.nextElementSibling
      return {adjacent:next?.matches('p')&&!!next.querySelector('a[href="/contact/"]'),gap:next!.getBoundingClientRect().top-paragraph.getBoundingClientRect().bottom,overflow:document.documentElement.scrollWidth>innerWidth}
    })
    expect(evidence.adjacent).toBe(true)
    expect(evidence.overflow).toBe(false)
    await expect(page.locator(businessElements)).toHaveCount(0)
    await page.screenshot({path:info.outputPath('about-'+width+'.png'),fullPage:true})
  }
  const response=await page.goto('/ads.txt')
  expect(response?.status()).toBe(404)
})
