import { test, expect, hydrated, pages } from './helpers'
import { getToolCategory } from '../src/data/tools'
import { PDFDocument } from 'pdf-lib'

test('B1 filtered CSV handoff preserves text and is cleared on reload', async ({page}) => {
  await page.goto('/office/csv-viewer/'); await hydrated(page)
  await page.locator('#csv-viewer-source').fill('id,name\n001,Alice\n002,Bob')
  await page.getByRole('button',{name:'查看表格'}).click()
  await page.locator('#csv-viewer-query').fill('Alice')
  await page.evaluate(()=>Reflect.set(window,'batchMarker',true))
  await page.getByRole('button',{name:/继续用.*CSV.*JSON/}).click()
  await expect(page.locator('#table-input')).toHaveValue('"id","name"\n"001","Alice"')
  expect(await page.evaluate(()=>Reflect.get(window,'batchMarker'))).toBe(true)
  expect(new URL(page.url()).search).toBe('')
  await page.reload()
  await expect(page.locator('#table-input')).toHaveValue('')
})
test('B1 merged PDF passes to split without selecting another file', async ({page}) => {
  await page.goto('/office/pdf-merge/'); await hydrated(page)
  const pdf=await PDFDocument.create(); pdf.addPage()
  const buffer=Buffer.from(await pdf.save())
  await page.getByLabel('选择或追加 PDF 文件').setInputFiles([{name:'one.pdf',mimeType:'application/pdf',buffer},{name:'two.pdf',mimeType:'application/pdf',buffer}])
  await expect(page.getByRole('status')).toContainText('检查通过')
  await page.getByRole('button',{name:'合并 PDF',exact:true}).click()
  await page.getByRole('button',{name:'继续拆分'}).click()
  await expect(page.locator('#split-mode')).toBeEnabled()
  await expect(page.locator('#split-pages')).toBeEnabled()
})
test('B2 scene, keyboard search, dialog focus and navigation', async ({page}) => {
  await page.goto('/'); await hydrated(page)
  await page.getByRole('button',{name:'表格与核对'}).click()
  await expect(page.locator('.tool-card')).toHaveCount(5)
  await page.locator('#tool-search').fill('Markdown')
  await expect(page.locator('.tool-card')).toHaveCount(1)
  const trigger=page.getByRole('button',{name:'快捷搜索工具'})
  await trigger.focus()
  await page.keyboard.press('Control+k')
  await expect(page.locator('#quick-search-input')).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(trigger).toBeFocused()
  await trigger.click()
  await page.locator('#quick-search-input').fill('PDF 压缩')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/office\/pdf-compress\/$/)
})
test('B3 mobile entry coordinates across all tools', async ({page},info) => {
  await page.setViewportSize({width:375,height:812})
  const results=[]
  for (const item of pages.filter(p=>getToolCategory(p.routeName))) {
    await page.goto(item.path); await hydrated(page)
    const bounds=await page.locator('#tool-operation').boundingBox()
    results.push({path:item.path,y:bounds?.y})
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),item.path).toBe(true)
  }
  await info.attach('mobile-positions',{body:JSON.stringify(results),contentType:'application/json'})
  expect(results).toHaveLength(35)
  expect(results.filter(item=>!item.y || item.y>220)).toEqual([])
})

test('B1 translation transfers text to all three destinations', async ({page}) => {
  await page.addInitScript(() => Object.defineProperty(window,'Translator',{configurable:true,value:{
    availability:async()=> 'available', create:async()=>({translate:async()=> '测试文本',destroy(){}})
  }}))
  for (const [label,selector] of [['文本整理','#cleanup-input'],['文本处理工作台','#workflow-input'],['文本差异对比','textarea']] as const) {
    await page.goto('/office/file-translation/'); await hydrated(page)
    await page.locator('#translation-source').fill('Hello')
    await page.getByRole('button',{name:'开始翻译'}).click()
    await expect(page.locator('#translation-result')).toHaveValue('测试文本')
    await page.getByRole('button',{name:'继续用'+label}).click()
    await expect(page.locator(selector).first()).toHaveValue('测试文本')
  }
})

