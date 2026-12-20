export type DetectionKind = 'csv-width' | 'csv-unclosed-quote' | 'csv-after-quote' | 'csv-in-field-quote'

export interface InputDetection {
  offset: number
  end?: number
  kind?: DetectionKind
}

export interface InputLocation {
  line: number
  column: number
  start: number
  end: number
  eof: boolean
}

function validBoundary(text: string, offset: number) {
  if (!Number.isInteger(offset) || offset < 0 || offset > text.length) return false
  if (text[offset - 1] === '\r' && text[offset] === '\n') return false
  const before = text.charCodeAt(offset - 1)
  const after = text.charCodeAt(offset)
  return !(before >= 0xd800 && before <= 0xdbff && after >= 0xdc00 && after <= 0xdfff)
}

export function inputLocation(text: string, point?: InputDetection): InputLocation | undefined {
  if (!point || !validBoundary(text, point.offset)) return
  const start = point.offset
  const end = point.end !== undefined && point.end > start && validBoundary(text, point.end) ? point.end : start
  let line = 1
  let lineStart = 0
  for (let i = 0; i < start; i++) {
    if (text[i] === '\r' || text[i] === '\n') {
      if (text[i] === '\r' && text[i + 1] === '\n') i++
      line++
      lineStart = i + 1
    }
  }
  return { line, column: start - lineStart + 1, start, end, eof: start === text.length }
}

export function sourceOffsetFromLf(text: string, normalizedOffset: number) {
  let offset = 0
  for (let i = 0; i < normalizedOffset; i++) {
    if (text[offset] === '\r' && text[offset + 1] === '\n') offset++
    offset++
  }
  return offset
}

export function describeLocation(location: InputLocation) {
  return `第 ${location.line} 行，第 ${location.column} 列${location.eof ? '（输入末尾）' : ''}`
}
