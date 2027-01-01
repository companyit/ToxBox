import { test, expect, hydrated } from './helpers'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { PDFDocument } from 'pdf-lib'
import type { Page, TestInfo } from '@playwright/test'
const root=path.join(process.cwd(),'docs/product/105-growth-launch')
const samples=path.join(root,'samples')
async function capture(page:Page,info:TestInfo,file:string){
  if(info.project.name==='chromium') {
    await page.evaluate(()=>window.scrollTo(0,0))
    await page.screenshot({path:info.outputPath(file)})
  }
}
test('E105 home and exact JSON synthetic example',async({page},info)=>{
  await page.setViewportSize({width:1440,height:900})
  await page.goto('/');await hydrated(page)
  await expect(page.locator('.tool-card')).toHaveCount(35)
  await capture(page,info,'home-desktop.png')
  await page.setViewportSize({width:1440,height:1250})
  await page.goto('/developer/json-formatter/');await hydrated(page)
  await page.locator('#json-mode-exact').check()
  await page.locator('#json-input').fill((await readFile(path.join(samples,'precision.json'),'utf8')).trim())
  await page.getByRole('button',{name:'格式化',exact:true}).click()
  const output=page.locator('#json-output')
  await expect(output).toHaveValue(/9007199254740993/)
  expect(await output.inputValue()).toContain('1.2300')
  await capture(page,info,'json-exact.png')
  await page.setViewportSize({width:375,height:900})
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
  await page.evaluate(()=>window.scrollTo(0,0))
  await capture(page,info,'json-mobile.png')
})
test('E105 CSV preserves synthetic field identities',async({page},info)=>{
  await page.setViewportSize({width:1440,height:1450})
  await page.goto('/office/csv-json/');await hydrated(page)
  await page.locator('#table-csv-output').selectOption('objects')
  await page.locator('#table-input').fill(await readFile(path.join(samples,'records.csv'),'utf8'))
  await page.getByRole('button',{name:'转换表格',exact:true}).click()
  await expect(page.locator('#table-result')).toHaveValue(/9007199254740993/)
  expect(JSON.parse(await page.locator('#table-result').inputValue())).toEqual(JSON.parse(await readFile(path.join(samples,'records-expected.json'),'utf8')))
  await page.getByText('查看结果表格预览',{exact:true}).click()
  await expect(page.locator('#tool-operation table')).toContainText('9007199254740993')
  await capture(page,info,'csv-json.png')
})
test('E105 PDFs preserve exact order in a real local download',async({page},info)=>{
  await page.setViewportSize({width:1440,height:1200})
  await page.goto('/office/pdf-merge/');await hydrated(page)
  await page.locator('#pdf-files').setInputFiles([path.join(samples,'sample-a.pdf'),path.join(samples,'sample-b.pdf')])
  await expect(page.getByRole('status')).toContainText('检查通过')
  await page.getByRole('button',{name:'上移第 2 份文件'}).click()
  await page.getByRole('button',{name:'合并 PDF',exact:true}).click()
  const link=page.getByRole('link',{name:'下载 merged.pdf'})
  await expect(link).toBeVisible()
  await capture(page,info,'pdf-merge.png')
  const event=page.waitForEvent('download')
  await link.click()
  const output=await PDFDocument.load(await readFile((await (await event).path())!))
  expect(output.getPages().map(p=>p.getWidth())).toEqual([420,400])
})
