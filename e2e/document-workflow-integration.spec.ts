import { test, expect, hydrated } from './helpers'
import { PDFDocument, degrees } from 'pdf-lib'
import { createDocxFixture } from '../tests/helpers/documentFixtures'
import fs from 'node:fs/promises'
import type { Page } from '@playwright/test'

async function image(page: Page) {
  const bytes = await page.evaluate(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 80; canvas.height = 40
    canvas.getContext('2d')!.fillRect(0, 0, 40, 20)
    return [...Uint8Array.from(atob(canvas.toDataURL().split(',')[1]!), c => c.charCodeAt(0))]
  })
  return { name: 'synthetic.png', mimeType: 'image/png', buffer: Buffer.from(bytes) }
}
async function pdf(page: Page, label: string, output: string) {
  const event = page.waitForEvent('download')
  await page.getByRole('link', { name: label, exact: true }).click()
  await (await event).saveAs(output)
  const bytes = await fs.readFile(output)
  return { bytes, doc: await PDFDocument.load(bytes) }
}
test('IN33 图片批量结果直接生成、优化PDF及参数失效', async ({ page }, info) => {
  await page.setViewportSize({ width: 375, height: 900 })
  const requests: string[] = []
  page.on('request', r => requests.push(r.url()))
  await page.goto('/office/image-convert/'); await hydrated(page)
  const input = await image(page)
  await page.getByLabel('选择或追加图片', { exact: true }).setInputFiles([input, { ...input, name: 'second.png' }])
  await page.getByLabel('输出格式', { exact: true }).selectOption('png')
  await page.getByRole('button', { name: '开始处理', exact: true }).click()
  await expect(page.getByRole('status')).toContainText('处理完成')
  await page.getByLabel('A4 页面方向').selectOption('landscape')
  await page.getByRole('button', { name: '将结果生成 PDF' }).click()
  const original = await pdf(page, '下载图片 PDF', info.outputPath('image.pdf'))
  expect(original.doc.getPageCount()).toBe(2)
  expect(original.doc.getPage(0).getWidth()).toBeCloseTo(297 * 72 / 25.4)
  await page.getByRole('button', { name: '无损压缩当前 PDF' }).click()
  const optimized = await pdf(page, '下载优化 PDF', info.outputPath('optimized.pdf'))
  expect(optimized.doc.getPageCount()).toBe(2)
  expect(optimized.bytes.length).toBeLessThanOrEqual(original.bytes.length)
  await expect(page.getByRole('link', { name: '打包下载 ZIP' })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await page.getByLabel('页面边距').selectOption('20')
  await expect(page.getByRole('link', { name: '下载图片 PDF' })).toHaveCount(0)
  await expect(page.getByRole('link', { name: '下载优化 PDF' })).toHaveCount(0)
  await page.getByRole('button', { name: '清空', exact: true }).click()
  await expect(page.getByRole('region', { name: '图片后续处理' })).toHaveCount(0)
  expect(requests.every(url => url.startsWith('http://127.0.0.1:4177/') || url.startsWith('blob:'))).toBe(true)
})
test('IN33 合并结果原地无损压缩保留页序与几何', async ({ page }, info) => {
  await page.goto('/office/pdf-merge/'); await hydrated(page)
  const inputs = await Promise.all([200, 300].map(async width => {
    const doc = await PDFDocument.create()
    const sheet = doc.addPage([width, 400])
    sheet.drawText('Synthetic document')
    if (width === 300) sheet.setRotation(degrees(90))
    return { name: `input-${width}.pdf`, mimeType: 'application/pdf', buffer: Buffer.from(await doc.save()) }
  }))
  await page.getByLabel('选择或追加 PDF 文件').setInputFiles(inputs)
  await expect(page.getByRole('status')).toContainText('检查通过')
  await page.getByRole('button', { name: '合并 PDF', exact: true }).click()
  const original = await pdf(page, '下载 merged.pdf', info.outputPath('merged.pdf'))
  await page.getByRole('button', { name: '无损压缩当前 PDF' }).click()
  const optimized = await pdf(page, '下载优化 PDF', info.outputPath('optimized.pdf'))
  expect(optimized.doc.getPages().map(p => [p.getWidth(), p.getHeight(), p.getRotation().angle])).toEqual([[200, 400, 0], [300, 400, 90]])
  expect(optimized.bytes.length).toBeLessThanOrEqual(original.bytes.length)
  await expect(page.getByRole('link', { name: '下载 merged.pdf' })).toBeVisible()
  await page.getByRole('button', { name: '上移第 2 份文件' }).click()
  await expect(page.getByRole('region', { name: 'PDF 后续处理' })).toHaveCount(0)
})
test('IN33 DOCX 同页提取并下载正文', async ({ page }, info) => {
  await page.goto('/office/word-to-pdf/'); await hydrated(page)
  await page.getByLabel('选择 DOCX（最多 10 MiB）').setInputFiles({ name: 'synthetic.docx', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', buffer: await createDocxFixture() })
  await page.getByRole('button', { name: '转换并预览' }).click()
  await expect(page.getByRole('status')).toContainText('已生成简版预览')
  await page.getByRole('button', { name: '查看正文' }).click()
  const text = await page.getByRole('textbox', { name: '提取的正文' }).inputValue()
  expect(text).toContain('本地转换标题')
  expect(text).toContain('中文测试，第 70 段')
  expect(text).toContain('\t')
  const event = page.waitForEvent('download')
  await page.getByRole('button', { name: '下载正文 TXT' }).click()
  await (await event).saveAs(info.outputPath('document.txt'))
  expect(await fs.readFile(info.outputPath('document.txt'), 'utf8')).toBe(text)
  await expect(page.getByRole('button', { name: '打印 / 另存为 PDF' })).toBeEnabled()
  await page.getByRole('button', { name: '清空', exact: true }).click()
  await expect(page.getByRole('region', { name: '文档后续处理' })).toHaveCount(0)
})

test('IN33 裁剪、图片转PDF、拆分与整理结果均可继续处理', async ({ page }, info) => {
  await page.setViewportSize({ width: 320, height: 900 })
  await page.goto('/office/image-crop/'); await hydrated(page)
  const input = await image(page)
  await page.getByLabel('选择待裁剪图片').setInputFiles(input)
  await page.getByRole('button', { name: '生成裁剪图片' }).click()
  await expect(page.getByRole('status')).toContainText('生成完成')
  await page.getByRole('button', { name: '将结果生成 PDF' }).click()
  const cropped = await pdf(page, '下载图片 PDF', info.outputPath('crop.pdf'))
  expect(cropped.doc.getPageCount()).toBe(1)
  await expect(page.getByRole('link', { name: '下载裁剪图片' })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await page.getByRole('button', { name: '清空', exact: true }).click()
  await expect(page.getByRole('region', { name: '图片后续处理' })).toHaveCount(0)

  await page.goto('/office/images-to-pdf/'); await hydrated(page)
  await page.getByLabel('选择或追加 JPG/PNG 图片').setInputFiles(input)
  await expect(page.getByRole('status')).toContainText('检查通过')
  await page.getByRole('button', { name: '生成 PDF', exact: true }).click()
  await page.getByRole('button', { name: '无损压缩当前 PDF' }).click()
  expect((await pdf(page, '下载优化 PDF', info.outputPath('images-optimized.pdf'))).doc.getPageCount()).toBe(1)

  const source = await PDFDocument.create()
  source.addPage([200, 400]); source.addPage([300, 400])
  const file = { name: 'source.pdf', mimeType: 'application/pdf', buffer: Buffer.from(await source.save()) }
  await page.goto('/office/pdf-split/'); await hydrated(page)
  await page.getByLabel('选择待拆分的 PDF').setInputFiles(file)
  await expect(page.getByRole('status')).toContainText('检查通过')
  await page.getByLabel('需要导出的页码').fill('2,1')
  await page.getByRole('button', { name: '导出所选页面' }).click()
  await page.getByRole('button', { name: '无损压缩当前 PDF' }).click()
  const split = await pdf(page, '下载优化 PDF', info.outputPath('split-optimized.pdf'))
  expect(split.doc.getPages().map(p => p.getWidth())).toEqual([300, 200])
  await page.getByLabel('导出模式').selectOption('pages')
  await expect(page.getByRole('region', { name: 'PDF 后续处理' })).toHaveCount(0)

  await page.goto('/office/pdf-organizer/'); await hydrated(page)
  await page.getByLabel('选择待整理的 PDF').setInputFiles(file)
  await page.getByRole('button', { name: '原第 2 页前移' }).click()
  await page.getByRole('button', { name: '导出整理后的 PDF' }).click()
  await page.getByRole('button', { name: '无损压缩当前 PDF' }).click()
  const organized = await pdf(page, '下载优化 PDF', info.outputPath('organized-optimized.pdf'))
  expect(organized.doc.getPages().map(p => p.getWidth())).toEqual([300, 200])
  await page.evaluate(() => { document.documentElement.style.fontSize = '200%' })
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await page.getByRole('button', { name: '清空', exact: true }).click()
  await expect(page.getByRole('region', { name: 'PDF 后续处理' })).toHaveCount(0)
})
