import { expect, test } from '@playwright/test'

const urlPath = '/developer/url-encoder/'
for (const path of ['/office/text-statistics/', urlPath]) {
  test('离页往返清除 ' + path, async ({ page }, info) => {
    await page.addInitScript(() => {
      window.addEventListener('pageshow', event => {
        document.documentElement.dataset.restored = String(event.persisted)
      })
    })
    await page.goto(path)
    const url = path === urlPath
    const input = page.locator(url ? '#url-input' : '#statistics-input')
    await input.fill('a b')
    if (url) {
      await page.selectOption('#url-mode', 'uri')
      await page.getByRole('button', { name: '编码', exact: true }).click()
      await expect(page.locator('#url-output')).toHaveValue('a%20b')
    } else {
      await expect(page.locator('.statistics dd').first()).toHaveText('3')
    }
    await page.goto('/privacy/')
    await page.goBack()
    await expect(page).toHaveURL(path)
    await expect(page.locator('html')).toHaveAttribute('data-restored', /^(true|false)$/)
    const persisted = await page.locator('html').getAttribute('data-restored')
    await info.attach('pageshow', { body: String(persisted), contentType: 'text/plain' })
    await expect(input).toHaveValue('')
    if (url) {
      await expect(page.locator('#url-output')).toHaveValue('')
      await expect(page.locator('#url-mode')).toHaveValue('component')
      await expect(page.locator('#url-status')).toBeEmpty()
    } else {
      await expect(page.locator('.statistics dd').first()).toHaveText('0')
      await expect(page.locator('#statistics-status')).toBeEmpty()
    }
    await page.goForward()
    await expect(page).toHaveURL('/privacy/')
  })
}

for (const width of [375, 390, 768, 1024]) {
  test('URL 首屏与操作 ' + width, async ({ page }, info) => {
    await page.setViewportSize({ width, height: width < 640 ? 812 : 940 })
    await page.goto(urlPath)
    const input = page.locator('#url-input')
    await expect(input).toBeVisible()
    const geometry = await input.evaluate(async node => {
      await document.fonts.ready
      const rect = node.getBoundingClientRect()
      return { top: rect.top, visible: Math.min(rect.bottom, innerHeight) - rect.top,
        scrollY, overflow: document.documentElement.scrollWidth - innerWidth }
    })
    await info.attach('geometry', { body: JSON.stringify(geometry), contentType: 'application/json' })
    expect(geometry.scrollY).toBe(0)
    expect(geometry.top).toBeGreaterThanOrEqual(0)
    expect(geometry.visible).toBeGreaterThanOrEqual(64)
    expect(geometry.overflow).toBeLessThanOrEqual(0)
    await expect(page.locator('#url-unicode')).toContainText('孤立')
    await input.fill('a b')
    await page.getByRole('button', { name: '编码', exact: true }).click()
    await expect(page.locator('#url-output')).toHaveValue('a%20b')
    await input.fill('a%20b')
    await page.getByRole('button', { name: '解码', exact: true }).click()
    await expect(page.locator('#url-output')).toHaveValue('a b')
  })
}
