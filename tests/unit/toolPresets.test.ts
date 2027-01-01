import { expect, test } from 'vitest'
import { toolPresets } from '../../src/data/toolPresets'
import { getPage } from '../../src/data/pages'
import { getPageCategory, getToolCategory, tools } from '../../src/data/tools'
import { createPageHead } from '../../src/utils/seo'
import { isSensitivePath, isSensitiveRoute } from '../../src/utils/sensitivePages'
import { convertTable } from '../../src/utils/csvJson'
import { processJson } from '../../src/utils/jsonFormatter'

test('三个明确预设独立SEO、真实FAQ、敏感隔离和父工具目录', () => {
  expect(tools).toHaveLength(35)
  for (const [name, preset] of Object.entries(toolPresets)) {
    const page = getPage(name)
    expect(page.path).toBe(preset.path)
    expect(getToolCategory(name)).toBeUndefined()
    expect(getPageCategory(name)).toBe(preset.category)
    expect(isSensitivePath(page.path)).toBe(true)
    expect(isSensitiveRoute(name)).toBe(true)
    expect(createPageHead(page, { mode: 'preview' })).not.toHaveProperty('canonical')
    const head = createPageHead(page, { mode: 'production', approvedOrigin: 'https://test.invalid' })
    expect(head.canonical).toBe('https://test.invalid' + preset.path)
    expect(head.structuredData?.['@graph']).toEqual(expect.arrayContaining([expect.objectContaining({
      '@type': 'FAQPage', mainEntity: preset.guide.questions.map(({question, answer}) => ({ '@type': 'Question', name: question, acceptedAnswer: { '@type': 'Answer', text: answer } })),
    })]))
  }
})
test('三个合成例子通过现有算法得到预期结果', () => {
  const leading = convertTable(toolPresets['csv-to-json-leading-zeros'].sample, 'csv-to-json', { csvOutput: 'objects' })
  expect(leading).toMatchObject({ status: 'success' })
  expect(JSON.stringify(leading)).toContain('000123')
  expect(JSON.stringify(leading)).toContain('9007199254740993')
  const nested = convertTable(toolPresets['nested-json-to-csv'].sample, 'json-to-csv', { jsonMode: 'strict', flattenObjects: true })
  expect(JSON.stringify(nested)).toContain('profile.city')
  const json = processJson({ input: toolPresets['json-bigint-formatter'].sample, action: 'format', indent: 2, preserveNumbers: true })
  expect(json).toMatchObject({status:'converted', output: expect.stringContaining('9007199254740993')})
})
