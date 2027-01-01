import { test, expect, hydrated } from './helpers'

// Native Translator protocol fixture validates our application independently of model availability.
async function installTranslator(page: import('@playwright/test').Page) {
  await page.addInitScript(() => {
    const state = { created: 0, destroyed: 0, calls: [] as string[], delayed: false, delayedCreate: false, fail: false, available: 'downloadable', pending: undefined as ((value: string)=>void)|undefined, finishCreate: undefined as (()=>void)|undefined }
    Reflect.set(window, 'translationFixture', state)
    Object.defineProperty(window, 'Translator', { configurable: true, value: {
      availability: async () => state.available,
      create: async ({ monitor }: { monitor: (target: EventTarget)=>void }) => {
        state.created++; const events = new EventTarget(); monitor(events)
        events.dispatchEvent(new ProgressEvent('downloadprogress', { loaded: 0.5, total: 1 }))
        const instance = { destroy: () => { state.destroyed++ }, translate: async (text:string)=>{
          state.calls.push(text)
          if(state.fail) throw new Error('PRIVATE ENGINE ERROR')
          if(state.delayed) return new Promise<string>(resolve=>{state.pending=resolve})
          return text === 'Hello' ? '你好' : text === '世界' ? 'world' : `译:${text}`
        } }
        if (state.delayedCreate) await new Promise<void>(resolve=>{state.finishCreate=resolve})
        return instance
      },
    } })
    Object.defineProperty(navigator, 'clipboard', { configurable:true, value: { writeText: async (text:string)=>{Reflect.set(window,'copiedTranslation',text)} } })
  })
}

test('本地文件导入、明确启动、双向、复制、TXT与离页', async ({ page }) => {
  await installTranslator(page)
  await page.setViewportSize({width:320,height:812})
  await page.goto('/'); await hydrated(page)
  await page.getByLabel('搜索工具',{exact:true}).fill('文件翻译')
  await Promise.all([page.waitForURL('**/office/file-translation/', {waitUntil:'load'}), page.getByRole('link',{name:/打开工具.*文件翻译/}).click()])
  await hydrated(page)
  const input=page.locator('#translation-source'), result=page.locator('#translation-result'), run=page.getByRole('button',{name:'开始翻译'})
  await expect(page.locator('#translation-capability')).toContainText('首次')
  await page.locator('#translation-file').setInputFiles({name:'private.txt',mimeType:'text/plain',buffer:Buffer.from('Hello\r\n\r\nHello')})
  await expect(input).toHaveValue('Hello\n\nHello')
  expect(await page.evaluate(()=>Reflect.get(window,'translationFixture').created)).toBe(0)
  await run.click(); await expect(result).toHaveValue('你好\n\n你好')
  await page.getByRole('button',{name:'复制译文'}).click()
  expect(await page.evaluate(()=>Reflect.get(window,'copiedTranslation'))).toBe('你好\n\n你好')
  const pending=page.waitForEvent('download'); await page.getByRole('button',{name:'下载 TXT'}).click()
  const file=await pending; expect(file.suggestedFilename()).toBe('translation.txt')
  const chunks:Buffer[]=[];for await(const chunk of await file.createReadStream())chunks.push(Buffer.from(chunk));expect(Buffer.concat(chunks).toString()).toBe('你好\n\n你好')
  await page.getByLabel('翻译方向').selectOption('zh-en'); await expect(result).toHaveValue('')
  await input.fill('世界'); await run.click(); await expect(result).toHaveValue('world')
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
  await page.evaluate(()=>document.documentElement.style.fontSize='200%')
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
  await page.evaluate(()=>document.documentElement.style.fontSize='')
  await page.evaluate(()=>window.dispatchEvent(new Event('pagehide'))); await expect(input).toHaveValue(''); await expect(result).toHaveValue('')
})

test('取消、输入重选、读取失败、迟到结果及固定错误', async ({ page }) => {
  await installTranslator(page); await page.goto('/office/file-translation/'); await hydrated(page)
  const input=page.locator('#translation-source'), result=page.locator('#translation-result'), status=page.locator('#translation-status'), run=page.getByRole('button',{name:'开始翻译'})
  await input.fill('Hello'); await page.locator('#translation-file').setInputFiles({name:'bad.txt',mimeType:'text/plain',buffer:Buffer.from([0xff])})
  await expect(status).toContainText('UTF-8'); await expect(input).toHaveValue('Hello')
  await page.evaluate(()=>{Reflect.get(window,'translationFixture').delayed=true});await run.click()
  await expect(status).toContainText('正在本地翻译')
  await page.getByRole('button',{name:'取消翻译'}).click();await expect(status).toContainText('已取消')
  await page.evaluate(()=>{const s=Reflect.get(window,'translationFixture');s.pending('STALE');s.delayed=false;s.fail=true})
  await expect(result).toHaveValue(''); await expect(input).toHaveValue('Hello')
  await run.click(); await expect(status).toContainText('本地翻译失败'); await expect(status).not.toContainText('PRIVATE ENGINE ERROR')
  await page.evaluate(()=>{const s=Reflect.get(window,'translationFixture');s.fail=false;const original=File.prototype.arrayBuffer;File.prototype.arrayBuffer=async function(){await new Promise(r=>setTimeout(r,200));return original.call(this)}})
  await page.locator('#translation-file').setInputFiles({name:'old.txt',mimeType:'text/plain',buffer:Buffer.from('old')})
  await page.getByRole('button',{name:'取消读取'}).click();await page.waitForTimeout(250);await expect(input).toHaveValue('Hello')
  await run.click();await expect(result).toHaveValue('你好');expect(await page.evaluate(()=>Reflect.get(window,'translationFixture').destroyed)).toBeGreaterThanOrEqual(3)
})

