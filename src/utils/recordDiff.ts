import { parseDelimited, TABLE_COLUMN_LIMIT, TABLE_INPUT_LIMIT, TABLE_OUTPUT_LIMIT, TABLE_ROW_LIMIT, type DelimitedTableError } from './csvJson'
import { canonicalJsonNumber } from './jsonDiff'
import { encodeJsonValue, JsonFailure, JsonNumber, JsonReader, validJsonUnicode, type JsonReadCode, type JsonValue } from './jsonReader'

type RecordDraft = { format: 'csv' | 'json'; before: string; after: string }
export type RecordDiffInput = RecordDraft & { field: string }
export type RecordDiffRequest = (RecordDraft & { action: 'fields' }) | (RecordDiffInput & { action: 'compare' })
type Side = 'before' | 'after'
type Fields = Map<string, JsonValue>
type Records = { rows: Fields[]; headers?: string[] }
type RecordKind = 'added' | 'removed' | 'modified'
export type RecordDiffFilter = 'all' | RecordKind
type FieldChange = { name: string; before?: string; after?: string }
type RecordChange = { kind: 'added' | 'removed'; key: string; value: string } |
  { kind: 'modified'; key: string; fields: FieldChange[] }
export type RecordDiffResult = { changes: RecordChange[]; counts: Record<RecordKind | 'unchanged', number> }
type ErrorCode = JsonReadCode | DelimitedTableError | 'input-limit' | 'missing-input' | 'missing-field' |
  'header' | 'record-shape' | 'missing-key' | 'invalid-key' | 'duplicate-match' | 'result-limit' | 'report-limit' | 'failed'
export type RecordDiffError = { code: ErrorCode; side?: Side; record?: number; line?: number; column?: number }
export type RecordDiffReply = { ok: true; result: RecordDiffResult } | { ok: true; fields: string[] } |
  { ok: false; error: RecordDiffError }

export const RECORD_DIFF_PAGE = 50
export const recordDiffLabels: Record<RecordKind | 'unchanged', string> = {
  added: '新增', removed: '删除', modified: '修改', unchanged: '未变化',
}
export const recordDiffErrors: Record<ErrorCode, string> = {
  'input-limit': '每侧最多 100,000 个 UTF-16 码元，请缩短后重试。',
  'missing-input': '请粘贴该侧内容。',
  'missing-field': '请填写用于匹配的共同字段名。',
  'invalid-csv': 'CSV 引号格式无效，请检查引号和分隔符。',
  'invalid-json': 'JSON 语法无效，请使用严格 JSON。',
  'row-limit': '每侧最多 1,000 条数据记录。',
  'column-limit': '每条记录最多 100 个顶层字段。',
  shape: 'CSV 数据行的列数须与表头一致。',
  header: 'CSV 表头不能含空白或重复的字段名。',
  'record-shape': 'JSON 须为对象数组。',
  'duplicate-key': 'JSON 对象含重复字段名。',
  depth: 'JSON 最多嵌套 30 层。',
  nodes: '每侧 JSON 最多 50,000 个节点。',
  unicode: '内容包含空字符或孤立代理项。',
  'missing-key': '缺少用于匹配的字段。',
  'invalid-key': '匹配值须为非空字符串或 JSON 数字。',
  'duplicate-match': '匹配值在这一侧重复，请核对后重试。',
  'result-limit': '对比结果超过 1,000,000 个码元，请缩小范围。',
  'report-limit': '报告超过 1,000,000 个码元，可继续分页查看结果。',
  failed: '暂时无法对比，请重试。',
}

export class RecordDiffFailure extends Error {
  constructor(readonly detail: RecordDiffError) { super(detail.code) }
}

function readRecords(input: string, side: Side, format: RecordDraft['format'], field?: string): Records {
  if (input.length > TABLE_INPUT_LIMIT) throw new RecordDiffFailure({ code: 'input-limit', side })
  if (!input.trim()) throw new RecordDiffFailure({ code: 'missing-input', side })
  if (!validJsonUnicode(input)) throw new RecordDiffFailure({ code: 'unicode', side })
  if (format === 'csv') {
    const parsed = parseDelimited(input.startsWith('\uFEFF') ? input.slice(1) : input, TABLE_ROW_LIMIT + 1)
    if (!Array.isArray(parsed)) throw new RecordDiffFailure({ ...parsed, side })
    const [headers, ...rows] = parsed
    if (!headers || headers.some(name => !name.trim()) || new Set(headers).size !== headers.length) {
      throw new RecordDiffFailure({ code: 'header', side, line: 1 })
    }
    if (field !== undefined && !headers.includes(field)) throw new RecordDiffFailure({ code: 'missing-key', side, line: 1 })
    const records = rows.map(row => new Map(headers.map((header, index) => [header, row[index]!])))
    return { headers, rows: records }
  }

  let parsed: JsonValue
  try {
    parsed = new JsonReader(input).read()
  } catch (error) {
    if (!(error instanceof JsonFailure)) throw error
    const lines = error.offset === undefined ? undefined : input.slice(0, error.offset).split(/\r\n|\r|\n/)
    throw new RecordDiffFailure({
      code: error.code, side, line: lines?.length, column: lines ? lines.at(-1)!.length + 1 : undefined,
    })
  }
  if (!Array.isArray(parsed)) throw new RecordDiffFailure({ code: 'record-shape', side })
  if (parsed.length > TABLE_ROW_LIMIT) throw new RecordDiffFailure({ code: 'row-limit', side })
  const rows = parsed.map((row, index) => {
    const record = index + 1
    if (!(row instanceof Map)) throw new RecordDiffFailure({ code: 'record-shape', side, record })
    if (row.size > TABLE_COLUMN_LIMIT) throw new RecordDiffFailure({ code: 'column-limit', side, record })
    return row
  })
  return { rows }
}

