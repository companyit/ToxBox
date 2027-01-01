import { test, expect, hydrated } from './helpers'
import { toolPresets } from '../src/data/toolPresets'
import { getPage } from '../src/data/pages'

for (const [name, preset] of Object.entries(toolPresets)) {
  test(name + ' · 默认值、示例、实际转换、清空与返回', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 })
    await page.goto(preset.path)
    await hydrated(page)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(preset.heading)
    await expect(page.locator('meta[name=robots]')).toHaveAttribute('content','noindex,follow')
    await expect(page.locator('link[rel=canonical]')).toHaveCount(0)
    const json = name === 'json-bigint-formatter'
    const nested = name === 'nested-json-to-csv'
    const input = page.locator(json ? '#json-input' : '#table-input')
    const output = page.locator(json ? '#json-output' : '#table-result')
    const defaults = async () => {
      if (json) await expect(page.locator('#json-mode-exact')).toBeChecked()
      else if (nested) {
        await expect(page.locator('#table-direction')).toHaveValue('json-to-csv')
        await expect(page.locator('#table-json-mode')).toHaveValue('strict')
        await expect(page.locator('#table-nested-mode')).toHaveValue('true')
      } else await expect(page.locator('#table-csv-output')).toHaveValue('objects')
    }
    await defaults()
    await expect(input).toHaveValue('')
    await page.getByRole('button',{name:'填入示例'}).click()
    await expect(input).toHaveValue(preset.sample)
    await page.getByRole('button',{name:json?'格式化':'转换表格',exact:true}).click()
    await expect(output).toHaveValue(json ? /9007199254740993/ : nested ? /profile\.city/ : /000123/)
    await page.getByRole('button',{name:'清空',exact:true}).click()
    await defaults()
    await expect(input).toHaveValue('')
    await input.fill('USER_SYNTHETIC')
    const exampleButton = page.getByRole('button',{ name:'填入示例' })
    if (await exampleButton.isEnabled()) await exampleButton.click()
    await expect(input).toHaveValue('USER_SYNTHETIC')
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(375)
    await page.getByRole('link',{name:'返回完整工具'}).click()
    await expect(page).toHaveURL(getPage(preset.parent).path)
    await hydrated(page)
    await expect(input).toHaveValue('')
    if (json) await expect(page.locator('#json-mode-native')).toBeChecked()
    else await expect(page.locator('#table-csv-output')).toHaveValue('matrix')
    await page.getByRole('link',{name:preset.heading,exact:true}).click()
    await expect(page).toHaveURL(preset.path)
    await expect(input).toBeEnabled()
    await hydrated(page)
    await defaults()
    await expect(input).toHaveValue('')
    await input.fill('RELOAD_SYNTHETIC')
    await page.reload()
    await hydrated(page)
    await expect(input).toHaveValue('')
    await defaults()
  })
}
