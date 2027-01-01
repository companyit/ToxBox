import { parseDelimited, TABLE_INPUT_LIMIT, TABLE_ROW_LIMIT, tableErrors } from './csvJson'
import { validTableUnicode } from './jsonTable'

export interface CsvView {
  headers: string[]
  rows: string[][]
  hasHeader: boolean
}
export function readCsvView(input: string, hasHeader: boolean): CsvView {
  if (input.length > TABLE_INPUT_LIMIT) throw new Error(tableErrors['input-limit'])
  const source = input.replace(/^\uFEFF/, '')
  if (!source) throw new Error('请输入 CSV 内容。')
  if (!validTableUnicode(source)) throw new Error(tableErrors.unicode)
  const parsed = parseDelimited(source, TABLE_ROW_LIMIT + Number(hasHeader))
  if (!Array.isArray(parsed)) throw new Error(`第 ${parsed.line} 行，第 ${parsed.column} 列：${tableErrors[parsed.code]}`)
  const headers = hasHeader ? parsed.shift()! : Array.from({ length: parsed[0]!.length }, (_, i) => `列 ${i + 1}`)
  return { headers, rows: parsed, hasHeader }
}
export function filterCsvRows(view: CsvView, query: string, column: number, caseSensitive: boolean): string[][] {
  if (!query) return view.rows
  const needle = caseSensitive ? query : query.toLowerCase()
  const matches = (value: string) => (caseSensitive ? value : value.toLowerCase()).includes(needle)
  return view.rows.filter(row => column === -1 ? row.some(matches) : matches(row[column] ?? ''))
}
export function exportCsvView(view: CsvView, rows: string[][]): string {
  return (view.hasHeader ? [view.headers, ...rows] : rows)
    .map(row => row.map(cell => '"' + cell.replaceAll('"', '""') + '"').join(',')).join('\n')
}

/** Plain tab-separated clipboard cells; refuse ambiguous delimiters and formula-like prefixes. */
export function exportCsvClipboard(view: CsvView, rows: string[][]): string {
  const records = view.hasHeader ? [view.headers, ...rows] : rows
  if (!records.length) throw Error('没有可复制的匹配记录。')
  for (const row of records) {
    for (const cell of row) {
      const leading = cell.normalize('NFKC').replace(/^[\p{White_Space}\p{Cf}\p{Cc}]*/u, '')
      if (/["\p{Cc}\u2028\u2029]/u.test(cell) || /^[=+\-@']/u.test(leading)) {
        throw Error('包含公式样式、引号或特殊分隔字符，请使用下载筛选 Excel 保留字段文本。')
      }
    }
  }
  return records.map(row => row.join('\t')).join('\n')
}
