import { test, expect } from 'vitest'
import { searchTools } from '../../src/utils/toolSearch'
import type { Tool } from '../../src/types/tool'
import { tools as catalog } from '../../src/data/tools'
const tools: readonly Tool[] = [
 {id:'base64',name:'Base64 编解码',description:'UTF-8 本地转换',category:'developer',status:'preview',routeName:'base64'},
 {id:'next',name:'后续工具',description:'UTF-8',category:'office',status:'planned'},
]
test('名称简介、大小写、空白、不变性与 planned 排除', () => {
 expect(searchTools(tools,' BASE64 ')).toEqual([tools[0]])
 expect(searchTools(tools,'utf-8')).toEqual([tools[0]])
 expect(searchTools(tools,'  ')).toEqual([tools[0]])
 expect(searchTools(tools,'不存在')).toEqual([])
 expect(tools).toHaveLength(2)
 expect(()=>searchTools(tools,'a'.repeat(101))).toThrow()
})

test.each([
  ['TOTP', 'totp'], ['ＰＤＦ　合并', 'pdf-merge'], ['pdf合并', 'pdf-merge'],
  ['IP计算器', 'ipv4-subnet'], ['名单核对', 'record-diff'], ['ＪＳＯＮ　ＤＩＦＦ', 'json-diff'],
])('代表性查询 %s 命中对应工具', (query, id) => {
  expect(searchTools(catalog, query).map(tool => tool.id)).toEqual([id])
})
