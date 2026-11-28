import { describe, expect, test } from 'vitest'
import { convertTable } from '../../src/utils/csvJson'
import { toMarkdownTable } from '../../src/utils/markdownTable'

describe('表格转 Markdown', () => {
  test('TSV 保留前导零、引号内制表符及换行，按最大列数补齐', () => {
    const source = '编号\t名称\r\n001\t"甲\t乙\r\n丙"\t扩展\r\n002\t'
    expect(toMarkdownTable(source, 'tsv', true)).toEqual({
      status: 'success',
      headers: ['编号', '名称', ''],
      rowCount: 2,
      preview: [['001', '甲\t乙\n丙', '扩展'], ['002', '', '']],
      output: '| 编号 | 名称 |  |\n| --- | --- | --- |\n| 001 | 甲&#9;乙<br>丙 | 扩展 |\n| 002 |  |  |',
    })
  })

  test('CSV 解析引号、逗号和转义，将用户文本按字面输出', () => {
    expect(toMarkdownTable('"  a,b""*  ","<b>&lt;</b>\\|[x]"', 'csv', false)).toEqual({
      status: 'success',
      headers: ['列 1', '列 2'],
      rowCount: 1,
      preview: [['  a,b"*  ', '<b>&lt;</b>\\|[x]']],
      output: '| 列 1 | 列 2 |\n| --- | --- |\n| &#32;&#32;a,b"\\*&#32;&#32; | &lt;b&gt;&amp;lt;&lt;/b&gt;&#92;\\|\\[x\\] |',
    })
  })

  test('预览仅保留前 20 条，到边界时输出仍完整', () => {
    const rows = Array.from({ length: 1000 }, (_, index) => String(index + 1))
    const result = toMarkdownTable(['表头', ...rows].join('\n'), 'csv', true)
    expect(result).toMatchObject({ status: 'success', rowCount: 1000, preview: rows.slice(0, 20).map(row => [row]) })
    if (result.status === 'success') expect(result.output.endsWith('| 1000 |')).toBe(true)
    expect(toMarkdownTable(['表头', ...rows, '超限'].join('\n'), 'csv', true)).toMatchObject({ status: 'error', code: 'row-limit' })
    expect(toMarkdownTable('\t'.repeat(100), 'tsv', false)).toMatchObject({ status: 'error', code: 'column-limit' })
    expect(toMarkdownTable('字'.repeat(100001), 'csv', true)).toEqual({ status: 'error', code: 'input-limit' })
  })

  test('校验错误给出位置，原 CSV 入口仍拒绝不等宽记录', () => {
    expect(toMarkdownTable('表头\r\n"甲"x', 'csv', true)).toEqual({ status: 'error', code: 'invalid-csv', line: 2, column: 4 })
    expect(toMarkdownTable('', 'tsv', true)).toEqual({ status: 'empty' })
    expect(toMarkdownTable('a\0b', 'tsv', true)).toEqual({ status: 'error', code: 'unicode' })
    expect(toMarkdownTable('单列表头', 'tsv', true)).toMatchObject({ status: 'success', rowCount: 0, preview: [] })
    expect(convertTable('甲,乙\n丙', 'csv-to-json')).toEqual({ status: 'error', code: 'shape' })
  })
})
