import { parseJsonTable, validTableUnicode, type JsonTableError, type JsonTableFormat, type JsonTableNotice, type JsonTableOptions } from './jsonTable'
import { sourceOffsetFromLf, type DetectionKind, type InputDetection } from './inputDiagnostic'

export type CsvOutput = 'matrix' | 'objects'
export type TableOptions = JsonTableOptions & { csvOutput?: CsvOutput; preview?: boolean }
export type TableDirection = 'csv-to-json' | 'json-to-csv'
export type TableError = 'input-limit' | 'output-limit' | 'invalid-csv' | 'shape' | 'empty-header' | 'duplicate-header' | JsonTableError
export interface TablePreview {
  headers?: string[]
  rows: string[][]
  totalRows: number
  totalColumns: number
  clippedCells: number
}
export type TableResult = { status: 'empty' } | { status: 'error'; code: TableError; line?: number; column?: number; detection?: InputDetection } | { status: 'success'; output: string; rows: number; columns: number; format?: JsonTableFormat; notices?: JsonTableNotice[]; preview?: TablePreview }
export const TABLE_INPUT_LIMIT = 100000
export const TABLE_ROW_LIMIT = 1000
export const TABLE_COLUMN_LIMIT = 100
export const TABLE_OUTPUT_LIMIT = 1000000
export const tableErrors: Record<TableError, string> = {
  'empty-header': '字段名不能为空或仅含空白，请检查首行字段名。',
  'duplicate-header': '首行存在重复字段名，请调整后重试；不会覆盖字段。',
  'input-limit': '输入超过 100,000 个 UTF-16 码元，请缩短后重试。',
  'row-limit': '表格最多 1,000 条记录，请减少记录后重试。',
  'column-limit': '表格最多 100 列，请减少列数后重试。',
  'output-limit': '结果超过 1,000,000 个 UTF-16 码元，请减少内容后重试。',
  'invalid-csv': 'CSV 引号格式无效，请检查引号是否闭合、转义及闭合后的分隔符。',
  'invalid-json': 'JSON 语法无效，请检查双引号、冒号、逗号与括号。兼容模式支持 BOM、注释和尾随逗号，但不猜测单引号、裸键或缺失值。',
  depth: 'JSON 容器嵌套最多 30 层，请减少嵌套后重试。',
  nodes: 'JSON 最多 50,000 个节点（含对象键），请减少内容后重试。',
  'duplicate-key': '同一个对象存在重复字段名，请明确保留哪个值后重试；不会静默覆盖。',
  'record-path': '记录路径无效或不存在，请使用 /data 或 /data/items 等路径；留空转换根数据，路径最多 1,000 个码元。',
  'no-columns': '数据中没有可输出的列，请提供含字段的对象或至少一列的数组。空表格可使用 []。',
  'header-collision': '字段名在换行规范化后重复，请调整字段名；不会合并或覆盖字段。',
  shape: 'CSV 各行需要列数一致、每行至少一列，请检查表格结构。',
  unicode: '内容包含空字符或孤立代理项，请移除后重试。',
}
const error = (code: TableError): TableResult => ({ status: 'error', code })
const normalize = (text: string) => text.replace(/\r\n?/g, '\n')
export type DelimitedTableError = 'column-limit' | 'row-limit' | 'shape' | 'invalid-csv'
type DelimitedFailure = { code: DelimitedTableError; line: number; column: number; detection?: InputDetection }
export function parseDelimited(
  source: string,
  rowLimit: number,
  delimiter: ',' | '\t' = ',',
  allowRagged = false,
  diagnostics = false,
): string[][] | DelimitedFailure {
  const text = normalize(source)
  const rows: string[][] = []
  let row: string[] = [], field = '', state: 'start' | 'plain' | 'quoted' | 'closed' = 'start'
  function failureAt(code: DelimitedTableError, offset: number, kind?: DetectionKind): DelimitedFailure {
    const lines = text.slice(0, offset).split('\n')
    const result: DelimitedFailure = { code, line: lines.length, column: lines.at(-1)!.length + 1 }
    if (diagnostics && (kind || code === 'shape')) {
      result.detection = { offset: sourceOffsetFromLf(source, offset), kind: kind ?? 'csv-width' }
    }
    return result
  }
  function endField(): DelimitedTableError | undefined {
    if (row.length >= TABLE_COLUMN_LIMIT) return 'column-limit'
    row.push(field); field = ''; state = 'start'
  }
  function endRow(): DelimitedTableError | undefined {
    const failure = endField()
    if (failure) return failure
    if (rows.length >= rowLimit) return 'row-limit'
    if (!allowRagged && rows.length && row.length !== rows[0]!.length) return 'shape'
    rows.push(row); row = []
  }
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]!
    if (state === 'quoted') {
      if (ch === '"') state = 'closed'
      else field += ch
    } else if (state === 'closed' && ch === '"') {
      field += '"'; state = 'quoted'
    } else if (ch === delimiter) {
      const failure = endField(); if (failure) return failureAt(failure, i)
    } else if (ch === '\n') {
      const failure = endRow(); if (failure) return failureAt(failure, i)
    } else if (state === 'closed') return failureAt('invalid-csv', i, 'csv-after-quote')
    else if (ch === '"') {
      if (state !== 'start') return failureAt('invalid-csv', i, 'csv-in-field-quote')
      state = 'quoted'
    } else { field += ch; state = 'plain' }
  }
  if (state === 'quoted') return failureAt('invalid-csv', text.length, 'csv-unclosed-quote')
  if (!text.endsWith('\n') || state !== 'start' || row.length) {
    const failure = endRow(); if (failure) return failureAt(failure, text.length)
  }
  return rows
}

