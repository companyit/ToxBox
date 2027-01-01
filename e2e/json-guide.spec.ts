import { test, expect, hydrated } from './helpers'

const path = '/developer/json-formatter/'
for (const [width, height] of [[375, 812], [390, 320], [1024, 768]] as const) {
  test(`JSON 页内指南、选区与双向键盘 ${width}`, async ({page, browserName}, info) => {
    await page.setViewportSize({width, height})
    await page.goto(path)
    await hydrated(page)
    const input = page.locator('#json-input')
    const guide = page.locator('#tool-guide')
    const trigger = page.getByRole('button', {name:'查看使用指南'})
    const close = guide.getByRole('button', {name:'关闭指南并返回'})
    const last = guide.getByRole('button', {name:'关闭使用指南'})
    const text = JSON.stringify({rows:Array.from({length:100}, (_,i)=>i), value:'SYNTH_GUIDE'}, null, 2)
    await input.fill(text)
    await page.getByRole('button', {name:'压缩', exact:true}).click()
    await expect(trigger).toHaveAttribute('aria-controls','tool-guide')
    await expect(trigger).toHaveAttribute('aria-expanded','false')
    await input.evaluate((e:HTMLTextAreaElement)=>{
      e.focus()
      e.setSelectionRange(40,58)
      e.scrollTop=32
      window.scrollTo(0, 8)
    })
    const snapshot = () => page.evaluate(()=>{
      const e = document.querySelector<HTMLTextAreaElement>('#json-input')!
      return [e.selectionStart,e.selectionEnd,e.scrollTop,scrollY,history.length,location.href,performance.timeOrigin]
    })
    // Let the browser finish scrolling the caret into view before recording the baseline.
    await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))))
    const before = await snapshot()
    const requests:string[]=[]
    page.on('request',r=>requests.push(r.resourceType()))
    // A locator click may scroll the page before dispatching the pointer event.
    // Click the already visible control at its actual viewport position.
    const triggerBox = (await trigger.boundingBox())!
    const point = { x: triggerBox.x + triggerBox.width / 2, y: triggerBox.y + triggerBox.height / 2 }
    expect(await trigger.evaluate((element, position) => element.contains(document.elementFromPoint(position.x, position.y)), point)).toBe(true)
    await page.mouse.click(point.x, point.y)
    await expect(guide).toBeFocused()
    await expect(trigger).toHaveAttribute('aria-expanded','true')
    await expect(guide.locator('h3').first()).toBeInViewport()
    await last.click()
    await expect(trigger).toBeFocused()
    await expect.poll(snapshot).toEqual(before)
    await expect(input).toHaveValue(text)
    await expect(page.locator('#json-output')).toHaveValue(JSON.stringify(JSON.parse(text)))
    await trigger.press('Space')
    await expect(guide).toBeFocused()
    await page.keyboard.press('Tab')
    const ordinary = await close.evaluate(e => document.activeElement === e)
    if (browserName === 'webkit') {
      await last.focus()
      await page.keyboard.press('Shift+Tab')
      const reverse = await close.evaluate(e => document.activeElement === e)
      await info.attach('默认 Shift+Tab', {body:JSON.stringify({reverse}),contentType:'application/json'})
      await guide.focus()
      await page.keyboard.press('Alt+Tab')
      await expect(close).toBeFocused()
    }
    await info.attach('默认 Tab', {body:JSON.stringify({ordinary}),contentType:'application/json'})
    if (browserName !== 'webkit') expect(ordinary).toBe(true)
    await expect(close).toBeFocused()
    await expect(close).toHaveCSS('outline-style','solid')
    const tab = ordinary ? 'Tab' : 'Alt+Tab'
    // FAQ summaries are native keyboard controls, including on Chromium.
    const summaries = guide.locator('.guide-faq summary')
    for (let index = 0; index < await summaries.count(); index++) {
      await page.keyboard.press(tab)
      await expect(summaries.nth(index)).toBeFocused()
    }
    await page.keyboard.press(tab)
    await expect(last).toBeFocused()
    for (let index = await summaries.count() - 1; index >= 0; index--) {
      await page.keyboard.press('Shift+'+tab)
      await expect(summaries.nth(index)).toBeFocused()
    }
    await page.keyboard.press('Shift+'+tab)
    await expect(close).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(trigger).toBeFocused()
    await trigger.press('Enter')
    await expect(guide).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(trigger).toBeFocused()
    await expect(guide).toBeHidden()
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
    expect(requests).toEqual([])
  })
}

test('JSON 指南显式书签和历史往返', async ({page})=>{
  await page.goto(path+'#tool-guide')
  await hydrated(page)
  await expect(page.locator('#tool-guide')).toBeVisible()
  const draft = '{"synth":"history"}'
  const input = page.locator('#json-input')
  await input.fill(draft)
  await page.evaluate(()=>{location.hash='tool-operation'})
  await expect(page.locator('#tool-operation')).toBeFocused()
  await page.goBack()
  await expect(page.locator('#tool-guide')).toBeFocused()
  const draftOnBack = await input.inputValue() === draft
  expect(draftOnBack).toBe(true)
  await page.goForward()
  await expect(input).toHaveValue(draft)
  await expect(page.locator('#tool-operation')).toBeFocused()
})
