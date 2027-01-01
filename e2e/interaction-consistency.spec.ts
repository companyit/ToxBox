import { expect, hydrated, pages, test } from './helpers'
import { relatedTools } from '../src/data/relatedTools'
import { tools } from '../src/data/tools'
import type { ToolPageName } from '../src/data/pages'

test('全部35工具相关操作可发现，小屏和打印可用', async ({ context }) => {
  test.setTimeout(120_000)
  const names = Object.keys(relatedTools) as ToolPageName[]
  expect(names).toHaveLength(35)
  for (const name of names) {
    const page = await context.newPage()
    try {
      await page.setViewportSize({ width: 320, height: 812 })
      await page.goto(pages.find(item => item.routeName === name)!.path)
      await hydrated(page)
      const nav = page.getByRole('navigation', { name: '相关工具' })
      const links = nav.getByRole('link')
      await expect(links).toHaveCount(3)
      expect(await links.evaluateAll(nodes => nodes.map(node => node.getAttribute('href')))).toEqual(relatedTools[name].map(target => pages.find(item => item.routeName === target)!.path))
      for (const target of relatedTools[name]) {
        const tool = tools.find(item => item.status === 'preview' && item.routeName === target)!
        await expect(nav.getByRole('link', { name: tool.name, exact: true })).toBeVisible()
      }
      expect(new Set(relatedTools[name]).size).toBe(3)
      expect(relatedTools[name]).not.toContain(name)
      await links.first().focus()
      await expect(links.first()).toBeFocused()
      expect((await links.first().boundingBox())!.height).toBeGreaterThanOrEqual(44)
      expect(await nav.evaluate(node => node.scrollWidth <= node.clientWidth)).toBe(true)
      await page.emulateMedia({ media: 'print' })
      await expect(nav).toBeHidden()
    } finally { await page.close() }
  }
})

test('示例保护、复制期间反馈和切换工具清除内容', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: () => new Promise<void>(resolve => { Reflect.set(window, 'finishCopy', resolve) }) } })
  })
  await page.goto('/developer/base64/'); await hydrated(page)
  const input = page.locator('#local-input'), result = page.locator('#local-result')
  await input.fill('PRIVATE USER INPUT')
  await page.getByRole('button', { name: '转换', exact: true }).click()
  const previous = await result.inputValue()
  await page.getByRole('button', { name: '填入示例' }).click()
  await expect(input).toHaveValue('PRIVATE USER INPUT')
  await expect(result).toHaveValue(previous)
  await expect(page.locator('#local-status')).toContainText('请先清空')
  await page.getByRole('button', { name: '复制结果', exact: true }).click()
  await expect(page.getByRole('button', { name: '复制中…' })).toBeDisabled()
  await page.evaluate(() => Reflect.get(window, 'finishCopy')())
  await expect(page.locator('#local-status')).toContainText('已复制')
  await page.getByRole('navigation', { name: '相关工具' }).getByRole('link').first().press('Enter')
  await expect(page).toHaveURL(/\/developer\/url-encoder\/$/)
  await hydrated(page)
  await page.goBack()
  await expect(input).toHaveValue('')
  await expect(result).toHaveValue('')
})

test('Cron示例拒绝覆盖错误输入，清空后继续', async ({ page }) => {
  await page.goto('/developer/cron-preview/'); await hydrated(page)
  const expression = page.getByLabel('Cron 表达式'), start = page.getByLabel('起算时间（UTC）')
  await expression.fill('60 9 * * *'); await start.fill('2026-11-21 00:00')
  await page.getByRole('button', { name: '预览触发时间' }).click()
  await page.getByRole('button', { name: '填入示例' }).click()
  await expect(expression).toHaveValue('60 9 * * *')
  await expect(start).toHaveValue('2026-11-21 00:00')
  await expect(page.locator('#cron-status')).toContainText('请先清空')
  await page.getByRole('button', { name: '清空', exact: true }).click()
  await page.getByRole('button', { name: '填入示例' }).click()
  await expect(expression).toHaveValue('0 9 * * 1-5')
})
