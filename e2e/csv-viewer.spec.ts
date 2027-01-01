import { test, expect, hydrated } from './helpers'
import { readFile } from 'node:fs/promises'

test('CSV查看筛选分页、字节导出、错误与清空', async ({page}) => {
  await page.setViewportSize({width:375,height:812})
  await page.goto('/office/csv-viewer/')
  await hydrated(page)
  const source = 'id,name\n' + Array.from({length:25},(_,i)=>String(i).padStart(3,'0')+',Alpha').join('\n')+'\n9007199254740993,Beta'
  await page.locator('#csv-viewer-source').fill(source)
  await page.getByRole('button',{name:'查看表格'}).click()
  await expect(page.locator('#tool-operation tbody tr')).toHaveCount(20)
  await page.getByRole('button',{name:'下一页'}).click()
  await expect(page.locator('#tool-operation tbody tr')).toHaveCount(6)
  await page.locator('#csv-viewer-column').selectOption('1')
  await page.locator('#csv-viewer-query').fill('alpha')
  await expect(page.locator('#tool-operation tbody tr')).toHaveCount(20)
  await expect(page.getByText('匹配 25 / 26 条', {exact:false})).toBeVisible()
  const pending=page.waitForEvent('download')
  await page.getByRole('button',{name:'下载筛选 CSV'}).click()
  const file=await pending
  expect(await readFile((await file.path())!,'utf8')).toBe('"id","name"\n'+Array.from({length:25},(_,i)=>'"'+String(i).padStart(3,'0')+'","Alpha"').join('\n'))
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(375)
  await page.locator('#csv-viewer-source').fill('a,b\n1')
  await expect(page.locator('#tool-operation table')).toHaveCount(0)
  await page.getByRole('button',{name:'查看表格'}).click()
  await expect(page.locator('#csv-viewer-status')).toContainText('列数')
  await page.getByRole('button',{name:'清空'}).click()
  await expect(page.locator('#csv-viewer-source')).toHaveValue('')
})

test('CSV文件导入、非法UTF8、pagehide清除', async ({page}) => {
  await page.goto('/office/csv-viewer/');await hydrated(page)
  const file=page.locator('#csv-viewer-file')
  await file.setInputFiles({name:'test.csv',mimeType:'text/csv',buffer:Buffer.from('id,note\n001,"a,b"')})
  await expect(page.locator('#tool-operation tbody')).toContainText('001')
  await file.setInputFiles({name:'bad.csv',mimeType:'text/csv',buffer:Buffer.from([255])})
  await expect(page.locator('#csv-viewer-status')).toContainText('UTF-8')
  await expect(page.locator('#tool-operation table')).toHaveCount(0)
  await expect(page.locator('#csv-viewer-source')).toHaveValue('id,note\n001,"a,b"')
  await page.evaluate(()=>window.dispatchEvent(new Event('pagehide')))
  await expect(page.locator('#csv-viewer-source')).toHaveValue('')
})

test('CSV读取竞态和筛选零匹配、文本转义', async ({page}) => {
  await page.goto('/office/csv-viewer/');await hydrated(page)
  await page.evaluate(() => {
    const original=File.prototype.arrayBuffer
    File.prototype.arrayBuffer=async function() {
      if(this.name==='slow.csv') await new Promise(resolve=>setTimeout(resolve,250))
      return original.call(this)
    }
  })
  await page.locator('#csv-viewer-file').setInputFiles({name:'slow.csv',mimeType:'text/csv',buffer:Buffer.from('id\nOLD')})
  await page.locator('#csv-viewer-source').fill('id,note\n001,"<script>test</script>"')
  await page.getByRole('button',{name:'查看表格'}).click()
  await expect(page.locator('#tool-operation tbody')).toContainText('<script>test</script>')
  await expect(page.locator('#tool-operation tbody script')).toHaveCount(0)
  await page.waitForTimeout(300)
  await expect(page.locator('#tool-operation tbody')).toContainText('001')
  await page.locator('#csv-viewer-query').fill('never')
  await expect(page.getByText('没有匹配记录。')).toBeVisible()
  const pending=page.waitForEvent('download')
  await page.getByRole('button',{name:'下载筛选 CSV'}).click()
  expect(await readFile((await (await pending).path())!,'utf8')).toBe('"id","note"')
})
