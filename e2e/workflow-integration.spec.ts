import { test, expect, hydrated } from './helpers'
import JSZip from 'jszip'
import { readFile } from 'node:fs/promises'

test('CSV筛选直接导出全集Excel，按需加载、文本保真与重复下载URL复用',async({page})=>{
  const requests:string[]=[];page.on('request',request=>requests.push(new URL(request.url()).pathname))
  await page.setViewportSize({width:320,height:812});await page.goto('/office/csv-viewer/');await hydrated(page)
  const input=page.locator('#csv-viewer-source'),query=page.locator('#csv-viewer-query'),excel=page.getByRole('button',{name:'下载筛选 Excel'})
  const source='id,note\n'+Array.from({length:25},(_,i)=>String(i).padStart(3,'0')+',"Alpha =SUM(1,2)"').join('\n')+'\n999,Beta'
  await input.fill(source);await page.getByRole('button',{name:'查看表格'}).click();await query.fill('Alpha')
  await expect(page.locator('#tool-operation tbody tr')).toHaveCount(20)
  expect(requests.some(p=>/\/assets\/excelCsv-.*\.js$/.test(p))).toBe(false)
  await page.evaluate(()=>{const create=URL.createObjectURL.bind(URL),revoke=URL.revokeObjectURL.bind(URL);const counts={created:0,revoked:0};Reflect.set(window,'exportCounts',counts);URL.createObjectURL=data=>{counts.created++;return create(data)};URL.revokeObjectURL=url=>{counts.revoked++;revoke(url)}})
  for(let i=0;i<2;i++){
    const pending=page.waitForEvent('download');await excel.click();const file=await pending
    expect(file.suggestedFilename()).toBe('filtered.xlsx')
    const zip=await JSZip.loadAsync(await readFile((await file.path())!));const sheet=await zip.file('xl/worksheets/sheet1.xml')!.async('string')
    expect(sheet.match(/<row r=/g)).toHaveLength(26);expect(sheet).toContain('>000<');expect(sheet).toContain('>024<');expect(sheet).toContain('Alpha =SUM(1,2)');expect(sheet).not.toContain('Beta');expect(sheet).not.toContain('<f>')
  }
  expect(requests.some(p=>/\/assets\/excelCsv-.*\.js$/.test(p))).toBe(true)
  expect(await page.evaluate(()=>Reflect.get(window,'exportCounts').created)).toBe(1)
  await query.fill('missing');expect(await page.evaluate(()=>Reflect.get(window,'exportCounts').revoked)).toBe(1)
  const header=page.waitForEvent('download');await excel.click();const zip=await JSZip.loadAsync(await readFile((await(await header).path())!));expect((await zip.file('xl/worksheets/sheet1.xml')!.async('string')).match(/<row r=/g)).toHaveLength(1)
  await expect(input).toHaveValue(source)
  await page.evaluate(()=>document.documentElement.style.fontSize='200%');expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
  await page.evaluate(()=>document.documentElement.style.fontSize='');await page.evaluate(()=>window.dispatchEvent(new Event('pagehide')));await expect(input).toHaveValue('');await expect(excel).toHaveCount(0)
})

test('Excel导出取消和筛选变化防迟到，无表头零匹配及超限仍可CSV',async({page})=>{
  await page.route('**/assets/excelCsv-*.js',async route=>{await new Promise(resolve=>setTimeout(resolve,400));await route.continue()})
  await page.goto('/office/csv-viewer/');await hydrated(page)
  const source=page.locator('#csv-viewer-source'),query=page.locator('#csv-viewer-query'),excel=page.getByRole('button',{name:'下载筛选 Excel'}),status=page.locator('#csv-viewer-status');let downloads=0;page.on('download',()=>downloads++)
  await source.fill('id,name\n001,Alpha\n002,Beta');await page.getByRole('button',{name:'查看表格'}).click();await excel.click();await page.getByRole('button',{name:'取消 Excel 导出'}).click();await expect(status).toContainText('已取消');await query.fill('Beta');await page.waitForTimeout(500);expect(downloads).toBe(0)
  const pending=page.waitForEvent('download');await excel.click();const file=await pending;const sheet=await(await JSZip.loadAsync(await readFile((await file.path())!))).file('xl/worksheets/sheet1.xml')!.async('string');expect(sheet).toContain('Beta');expect(sheet).not.toContain('Alpha')
  await page.getByLabel('首行作为表头').uncheck();await page.getByRole('button',{name:'查看表格'}).click();await query.fill('not found');await expect(excel).toBeDisabled()
  await page.getByLabel('首行作为表头').check();await source.fill('id\n'+Array.from({length:1000},(_,i)=>String(i)).join('\n'));await page.getByRole('button',{name:'查看表格'}).click();await excel.click();await expect(status).toContainText('1,000 行');await expect(page.getByRole('button',{name:'下载筛选 CSV'})).toBeEnabled();await expect(page.locator('#tool-operation tbody tr')).toHaveCount(20)
})

