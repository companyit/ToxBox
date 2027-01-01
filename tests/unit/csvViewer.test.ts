import { describe, expect, test } from 'vitest'
import { readCsvView, filterCsvRows, exportCsvView } from '../../src/utils/csvViewer'

describe('CSV viewer', () => {
  test('保留文本、BOM、引号、多行、CRLF及长编号', () => {
    const view = readCsvView('\uFEFFid,note\r\n001,"A, ""B"""\r\n9007199254740993,"x\r\ny"', true)
    expect(view.headers).toEqual(['id', 'note'])
    expect(view.rows).toEqual([['001', 'A, "B"'], ['9007199254740993', 'x\ny']])
    expect(readCsvView(exportCsvView(view, view.rows), true)).toEqual(view)
  })
  test('空与重复表头按位置区分；无表头保留首行', () => {
    expect(readCsvView('x,x,\n1,2,3',true).headers).toEqual(['x','x',''])
    expect(readCsvView('001,002',false)).toEqual({headers:['列 1','列 2'],rows:[['001','002']],hasHeader:false})
  })
  test('普通文本筛选、列、大小写、顺序及空查询', () => {
    const view = readCsvView('a,b\n001,Alpha\n002,alpha\nAlpha,003',true)
    expect(filterCsvRows(view,'alpha',1,false)).toEqual(view.rows.slice(0,2))
    expect(filterCsvRows(view,'Alpha',1,true)).toEqual([view.rows[0]])
    expect(filterCsvRows(view,'Alpha',-1,true)).toEqual([view.rows[0],view.rows[2]])
    expect(filterCsvRows(view,'',0,true)).toEqual(view.rows)
    expect(exportCsvView(view,[])).toBe('"a","b"')
    expect(exportCsvView(readCsvView('a,b',false),[])).toBe('')
  })
  test.each(['','a,b\n1','a,"b','a\u0000','x'.repeat(100001),Array(101).fill('x').join(','),Array(1002).fill('a').join('\n')])('拒绝无效或超过限额 %s', source => {
    expect(() => readCsvView(source,true)).toThrow()
  })
  test('1000条数据和仅表头可解析', () => {
    expect(readCsvView(Array(1001).fill('a').join('\n'),true).rows).toHaveLength(1000)
    expect(readCsvView('a,b',true).rows).toEqual([])
  })
})

test('表格复制保留表头和全部匹配字段、前导零及精确长编号', async () => {
  const { exportCsvClipboard } = await import('../../src/utils/csvViewer')
  const view = readCsvView('id,note\n001,Alpha\n9007199254740993,Alpha\n003,Beta', true)
  expect(exportCsvClipboard(view, filterCsvRows(view, 'Alpha', 1, false))).toBe('id\tnote\n001\tAlpha\n9007199254740993\tAlpha')
  expect(exportCsvClipboard(view, [])).toBe('id\tnote')
  expect(exportCsvClipboard(readCsvView('001,A', false), [['001', 'A']])).toBe('001\tA')
})

test('公式样式、引号、控制符和多行字段禁止直接粘贴表格', async () => {
  const { exportCsvClipboard } = await import('../../src/utils/csvViewer')
  for (const field of ['=1+1', '  +test', '\u200b＠SUM(1)', '-test', "'=test", 'a"b', 'a\tb', 'a\nb', 'a\u0001b']) {
    const view = { headers: ['name'], rows: [[field]], hasHeader: true }
    expect(() => exportCsvClipboard(view, view.rows)).toThrow('下载筛选 Excel')
  }
  expect(() => exportCsvClipboard({ headers: ['=header'], rows: [], hasHeader: true }, [])).toThrow()
  expect(() => exportCsvClipboard({ headers: ['列1'], rows: [], hasHeader: false }, [])).toThrow('没有可复制')
})
