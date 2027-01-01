import { getToolPreset } from '../data/toolPresets.ts'
import { canonicalPath, pages } from '../data/pages.ts'

export function isSensitiveRoute(name: unknown) { return name === 'en-json-formatter' || name === 'en-csv-json' || Boolean(getToolPreset(name)) || name === 'csv-json' || name === 'text-cleanup' || name === 'file-translation' || name === 'image-ocr' || name === 'pdf-compress' || name === 'excel-csv' || name === 'csv-viewer' || name === 'ipv4-subnet' || name === 'record-diff' || name === 'markdown-table' || name === 'ndjson' || name === 'cron-preview' || name === 'regex-tester' || name === 'url-query' || name === 'json-redact' || name === 'json-diff' || name === 'file-diff' || name === 'image-crop' || name === 'pdf-organizer' || name === 'text-workbench' || name === 'text-diff' || name === 'json-yaml' || name === 'image-convert' || name === 'images-to-pdf' || name === 'totp' || name === 'pdf-split' || name === 'pdf-merge' || name === 'word-to-pdf' }
export function isSensitivePath(path: string) {
  const directory = canonicalPath(path)
  return isSensitiveRoute(pages.find(page => page.path === directory)?.routeName)
}
