import { test,expect,hydrated } from './helpers'
import {readFile} from 'node:fs/promises'
async function image(page:import('@playwright/test').Page,lines:string[]){
 const base64=await page.evaluate(lines=>{
  const canvas=document.createElement('canvas');canvas.width=1400;canvas.height=420
  const ctx=canvas.getContext('2d')!
  ctx.fillStyle='#ffffff';ctx.fillRect(0,0,canvas.width,canvas.height)
  ctx.fillStyle='#000000';ctx.font='64px "PingFang SC", Arial, sans-serif';ctx.textBaseline='top'
  lines.forEach((line,i)=>ctx.fillText(line,70,60+i*100))
  return canvas.toDataURL('image/png').split(',')[1]!
 },lines)
 return Buffer.from(base64,'base64')
}
for(const sample of [
 {lang:'eng',lines:['LOCAL OCR TEST','HELLO WORLD'],expected:['LOCAL OCR TEST','HELLO WORLD']},
 {lang:'chi_sim',lines:['本地文字识别','图片识别测试'],expected:['本地文字识别','图片识别测试']},
 {lang:'eng+chi_sim',lines:['本地文字识别','HELLO WORLD'],expected:['本地文字识别','HELLO WORLD']},
])test('真实OCR '+sample.lang,async({page},info)=>{
 test.setTimeout(90000)
 await page.setViewportSize({width:375,height:812})
 const resources:string[]=[]
 page.on('request',req=>{if(req.url().includes('/ocr-assets/'))resources.push(new URL(req.url()).pathname)})
 await page.goto('/office/image-ocr/');await hydrated(page)
 expect(resources).toEqual([])
 const storage=await page.evaluate(async()=>[JSON.stringify(localStorage),JSON.stringify(sessionStorage),typeof indexedDB.databases==='function'?(await indexedDB.databases()).map(x=>x.name).sort():[]])
 await page.locator('#ocr-language').selectOption(sample.lang)
 const buffer=await image(page,sample.lines)
 await page.locator('#ocr-file').setInputFiles({name:'SYNTH_PRIVATE_IMAGE.png',mimeType:'image/png',buffer})
 await expect(page.getByRole('button',{name:'开始识别'})).toBeEnabled()
 expect(resources).toEqual([])
 await page.getByRole('button',{name:'开始识别'}).click()
 await expect(page.getByRole('status')).toContainText('识别完成',{timeout:65000})
 await expect(page.getByRole('img',{name:'待识别的本地原图'})).toBeVisible()
 await expect(page.locator('.ocr-filename')).toContainText('1400 × 420')
 const text=await page.locator('#ocr-result').inputValue()
 for(const value of sample.expected){
  if(/[\u4e00-\u9fff]/.test(value))expect(text.replace(/\s/g,'')).toContain(value)
  else expect(text.replace(/\s+/g,' ')).toContain(value)
 }
 await page.evaluate(()=>{Object.defineProperty(navigator,'clipboard',{value:{writeText:async(text:string)=>{Object.assign(window,{copiedOcrText:text})}}})})
 await page.getByRole('button',{name:'复制文字'}).click()
 await expect(page.getByRole('status')).toContainText('已复制')
 expect(await page.evaluate(()=>(window as unknown as {copiedOcrText:string}).copiedOcrText)).toBe(text)
 const download=page.waitForEvent('download')
 await page.getByRole('link',{name:'下载 TXT'}).click()
 expect(await readFile((await(await download).path())!,'utf8')).toBe(text)
 if(sample.lang==='eng'){
  await page.getByRole('checkbox',{name:'删除空白行'}).check()
  await page.getByRole('button',{name:'整理提取文字'}).click()
  const cleaned=text.replace(/\r\n?/g,'\n').split('\n').map(line=>line.trim()).filter(Boolean).join('\n')
  await expect(page.getByRole('textbox',{name:'整理结果',exact:true})).toHaveValue(cleaned)
  await expect(page.locator('#ocr-result')).toHaveValue(text)
  const cleanedDownload=page.waitForEvent('download')
  await page.getByRole('button',{name:'下载整理结果 TXT'}).click()
  expect(await readFile((await(await cleanedDownload).path())!,'utf8')).toBe(cleaned)
  await page.getByRole('checkbox',{name:'删除空白行'}).uncheck()
  await expect(page.getByRole('textbox',{name:'整理结果',exact:true})).toHaveCount(0)
 }
 if(sample.lang!=='eng'){
  await page.getByRole('checkbox',{name:'合并相邻汉字间空格'}).check()
  const compact=await page.locator('#ocr-result').inputValue()
  expect(compact).toBe(text.replace(/(\p{Script=Han})[ \t\u00a0]+(?=\p{Script=Han})/gu,'$1'))
  const compactDownload=page.waitForEvent('download');await page.getByRole('link',{name:'下载 TXT'}).click()
  expect(await readFile((await(await compactDownload).path())!,'utf8')).toBe(compact)
  await page.getByRole('checkbox',{name:'合并相邻汉字间空格'}).uncheck()
  await expect(page.locator('#ocr-result')).toHaveValue(text)
 }
 expect(resources).toContain('/ocr-assets/worker-local.js')
 expect(resources).toContain('/ocr-assets/tesseract-core-lstm.wasm')
 for(const lang of sample.lang.split('+'))expect(resources).toContain('/ocr-assets/lang/'+lang+'.traineddata.gz')
 expect(resources.every(path=>path.startsWith('/ocr-assets/'))).toBe(true)
 expect(await page.evaluate(async()=>[JSON.stringify(localStorage),JSON.stringify(sessionStorage),typeof indexedDB.databases==='function'?(await indexedDB.databases()).map(x=>x.name).sort():[]])).toEqual(storage)
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(375)
 await page.evaluate(()=>window.dispatchEvent(new Event('pagehide')))
 await expect(page.locator('#ocr-result')).toHaveValue('')
 await expect(page.getByRole('link',{name:'下载 TXT'})).toHaveCount(0)
 await info.attach('ocr-evidence',{body:JSON.stringify({language:sample.lang,expected:sample.expected,actual:text,resources:[...new Set(resources)],storageUnchanged:true}),contentType:'application/json'})
})
test('无效图片、启动阶段取消及本地模型请求失败',async({page})=>{
 test.setTimeout(90000)
 await page.goto('/office/image-ocr/');await hydrated(page)
 const input=page.locator('#ocr-file')
 await input.setInputFiles({name:'bad.png',mimeType:'image/png',buffer:Buffer.from('bad')})
 await expect(page.getByRole('status')).toContainText('图片格式')
 await expect(page.getByRole('button',{name:'开始识别'})).toBeDisabled()
 await input.setInputFiles({name:'synthetic.png',mimeType:'image/png',buffer:await image(page,['HELLO WORLD'])})
 await page.locator('#ocr-language').selectOption('eng')
 await page.getByRole('button',{name:'开始识别'}).click()
 await page.getByRole('button',{name:'取消识别'}).click()
 await expect(page.getByRole('status')).toContainText('取消')
 await expect(page.locator('#ocr-result')).toHaveValue('')
 await page.route('**/ocr-assets/lang/eng.traineddata.gz',route=>route.fulfill({status:404,body:''}))
 await page.getByRole('button',{name:'开始识别'}).click()
 await expect(page.getByRole('status')).toContainText('失败',{timeout:65000})
 await expect(page.getByRole('link',{name:'下载 TXT'})).toHaveCount(0)
})

