import { expect, test } from 'vitest'
import { compareRecords, findCommonRecordFields, recordDiffReport } from '../../src/utils/recordDiff'

test('共同字段沿用 CSV 表头顺序，支持多行名称和仅有表头', () => {
  const drafts = { format: 'csv', before: '"员工\r\n编号",姓名,旧值', after: '姓名,"员工\n编号",新值\n甲,001,x' } as const
  expect(findCommonRecordFields(drafts)).toEqual(['员工\n编号', '姓名'])
  expect(compareRecords({ ...drafts, field: '员工\n编号' }).counts.added).toBe(1)
  expect(() => findCommonRecordFields({ ...drafts, after: '姓名,姓名' }))
    .toThrow(expect.objectContaining({ detail: { code: 'header', side: 'after', line: 1 } }))
})

test('只建议 JSON 每条记录的共同顶层字段，空数组和空白字段按约定处理', () => {
  const field = 'employee\r\nid'
  const before = JSON.stringify([{ extra: true, [field]: 1, id: 2, ' ': 3 }, { [field]: 4, id: 5, ' ': 6 }])
  const after = JSON.stringify([{ id: 2, [field]: 1 }, { id: 9, [field]: 7 }])
  const drafts = { format: 'json', before, after } as const
  expect(findCommonRecordFields(drafts)).toEqual([field, 'id'])
  expect(findCommonRecordFields({ ...drafts, before: '[]' })).toEqual(['id', field])
  expect(findCommonRecordFields({ ...drafts, after: '[]' })).toEqual([field, 'id'])
  expect(findCommonRecordFields({ ...drafts, before: '[]', after: '[]' })).toEqual([])
  expect(findCommonRecordFields({ ...drafts, after: '[{"other":1}]' })).toEqual([])
  expect(() => findCommonRecordFields({ ...drafts, after: '[{} , 1]' }))
    .toThrow(expect.objectContaining({ detail: { code: 'record-shape', side: 'after', record: 2 } }))
})

test('CSV 按业务键匹配，对比字段值、缺列和引号内逗号', () => {
  const result = compareRecords({
    format: 'csv', field: '编号',
    before: '编号,名称,备注\n001,甲,\n002,乙,\n003,旧记录,待删除',
    after: '名称,编号\n乙,002\n"甲,更新",001\n新增,004',
  })
  expect(result.counts).toEqual({ added: 1, removed: 1, modified: 2, unchanged: 0 })
  expect(result.changes.map(change => [change.kind, change.key])).toEqual([
    ['modified', '"001"'], ['modified', '"002"'], ['removed', '"003"'], ['added', '"004"'],
  ])
  expect(result.changes[0]).toEqual({
    kind: 'modified', key: '"001"', fields: [
      { name: '名称', before: '"甲"', after: '"甲,更新"' }, { name: '备注', before: '""', after: undefined },
    ],
  })
  expect(compareRecords({
    format: 'csv', field: '编号',
    before: '编号\n001\n1', after: '编号\n1\n001',
  }).counts).toEqual({ added: 0, removed: 0, modified: 0, unchanged: 2 })
})

test('JSON 数字匹配精度、类型与顶层字段报告', () => {
  const result = compareRecords({
    format: 'json', field: 'id',
    before: '[{"id":1,"data":{"y":2e0,"x":1},"order":[1,2]},{"id":"1"},{"id":9007199254740993}]',
    after: '[{"id":9007199254740994},{"id":"1","value":null},{"id":1.0,"order":[2,1],"data":{"x":1.0,"y":2}}]',
  })
  expect(result.counts).toEqual({ added: 1, removed: 1, modified: 2, unchanged: 0 })
  expect(result.changes.slice(0, 2)).toEqual([
    { kind: 'modified', key: '1', fields: [{ name: 'order', before: '[1,2]', after: '[2,1]' }] },
    { kind: 'modified', key: '"1"', fields: [{ name: 'value', before: undefined, after: 'null' }] },
  ])
  expect(result.changes.slice(2).map(change => change.key)).toEqual(['9007199254740993', '9007199254740994'])
  expect(recordDiffReport(result.changes.slice(0, 2))).toContain('原值 （不存在）\t新值 null')
})

test('拒绝缺失、无效、重复字段和匹配值，并报告侧别及记录位置', () => {
  const json = { format: 'json', field: 'id', before: '[]', after: '[]' } as const
  expect(() => compareRecords({ ...json, after: '[{"id":1},{"id":1.0}]' }))
    .toThrow(expect.objectContaining({ detail: { code: 'duplicate-match', side: 'after', record: 2 } }))
  expect(() => compareRecords({ ...json, before: '[{}]' }))
    .toThrow(expect.objectContaining({ detail: { code: 'missing-key', side: 'before', record: 1 } }))
  expect(() => compareRecords({ ...json, before: '[{"id":"   "}]' }))
    .toThrow(expect.objectContaining({ detail: { code: 'invalid-key', side: 'before', record: 1 } }))
  expect(() => compareRecords({ ...json, before: '[{"id":null}]' }))
    .toThrow(expect.objectContaining({ detail: { code: 'invalid-key', side: 'before', record: 1 } }))
  expect(() => compareRecords({ ...json, before: '{}' })).toThrow('record-shape')
  expect(() => compareRecords({ ...json, before: '[{"id":1,"id":2}]' })).toThrow('duplicate-key')
  expect(() => compareRecords({ ...json, format: 'csv', before: 'id,id\n1,2', after: 'id' })).toThrow('header')
  expect(() => compareRecords({ ...json, format: 'csv', before: 'id,name\n1', after: 'id' })).toThrow('shape')
  expect(() => compareRecords({ ...json, format: 'csv', before: 'other', after: 'id' })).toThrow('missing-key')
})

test('空表和资源边界', () => {
  const input = { format: 'csv', field: 'id', before: 'id\n', after: 'id' } as const
  expect(compareRecords(input).changes).toEqual([])
  expect(() => compareRecords({ ...input, before: ' ' })).toThrow('missing-input')
  expect(() => compareRecords({ ...input, before: 'id\n' + '1'.repeat(100001) })).toThrow('input-limit')
  expect(() => compareRecords({ ...input, before: 'id\n' + Array.from({ length: 1001 }, (_, i) => i).join('\n') })).toThrow('row-limit')
  expect(() => compareRecords({ ...input, before: 'id,' + 'f,'.repeat(99) + 'last' })).toThrow('column-limit')
  const oversized = Array.from({ length: 175 }, (_, i) => i + ','.repeat(99)).join('\n')
  const header = (prefix: string) => 'id,' + Array.from({ length: 99 }, (_, i) => prefix + i).join(',')
  expect(() => compareRecords({ ...input, before: header('a') + '\n' + oversized, after: header('b') + '\n' + oversized })).toThrow('result-limit')
  expect(() => recordDiffReport([{ kind: 'added', key: '1', value: 'x'.repeat(1000000) }])).toThrow('report-limit')
})
