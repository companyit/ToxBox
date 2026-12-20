// @vitest-environment jsdom
import { readFile } from 'node:fs/promises'
import { expect, test } from 'vitest'
import { getPage } from '../../src/data/pages'
import { processJson } from '../../src/utils/jsonFormatter'
import { convertTable } from '../../src/utils/csvJson'

async function readGuide(name: 'json-formatter' | 'csv-json', destination: string) {
  const page = getPage(name)
  const html = await readFile('dist-ssg' + page.path + 'index.html', 'utf8')
  const doc = new DOMParser().parseFromString(html, 'text/html')
  expect(doc.querySelector('meta[name="description"]')?.getAttribute('content')).toBe(page.description)
  expect(doc.querySelector('#tool-guide a[href^="/"]')?.getAttribute('href')).toBe(destination)
  expect(doc.querySelector(`#tool-operation a[href="${destination}"]`)).toBeNull()
  return {
    input: doc.querySelector('.guide-example dd')!.textContent,
    result: doc.querySelector('.guide-example div:last-child dd')!.textContent,
  }
}

test('格式化指南的两种压缩结果与实际输出一致', async () => {
  const { input, result } = await readGuide('json-formatter', '/office/csv-json/')
  for (const preserveNumbers of [false, true]) {
    const response = processJson({ input, action: 'minify', indent: 2, preserveNumbers })
    expect(response.status).toBe('converted')
    if (response.status === 'converted') expect(result.split('\n')[preserveNumbers ? 3 : 1]).toBe(response.output)
  }
})

test('表格指南的展开结果可复现，按表头回读得到字符串和点分字段名', async () => {
  const { input, result } = await readGuide('csv-json', '/developer/json-formatter/')
  const csv = result.slice(result.indexOf('\n') + 1)
  expect(convertTable(input, 'json-to-csv', { flattenObjects: true })).toMatchObject({ status: 'success', output: csv })
  const back = convertTable(csv, 'csv-to-json', { csvOutput: 'objects' })
  expect(back.status).toBe('success')
  if (back.status === 'success') expect(JSON.parse(back.output)).toEqual([
    { id: '9007199254740993', 'user.code': '001', note: 'null' },
    { id: '2', 'user.code': '', note: '' },
  ])
})