function sharedFieldNames({ headers, rows }: Records): string[] | undefined {
  if (headers) return headers
  const first = rows[0]
  if (!first) return undefined
  return Array.from(first.keys()).filter(name => name.trim() && rows.every(row => row.has(name)))
}

export function findCommonRecordFields({ before, after, format }: RecordDraft): string[] {
  const left = sharedFieldNames(readRecords(before, 'before', format))
  const right = sharedFieldNames(readRecords(after, 'after', format))
  if (!left || !right) return left ?? right ?? []
  const rightNames = new Set(right)
  return left.filter(name => rightNames.has(name))
}

function indexRecords(rows: Fields[], side: Side, field: string) {
  const index = new Map<string, { key: string; fields: Fields }>()
  for (const [position, fields] of rows.entries()) {
    const record = position + 1
    const value = fields.get(field)
    if (value === undefined) throw new RecordDiffFailure({ code: 'missing-key', side, record })
    const token = value instanceof JsonNumber ? 'n' + canonicalJsonNumber(value.source)
      : typeof value === 'string' && value.trim() ? 's' + value : undefined
    if (token === undefined) throw new RecordDiffFailure({ code: 'invalid-key', side, record })
    if (index.has(token)) throw new RecordDiffFailure({ code: 'duplicate-match', side, record })
    index.set(token, { key: encodeJsonValue(value), fields })
  }
  return index
}

function equalValues(left: JsonValue | undefined, right: JsonValue | undefined): boolean {
  if (left instanceof JsonNumber && right instanceof JsonNumber) {
    return canonicalJsonNumber(left.source) === canonicalJsonNumber(right.source)
  }
  if (Array.isArray(left) && Array.isArray(right)) {
    return left.length === right.length && left.every((value, index) => equalValues(value, right[index]))
  }
  if (left instanceof Map && right instanceof Map) {
    if (left.size !== right.size) return false
    for (const [name, value] of left) if (!equalValues(value, right.get(name))) return false
    return true
  }
  return left === right
}

export function compareRecords(input: RecordDiffInput): RecordDiffResult {
  const { before, after, field, format } = input
  if (!field.trim()) throw new RecordDiffFailure({ code: 'missing-field' })
  const left = indexRecords(readRecords(before, 'before', format, field).rows, 'before', field)
  const right = indexRecords(readRecords(after, 'after', format, field).rows, 'after', field)
  const changes: RecordChange[] = []
  const counts = { added: 0, removed: 0, modified: 0, unchanged: 0 }
  let size = 0
  function addChange(change: RecordChange) {
    size += change.key.length + 32
    if (change.kind === 'modified') {
      for (const field of change.fields) size += field.name.length + (field.before?.length ?? 0) + (field.after?.length ?? 0) + 32
    } else size += change.value.length
    if (size > TABLE_OUTPUT_LIMIT) throw new RecordDiffFailure({ code: 'result-limit' })
    changes.push(change)
    counts[change.kind]++
  }
  for (const [token, original] of left) {
    const current = right.get(token)
    if (!current) {
      addChange({ kind: 'removed', key: original.key, value: encodeJsonValue(original.fields) })
      continue
    }
    const fields: FieldChange[] = []
    const names = new Set([...original.fields.keys(), ...current.fields.keys()])
    for (const name of names) {
      const a = original.fields.get(name), b = current.fields.get(name)
      if (equalValues(a, b)) continue
      fields.push({ name, before: a === undefined ? undefined : encodeJsonValue(a), after: b === undefined ? undefined : encodeJsonValue(b) })
    }
    if (fields.length) addChange({ kind: 'modified', key: original.key, fields })
    else counts.unchanged++
  }
  for (const [token, current] of right) {
    if (!left.has(token)) addChange({ kind: 'added', key: current.key, value: encodeJsonValue(current.fields) })
  }
  return { changes, counts }
}

export function recordDiffReport(changes: readonly RecordChange[]): string {
  const lines = ['按字段对比记录报告', '记录数：' + changes.length]
  let size = lines.join('\n').length
  function append(line: string) {
    size += line.length + 1
    if (size > TABLE_OUTPUT_LIMIT) throw new RecordDiffFailure({ code: 'report-limit' })
    lines.push(line)
  }
  for (const change of changes) {
    append(recordDiffLabels[change.kind] + '\t匹配值 ' + change.key)
    if (change.kind !== 'modified') append(change.value)
    else for (const field of change.fields) {
      append(JSON.stringify(field.name) + '\t原值 ' + (field.before ?? '（不存在）') + '\t新值 ' + (field.after ?? '（不存在）'))
    }
  }
  return lines.join('\n')
}