test('OCR换图竞态、下载链接失败仍保留原文及可复制',async({page})=>{
 test.setTimeout(90000)
 await page.setViewportSize({width:320,height:812})
 await page.goto('/office/image-ocr/');await hydrated(page)
 await page.evaluate(()=>{
  const read=File.prototype.arrayBuffer
  File.prototype.arrayBuffer=async function(){if(this.name==='slow.png')await new Promise(r=>setTimeout(r,300));return read.call(this)}
  const create=URL.createObjectURL.bind(URL)
  URL.createObjectURL=(blob:Blob|MediaSource)=>{if(blob instanceof Blob&&blob.type.startsWith('text/plain'))throw Error('synthetic failure');return create(blob)}
 })
 const picker=page.locator('#ocr-file')
 await picker.setInputFiles({name:'slow.png',mimeType:'image/png',buffer:await image(page,['OLD TEXT'])})
 await picker.setInputFiles({name:'new.png',mimeType:'image/png',buffer:await image(page,['HELLO WORLD','LOCAL OCR TEST'])})
 await expect(page.locator('.ocr-filename')).toContainText('new.png')
 await page.locator('#ocr-language').selectOption('eng')
 await page.getByRole('button',{name:'开始识别'}).click()
 await expect(page.getByRole('status')).toContainText('可复制文字',{timeout:65000})
 await expect(page.locator('#ocr-result')).toHaveValue(/HELLO WORLD/)
 await expect(page.getByRole('button',{name:'复制文字'})).toBeEnabled()
 await expect(page.getByRole('link',{name:'下载 TXT'})).toHaveCount(0)
 await expect(page.locator('.ocr-filename')).toContainText('new.png')
 await expect(page.getByRole('img',{name:'待识别的本地原图'})).toBeVisible()
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
 await page.getByRole('button',{name:'清空'}).click()
 await expect(page.getByRole('img',{name:'待识别的本地原图'})).toHaveCount(0)
 await expect(page.locator('#ocr-result')).toHaveValue('')
})
