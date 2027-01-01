import { test, expect, pages, notFoundPage, hydrated } from './helpers'
import type { Page } from '@playwright/test'

const widths = [320, 375, 639, 640, 768, 959, 960, 1280, 1440, 1920]
async function checkWidth(page: Page, width: number) {
  await page.setViewportSize({ width, height: 900 })
  const geometry = await page.evaluate(() => {
    const selectors = ['.site-header .container', 'main#main-content', '.site-footer .container']
    return selectors.map(selector => {
      const rect = document.querySelector(selector)!.getBoundingClientRect()
      return { left: rect.left, right: rect.right, width: rect.width }
    })
  })
  const expected = Math.min(1440, width - 2 * (width < 640 ? 16 : width < 960 ? 24 : 32))
  for (const rect of geometry) {
    expect(rect.width).toBeCloseTo(expected, 0)
    expect(rect.left).toBeCloseTo((width - expected) / 2, 0)
    expect(rect.right).toBeCloseTo((width + expected) / 2, 0)
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
}

for (const definition of [...pages, { ...notFoundPage, path: '/missing/' }]) {
  test(`WIDTH 全站容器 ${definition.routeName}`, async ({ page }) => {
    await page.goto(definition.path)
    await hydrated(page)
    for (const width of widths) await checkWidth(page, width)
  })
}

test('WIDTH 首页到分类、工具客户端切换边界不变', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 900 })
  await page.goto('/')
  await hydrated(page)
  await checkWidth(page, 1920)
  await page.getByRole('navigation', { name: '主导航' }).getByRole('link', { name: '开发者工具' }).click()
  await expect(page).toHaveURL('/developer/')
  await checkWidth(page, 1920)
  await page.locator('main a[href="/developer/json-formatter/"]').first().click()
  await expect(page).toHaveURL('/developer/json-formatter/')
  await checkWidth(page, 1920)
  await page.goBack()
  await expect(page).toHaveURL('/developer/')
  await checkWidth(page, 1920)
})

test.describe('无JavaScript', () => {
  test.use({ javaScriptEnabled: false })
  test('WIDTH 静态首页、目录、工具的边界一致', async ({ page }) => {
    for (const path of ['/', '/office/', '/developer/', '/office/pdf-merge/', '/developer/json-formatter/']) {
      await page.goto(path)
      for (const width of [375, 1440, 1920]) await checkWidth(page, width)
    }
  })
})
