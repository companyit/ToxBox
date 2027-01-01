import { getToolPreset } from './toolPresets.ts'
import type { Tool, ToolCategory } from '../types/tool.ts'
import { orderTools } from '../utils/toolOrder.ts'

const catalog: readonly Tool[] = [
  { id: 'file-translation', name: '文件翻译（本地）', description: '在支持的浏览器内进行文本文件中英互译，复制或下载 TXT。', aliases: ['文件翻译','英语翻译','English Chinese translation'], category: 'office', status: 'preview', routeName: 'file-translation' },
  { id: 'image-ocr', name: '图片文字识别 OCR', description: '本地识别图片中的简体中文和英文，可复制或下载文字。', aliases: ['OCR','图片转文字','Image to text'], category: 'office', status: 'preview', routeName: 'image-ocr' },
  { id: 'pdf-compress', name: 'PDF 压缩', description: '本地优化 PDF 体积，默认无损，可选 JPEG 图片压缩，检查页数后下载。', aliases: ['PDF compressor', 'PDF 文件压缩', '减小 PDF'], category: 'office', status: 'preview', routeName: 'pdf-compress' },
  { id: 'excel-csv', name: 'Excel 与 CSV 转换', description: '本地 CSV 转 XLSX，选择 Excel 工作表导出 CSV，保留文本编号。', aliases: ['Excel to CSV', 'CSV to Excel', 'XLSX 转 CSV'], category: 'office', status: 'preview', routeName: 'excel-csv' },
  { id: 'csv-viewer', name: 'CSV 查看与筛选', description: '本地查看 CSV、按列筛选文本、分页及下载匹配记录。', aliases: ['CSV viewer', 'CSV filter', 'CSV 查看器'], category: 'office', status: 'preview', routeName: 'csv-viewer' },
  { id: 'ipv4-subnet', name: 'IPv4 子网掩码换算', description: 'CIDR 前缀与掩码互转、IPv4 地址范围转 CIDR，支持网段关系检查、CIDR 重叠和网段合并。', aliases: ['IP 计算器', '子网计算器', '反掩码'], category: 'developer', status: 'preview', routeName: 'ipv4-subnet' },
  { id: 'ndjson', name: 'NDJSON 与 JSON 数组互转', description: '逐行转换日志与 JSON 数组，保留数字精度并定位错误行。', category: 'developer', status: 'preview', routeName: 'ndjson' },
  { id: 'cron-preview', name: 'Cron 执行时间预览', description: '在浏览器本地计算五字段 Cron 表达式接下来最多十次 UTC 触发时间。', aliases: ['crontab', '定时任务'], category: 'developer', status: 'preview', routeName: 'cron-preview' },
  { id: 'regex-tester', name: '正则表达式测试', description: '在本地测试 JavaScript 正则并查看匹配位置与捕获组。', aliases: ['regex', '正则测试'], category: 'developer', status: 'preview', routeName: 'regex-tester' },
  { id: 'url-query', name: 'URL 参数解析', description: '在本地查看链接的查询参数，保留重复项和空值。', category: 'developer', status: 'preview', routeName: 'url-query' },
  { id: 'json-redact', name: 'JSON 字段脱敏', description: '按指定字段路径替换敏感值，保留其余结构及数字精度，本地复制或下载。', category: 'developer', status: 'preview', routeName: 'json-redact' },
  { id: 'json-diff', name: 'JSON 结构对比', description: '本地按字段路径查看JSON增删修改，忽略键顺序并保留数字精度。', aliases: ['JSON diff'], category: 'developer', status: 'preview', routeName: 'json-diff' },
  { id: 'record-diff', name: '按字段对比记录', description: '按编号或 ID 匹配两份 CSV 或 JSON 记录，查看新增、删除及字段变化。', aliases: ['名单核对', '名单对比'], category: 'office', status: 'preview', routeName: 'record-diff' },
  { id: 'file-diff', name: '文件对比', description: '本地比较两份UTF-8文本文件，逐行查看变化并复制报告。', category: 'office', status: 'preview', routeName: 'file-diff' },
  { id: 'image-crop', name: '图片尺寸与裁剪', description: '本地拖动或填写坐标裁剪图片，选择固定比例并等比缩小后下载。', category: 'office', status: 'preview', routeName: 'image-crop' },
  { id: 'pdf-organizer', name: 'PDF 页面整理', description: '本地查看缩略图，排序、旋转和删除 PDF 页面后导出。', aliases: ['PDF 排序', 'PDF 旋转', 'PDF 选页'], category: 'office', status: 'preview', routeName: 'pdf-organizer' },
  { id: 'text-workbench', name: '文本处理工作台', description: '串联清理、去重、排序与替换，一次查看步骤统计、最终文本及差异。', category: 'office', status: 'preview', routeName: 'text-workbench' },
  { id: 'text-diff', name: '文本差异对比', description: '本地逐行对比两段文本，查看新增、删除及行号，复制变化报告。', category: 'office', status: 'preview', routeName: 'text-diff' },
  { id: 'json-yaml', name: 'JSON ↔ YAML 转换', description: '本地双向转换 JSON 与 YAML，检查语法、重复键及数据类型。', category: 'developer', status: 'preview', routeName: 'json-yaml' },
  { id: 'image-convert', name: '图片压缩与格式转换', description: '本地批量转换 JPG/PNG/WebP，等比缩小、对比体积并打包下载。', aliases: ['JPG 转 PNG', 'WebP 转 JPG', '批量图片压缩'], category: 'office', status: 'preview', routeName: 'image-convert' },
  { id: 'images-to-pdf', name: '图片转 PDF', description: '本地 JPG/PNG 多图排序转 PDF，每图一页，选择 A4 方向与边距。', category: 'office', status: 'preview', routeName: 'images-to-pdf' },
  { id: 'date-calculator', name: '日期差与日期加减', description: '计算两个日期的有符号天数差，或日期加减整数天，不依赖时区。', category: 'office', status: 'preview', routeName: 'date-calculator' },
  { id: 'markdown-table', name: '表格转 Markdown', description: '粘贴 Excel 表格、TSV 或 CSV，在本地生成可预览、可复制的 Markdown 表格。', category: 'office', status: 'preview', routeName: 'markdown-table' },
  { id: 'csv-json', name: 'CSV 与 JSON 表格互转', description: '对象数组、嵌套 JSON 与 CSV 本地转换，兼容常见格式并保留数字精度。', aliases: ['CSV to JSON', 'JSON to CSV', 'CSV 表格预览'], category: 'office', status: 'preview', routeName: 'csv-json' },
  { id: 'text-cleanup', name: '文本整理', description: '清理空白、按行去重排序及普通文本批量替换，保留原输入。', category: 'office', status: 'preview', routeName: 'text-cleanup' },
  { id: 'pdf-split', name: 'PDF 拆分与选页导出', description: '按页码选择并保序导出一份 PDF，或逐页拆分下载，全程本地处理。', aliases: ['PDF 提取页面', 'PDF 逐页拆分'], category: 'office', status: 'preview', routeName: 'pdf-split' },
  { id: 'word-to-pdf', name: 'Word 转 PDF', description: '本地 DOCX 简版预览，通过浏览器打印另存 PDF，接受排版差异。', aliases: ['DOCX 转 PDF'], category: 'office', status: 'preview', routeName: 'word-to-pdf' },
  { id: 'pdf-merge', name: 'PDF 合并', description: '本地合并多份 PDF，调整顺序后下载，不上传文档。', aliases: ['PDF 拼接', '合并 PDF 文件'], category: 'office', status: 'preview', routeName: 'pdf-merge' },
  { id: 'totp', name: '2FA 动态验证码', description: '支持密钥及 otpauth 链接导入，本地生成 6/8 位动态验证码，不保存密钥。', aliases: ['TOTP', '双因素认证', '两步验证'], category: 'developer', status: 'preview', routeName: 'totp' },
  {
    id: 'text-stats',
    name: '文本统计',
    description: '了解文本的字符数量与行数，让日常内容整理更轻松。',
    aliases: ['字数统计'],
    category: 'office',
    status: 'preview',
    routeName: 'text-statistics',
  },
  {
    id: 'json-formatter',
    name: 'JSON 格式化与校验',
    description: '整理 JSON 结构、检查格式和压缩内容，可保留大整数和高精度小数。',
    aliases: ['美化 JSON', 'JSON pretty print', 'JSON 校验', 'JSON 错误定位'],
    category: 'developer',
    status: 'preview',
    routeName: 'json-formatter',
  },
  {
    id: 'url-codec',
    name: 'URL 编解码',
    description: '按 URI 组件或完整 URI 模式，手动编码与解码文本。',
    category: 'developer',
    status: 'preview',
    routeName: 'url-encoder',
  },
  { id: 'base64', name: 'Base64 编解码', description: '标准 Base64 与 UTF-8 文本本地互转。', category: 'developer', status: 'preview', routeName: 'base64' },
  { id: 'timestamp', name: '时间戳转换', description: '秒、毫秒时间戳与 UTC 或 UTC+08:00 日期互转。', aliases: ['Unix 时间戳', 'epoch'], category: 'developer', status: 'preview', routeName: 'timestamp' },
  { id: 'uuid', name: 'UUID 生成', description: '使用安全随机数单次或批量生成 UUID v4。', category: 'developer', status: 'preview', routeName: 'uuid' },
]

export const tools: readonly Tool[] = orderTools(catalog)

/** Directory category is authoritative for tool routes. Unknown routes have no category. */
export function getToolCategory(routeName: unknown): ToolCategory | undefined {
  return tools.find(tool => tool.status === 'preview' && tool.routeName === routeName)?.category
}

export function getPageCategory(routeName: unknown): ToolCategory | undefined {
  return getToolPreset(routeName)?.category ?? getToolCategory(routeName)
}
