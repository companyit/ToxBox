import { test, expect, hydrated, pages } from './helpers'
import { getToolCategory } from '../src/data/tools'

for (const theme of ['light','dark'] as const) {
  test('D102 responsive directory and screenshot '+theme, async ({page},info) => {
    await page.emulateMedia({colorScheme:theme,reducedMotion:'reduce'})
    for (const width of [320,375,768,1440]) {
      await page.setViewportSize({width,height:900})
      await page.goto('/');await hydrated(page)
      expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
      await expect(page.locator('.tool-card .capability')).toHaveCount(35)
      await expect(page.locator('#tool-search')).toBeVisible()
      if(width===1440) {
        expect((await page.locator('.tool-card').nth(3).boundingBox())!.y+(await page.locator('.tool-card').nth(3).boundingBox())!.height).toBeLessThan(900)
        await expect(page.locator('.command-hint')).toBeVisible()
      }
      await page.screenshot({path:info.outputPath('home-'+theme+'-'+width+'.png')})
    }
    await page.goto('/office/pdf-compress/');await hydrated(page)
    await expect(page.locator('.trust-strip')).toContainText('不上传')
    await expect(page.locator('#pdf-compress-file')).toHaveCSS('border-top-style','dashed')
    const question=page.locator('.guide-faq summary').first()
    await question.focus();await question.press('Enter')
    await expect(page.locator('.guide-faq').first()).toHaveAttribute('open','')
    await question.press('Enter')
    await expect(page.locator('.guide-faq').first()).not.toHaveAttribute('open','')
    await question.evaluate(el=>(el as HTMLElement).blur())
    await page.evaluate(()=>window.scrollTo(0,0))
    await page.screenshot({path:info.outputPath('pdf-'+theme+'.png'),fullPage:true})
  })
}
test('D102 all tools at 375 and 320 with 200 percent text',async ({page},info)=>{
  test.setTimeout(120000)
  const bounds=[]
  for(const item of pages.filter(p=>getToolCategory(p.routeName))) {
    await page.setViewportSize({width:375,height:812})
    await page.goto(item.path);await hydrated(page)
    const y=(await page.locator('#tool-operation').boundingBox())!.y
    bounds.push({path:item.path,y})
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),item.path).toBe(true)
    await page.setViewportSize({width:320,height:812})
    await page.evaluate(()=>document.documentElement.style.fontSize='200%')
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),item.path+' zoom').toBe(true)
  }
  await info.attach('mobile-positions',{body:JSON.stringify(bounds),contentType:'application/json'})
  expect(bounds.filter(b=>b.y>220)).toEqual([])
})
test('D102 reduced motion and forced colors',async ({page,browserName},info)=>{
  await page.emulateMedia({reducedMotion:'reduce',forcedColors:'active'})
  await page.setViewportSize({width:375,height:812})
  await page.goto('/'); await hydrated(page)
  const link=page.locator('.tool-card a').first()
  await link.focus()
  expect(await link.evaluate(el=>getComputedStyle(el).outlineStyle)).not.toBe('none')
  expect(await page.locator('.tool-card').first().evaluate(el=>getComputedStyle(el).transitionDuration)).toBe('0s')
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
  await page.screenshot({path:info.outputPath('forced-'+browserName+'.png')})
})

test.describe('D102 static FAQ without JavaScript',()=>{
  test.use({javaScriptEnabled:false})
  test('native disclosure keeps real questions and answers accessible',async ({page})=>{
    await page.goto('/office/pdf-compress/')
    const question=page.locator('.guide-faq').first()
    await expect(question.locator('p')).not.toBeVisible()
    await question.locator('summary').click()
    await expect(question.locator('p')).toBeVisible()
    await question.locator('summary').press('Enter')
    await expect(question.locator('p')).not.toBeVisible()
  })
})