test('B3 four new examples preserve existing user content', async ({page}) => {
  for (const [path,selector] of [
    ['/developer/regex-tester/','#regex-pattern'],
    ['/developer/url-query/','#query-source'],
    ['/office/record-diff/','#record-before'],
    ['/office/markdown-table/','#markdown-table-input']
  ]) {
    await page.goto(path!); await hydrated(page)
    const input=page.locator(selector!)
    const example=page.getByRole('button',{name:'填入示例'})
    await example.click()
    await expect(input).not.toHaveValue('')
    await input.fill('my private draft')
    await example.click()
    await expect(input).toHaveValue('my private draft')
  }
})

test('B1 Excel CSV output can continue to viewer, then filtered Excel', async ({page}) => {
  const {csvToExcel}=await import('../src/utils/excelCsv')
  const {buffer}=await csvToExcel('id,name\n001,Alice\n002,Bob')
  await page.goto('/office/excel-csv/'); await hydrated(page)
  await page.locator('#excel-direction').selectOption('excel-to-csv')
  await page.locator('#excel-file').setInputFiles({name:'sample.xlsx',mimeType:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',buffer:Buffer.from(buffer)})
  await expect(page.locator('#excel-sheet')).toBeVisible()
  await page.getByRole('button',{name:'开始转换',exact:true}).click()
  await page.getByRole('button',{name:'继续用CSV 查看与筛选'}).click()
  await expect(page.locator('#csv-viewer-source')).toHaveValue('"id","name"\n"001","Alice"\n"002","Bob"')
  await page.locator('#csv-viewer-query').fill('Alice')
  await page.getByRole('button',{name:'继续用Excel 与 CSV 转换'}).click()
  await expect(page.locator('#excel-source')).toHaveValue('"id","name"\n"001","Alice"')
})
test('B1 actual local OCR hands recognized text to cleanup', async ({page}) => {
  test.setTimeout(90000)
  await page.goto('/office/image-ocr/'); await hydrated(page)
  const png=await page.evaluate(()=>{
    const canvas=document.createElement('canvas');canvas.width=1400;canvas.height=420
    const context=canvas.getContext('2d')!
    context.fillStyle='white';context.fillRect(0,0,1400,420)
    context.fillStyle='black';context.font='64px Arial';context.fillText('LOCAL OCR TEST',70,100)
    return canvas.toDataURL('image/png').split(',')[1]!
  })
  await page.locator('#ocr-language').selectOption('eng')
  await page.locator('#ocr-file').setInputFiles({name:'local.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')})
  await page.getByRole('button',{name:'开始识别'}).click()
  await expect(page.getByRole('status')).toContainText('识别完成',{timeout:65000})
  const text=await page.locator('#ocr-result').inputValue()
  expect(text).toContain('LOCAL OCR TEST')
  await page.getByRole('button',{name:'继续用文本整理'}).click()
  await expect(page.locator('#cleanup-input')).toHaveValue(text)
})

test('B1 split multiple PDFs, merge, compress, reorganize and split again', async ({page}) => {
  await page.goto('/office/pdf-split/'); await hydrated(page)
  const document=await PDFDocument.create()
  document.addPage([200,400]);document.addPage([300,400])
  await page.locator('#split-file').setInputFiles({name:'two.pdf',mimeType:'application/pdf',buffer:Buffer.from(await document.save())})
  await expect(page.locator('#split-mode')).toBeEnabled()
  await page.locator('#split-mode').selectOption('pages')
  await page.getByRole('button',{name:'选择全部页面'}).click()
  await page.getByRole('button',{name:'导出所选页面'}).click()
  await page.getByRole('button',{name:'合并这些文件'}).click()
  await expect(page.getByRole('status')).toContainText('检查通过')
  await page.getByRole('button',{name:'合并 PDF',exact:true}).click()
  await page.getByRole('button',{name:'继续压缩'}).click()
  await page.getByRole('button',{name:'开始压缩'}).click()
  await page.getByRole('button',{name:'继续整理'}).click()
  await page.getByRole('button',{name:'导出整理后的 PDF'}).click({timeout:15000})
  await page.getByRole('button',{name:'继续拆分'}).click()
  await expect(page.locator('#split-mode')).toBeEnabled()
})
