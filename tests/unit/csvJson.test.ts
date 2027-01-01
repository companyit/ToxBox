import { expect, test } from 'vitest'
import { convertTable, serializeTable, type TableResult } from '../../src/utils/csvJson'
const csv = (input: string) => convertTable(input, 'csv-to-json')
const json = (input: string) => convertTable(input, 'json-to-csv')
function success(result: TableResult) {
  expect(result.status).toBe('success')
  if (result.status !== 'success') throw Error('未成功')
  return result
}
test('前导零、公式样式、空白和表头都作为普通字符串，保留原顺序', () => {
  const values = [['编号', ' 值 '], ['001', '=1+2'], ['002', 'true']]
  const result = success(csv('编号, 值 \n001,=1+2\n002,true'))
  expect(JSON.parse(result.output)).toEqual(values)
  expect(result).toMatchObject({ rows: 3, columns: 2 })
  expect(success(json(result.output)).output).toBe('"编号"," 值 "\n"001","=1+2"\n"002","true"')
})
test('引号内逗号、连续转义引号、多行和混合换行', () => {
  const result = success(csv('"甲,乙","他说""好"""\r\n"a\rb\r\nc\nd",""'))
  expect(JSON.parse(result.output)).toEqual([['甲,乙', '他说"好"'], ['a\nb\nc\nd', '']])
})
test('尾逗号、单个末尾换行、连续空行及开头一个 BOM', () => {
  for (const [input, expected] of [
    ['a,', [['a', '']]], ['a\n', [['a']]], ['a\n\n', [['a'], ['']]], ['\n', [['']]], [',', [['', '']]], ['""', [['']]],
    ['\uFEFF\uFEFFa', [['\uFEFFa']]], ['a,\uFEFFb', [['a', '\uFEFFb']]],
  ] as const) expect(JSON.parse(success(csv(input)).output)).toEqual(expected)
  expect(csv('')).toEqual({ status: 'empty' })
  expect(csv('\uFEFF')).toEqual({ status: 'empty' })
  expect(json('')).toEqual({ status: 'empty' })
  expect(success(json('[]'))).toMatchObject({ output: '', rows: 0, columns: 0 })
  expect(success(json('[[""]]')).output).toBe('""')
})
test('裸引号、不闭合、闭引号后垃圾或空白均拒绝', () => {
  for (const input of ['a"b', '"a', '"a"b', '"a" ', ' "a"', '"""', '"a"\t,b']) expect(csv(input)).toEqual({ status: 'error', code: 'invalid-csv' })
})
test('CSV 保留严格矩形；JSON 扩展允许混合类型和缺列', () => {
  for (const input of ['a,b\nc', ',\n\n', 'a\nb,c']) expect(csv(input)).toEqual({ status: 'error', code: 'shape' })
  expect(json('[[]]')).toMatchObject({ status: 'error', code: 'no-columns' })
  expect(success(json('[[1,true,null],["001"]]')).output).toBe('"1","true","null"\n"001","",""')
  expect(success(json('[{"a":1}]')).output).toBe('"a"\n"1"')
  expect(success(json('[["001","a\\\"b"]]')).output).toBe('"001","a""b"')
})
test('JSON 兼容模式与严格模式分开，字符串中的转义/括号不计深度', () => {
  for (const input of ['\uFEFF[]', '[["a",]]', '/*x*/[]']) {
    expect(json(input).status).toBe('success')
    expect(convertTable(input, 'json-to-csv', { jsonMode: 'strict' })).toMatchObject({ status: 'error', code: 'invalid-json' })
  }
  for (const input of ['[', ' ']) expect(json(input)).toMatchObject({ status: 'error', code: 'invalid-json' })
  expect(json('['.repeat(31) + '"a"' + ']'.repeat(31))).toMatchObject({ status: 'error', code: 'depth' })
  expect(success(json(JSON.stringify([['[[{\\"', '\r\n\r']]))).output).toBe('"[[{\\""","\n\n"')
})
test('Unicode 拒绝覆盖原文和 JSON 转义后的字段，合法代理对保留', () => {
  for (const value of ['\u0000', '\uD800', '\uDC00', '\uD800a']) {
    expect(csv(value)).toEqual({ status: 'error', code: 'unicode' })
    expect(json(JSON.stringify([[value]]))).toMatchObject({ status: 'error', code: 'unicode' })
  }
  expect(JSON.parse(success(csv('😀,é\ne\u0301,𠀀')).output)).toEqual([['😀', 'é'], ['e\u0301', '𠀀']])
})
test('输入原始码元边界，不先缩短 CRLF/BOM，也不截断', () => {
  expect(csv('a'.repeat(100000)).status).toBe('success')
  expect(csv('a'.repeat(100001))).toEqual({ status: 'error', code: 'input-limit' })
  expect(csv('\r\n'.repeat(50001))).toEqual({ status: 'error', code: 'input-limit' })
  expect(json(' '.repeat(100001))).toEqual({ status: 'error', code: 'input-limit' })
  expect(json(JSON.stringify([['a'.repeat(99994)]]))).toMatchObject({ status: 'success' })
})
test('两个方向均检查 1000/1001 行及 100/101 列边界', () => {
  for (const count of [1000, 1001]) {
    const values = Array.from({ length: count }, () => ['x'])
    for (const result of [csv(values.map(row => row.join(',')).join('\n')), json(JSON.stringify(values))]) expect(result.status).toBe(count === 1000 ? 'success' : 'error')
  }
  for (const count of [100, 101]) {
    const values = [Array.from({ length: count }, () => 'x')]
    for (const result of [csv(values[0]!.join(',')), json(JSON.stringify(values))]) expect(result.status).toBe(count === 100 ? 'success' : 'error')
  }
})
test('JSON 转义、缩进与 CSV 引号预估长度和独立标准输出一致', () => {
  const values = [['', '\b\t\n\f', '\u0001\u001f', '\\"$&'], ['😀', 'a,b', '  ', 'x\u2028y']]
  expect(success(serializeTable(values, 'csv-to-json')).output).toBe(JSON.stringify(values, null, 2))
  const expectedCsv = '"","\b\t\n\f","\u0001\u001f","\\""$&"\n"😀","a,b","  ","x\u2028y"'
  expect(success(serializeTable(values, 'json-to-csv')).output).toBe(expectedCsv)
})
test('独立序列化预算恰好 1000000 接受，多一码元拒绝，无部分结果', () => {
  for (const [direction, overhead] of [['csv-to-json', 18], ['json-to-csv', 2]] as const) {
    const accepted = serializeTable([['x'.repeat(1000000 - overhead)]], direction)
    expect(success(accepted).output).toHaveLength(1000000)
    expect(serializeTable([['x'.repeat(1000001 - overhead)]], direction)).toEqual({ status: 'error', code: 'output-limit' })
  }
})
test('受控多样本规范化往返保留单元格，不依赖相同序列化形式', () => {
  const atoms = ['', '001', '甲,乙', '"', '\r\n', '\r', '😀', ' $& ', '[{\\"', 'é', 'e\u0301']
  for (let n = 1; n <= 40; n++) {
    const values = Array.from({ length: 1 + n % 5 }, (_, row) => Array.from({ length: 1 + n % 4 }, (_, column) => atoms[(n + row * 3 + column) % atoms.length]!))
    const encoded = success(json(JSON.stringify(values)))
    expect(JSON.parse(success(csv(encoded.output)).output)).toEqual(values.map(row => row.map(cell => cell.replace(/\r\n?/g, '\n'))))
  }
})

