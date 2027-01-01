import { afterEach, expect, test } from 'vitest'
import { searchDestinations, searchPresetDestinations } from '@/data/toolSearchDestinations'
import { searchTools } from '@/utils/toolSearch'
import { tools } from '@/data/tools'
import { clearToolTransfer, consumeToolTransfer, stageToolTransfer, checkTransferNavigation } from '@/utils/toolTransfer'

afterEach(() => clearToolTransfer())

test('task aliases, exact preset discovery and language scope', () => {
  expect(searchTools(tools,'截图提取文字').map(t=>t.id)).toEqual(['image-ocr'])
  expect(searchTools(tools,'PDF太大').map(t=>t.id)).toEqual(['pdf-compress'])
  expect(searchPresetDestinations('CSV')).toEqual([])
  expect(searchDestinations('CSV 保留前导零',false)[0]?.routeName).toBe('csv-to-json-leading-zeros')
  expect(searchDestinations('嵌套 JSON 展开',false)[0]?.routeName).toBe('nested-json-to-csv')
  expect(searchDestinations('BigInt',false)[0]?.routeName).toBe('json-bigint-formatter')
  expect(searchDestinations('',false)).toHaveLength(35)
  expect(searchDestinations('',true).map(t=>t.routeName)).toEqual(['en-json-formatter','en-csv-json'])
  expect(searchDestinations('BIGINT',true).map(t=>t.routeName)).toEqual(['en-json-formatter'])
  expect(searchPresetDestinations('PDF 前导零')).toEqual([])
  expect(searchDestinations('leading zeros',true).map(t=>t.routeName)).toEqual(['en-csv-json'])
  expect(searchDestinations('PDF',true)).toEqual([])
  expect(()=>searchDestinations('x'.repeat(101),true)).toThrow()
})

test('new workflow routes preserve exact payload once and reject unrelated targets',()=>{
  const csv={kind:'text',text:'"id","name"\n"001","A"',hasHeader:true} as const
  stageToolTransfer('nested-json-to-csv','csv-viewer',csv)
  checkTransferNavigation('nested-json-to-csv','csv-viewer',true)
  expect(consumeToolTransfer('csv-viewer')).toEqual(csv)
  expect(consumeToolTransfer('csv-viewer')).toBeUndefined()
  const json={kind:'text',text:'{"id":9007199254740993}'} as const
  stageToolTransfer('en-json-formatter','en-csv-json',json)
  expect(consumeToolTransfer('en-csv-json')).toEqual(json)
  expect(()=>stageToolTransfer('en-json-formatter','csv-json',json)).toThrow()
  expect(()=>stageToolTransfer('csv-json','excel-csv',{kind:'text',text:'x'.repeat(100001)})).toThrow()
})