// Exact length of JSON.stringify(string), without allocating escaped output.
function jsonStringLength(text: string): number {
  let size = 2
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i)
    size += code === 34 || code === 92 || [8, 9, 10, 12, 13].includes(code) ? 2 : code < 32 ? 6 : 1
  }
  return size
}

function previewRows(table: string[][], hasHeader = false): TablePreview {
  const rows = hasHeader ? table.slice(1) : table
  let clippedCells = 0
  const clip = (cell: string) => {
    if (cell.length <= 120) return cell
    clippedCells++
    const end = /[\uD800-\uDBFF]/.test(cell[119]!) ? 119 : 120
    return cell.slice(0, end)
  }
  const visible = (row: string[]) => row.slice(0, 12).map(clip)
  const headers = hasHeader && table[0] ? visible(table[0]) : undefined
  return { ...(headers ? { headers } : {}), rows: rows.slice(0, 12).map(visible), totalRows: rows.length, totalColumns: table[0]?.length ?? 0, clippedCells }
}

/** Serializes a validated, normalized rectangle; also guards independently supplied tables. */
function serializeRows(value: unknown, direction: TableDirection, rowLimit: number, includePreview = false, hasHeader = false): TableResult {
  if (!Array.isArray(value)) return error('shape')
  if (value.length > rowLimit) return error('row-limit')
  const table: string[][] = []
  let columns = 0
  let size = direction === 'csv-to-json' ? (value.length ? 4 + 2 * (value.length - 1) : 2) : Math.max(0, value.length - 1)
  for (const row of value) {
    if (!Array.isArray(row) || !row.length) return error('shape')
    if (row.length > TABLE_COLUMN_LIMIT) return error('column-limit')
    if (table.length && columns !== row.length) return error('shape')
    columns = row.length
    size += direction === 'csv-to-json' ? 8 + 2 * (columns - 1) : columns - 1
    const normalized: string[] = []
    for (const cell of row) {
      if (typeof cell !== 'string') return error('shape')
      if (!validTableUnicode(cell)) return error('unicode')
      const text = normalize(cell)
      normalized.push(text)
      if (direction === 'csv-to-json') size += 4 + jsonStringLength(text)
      else {
        size += 2 + text.length
        for (const ch of text) if (ch === '"') size++
      }
      if (size > TABLE_OUTPUT_LIMIT) return error('output-limit')
    }
    table.push(normalized)
  }
  const output = direction === 'csv-to-json'
    ? JSON.stringify(table, null, 2)
    : table.map(row => row.map(cell => '"' + cell.replace(/"/g, '""') + '"').join(',')).join('\n')
  if (output.length > TABLE_OUTPUT_LIMIT || output.length !== size) return error('output-limit')
  return { status: 'success', output, rows: table.length, columns, ...(includePreview ? { preview: previewRows(table, hasHeader) } : {}) }
}

function serializeObjects(table: string[][], includePreview = false): TableResult {
  const headers = table[0]!
  if (headers.some(header => !header.trim())) return error('empty-header')
  if (new Set(headers).size !== headers.length) return error('duplicate-header')
  const records: Record<string, string>[] = []
  let size = table.length > 1 ? 4 + 2 * (table.length - 2) : 2
  const headerSizes = headers.map(jsonStringLength)
  for (const row of table.slice(1)) {
    // Object braces, indentation, separators, and each escaped key/value.
    size += 8 + 2 * (headers.length - 1)
    const record: Record<string, string> = Object.create(null)
    for (let column = 0; column < headers.length; column++) {
      const value = row[column]!
      size += 6 + headerSizes[column]! + jsonStringLength(value)
      if (size > TABLE_OUTPUT_LIMIT) return error('output-limit')
      record[headers[column]!] = value
    }
    records.push(record)
  }
  const output = JSON.stringify(records, null, 2)
  if (output.length !== size || output.length > TABLE_OUTPUT_LIMIT) return error('output-limit')
  return { status: 'success', output, rows: records.length, columns: headers.length, ...(includePreview ? { preview: previewRows(table, true) } : {}) }
}

export function serializeTable(value: unknown, direction: TableDirection): TableResult {
  return serializeRows(value, direction, TABLE_ROW_LIMIT)
}

export function convertTable(input: string, direction: TableDirection, options: TableOptions = {}): TableResult {
  if (input.length > TABLE_INPUT_LIMIT) return error('input-limit')
  if (direction === 'csv-to-json') {
    const source = input.startsWith('\uFEFF') ? input.slice(1) : input
    if (!source) return { status: 'empty' }
    if (!validTableUnicode(source)) return error('unicode')
    const parsed = parseDelimited(source, TABLE_ROW_LIMIT + (options.csvOutput === 'objects' ? 1 : 0), ',', false, options.diagnostics)
    if (!Array.isArray(parsed)) {
      if (!parsed.detection) return error(parsed.code)
      return { status: 'error', code: parsed.code, detection: {
        ...parsed.detection, offset: parsed.detection.offset + input.length - source.length,
      } }
    }
    return options.csvOutput === 'objects' ? serializeObjects(parsed, options.preview) : serializeRows(parsed, direction, TABLE_ROW_LIMIT, options.preview)
  }
  if (!input) return { status: 'empty' }
  const parsed = parseJsonTable(input, options, TABLE_ROW_LIMIT, TABLE_COLUMN_LIMIT)
  if (parsed.status === 'error') return parsed
  const result = serializeRows(parsed.table, direction, TABLE_ROW_LIMIT + (parsed.header ? 1 : 0), options.preview, parsed.header)
  if (result.status !== 'success') return result
  return { ...result, rows: parsed.records, ...(parsed.records ? { format: parsed.format } : {}), ...(parsed.notices.length ? { notices: parsed.notices } : {}) }
}