test('对象模式保留字段空白、空值、数字与公式文字，安全输出原型字段', () => {
  const result = success(convertTable('id, name ,__proto__,constructor,prototype\n001,9007199254740993,true,=1+2,', 'csv-to-json', { csvOutput: 'objects' }))
  expect(JSON.parse(result.output)).toEqual([JSON.parse('{"id":"001"," name ":"9007199254740993","__proto__":"true","constructor":"=1+2","prototype":""}')])
  expect(Object.prototype).not.toHaveProperty('id')
  expect(result).toMatchObject({ rows: 1, columns: 5 })
})
test('对象模式拒绝空白及规范化重复字段，错误不回显输入', () => {
  for (const source of [',a\nx,y', ' \nx', '"\t"\nx']) expect(convertTable(source, 'csv-to-json', { csvOutput: 'objects' })).toEqual({ status: 'error', code: 'empty-header' })
  for (const source of ['private,private\na,b', '"a\rb","a\r\nb"\nx,y']) expect(convertTable(source, 'csv-to-json', { csvOutput: 'objects' })).toEqual({ status: 'error', code: 'duplicate-header' })
  expect(success(convertTable('a, a\nx,y', 'csv-to-json', { csvOutput: 'objects' })).rows).toBe(1)
})
test('对象模式空源、仅表头、多行引号与严格矩形', () => {
  const convert = (source: string) => convertTable(source, 'csv-to-json', { csvOutput: 'objects' })
  expect(convert('')).toEqual({ status: 'empty' })
  expect(convert('\uFEFF')).toEqual({ status: 'empty' })
  expect(success(convert('id,name\n'))).toMatchObject({ output: '[]', rows: 0, columns: 2 })
  expect(JSON.parse(success(convert('id,note\n001,"甲,乙\r\n他说""好"""')).output)).toEqual([{ id: '001', note: '甲,乙\n他说"好"' }])
  expect(convert('a,b\nx')).toEqual({ status: 'error', code: 'shape' })
  expect(convert('a\n"x')).toEqual({ status: 'error', code: 'invalid-csv' })
  expect(convert('a\n\uD800')).toEqual({ status: 'error', code: 'unicode' })
})
test('对象模式独立行列预算、重复字段名输出预算与转义长度', () => {
  const convert = (source: string) => convertTable(source, 'csv-to-json', { csvOutput: 'objects' })
  expect(success(convert('id\n' + Array(1000).fill('x').join('\n'))).rows).toBe(1000)
  expect(convert('id\n' + Array(1001).fill('x').join('\n'))).toEqual({ status: 'error', code: 'row-limit' })
  for (const count of [100, 101]) expect(convert(Array.from({ length: count }, (_, i) => `k${i}`).join(',')).status).toBe(count === 100 ? 'success' : 'error')
  expect(convert('k'.repeat(1100) + '\n' + Array(1000).fill('x').join('\n'))).toEqual({ status: 'error', code: 'output-limit' })
  // For 1000 single-field rows, pretty JSON adds 21002 characters beyond keys and values.
  expect(success(convert('k'.repeat(978) + '\n' + Array(1000).fill('x').join('\n'))).output).toHaveLength(999002)
  const exactRows = Array<string>(1000).fill('x'); exactRows[0] = '""'; exactRows[1] = '""'
  expect(success(convert('k'.repeat(979) + '\n' + exactRows.join('\n'))).output).toHaveLength(1000000)
  exactRows[0] = 'x'
  expect(convert('k'.repeat(979) + '\n' + exactRows.join('\n'))).toEqual({ status: 'error', code: 'output-limit' })
  expect(convert('k'.repeat(979) + '\n' + Array(1000).fill('x').join('\n'))).toEqual({ status: 'error', code: 'output-limit' })
  expect(success(convert('"2",a\n"\\""\t",😀')).output).toBe(JSON.stringify([{ '2': '\\"\t', a: '😀' }], null, 2))
})

