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
  ['JSON 错误定位', 'json-formatter'], ['CSV to JSON', 'csv-json'], ['CSV viewer', 'csv-viewer'], ['Excel to CSV','excel-csv'], ['JPG 转 PNG', 'image-convert'],
  ['PDF 拼接', 'pdf-merge'], ['PDF compressor','pdf-compress'], ['OCR','image-ocr'], ['PDF 提取页面', 'pdf-split'], ['PDF 选页', 'pdf-organizer'], ['文件翻译','file-translation'],
])('代表性查询 %s 命中对应工具', (query, id) => {
  expect(searchTools(catalog, query).map(tool => tool.id)).toEqual([id])
})
test('连续匹配无结果时多词跨字段匹配，保持目录顺序',()=>{
 expect(searchTools(catalog,'PDF 下载 压缩').map(tool=>tool.id)).toContain('pdf-compress')
 expect(searchTools(catalog,'OCR 英文').map(tool=>tool.id)).toEqual(['image-ocr'])
 expect(searchTools(catalog,'PDF 不存在')).toEqual([])
 expect(searchTools(catalog,'PDF 合并').map(tool=>tool.id)).toEqual(['pdf-merge'])
})
