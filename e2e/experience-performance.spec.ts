import {test,expect,hydrated} from './helpers'

test('分类搜索和首页多词语义，320px可操作及清除',async({page})=>{
 await page.setViewportSize({width:320,height:812})
 await page.goto('/');await hydrated(page)
 await page.locator('#tool-search').fill('OCR 英文')
 await expect(page.locator('.tool-card h3')).toHaveText(['图片文字识别 OCR'])
 await page.goto('/office/');await hydrated(page)
 const search=page.getByLabel('搜索本分类工具')
 await expect(page.locator('.category-grid .tool-card')).toHaveCount(21)
 await search.fill('PDF 下载 压缩')
 await expect(page.getByRole('heading',{name:'PDF 压缩',exact:true})).toBeVisible()
 await search.fill('JSON 格式化')
 await expect(page.locator('.category-grid .tool-card')).toHaveCount(0)
 await expect(page.getByText('没有匹配工具，请调整关键词或清除搜索。')).toBeVisible()
 await page.getByRole('button',{name:'清除搜索'}).click()
 await expect(search).toBeFocused();await expect(page.locator('.category-grid .tool-card')).toHaveCount(21)
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
 expect((await search.boundingBox())!.height).toBeGreaterThanOrEqual(44)
 await page.evaluate(()=>document.documentElement.style.fontSize='200%')
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
 await page.evaluate(()=>document.documentElement.style.fontSize='')
 await search.fill('PDF')
 await page.evaluate(()=>window.dispatchEvent(new Event('pagehide')))
 await expect(search).toHaveValue('')
 await page.goto('/developer/');await hydrated(page)
 await page.getByLabel('搜索本分类工具').fill('JSON 格式化')
 await expect(page.locator('.category-grid .tool-card h3')).toHaveText(['JSON 格式化与校验'])
})

test('Excel重型模块按需加载，取消迟到文件读取保持新输入',async({page})=>{
 const requests:string[]=[]
 page.on('request',req=>requests.push(new URL(req.url()).pathname))
 await page.goto('/office/excel-csv/');await hydrated(page)
 expect(requests.filter(p=>/\/assets\/excelCsv-.*\.js$/.test(p))).toEqual([])
 await page.locator('#excel-source').fill('id,name\n001,blue')
 await page.getByRole('button',{name:'开始转换'}).click()
 await expect(page.locator('#tool-operation tbody')).toContainText('001')
 expect(requests.some(p=>/\/assets\/excelCsv-.*\.js$/.test(p))).toBe(true)
 await page.evaluate(()=>{
  const original=File.prototype.arrayBuffer
  File.prototype.arrayBuffer=async function(){await new Promise(r=>setTimeout(r,300));return original.call(this)}
 })
 await page.locator('#excel-file').setInputFiles({name:'slow.csv',mimeType:'text/csv',buffer:Buffer.from('old,value')})
 await page.getByRole('button',{name:'取消',exact:true}).click()
 await expect(page.getByRole('status')).toContainText('已取消')
 await page.waitForTimeout(350)
 await expect(page.locator('#excel-source')).toHaveValue('id,name\n001,blue')
 await expect(page.locator('#tool-operation table')).toHaveCount(0)
})

test('CSV读取取消保留原文、可重试，移动文件操作触控目标',async({page})=>{
 await page.setViewportSize({width:320,height:812});await page.goto('/office/csv-viewer/');await hydrated(page)
 await page.locator('#csv-viewer-source').fill('id,name\n001,blue')
 await page.evaluate(()=>{
  const original=File.prototype.arrayBuffer
  File.prototype.arrayBuffer=async function(){await new Promise(r=>setTimeout(r,300));return original.call(this)}
 })
 await page.locator('#csv-viewer-file').setInputFiles({name:'slow.csv',mimeType:'text/csv',buffer:Buffer.from('old,value')})
 await page.getByRole('button',{name:'取消读取'}).click()
 await page.waitForTimeout(350)
 await expect(page.locator('#csv-viewer-source')).toHaveValue('id,name\n001,blue')
 await page.getByRole('button',{name:'查看表格'}).click()
 await expect(page.locator('#tool-operation tbody')).toContainText('001')
 const before=await page.evaluate(()=>{const create=URL.createObjectURL.bind(URL);let count=0;URL.createObjectURL=(data:Blob|MediaSource)=>{count++;return create(data)};Object.assign(window,{csvUrlCount:()=>count});return count})
 for(let i=0;i<2;i++){const pending=page.waitForEvent('download');await page.getByRole('button',{name:'下载筛选 CSV'}).click();expect((await pending).suggestedFilename()).toBe('filtered.csv')}
 expect(await page.evaluate(()=>(window as unknown as {csvUrlCount:()=>number}).csvUrlCount())).toBe(before+1)
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
 expect((await page.getByRole('button',{name:'下载筛选 CSV'}).boundingBox())!.height).toBeGreaterThanOrEqual(44)
})
