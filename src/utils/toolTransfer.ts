import { diffLines, diffErrors, type DiffCode } from './textDiff'
import type { ToolPageName } from '../data/pages'

export type TransferRouteName = ToolPageName | 'nested-json-to-csv' | 'en-json-formatter' | 'en-csv-json'

export type TransferData =
  | { kind: 'text'; text: string; hasHeader?: boolean }
  | { kind: 'file'; file: File }
  | { kind: 'files'; files: readonly File[] }

const pdfTargets = ['pdf-organizer', 'pdf-compress', 'pdf-split'] as const
const textTargets = ['text-cleanup', 'text-workbench', 'text-diff'] as const
export const transferTargets: Partial<Record<TransferRouteName, readonly TransferRouteName[]>> = {
  'images-to-pdf': pdfTargets,
  'pdf-merge': pdfTargets,
  'pdf-split': [...pdfTargets, 'pdf-merge'],
  'pdf-organizer': pdfTargets,
  'pdf-compress': pdfTargets,
  'csv-json': ['csv-viewer', 'excel-csv', 'markdown-table'],
  'nested-json-to-csv': ['csv-viewer', 'excel-csv', 'markdown-table'],
  'text-cleanup': ['text-workbench', 'text-diff'],
  'en-json-formatter': ['en-csv-json'],
  'en-csv-json': ['en-json-formatter'],
  'excel-csv': ['csv-viewer', 'csv-json', 'record-diff'],
  'csv-viewer': ['csv-json', 'markdown-table', 'excel-csv'],
  'image-ocr': textTargets,
  'file-translation': textTargets,
}
export const TRANSFER_TTL = 60_000
type Transfer = { source: TransferRouteName; target: TransferRouteName; data: TransferData; expires: number; id: number }
let pending: Transfer | undefined
let timer: ReturnType<typeof setTimeout> | undefined
let sequence = 0
export function clearToolTransfer(id?: number) {
  if (id !== undefined && pending?.id !== id) return
  pending = undefined
  clearTimeout(timer)
  timer = undefined
}
export function stageToolTransfer(source: TransferRouteName, target: TransferRouteName, data: TransferData) {
  clearToolTransfer()
  if (source === target || !transferTargets[source]?.includes(target)) throw Error('当前工具不支持此接力。')
  const pdf = pdfTargets.includes(target as typeof pdfTargets[number]) || target === 'pdf-merge'
  if (pdf) {
    if (target === 'pdf-merge' ? data.kind !== 'files' : data.kind !== 'file') throw Error('接力文件形式不适用。')
    const files = data.kind === 'file' ? [data.file] : data.kind === 'files' ? data.files : []
    if (!files.length || files.some(file => !file.size || file.size > 20 * 1024 ** 2 || !/\.pdf$/i.test(file.name))
      || (target === 'pdf-merge' && (files.length < 2 || files.length > 10 || files.reduce((n,f)=>n+f.size,0)>50*1024**2))) throw Error('文件超过目标工具限额，请保留下载结果。')
  } else if (data.kind !== 'text' || !data.text || data.text.length > 100_000) throw Error('结果为空或超过目标工具文本限额，请保留当前结果。')
  if ((target === 'text-diff' || target === 'text-workbench') && data.kind === 'text') {
    try { diffLines(data.text) } catch (error) { throw Error(diffErrors[(error as {code:DiffCode}).code] ?? diffErrors.failed) }
  }
  const id = ++sequence
  pending = { source, target, data: data.kind === 'files' ? { kind:'files', files:[...data.files] } : { ...data }, expires: Date.now() + TRANSFER_TTL, id }
  timer = setTimeout(() => clearToolTransfer(id), TRANSFER_TTL)
  return id
}
export function checkTransferNavigation(from: unknown, to: unknown, clean: boolean) {
  if (pending && (!clean || pending.expires <= Date.now() || pending.source !== from || pending.target !== to)) clearToolTransfer()
}
export function consumeToolTransfer(target: TransferRouteName): TransferData | undefined {
  const entry = pending
  clearToolTransfer()
  return entry?.target === target && entry.expires > Date.now() ? entry.data : undefined
}
