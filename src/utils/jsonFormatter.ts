import type { JsonErrorCode, JsonRequest, JsonResult } from '../types/jsonFormatter.ts'
import { encodeJsonValue, JsonFailure, JsonReader, writePrettyJson, type JsonReadCode } from './jsonReader.ts'

export const JSON_INPUT_LIMIT = 100_000
export const JSON_DEPTH_LIMIT = 100
export const JSON_OUTPUT_LIMIT = 1_000_000
const readErrors: Record<JsonReadCode, JsonErrorCode> = {
  'invalid-json': 'invalid-json',
  'duplicate-key': 'duplicate-key',
  unicode: 'invalid-unicode',
  depth: 'too-deep',
  nodes: 'input-too-large',
}
class JsonOutputLimit extends Error {}
export function checkOutputLength(output: string): boolean {
  return output.length <= JSON_OUTPUT_LIMIT
}

// This resource guard skips string contents; JSON.parse remains the syntax authority.
function exceedsDepth(input: string): boolean {
  let quoted = false
  let escaped = false
  let depth = 0
  for (const character of input) {
    if (quoted) {
      if (escaped) escaped = false
      else if (character === '\\') escaped = true
      else if (character === '"') quoted = false
    } else if (character === '"') quoted = true
    else if (character === '[' || character === '{') {
      if (++depth > JSON_DEPTH_LIMIT) return true
    } else if (character === ']' || character === '}') depth--
  }
  return false
}

function processExactJson(input: string, action: JsonRequest['action'], indent: JsonRequest['indent'], diagnostics: boolean): JsonResult {
  try {
    // The input limit also bounds the number of nodes and object keys.
    const value = new JsonReader(input, JSON_INPUT_LIMIT, JSON_DEPTH_LIMIT).read()
    if (action === 'validate') return { status: 'validated' }
    if (action === 'minify') {
      const output = encodeJsonValue(value)
      return checkOutputLength(output) ? { status: 'converted', output } : { status: 'error', code: 'output-too-large' }
    }
    const parts: string[] = []
    let length = 0
    writePrettyJson(value, part => {
      length += part.length
      if (length > JSON_OUTPUT_LIMIT) throw new JsonOutputLimit()
      parts.push(part)
    }, 0, indent)
    return { status: 'converted', output: parts.join('') }
  } catch (error) {
    if (error instanceof JsonFailure) {
      const result: Extract<JsonResult, { status: 'error' }> = { status: 'error', code: readErrors[error.code] }
      if (diagnostics && error.offset !== undefined && ['invalid-json', 'duplicate-key', 'unicode'].includes(error.code)) {
        result.detection = { offset: error.offset, ...(error.end === undefined ? {} : { end: error.end }) }
      }
      return result
    }
    return { status: 'error', code: error instanceof JsonOutputLimit ? 'output-too-large' : 'unexpected' }
  }
}

export function processJson({ input, action, indent, preserveNumbers = false, diagnostics = false }: JsonRequest): JsonResult {
  if (input.length > JSON_INPUT_LIMIT) return { status: 'error', code: 'input-too-large' }
  if (/^[\x20\t\r\n]*$/.test(input)) return { status: 'error', code: 'empty' }
  if (preserveNumbers) return processExactJson(input, action, indent, diagnostics)
  try {
    if (exceedsDepth(input)) return { status: 'error', code: 'too-deep' }
    let value: unknown
    try {
      value = JSON.parse(input)
    } catch (error) {
      if (!(error instanceof SyntaxError)) return { status: 'error', code: 'unexpected' }
      // JSON.parse decides validity. A compatible reader supplies only a stable detection point.
      if (diagnostics) {
        try { new JsonReader(input, JSON_INPUT_LIMIT, JSON_DEPTH_LIMIT, true).read() }
        catch (diagnostic) {
          if (diagnostic instanceof JsonFailure && diagnostic.code === 'invalid-json' && diagnostic.offset !== undefined) {
            return { status: 'error', code: 'invalid-json', detection: { offset: diagnostic.offset } }
          }
        }
      }
      return { status: 'error', code: 'invalid-json' }
    }
    if (action === 'validate') return { status: 'validated' }
    // Inspect final values only; native parsing has already rounded finite decimals.
    const stack: unknown[] = [value]
    let unsafe = false
    let negativeZeroNormalized = false
    while (stack.length) {
      const item = stack.pop()
      if (typeof item === 'number') {
        if (!Number.isFinite(item)) return { status: 'error', code: 'non-finite-number' }
        if (Number.isInteger(item) && !Number.isSafeInteger(item)) unsafe = true
        if (Object.is(item, -0)) negativeZeroNormalized = true
      } else if (item !== null && typeof item === 'object') {
        for (const child of Object.values(item)) stack.push(child)
      }
    }
    if (unsafe) return { status: 'error', code: 'unsafe-integer' }
    const output = JSON.stringify(value, null, action === 'format' ? indent : undefined)
    if (typeof output !== 'string') return { status: 'error', code: 'unexpected' }
    return checkOutputLength(output)
      ? { status: 'converted', output, ...(negativeZeroNormalized ? { negativeZeroNormalized: true } : {}) }
      : { status: 'error', code: 'output-too-large' }
  } catch {
    return { status: 'error', code: 'unexpected' }
  }
}