test('有界预览使用规范化表格，保留数据与完整输出字节', () => {
  const source = '[{"id":9007199254740993,"x":{"code":"001"},"note":null}]'
  const normal = success(convertTable(source, 'json-to-csv', { flattenObjects: true }))
  const result = success(convertTable(source, 'json-to-csv', { flattenObjects: true, preview: true }))
  expect(result.output).toBe(normal.output)
  expect(result.preview).toEqual({ headers: ['id','x.code','note'], rows: [['9007199254740993','001','null']], totalRows: 1, totalColumns: 3, clippedCells: 0 })
  expect(success(convertTable('2,1\n001,002', 'csv-to-json', { csvOutput:'objects', preview:true })).preview).toMatchObject({ headers:['2','1'], rows:[['001','002']] })
  expect(success(convertTable('a,b', 'csv-to-json', { csvOutput:'objects', preview:true })).preview).toMatchObject({ headers:['a','b'],rows:[],totalRows:0,totalColumns:2 })
  expect(success(convertTable('[]','json-to-csv',{preview:true})).preview).toMatchObject({rows:[],totalRows:0,totalColumns:0})
  const long = 'a'.repeat(119) + '😀end'
  const rows = Array.from({length:13},()=>Array.from({length:13},()=>long))
  const input = JSON.stringify(rows)
  const bounded = success(convertTable(input,'json-to-csv',{preview:true}))
  expect(bounded.preview).toMatchObject({totalRows:13,totalColumns:13,clippedCells:144})
  expect(bounded.preview!.rows).toHaveLength(12)
  expect(bounded.preview!.rows[0]).toHaveLength(12)
  expect(bounded.preview!.rows[0]![0]).toBe('a'.repeat(119))
  expect(bounded.output).toBe(success(convertTable(input,'json-to-csv')).output)
})
