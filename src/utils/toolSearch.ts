import type { Tool } from '@/types/tool'

export const TOOL_SEARCH_LIMIT = 100
export const TOOL_SEARCH_LIMIT_MESSAGE = '搜索内容超过 100 个 UTF-16 码元，请缩短后重试。'

export function normalizeSearchText(text: string): string {
  return text.normalize('NFKC').toLowerCase().replace(/\s+/gu, '')
}

export function searchTools(tools: readonly Tool[], query: string): readonly Tool[] {
  if (query.length > TOOL_SEARCH_LIMIT) throw new Error(TOOL_SEARCH_LIMIT_MESSAGE)
  const term = normalizeSearchText(query)
  const searchable = tools.filter(tool => tool.status === 'preview').map(tool => ({
    tool, fields: [tool.name, tool.description, ...(tool.aliases ?? [])].map(normalizeSearchText),
  }))
  const direct = searchable.filter(item => !term || item.fields.some(field => field.includes(term)))
  if (direct.length || !term) return direct.map(item => item.tool)
  const words = query.normalize('NFKC').toLowerCase().trim().split(/\s+/gu).filter(Boolean)
  const multi = words.length >= 2 ? searchable.filter(item => words.every(word => item.fields.some(field => field.includes(word)))).map(item => item.tool) : []
  if (multi.length) return multi
  const taskAliases: Record<string, readonly string[]> = {
    'text-cleanup': ['整理名单', '名单去重', '清除空行', '删除空行'],
    'csv-viewer': ['筛选表格', '表格筛选', '查找表格记录'],
    'excel-csv': ['表格转excel', 'excel转表格'],
    'record-diff': ['核对名单', '比较名单'],
    'image-ocr': ['截图提取文字', '识别截图'],
    'pdf-compress': ['pdf太大', 'pdf减小体积'],
  }
  return searchable.filter(({tool}) => (taskAliases[tool.routeName] ?? []).some(alias => normalizeSearchText(alias).includes(term))).map(item => item.tool)
}