test('Base64双向结果接力、恢复、超限保留与离页清除',async({page})=>{
  await page.setViewportSize({width:320,height:812});await page.goto('/developer/base64/');await hydrated(page)
  const input=page.locator('#local-input'),result=page.locator('#local-result'),direction=page.locator('#base64-direction'),run=page.getByRole('button',{name:'转换',exact:true}),reverse=page.getByRole('button',{name:'将结果作为反向输入'}),undo=page.getByRole('button',{name:'撤销结果接力'})
  await input.fill('你好');await run.click();await expect(result).toHaveValue('5L2g5aW9');await reverse.click();await expect(input).toHaveValue('5L2g5aW9');await expect(direction).toHaveValue('decode');await expect(result).toHaveValue('');await expect(input).toBeFocused();await expect(undo).toBeVisible()
  await run.click();await expect(result).toHaveValue('你好');await undo.click();await expect(input).toHaveValue('你好');await expect(direction).toHaveValue('encode');await expect(result).toHaveValue('');await expect(undo).toHaveCount(0)
  await run.click();await reverse.click();await input.fill('new');await expect(undo).toHaveCount(0)
  await direction.selectOption('encode');await input.fill('a'.repeat(80000));await run.click();const large=await result.inputValue();expect(large.length).toBeGreaterThan(100000);await reverse.click();await expect(page.locator('#local-status')).toContainText('超过输入上限');await expect(input).toHaveValue('a'.repeat(80000));await expect(result).toHaveValue(large)
  await input.fill('你好');await run.click();await reverse.click();await page.evaluate(()=>window.dispatchEvent(new Event('pagehide')));await expect(input).toHaveValue('');await expect(undo).toHaveCount(0)
})

test('JSON/YAML与URL接力保留模式，恢复原文，手动操作',async({page})=>{
  await page.goto('/developer/json-yaml/');await hydrated(page)
  const input=page.locator('#table-input'),result=page.locator('#table-result'),direction=page.locator('#table-direction'),run=page.getByRole('button',{name:'转换格式'}),reverse=page.getByRole('button',{name:'将结果作为反向输入'})
  await input.fill('{"id":"001"}');await run.click();await expect(result).toHaveValue(/id:.*001/);const yaml=await result.inputValue();await reverse.click();await expect(input).toHaveValue(yaml);await expect(direction).toHaveValue('yaml-to-json');await expect(result).toHaveValue('');await run.click();await expect(result).toHaveValue(/"id": "001"/);await page.getByRole('button',{name:'撤销结果接力'}).click();await expect(input).toHaveValue('{"id":"001"}');await expect(direction).toHaveValue('json-to-yaml')
  await page.goto('/developer/url-encoder/');await hydrated(page);const urlInput=page.locator('#url-input'),urlOutput=page.locator('#url-output')
  await urlInput.fill('a b');await page.getByRole('button',{name:'编码',exact:true}).click();await expect(urlOutput).toHaveValue('a%20b');await page.getByRole('button',{name:'将结果作为输入'}).click();await expect(urlInput).toHaveValue('a%20b');await expect(urlOutput).toHaveValue('');await page.getByRole('button',{name:'解码',exact:true}).click();await expect(urlOutput).toHaveValue('a b');await page.getByRole('button',{name:'撤销结果接力'}).click();await expect(urlInput).toHaveValue('a b');await expect(urlOutput).toHaveValue('')
})

