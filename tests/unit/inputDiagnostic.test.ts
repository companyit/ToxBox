import { expect, test } from 'vitest'
import { inputLocation } from '../../src/utils/inputDiagnostic'
import { processJson } from '../../src/utils/jsonFormatter'
import { convertTable } from '../../src/utils/csvJson'
import { csv, json, table } from '../helpers/product003Fixtures'

test('CED-02 CRLF、CR、LF、tab、代理对、EOF 与坏区间', () => {
  const source = 'a\r\n😀x\r\ty\n'
  expect(inputLocation(source, { offset: 1 })).toMatchObject({ line: 1, column: 2 })
  expect(inputLocation(source, { offset: 2 })).toBeUndefined()
  expect(inputLocation(source, { offset: 3, end: 5 })).toMatchObject({ line: 2, column: 1, start: 3, end: 5 })
  expect(inputLocation(source, { offset: 3, end: 4 })).toMatchObject({ start: 3, end: 3 })
  expect(inputLocation(source, { offset: 4 })).toBeUndefined()
  expect(inputLocation(source, { offset: 5, end: 99 })).toMatchObject({ line: 2, column: 3, end: 5 })
  expect(inputLocation(source, { offset: 8, end: 1 })).toMatchObject({ line: 3, column: 2, end: 8 })
  expect(inputLocation(source, { offset: source.length })).toMatchObject({ line: 4, column: 1, eof: true })
  expect(inputLocation('', { offset: 0 })).toEqual({ line: 1, column: 1, start: 0, end: 0, eof: true })
  expect(inputLocation(source, { offset: -1 })).toBeUndefined()
})

test('CED-03/04 Formatter 两模式语法检测点及精确模式重复键、字符串位置', () => {
  for (const [input, code, line, column] of [
    [json.J3,'duplicate-key',3,2], [json.J4,'invalid-unicode',1,6], [json.J8,'invalid-unicode',1,6],
    [json.J5,'invalid-json',2,7], [json.J10,'invalid-json',2,20],
  ] as const) {
    const result = processJson({ input, preserveNumbers:true, action:'validate', indent:2, diagnostics:true })
    expect(result).toMatchObject({status:'error',code})
    if (result.status !== 'error') throw Error('expected diagnostic')
    const where = inputLocation(input, result.detection)
    expect(where).toMatchObject({line,column})
    if (code === 'duplicate-key') expect(input.slice(where!.start, where!.end)).toBe('"a"')
    else expect(where!.start).toBe(where!.end)
  }
  expect(processJson({input:json.J10,action:'validate',indent:2,diagnostics:true}))
    .toEqual({status:'error',code:'invalid-json',detection:{offset:json.J10.lastIndexOf('}')}})
})

test('CED-03/05/06 转换诊断回映 BOM 和带引号的物理换行，表头错误没有猜测位置', () => {
  const mixed = '\uFEFFa,b\r\n"甲\r\n乙"x,2\r行,值'
  for (const [input, line, column, kind] of [
    [csv.C2,2,2,'csv-width'],[csv.C3,2,12,'csv-unclosed-quote'],[csv.C10,2,4,'csv-after-quote'],
    [mixed,3,3,'csv-after-quote'],['\uFEFFa"b',1,3,'csv-in-field-quote'],
  ] as const) {
    const result = convertTable(input,'csv-to-json',{diagnostics:true})
    if (result.status !== 'error') throw Error('expected CSV diagnostic')
    expect(result.detection?.kind).toBe(kind)
    expect(inputLocation(input,result.detection)).toMatchObject({line,column,eof:kind==='csv-unclosed-quote' || input===csv.C2})
  }
  for (const [input, mode, line, column] of [[table.T3,'strict',1,1],[table.T4,'compatible',2,9],[table.T5,'compatible',1,9]] as const) {
    const result = convertTable(input,'json-to-csv',{diagnostics:true,jsonMode:mode})
    if (result.status !== 'error') throw Error('expected JSON diagnostic')
    expect(inputLocation(input,result.detection)).toMatchObject({line,column})
    if (input === table.T5) expect(input.slice(result.detection!.offset,result.detection!.end)).toBe('"a"')
  }
  expect(convertTable(table.T3,'json-to-csv',{diagnostics:true}).status).toBe('success')
  for (const [input, code] of [[csv.C4,'duplicate-header'],[csv.C9,'empty-header']] as const) {
    expect(convertTable(input,'csv-to-json',{csvOutput:'objects',diagnostics:true})).toEqual({status:'error',code})
  }
  expect(convertTable(table.T8,'json-to-csv',{diagnostics:true})).toEqual({status:'error',code:'header-collision'})
})
