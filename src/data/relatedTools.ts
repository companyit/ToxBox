import type { ToolPageName } from './pages'

type WorkflowLink = readonly [target: ToolPageName, role: string]

// Ordered by likely next action, including useful cross-category workflows.
export const relatedWorkflows: Record<ToolPageName, readonly [WorkflowLink, WorkflowLink, WorkflowLink]> = {
  'file-translation': [['image-ocr', '上游：图片文字提取'], ['text-cleanup', '下一步：整理译文'], ['text-statistics', '核对：译文长度']],
  'image-ocr': [['file-translation', '下一步：翻译识别文本'], ['text-cleanup', '下一步：清理识别文字'], ['image-crop', '上游：裁出识别区域']],
  'pdf-compress': [['pdf-organizer', '下一步：调整页序'], ['pdf-split', '下一步：提取页面'], ['pdf-merge', '上游：合并文件']],
  'excel-csv': [['csv-viewer', '下一步：筛选CSV'], ['csv-json', '下一步：转换JSON'], ['markdown-table', '下一步：生成Markdown']],
  'csv-viewer': [['excel-csv', '下一步：转为Excel'], ['csv-json', '下一步：转换JSON'], ['record-diff', '下一步：按主键核对']],
  'image-crop': [['image-convert', '下一步：调整图片格式'], ['image-ocr', '下一步：识别文字'], ['images-to-pdf', '下一步：制作PDF']],
  'pdf-organizer': [['pdf-compress', '下一步：压缩文件'], ['pdf-split', '下一步：提取页面'], ['pdf-merge', '上游：合并文件']],
  'text-workbench': [['text-cleanup', '下一步：清理文本'], ['text-diff', '下一步：核对差异'], ['text-statistics', '核对：字数统计']],
  'text-diff': [['file-diff', '互补：文件级比对'], ['text-cleanup', '上游：规范空白'], ['text-workbench', '下一步：整理文本']],
  'record-diff': [['csv-viewer', '上游：查看CSV'], ['json-diff', '互补：JSON结构比对'], ['file-diff', '互补：文件级比对']],
  'file-diff': [['text-diff', '互补：文本差异'], ['record-diff', '互补：记录差异'], ['json-diff', '互补：JSON差异']],
  'json-yaml': [['json-formatter', '上游：格式化JSON'], ['json-redact', '上游：脱敏字段'], ['json-diff', '核对：JSON差异']],
  'ndjson': [['json-formatter', '下一步：格式化单条JSON'], ['csv-json', '下一步：表格转换'], ['json-redact', '下一步：脱敏JSON']],
  'cron-preview': [['timestamp', '核对：时间戳'], ['date-calculator', '互补：日期间隔'], ['regex-tester', '互补：检查日志模式']],
  'regex-tester': [['text-cleanup', '下一步：整理匹配文本'], ['text-workbench', '下一步：文本编辑'], ['url-query', '互补：解析查询参数']],
  'url-query': [['url-encoder', '上游：处理URL编码'], ['json-formatter', '下一步：阅读JSON值'], ['base64', '互补：Base64解码']],
  'ipv4-subnet': [['url-query', '互补：核对查询参数'], ['regex-tester', '互补：检查日志匹配'], ['json-formatter', '互补：阅读配置JSON']],
  'json-redact': [['json-formatter', '下一步：阅读脱敏JSON'], ['json-diff', '核对：脱敏前后差异'], ['json-yaml', '下一步：转换YAML']],
  'json-diff': [['json-formatter', '上游：格式化JSON'], ['json-redact', '上游：脱敏字段'], ['record-diff', '互补：记录差异']],
  'image-convert': [['image-crop', '上游：裁剪图片'], ['images-to-pdf', '下一步：制作PDF'], ['image-ocr', '下一步：识别文字']],
  'images-to-pdf': [['pdf-organizer', '下一步：调整PDF页序'], ['pdf-compress', '下一步：压缩PDF'], ['image-convert', '上游：转换图片格式']],
  'date-calculator': [['timestamp', '核对：时间戳'], ['cron-preview', '互补：定时任务'], ['uuid', '独立：生成标识符']],
  'pdf-merge': [['pdf-organizer', '下一步：调整页序'], ['pdf-compress', '下一步：压缩PDF'], ['pdf-split', '下一步：拆分PDF']],
  'word-to-pdf': [['pdf-compress', '下一步：压缩PDF'], ['pdf-merge', '下一步：合并PDF'], ['pdf-organizer', '下一步：调整页序']],
  'pdf-split': [['pdf-organizer', '下一步：调整页序'], ['pdf-compress', '下一步：压缩PDF'], ['pdf-merge', '下一步：重新合并']],
  'text-cleanup': [['text-workbench', '下一步：编辑文本'], ['text-statistics', '核对：清理后字数'], ['text-diff', '核对：清理前后差异']],
  'markdown-table': [['csv-viewer', '上游：查看CSV'], ['csv-json', '互补：CSV与JSON转换'], ['excel-csv', '上游：导出CSV']],
  'csv-json': [['csv-viewer', '下一步：查看CSV'], ['excel-csv', '下一步：转为Excel'], ['json-formatter', '下一步：整理JSON']],
  'text-statistics': [['text-cleanup', '下一步：清理文本'], ['text-workbench', '下一步：编辑文本'], ['text-diff', '核对：文本变化']],
  'json-formatter': [['json-yaml', '下一步：转换YAML'], ['json-diff', '核对：JSON差异'], ['json-redact', '下一步：脱敏字段']],
  'url-encoder': [['url-query', '下一步：拆解查询参数'], ['base64', '互补：Base64编码'], ['regex-tester', '互补：匹配URL文本']],
  'totp': [['timestamp', '核对：UTC时间'], ['uuid', '独立：生成UUID'], ['base64', '独立：普通文本编码']],
  'base64': [['url-encoder', '互补：URL编码'], ['json-formatter', '下一步：阅读JSON文本'], ['url-query', '互补：解析查询参数']],
  'timestamp': [['date-calculator', '下一步：计算日期间隔'], ['cron-preview', '互补：定时任务'], ['uuid', '独立：生成UUID']],
  'uuid': [['json-formatter', '下一步：整理JSON字段'], ['timestamp', '独立：核对时间戳'], ['base64', '独立：普通文本编码']],
}

export const relatedTools = Object.fromEntries(
  Object.entries(relatedWorkflows).map(([source, [first, second, third]]) => [source, [first[0], second[0], third[0]]]),
) as unknown as Record<ToolPageName, readonly [ToolPageName, ToolPageName, ToolPageName]>
