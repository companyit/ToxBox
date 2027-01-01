import type { JsonErrorCode } from '../types/jsonFormatter'
import type { TableError } from '../utils/csvJson'

export const englishJsonErrors: Record<JsonErrorCode, string> = {
  empty: 'Enter JSON to continue.', 'input-too-large': 'Input exceeds 100,000 UTF-16 code units.',
  'too-deep': 'JSON nesting exceeds 100 levels.', 'invalid-json': 'Invalid JSON syntax. Check quotes, commas and brackets.',
  'duplicate-key': 'Duplicate object key. Review the source before continuing.',
  'invalid-unicode': 'Input contains invalid Unicode or a null character.',
  'unsafe-integer': 'An integer exceeds the safe Number range. Use exact number mode.',
  'non-finite-number': 'A number exceeds the finite Number range. Use exact number mode.',
  'output-too-large': 'Output exceeds 1,000,000 UTF-16 code units.', unexpected: 'Unable to process JSON. Try a smaller input.',
}
export const englishTableErrors: Record<TableError, string> = {
  'empty-header': 'Column names must not be empty.', 'duplicate-header': 'Duplicate column names. Use unique names.',
  'input-limit': 'Input exceeds 100,000 UTF-16 code units.', 'row-limit': 'Maximum 1,000 records.',
  'column-limit': 'Maximum 100 columns.', 'output-limit': 'Output exceeds 1,000,000 UTF-16 code units.',
  'invalid-csv': 'Invalid CSV quoting. Check closing quotes and delimiters.', 'invalid-json': 'Invalid JSON syntax. Check quotes, commas and brackets.',
  depth: 'JSON nesting exceeds 30 levels.', nodes: 'JSON exceeds 50,000 nodes.', 'duplicate-key': 'Duplicate object key.',
  'record-path': 'Invalid record path. Use a JSON Pointer such as /data/items.', 'no-columns': 'No columns to export.',
  'header-collision': 'Column names collide after normalization.', shape: 'CSV rows must have the same number of fields.',
  unicode: 'Input contains invalid Unicode or a null character.',
}
