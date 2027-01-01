// @vitest-environment jsdom
import { test, expect } from 'vitest'
import JSZip from 'jszip'
import { csvToExcel, openExcel, excelSheetToCsv } from '../../src/utils/excelCsv'

async function workbook(sheetXml: string, shared?:string) {
  const {buffer}=await csvToExcel('a,b')
  const zip=await JSZip.loadAsync(buffer)
  zip.file('xl/worksheets/sheet1.xml',sheetXml)
  if(shared)zip.file('xl/sharedStrings.xml',shared)
  return zip.generateAsync({type:'arraybuffer'})
}
const ns='http://schemas.openxmlformats.org/spreadsheetml/2006/main'
const sheet=(body:string)=>'<worksheet xmlns="'+ns+'"><sheetData>'+body+'</sheetData></worksheet>'
test('CSV转工作簿全部内联文本、数字和公式样文本往返',async()=>{
  const source='id,note\n001,"a,b"\n9007199254740993,=1+1\n_x0041_,"multiline\n""quoted"""'
  const {buffer,rows}=await csvToExcel(source)
  const zip=await JSZip.loadAsync(buffer)
  const xml=await zip.file('xl/worksheets/sheet1.xml')!.async('string')
  expect(xml).toContain('t="inlineStr"')
  expect(xml).not.toContain('<f>')
  const book=await openExcel(buffer)
  expect(book.sheets.map(s=>s.name)).toEqual(['Sheet1'])
  expect(excelSheetToCsv(book,0).rows).toEqual(rows)
})
test('共享字符串、稀疏行列、长数字原文、布尔和日期底层值',async()=>{
  const bytes=await workbook(sheet('<row r="1"><c r="A1" t="s"><v>0</v></c><c r="C1"><v>9007199254740993</v></c></row><row r="3"><c r="B3" t="b"><v>1</v></c><c r="C3" s="1"><v>45200</v></c></row>'),'<sst xmlns="'+ns+'"><si><r><t>甲</t></r><r><t>乙</t></r></si></sst>')
  const result=excelSheetToCsv(await openExcel(bytes),0)
  expect(result.rows).toEqual([['甲乙','','9007199254740993'],['','',''],['','TRUE','45200']])
  expect(result.csv).toContain('"9007199254740993"')
})
test.each([
 '<row r="1"><c r="A1"><f>1+1</f><v>2</v></c></row>',
 '<row r="1001"><c r="A1001"><v>1</v></c></row>',
 '<row r="1"><c r="CW1"><v>1</v></c></row>',
 '<row r="1"><c r="A1" t="e"><v>#N/A</v></c></row>',
 '<row r="1"><c r="A1" t="s"><v>9</v></c></row>',
 '<row r="1"><c r="A1"><v>1</v></c><c r="A1"><v>2</v></c></row>',
])('所选工作表拒绝不安全或无效数据',async input=>{
  const book=await openExcel(await workbook(sheet(input)))
  expect(()=>excelSheetToCsv(book,0)).toThrow()
})
test('DTD、外部关系、无效ZIP及超限拒绝',async()=>{
  const dtd=await workbook('<!DOCTYPE worksheet [<!ENTITY x "secret">]>'+sheet(''))
  await expect(openExcel(dtd)).rejects.toThrow()
  const zip=await JSZip.loadAsync((await csvToExcel('a')).buffer)
  zip.file('xl/externalLinks/_rels/externalLink1.xml.rels','<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="r" TargetMode="External" Target="https://example.invalid"/></Relationships>')
  await expect(openExcel(await zip.generateAsync({type:'arraybuffer'}))).rejects.toThrow()
  await expect(openExcel(new ArrayBuffer(0))).rejects.toThrow()
  await expect(csvToExcel('a,b\n1')).rejects.toThrow()
  await expect(csvToExcel('x'.repeat(100001))).rejects.toThrow()
})
test('多工作表独立选择，绝对工作表路径与公式仅阻止选中表',async()=>{
  const zip=await JSZip.loadAsync((await csvToExcel('first')).buffer)
  const wb=await zip.file('xl/workbook.xml')!.async('string')
  zip.file('xl/workbook.xml',wb.replace('</sheets>','<sheet name="第二张" sheetId="2" r:id="rId2"/></sheets>'))
  const rels=await zip.file('xl/_rels/workbook.xml.rels')!.async('string')
  zip.file('xl/_rels/workbook.xml.rels',rels.replace('</Relationships>','<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="/xl/worksheets/sheet2.xml"/></Relationships>'))
  zip.file('xl/worksheets/sheet2.xml',sheet('<row r="1"><c r="A1"><f>1+1</f><v>2</v></c></row>'))
  const book=await openExcel(await zip.generateAsync({type:'arraybuffer'}))
  expect(book.sheets.map(s=>s.name)).toEqual(['Sheet1','第二张'])
  expect(excelSheetToCsv(book,0).csv).toBe('"first"')
  expect(()=>excelSheetToCsv(book,1)).toThrow('公式')
})
test('压缩包真实展开超限、重复/危险路径拒绝',async()=>{
  const zip=await JSZip.loadAsync((await csvToExcel('a')).buffer)
  zip.file('xl/large.xml','x'.repeat(2*1024*1024+1))
  await expect(openExcel(await zip.generateAsync({type:'arraybuffer',compression:'DEFLATE'}))).rejects.toThrow('解压')
  zip.remove('xl/large.xml')
  zip.file('../unsafe.xml','<x/>',{createFolders:false})
  await expect(openExcel(await zip.generateAsync({type:'arraybuffer'}))).rejects.toThrow()
})
test('拒绝超过Excel单元格容量，显式空行保留',async()=>{
  await expect(csvToExcel('x'.repeat(32768))).rejects.toThrow('32,767')
  await expect(csvToExcel('"'+ 'x\n'.repeat(254) +'"')).rejects.toThrow('253')
  const book=await openExcel(await workbook(sheet('<row r="2"/>')))
  expect(excelSheetToCsv(book,0).csv).toBe('""\n""')
})

test('筛选结果直接生成Excel，表头、空集合及原始文本安全',async()=>{
  const {csvViewToExcel}=await import('../../src/utils/excelCsv')
  const {readCsvView,filterCsvRows}=await import('../../src/utils/csvViewer')
  const view=readCsvView('id,value\n001,"=SUM(1,2)"\n002,other',true)
  const result=await csvViewToExcel(view,filterCsvRows(view,'SUM',1,false))
  const workbook=await openExcel(result.buffer)
  expect(excelSheetToCsv(workbook,0).rows).toEqual([['id','value'],['001','=SUM(1,2)']])
  const xml=await (await JSZip.loadAsync(result.buffer)).file('xl/worksheets/sheet1.xml')!.async('string')
  expect(xml).toContain('t="inlineStr"');expect(xml).not.toContain('<f>')
  const onlyHeader=await csvViewToExcel(view,[])
  expect(excelSheetToCsv(await openExcel(onlyHeader.buffer),0).rows).toEqual([['id','value']])
  const noHeader=readCsvView('001,a\n002,b',false)
  expect(excelSheetToCsv(await openExcel((await csvViewToExcel(noHeader,[noHeader.rows[1]!])).buffer),0).rows).toEqual([['002','b']])
  await expect(csvViewToExcel(noHeader,[])).rejects.toThrow('没有')
  const large=readCsvView('id\n'+Array.from({length:1000},(_,i)=>String(i)).join('\n'),true)
  await expect(csvViewToExcel(large,large.rows)).rejects.toThrow('1,000 行')
  await expect(csvToExcel('x\u0000')).rejects.toThrow()
})