test('不支持浏览器时保留文本，无隐式云服务', async ({ page }) => {
  await page.addInitScript(()=>Object.defineProperty(window,'Translator',{configurable:true,value:undefined}))
  await page.goto('/office/file-translation/'); await hydrated(page)
  await expect(page.locator('#translation-capability')).toContainText('不支持')
  await page.locator('#translation-source').fill('Hello')
  await expect(page.getByRole('button',{name:'开始翻译'})).toBeDisabled()
  await page.getByRole('button',{name:'重新检查'}).click();await expect(page.locator('#translation-source')).toHaveValue('Hello')
  await expect(page.locator('meta[name=robots]')).toHaveAttribute('content','noindex,follow')
})

test('准备模型可取消，晚到实例销毁，下载失败可复制', async ({ page }) => {
  await installTranslator(page); await page.goto('/office/file-translation/'); await hydrated(page)
  const input=page.locator('#translation-source'), result=page.locator('#translation-result'), status=page.locator('#translation-status')
  await input.fill('Hello')
  await page.evaluate(()=>{Reflect.get(window,'translationFixture').delayedCreate=true})
  await page.getByRole('button',{name:'开始翻译'}).click()
  await expect(status).toContainText('准备语言模型')
  await page.getByRole('button',{name:'取消翻译'}).click()
  await page.evaluate(()=>{const s=Reflect.get(window,'translationFixture');s.finishCreate();s.delayedCreate=false})
  await expect.poll(()=>page.evaluate(()=>Reflect.get(window,'translationFixture').destroyed)).toBe(1)
  await expect(result).toHaveValue('')
  await page.getByRole('button',{name:'开始翻译'}).click(); await expect(result).toHaveValue('你好')
  await page.evaluate(()=>{URL.createObjectURL=()=>{throw Error('blocked')}})
  await page.getByRole('button',{name:'下载 TXT'}).click();await expect(status).toContainText('可复制译文')
  await page.getByRole('button',{name:'复制译文'}).click();await expect(status).toContainText('已复制')
})

test('超时及晚到模型隔离，复制失败回焦并选中译文', async ({ page }) => {
  await installTranslator(page); await page.clock.install(); await page.goto('/office/file-translation/');await hydrated(page)
  const input=page.locator('#translation-source'), result=page.locator('#translation-result'), status=page.locator('#translation-status')
  await input.fill('Hello'); await page.evaluate(()=>{Reflect.get(window,'translationFixture').delayedCreate=true})
  await page.getByRole('button',{name:'开始翻译'}).click()
  await page.clock.fastForward(180001); await expect(status).toContainText('超过 180 秒')
  await page.evaluate(()=>{const s=Reflect.get(window,'translationFixture');s.finishCreate();s.delayedCreate=false})
  await expect.poll(()=>page.evaluate(()=>Reflect.get(window,'translationFixture').destroyed)).toBe(1)
  await expect(input).toHaveValue('Hello'); await expect(result).toHaveValue('')
  await page.getByRole('button',{name:'开始翻译'}).click();await expect(result).toHaveValue('你好')
  await page.evaluate(()=>{Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:()=>Promise.reject(Error('blocked'))}})})
  await page.getByRole('button',{name:'复制译文'}).click();await expect(status).toContainText('手动复制');await expect(result).toBeFocused()
  expect(await result.evaluate((node:HTMLTextAreaElement)=>node.selectionEnd-node.selectionStart)).toBe(2)
})

test('IN34 译文反向接力、显式再次翻译及撤销', async ({ page }) => {
  await installTranslator(page)
  await page.setViewportSize({ width: 320, height: 900 })
  await page.goto('/office/file-translation/'); await hydrated(page)
  const input = page.locator('#translation-source'), result = page.locator('#translation-result')
  await input.fill('Hello')
  await page.getByRole('button', { name: '开始翻译' }).click()
  await expect(result).toHaveValue('你好')
  await page.getByRole('button', { name: '将译文作为反向原文' }).click()
  await expect(input).toHaveValue('你好')
  await expect(page.getByLabel('翻译方向')).toHaveValue('zh-en')
  await expect(result).toHaveValue('')
  expect(await page.evaluate(() => Reflect.get(window, 'translationFixture').created)).toBe(1)
  await page.getByRole('button', { name: '开始翻译' }).click()
  await expect(result).toHaveValue('译:你好')
  await page.getByRole('button', { name: '撤销结果接力' }).click()
  await expect(input).toHaveValue('Hello')
  await expect(input).toBeFocused()
  await expect(page.getByLabel('翻译方向')).toHaveValue('en-zh')
  await expect(result).toHaveValue('')
  await page.getByRole('button', { name: '开始翻译' }).click()
  await expect(result).toHaveValue('你好')
  await page.getByRole('button', { name: '将译文作为反向原文' }).click()
  await input.fill('世界')
  await expect(page.getByRole('button', { name: '撤销结果接力' })).toHaveCount(0)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
})
