import { parseDelimited, TABLE_INPUT_LIMIT, TABLE_OUTPUT_LIMIT, TABLE_ROW_LIMIT, type DelimitedTableError } from './csvJson'
import { validTableUnicode } from './jsonTable'

export type MarkdownTableFormat = 'tsv' | 'csv'
type MarkdownError = DelimitedTableError | 'input-limit' | 'output-limit' | 'unicode'
export type MarkdownTable = {
  status: 'success'
  output: string
  headers: string[]
  preview: string[][]
  rowCount: number
}
type MarkdownResult = MarkdownTable | { status: 'empty' } |
  { status: 'error'; code: MarkdownError; line?: number; column?: number }

const previewLimit = 20
const cellEscapes: Record<string, string> = {
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '\\': '&#92;', '|': '\\|', '\n': '<br>', '\t': '&#9;',
}
function escapeCell(cell: string): string {
  return cell
    .replace(/[&<>\\|\n\t\u0060*_[\]~!]/g, character => cellEscapes[character] ?? '\\' + character)
    .replace(/^ +| +$/g, spaces => '&#32;'.repeat(spaces.length))
}

export function toMarkdownTable(input: string, format: MarkdownTableFormat, firstRowIsHeader: boolean): MarkdownResult {
  if (input.length > TABLE_INPUT_LIMIT) return { status: 'error', code: 'input-limit' }
  const source = input.startsWith('\uFEFF') ? input.slice(1) : input
  if (source === '') return { status: 'empty' }
  if (!validTableUnicode(source)) return { status: 'error', code: 'unicode' }
  const parsed = parseDelimited(source, TABLE_ROW_LIMIT + Number(firstRowIsHeader), format === 'csv' ? ',' : '\t', true)
  if (!Array.isArray(parsed)) return { status: 'error', ...parsed }

  const columns = parsed.reduce((count, row) => Math.max(count, row.length), 0)
  const complete = (row: string[]) => Array.from({ length: columns }, (_, index) => row[index] ?? '')
  const headers = firstRowIsHeader
    ? complete(parsed[0]!)
    : Array.from({ length: columns }, (_, index) => '列 ' + (index + 1))
  const records = firstRowIsHeader ? parsed.slice(1) : parsed
  const render = (row: string[]) => '| ' + row.map(escapeCell).join(' | ') + ' |'
  const lines = [render(headers), '| ' + Array.from({ length: columns }, () => '---').join(' | ') + ' |']
  let length = lines[0]!.length + lines[1]!.length + 1
  const preview: string[][] = []
  for (const record of records) {
    const row = complete(record)
    const line = render(row)
    length += line.length + 1
    if (length > TABLE_OUTPUT_LIMIT) return { status: 'error', code: 'output-limit' }
    lines.push(line)
    if (preview.length < previewLimit) preview.push(row)
  }
  return { status: 'success', output: lines.join('\n'), headers, preview, rowCount: records.length }
}
