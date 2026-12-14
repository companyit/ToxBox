import { expect, hydrated, origin, test } from './helpers'

test('全角、无空格与缩写可搜索，只有唯一结果支持 Enter 直达', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 900 })
  await page.goto('/')
  await hydrated(page)
  const input = page.getByLabel('搜索工具', { exact: true })
  const cards = page.locator('.tool-card h3')
  const status = page.locator('#search-status')

  await input.fill('PDF')
  await expect(cards).toHaveCount(5)
  await input.press('Enter')
  await expect(page).toHaveURL(origin + '/')
  await expect(input).toBeFocused()

  await input.fill('ＰＤＦ　合并')
  await expect(cards).toHaveText(['PDF 合并'])
  await input.fill('pdf合并')
  await expect(status).toContainText('按 Enter 打开')
  await expect(cards).toHaveText(['PDF 合并'])
  await input.fill('IP计算器')
  await expect(cards).toHaveText(['IPv4 子网掩码换算'])

  await input.fill('TOTP')
  await expect(cards).toHaveText(['2FA 动态验证码'])
  await input.dispatchEvent('compositionstart')
  await input.press('Enter')
  await expect(page).toHaveURL(origin + '/')
  await input.dispatchEvent('compositionend')
  await page.evaluate(() => Reflect.set(window, 'searchDocumentProbe', true))
  await input.press('Enter')
  await expect(page).toHaveURL(origin + '/developer/2fa/')
  await hydrated(page)
  expect(await page.evaluate(() => Reflect.get(window, 'searchDocumentProbe'))).toBeUndefined()

  await page.goBack()
  await expect(input).toHaveValue('')
})
