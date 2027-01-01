import type { ToolPageName } from './pages'
export const toolScenes: { id: string; label: string; routes: ToolPageName[] }[] = [
  { id: 'pdf', label: 'PDF 文档', routes: ['pdf-compress','pdf-organizer','pdf-merge','pdf-split','images-to-pdf','word-to-pdf'] },
  { id: 'image', label: '图片与识别', routes: ['image-convert','image-crop','image-ocr'] },
  { id: 'table', label: '表格与核对', routes: ['excel-csv','csv-viewer','csv-json','record-diff','markdown-table'] },
  { id: 'text', label: '文本处理', routes: ['file-translation','text-cleanup','text-statistics','text-workbench','text-diff','file-diff','date-calculator'] },
  { id: 'json', label: 'JSON 与日志', routes: ['json-formatter','json-yaml','json-diff','json-redact','ndjson','regex-tester'] },
  { id: 'network', label: '网络与安全', routes: ['ipv4-subnet','url-query','url-encoder','totp','base64','timestamp','uuid','cron-preview'] },
]
