import { test, expect, hydrated } from './helpers'
import { readFile } from 'node:fs/promises'
import JSZip from 'jszip'

test('CSV→真实XLSX下载→Excel导入及CSV往返',async({page})=>{
  await page.setViewportSize({width:375,height:812})
  await page.goto('/office/excel-csv/');await hydrated(page)
  await page.locator('#excel-source').fill('id,note\n001,"a,b"\n9007199254740993,=1+1')
  await page.getByRole('button',{name:'开始转换'}).click()
  await expect(page.locator('#tool-operation tbody')).toContainText('9007199254740993')
  const pending=page.waitForEvent('download');await page.getByRole('button',{name:'下载 Excel'}).click()
  const bytes=await readFile((await (await pending).path())!)
  const zip=await JSZip.loadAsync(bytes)
  const xml=await zip.file('xl/worksheets/sheet1.xml')!.async('string')
  expect(xml).toContain('t="inlineStr"');expect(xml).not.toContain('<f>')
  await page.locator('#excel-direction').selectOption('excel-to-csv')
  await page.locator('#excel-file').setInputFiles({name:'sample.xlsx',mimeType:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',buffer:bytes})
  await expect(page.locator('#excel-sheet')).toBeVisible()
  await page.getByRole('button',{name:'开始转换'}).click()
  const csv=page.waitForEvent('download');await page.getByRole('button',{name:'下载 CSV'}).click()
  expect(await readFile((await (await csv).path())!,'utf8')).toBe('"id","note"\n"001","a,b"\n"9007199254740993","=1+1"')
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(375)
  await page.evaluate(()=>window.dispatchEvent(new Event('pagehide')))
  await expect(page.locator('#excel-sheet')).toHaveCount(0)
  await expect(page.locator('#tool-operation table')).toHaveCount(0)
})

test('文件错误、原文保留、切换和迟到读取',async({page})=>{
  await page.goto('/office/excel-csv/');await hydrated(page)
  await page.locator('#excel-source').fill('a,b\n1')
  await page.getByRole('button',{name:'开始转换'}).click()
  await expect(page.getByRole('status')).toContainText('列数')
  await expect(page.locator('#excel-source')).toHaveValue('a,b\n1')
  await page.evaluate(()=>{
    const original=File.prototype.arrayBuffer
    File.prototype.arrayBuffer=async function(){await new Promise(r=>setTimeout(r,200));return original.call(this)}
  })
  await page.locator('#excel-file').setInputFiles({name:'slow.csv',mimeType:'text/csv',buffer:Buffer.from('OLD,VALUE')})
  await page.locator('#excel-source').fill('new,value')
  await page.waitForTimeout(300)
  await expect(page.locator('#excel-source')).toHaveValue('new,value')
  await page.locator('#excel-direction').selectOption('excel-to-csv')
  await page.locator('#excel-file').setInputFiles({name:'bad.xlsx',mimeType:'application/octet-stream',buffer:Buffer.from('notzip')})
  await expect(page.getByRole('status')).toContainText('Excel 文件格式')
  await expect(page.getByRole('button',{name:'开始转换'})).toBeDisabled()
})

test('Excel实际文件多表选择、公式拒绝和旧结果撤销',async({page})=>{
  const ns='http://schemas.openxmlformats.org/spreadsheetml/2006/main'
  const rel='http://schemas.openxmlformats.org/officeDocument/2006/relationships'
  const pkg='http://schemas.openxmlformats.org/package/2006/relationships'
  const zip=new JSZip()
  zip.file('[Content_Types].xml','<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/></Types>')
  zip.file('_rels/.rels','<Relationships xmlns="'+pkg+'"><Relationship Id="r1" Type="'+rel+'/officeDocument" Target="xl/workbook.xml"/></Relationships>')
  zip.file('xl/workbook.xml','<workbook xmlns="'+ns+'" xmlns:r="'+rel+'"><sheets><sheet name="数据" sheetId="1" r:id="r1"/><sheet name="公式" sheetId="2" r:id="r2"/></sheets></workbook>')
  zip.file('xl/_rels/workbook.xml.rels','<Relationships xmlns="'+pkg+'"><Relationship Id="r1" Type="'+rel+'/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="r2" Type="'+rel+'/worksheet" Target="worksheets/sheet2.xml"/></Relationships>')
  zip.file('xl/worksheets/sheet1.xml','<worksheet xmlns="'+ns+'"><sheetData><row r="1"><c r="A1" t="inlineStr"><is><t>001</t></is></c><c r="C1"><v>9007199254740993</v></c></row></sheetData></worksheet>')
  zip.file('xl/worksheets/sheet2.xml','<worksheet xmlns="'+ns+'"><sheetData><row r="1"><c r="A1"><f>1+1</f><v>2</v></c></row></sheetData></worksheet>')
  const buffer=await zip.generateAsync({type:'nodebuffer'})
  await page.goto('/office/excel-csv/');await hydrated(page)
  await page.locator('#excel-direction').selectOption('excel-to-csv')
  await page.locator('#excel-file').setInputFiles({name:'two.xlsx',mimeType:'application/octet-stream',buffer})
  await expect(page.locator('#excel-sheet option')).toHaveText(['数据','公式'])
  await page.getByRole('button',{name:'开始转换'}).click()
  const pending=page.waitForEvent('download');await page.getByRole('button',{name:'下载 CSV'}).click()
  expect(await readFile((await (await pending).path())!,'utf8')).toBe('"001","","9007199254740993"')
  await page.locator('#excel-sheet').selectOption('1')
  await expect(page.getByRole('button',{name:'下载 CSV'})).toHaveCount(0)
  await page.getByRole('button',{name:'开始转换'}).click()
  await expect(page.getByRole('status')).toContainText('公式')
  await expect(page.locator('#tool-operation table')).toHaveCount(0)
})
