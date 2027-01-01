import JSZip from 'jszip'
import { validateZipDirectory } from './docxValidation'
import { updateCrc32, finishCrc32 } from './crc32'
import { readCsvView, exportCsvView, type CsvView } from './csvViewer'
import { TABLE_COLUMN_LIMIT, TABLE_ROW_LIMIT } from './csvJson'
import { validTableUnicode } from './jsonTable'

import { EXCEL_FILE_LIMIT } from './excelCsvLimits'
export { EXCEL_FILE_LIMIT } from './excelCsvLimits'
const XML_LIMIT = EXCEL_FILE_LIMIT, TOTAL_LIMIT = 10 * 1024 * 1024
const CELL_LIMIT = 32767
const NS = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'
const REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'
const PKG = 'http://schemas.openxmlformats.org/package/2006/relationships'
const TYPE = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml'
const TYPES = 'http://schemas.openxmlformats.org/package/2006/content-types'
const declaration = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
const reject = (): never => { throw new Error('Excel 文件格式不受支持、内容损坏或超过安全限额。') }
const escape = (value: string) => value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&apos;')
const xmlCharacters = (value: string) => validTableUnicode(value) && !/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/.test(value)
function columnName(index: number): string {
  let name = ''
  for (let n = index + 1; n; n = Math.floor((n - 1) / 26)) name = String.fromCharCode(65 + (n - 1) % 26) + name
  return name
}
function xmlText(value: string): string {
  if (value.length > CELL_LIMIT || (value.match(/\n/g)?.length ?? 0) > 253) throw new Error('Excel 单元格最多 32,767 个 UTF-16 码元、253 个换行。')
  if (!xmlCharacters(value)) reject()
  // Prevent literal OOXML escape sequences from being interpreted by Excel.
  return escape(value.replace(/_x[0-9a-f]{4}_/gi, match => '_x005F_' + match.slice(1)))
}
function decodeText(value: string): string {
  const decoded = value.replace(/_x([0-9a-f]{4})_/gi, (_, hex: string) => String.fromCharCode(parseInt(hex, 16)))
  if (!xmlCharacters(decoded)) reject()
  return decoded
}
export async function csvToExcel(input: string) {
  return buildExcelRows(readCsvView(input, false).rows)
}
export async function csvViewToExcel(view: CsvView, rows: string[][]) {
  return buildExcelRows(view.hasHeader ? [view.headers, ...rows] : rows)
}
async function buildExcelRows(rows: string[][]) {
  if (!rows.length) throw new Error('没有可以导出为 Excel 的记录。')
  if (rows.length > TABLE_ROW_LIMIT) throw new Error('Excel 最多 1,000 行（含表头），请缩小筛选范围后重试。')
  const columns = rows[0]!.length
  if (!columns || columns > TABLE_COLUMN_LIMIT || rows.some(row => row.length !== columns)) reject()
  const zip = new JSZip()
  zip.file('[Content_Types].xml', declaration + '<Types xmlns="' + TYPES + '"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="' + TYPE + '"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>')
  zip.file('_rels/.rels', declaration + '<Relationships xmlns="' + PKG + '"><Relationship Id="rId1" Type="' + REL + '/officeDocument" Target="xl/workbook.xml"/></Relationships>')
  zip.file('xl/workbook.xml', declaration + '<workbook xmlns="' + NS + '" xmlns:r="' + REL + '"><sheets><sheet name="Sheet1" sheetId="1" r:id="rId1"/></sheets></workbook>')
  zip.file('xl/_rels/workbook.xml.rels', declaration + '<Relationships xmlns="' + PKG + '"><Relationship Id="rId1" Type="' + REL + '/worksheet" Target="worksheets/sheet1.xml"/></Relationships>')
  const data = rows.map((row, r) => '<row r="' + (r + 1) + '">' + row.map((cell, c) => '<c r="' + columnName(c) + (r + 1) + '" t="inlineStr"><is><t xml:space="preserve">' + xmlText(cell) + '</t></is></c>').join('') + '</row>').join('')
  const sheetXml = declaration + '<worksheet xmlns="' + NS + '"><sheetData>' + data + '</sheetData></worksheet>'
  if (new TextEncoder().encode(sheetXml).length > XML_LIMIT) reject()
  zip.file('xl/worksheets/sheet1.xml', sheetXml)
  const buffer = await zip.generateAsync({type:'arraybuffer',compression:'DEFLATE'})
  if (buffer.byteLength > EXCEL_FILE_LIMIT) reject()
  return { buffer, rows }
}
function parseXml(text: string, namespace: string, root: string): Element {
  if (/<!DOCTYPE|<!ENTITY/i.test(text)) reject()
  const doc = new DOMParser().parseFromString(text,'application/xml')
  const element = doc.documentElement
  if (doc.getElementsByTagName('parsererror').length || element.namespaceURI !== namespace || element.localName !== root) reject()
  return element
}
function children(element: Element, name: string) {
  return Array.from(element.children).filter(child => child.namespaceURI === element.namespaceURI && child.localName === name)
}
function strings(node: Element): string {
  const texts = [...children(node,'t'), ...children(node,'r').flatMap(run => children(run,'t'))]
  return texts.map(t => decodeText(t.textContent ?? '')).join('')
}
function validateExcelDirectory(buffer: ArrayBuffer, required: string[]) {
  try { return validateZipDirectory(buffer, required) }
  catch { return reject() }
}
async function loadParts(buffer: ArrayBuffer) {
  if (!buffer.byteLength || buffer.byteLength > EXCEL_FILE_LIMIT) reject()
  const checksums = validateExcelDirectory(buffer,['[Content_Types].xml','_rels/.rels','xl/workbook.xml','xl/_rels/workbook.xml.rels'])
  const zip = await JSZip.loadAsync(buffer,{createFolders:false})
  const parts = new Map<string,string>()
  let total = 0
  for (const file of Object.values(zip.files)) {
    if (file.dir) continue
    let length = 0, crc = 0xffffffff
    const chunks: Uint8Array[] = []
    await new Promise<void>((resolve,fail) => {
      const stream = (file as unknown as { internalStream(type: 'uint8array'): { on(event: 'data', fn: (chunk: Uint8Array) => void): void; on(event: 'error' | 'end', fn: () => void): void; pause(): void; resume(): void } }).internalStream('uint8array')
      stream.on('data',chunk => {
        length += chunk.length; total += chunk.length
        if(length > XML_LIMIT || total > TOTAL_LIMIT){stream.pause();fail(new Error('Excel 解压内容超过限额。'));return}
        crc=updateCrc32(crc,chunk)
        if(/\.(xml|rels)$/i.test(file.name))chunks.push(chunk)
      })
      stream.on('error',()=>fail(new Error('Excel 解压失败。')))
      stream.on('end',()=>finishCrc32(crc)===checksums.get(file.name)?resolve():fail(new Error('Excel 文件校验失败。')))
      stream.resume()
    })
    if (/\.(xml|rels)$/i.test(file.name)) {
      const decoder = new TextDecoder('utf-8',{fatal:true})
      const text = chunks.map(chunk=>decoder.decode(chunk,{stream:true})).join('')+decoder.decode()
      if (/<!DOCTYPE|<!ENTITY/i.test(text)) reject()
      if (file.name.endsWith('.rels')) {
        const root = parseXml(text,PKG,'Relationships')
        if(children(root,'Relationship').some(rel=>rel.getAttribute('TargetMode')==='External')) reject()
      }
      parts.set(file.name,text)
    }
  }
  return parts
}
export interface ExcelSheet { name: string; path: string }
export interface ExcelBook { sheets: ExcelSheet[]; parts: Map<string,string>; shared: string[] }
export async function openExcel(buffer: ArrayBuffer): Promise<ExcelBook> {
  const parts = await loadParts(buffer)
  const types = parseXml(parts.get('[Content_Types].xml')??'',TYPES,'Types')
  if (!children(types,'Override').some(e=>e.getAttribute('PartName')==='/xl/workbook.xml'&&e.getAttribute('ContentType')===TYPE) || /macroEnabled|vbaProject/i.test(parts.get('[Content_Types].xml')??'')) reject()
  const workbook = parseXml(parts.get('xl/workbook.xml')??'',NS,'workbook')
  const rels = parseXml(parts.get('xl/_rels/workbook.xml.rels')??'',PKG,'Relationships')
  const relationships = new Map<string,string>()
  for (const relationship of children(rels,'Relationship')) {
    if (relationship.getAttribute('Type')!==REL+'/worksheet') continue
    const id=relationship.getAttribute('Id'), target=relationship.getAttribute('Target')??''
    const path=target.startsWith('/')?target.slice(1):'xl/'+target
    if(!id||relationships.has(id)||!/^xl\/worksheets\/[A-Za-z0-9_.-]+\.xml$/.test(path)||!parts.has(path))reject()
    relationships.set(id!,path)
  }
  const container=children(workbook,'sheets')[0]
  if(!container)reject()
  const sheets=children(container!,'sheet').map(sheet=>{
    const name=sheet.getAttribute('name'),path=relationships.get(sheet.getAttributeNS(REL,'id')??'')
    if(!name||!path)reject()
    return {name:name!,path:path!}
  })
  if(!sheets.length||sheets.length>100)reject()
  const sharedPart=parts.get('xl/sharedStrings.xml')
  const shared=sharedPart?children(parseXml(sharedPart,NS,'sst'),'si').map(strings):[]
  return {sheets,parts,shared}
}
export function excelSheetToCsv(book: ExcelBook, index: number) {
  const sheet=book.sheets[index]
  if(!sheet)reject()
  const root=parseXml(book.parts.get(sheet!.path)??'',NS,'worksheet')
  const data=children(root,'sheetData')[0]
  if(!data)reject()
  const rows:string[][]=[]
  let width=0, previousRow=0
  for(const row of children(data!,'row')){
    const number=Number(row.getAttribute('r')??previousRow+1)
    if(!Number.isInteger(number)||number<=previousRow||number>1000)reject()
    previousRow=number
    const values:string[]=[]
    let previousColumn=0
    for(const cell of children(row,'c')){
      const ref=cell.getAttribute('r')
      const match=ref?.match(/^([A-Z]{1,3})([1-9]\d*)$/)
      const column=match?Array.from(match[1]!).reduce((n,ch)=>n*26+ch.charCodeAt(0)-64,0):previousColumn+1
      if((ref&&!match)||(match&&Number(match[2])!==number)||column<=previousColumn||column>100)reject()
      previousColumn=column
      if(children(cell,'f').length)throw new Error('所选工作表包含公式，无法安全转换。')
      const type=cell.getAttribute('t')??'n', value=children(cell,'v')[0]?.textContent??''
      let result=''
      if(type==='inlineStr') {const inline=children(cell,'is')[0]; result=inline?strings(inline):''}
      else if(type==='s') {if(!/^\d+$/.test(value)||book.shared[Number(value)]===undefined)reject();result=book.shared[Number(value)]!}
      else if(type==='b') {if(value!=='0'&&value!=='1')reject();result=value==='1'?'TRUE':'FALSE'}
      else if(type==='n') {if(value&&!/^-?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(value))reject();result=value}
      else if(type==='str'||type==='d') result=decodeText(value)
      else reject()
      if(result.length>CELL_LIMIT || (result.match(/\n/g)?.length??0)>253)throw new Error('Excel 单元格超过32,767个码元或253个换行。')
      if(!xmlCharacters(result))reject()
      while(values.length<column-1)values.push('')
      values.push(result)
    }
    width=Math.max(width,values.length)
    while(rows.length<number-1)rows.push([])
    rows.push(values)
  }
  if (rows.length) width = Math.max(1, width)
  let size=0
  for(const row of rows){while(row.length<width)row.push('');for(const cell of row){size+=cell.length+3+(cell.match(/"/g)?.length??0);if(size>1000000)throw new Error('CSV 结果超过限额。')}}
  return {rows,csv:exportCsvView({headers:[],rows,hasHeader:false},rows)}
}