test('文本整理与工作台直接统计、空结果接力及一次撤销',async({page})=>{
  await page.setViewportSize({width:375,height:812});await page.goto('/office/text-cleanup/');await hydrated(page)
  const input=page.locator('#cleanup-input'),result=page.locator('#cleanup-result'),run=page.getByRole('button',{name:'处理文本'})
  await input.fill('  a b  \n  c  ');await run.click();await expect(result).toHaveValue('a b\nc');await expect(page.locator('.result-statistics dl')).toContainText('去空白字符数3');await expect(page.locator('.result-statistics dl')).toContainText('词段数（按空白分隔）3')
  await page.getByRole('button',{name:'将结果作为输入'}).click();await expect(input).toHaveValue('a b\nc');await expect(result).toHaveValue('');await page.getByRole('button',{name:'撤销结果接力'}).click();await expect(input).toHaveValue('  a b  \n  c  ')
  await page.locator('#cleanup-operation').selectOption('remove-empty');await input.fill('  ');await run.click();await expect(result).toHaveValue('');await expect(page.locator('.result-statistics dl')).toContainText('去空白字符数0');await page.getByRole('button',{name:'将结果作为输入'}).click();await expect(input).toHaveValue('');await page.getByRole('button',{name:'撤销结果接力'}).click();await expect(input).toHaveValue('  ')
  await page.goto('/office/text-workbench/');await hydrated(page);const work=page.locator('#workflow-input');await work.fill(' b \na\n b ');await page.getByRole('button',{name:'运行流程'}).click();await expect(page.locator('#workflow-output')).toHaveValue('a\nb');await expect(page.locator('.result-statistics dl')).toContainText('非空行数2');await page.getByRole('button',{name:'将结果作为输入'}).click();await expect(work).toHaveValue('a\nb');await expect(page.locator('.workflow-result')).toHaveCount(0);await expect(page.locator('.workflow-steps li')).toHaveCount(4);await page.getByRole('button',{name:'撤销结果接力'}).click();await expect(work).toHaveValue(' b \na\n b ')
})

test('六个联动工作台响应式布局与200%字号',async({page},info)=>{
  test.setTimeout(120_000)
  const scenarios=[
    ['csv-viewer','/office/csv-viewer/','#csv-viewer-source','id,note\n001,Alpha\n002,Beta','查看表格','.viewer-table'],
    ['base64','/developer/base64/','#local-input','你好','转换','#local-result'],
    ['json-yaml','/developer/json-yaml/','#table-input','{"id":"001"}','转换格式','#table-result'],
    ['url-encoder','/developer/url-encoder/','#url-input','a b','编码','#url-output'],
    ['text-cleanup','/office/text-cleanup/','#cleanup-input','  a b  \n  c  ','处理文本','#cleanup-result'],
    ['text-workbench','/office/text-workbench/','#workflow-input',' b \na\n b ','运行流程','#workflow-output'],
  ] as const
  const measurements:{tool:string,width:number,font:number,actual:number}[]=[]
  for(const [tool,path,input,value,button,result] of scenarios){
    await page.setViewportSize({width:320,height:812});await page.goto(path);await hydrated(page)
    await page.locator(input).fill(value);await page.getByRole('button',{name:button,exact:true}).click();await expect(page.locator(result)).toBeVisible()
    if(tool!=='csv-viewer')await expect(page.locator(result)).not.toHaveValue('')
    for(const width of [320,375,768,1440]){
      await page.setViewportSize({width,height:812});const actual=await page.evaluate(()=>document.documentElement.scrollWidth);measurements.push({tool,width,font:100,actual});expect(actual,`${tool} ${width}`).toBeLessThanOrEqual(width)
    }
    await page.setViewportSize({width:320,height:812});await page.evaluate(()=>document.documentElement.style.fontSize='200%')
    const actual=await page.evaluate(()=>document.documentElement.scrollWidth);measurements.push({tool,width:320,font:200,actual});expect(actual,`${tool} 200%`).toBeLessThanOrEqual(320)
    await page.evaluate(()=>document.documentElement.style.fontSize='')
    if(['csv-viewer','base64','text-cleanup'].includes(tool)){await page.setViewportSize({width:1440,height:900});await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:info.outputPath(`${tool}-desktop.png`),fullPage:true})}
  }
  await info.attach('联动工作台尺寸',{body:JSON.stringify(measurements),contentType:'application/json'})
})
