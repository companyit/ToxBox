import type { Tool } from '@/types/tool'

export const TOOL_SEARCH_LIMIT = 100
export const TOOL_SEARCH_LIMIT_MESSAGE = '搜索内容超过 100 个 UTF-16 码元，请缩短后重试。'

function normalizeSearchText(text: string): string {
  return text.normalize('NFKC').toLowerCase().replace(/\s+/gu, '')
}

export function searchTools(tools: readonly Tool[], query: string): readonly Tool[] {
  if (query.length > TOOL_SEARCH_LIMIT) throw new Error(TOOL_SEARCH_LIMIT_MESSAGE)
  const term = normalizeSearchText(query)
  return tools.filter(tool => {
    if (tool.status !== 'preview') return false
    return !term || [tool.name, tool.description, ...(tool.aliases ?? [])]
      .some(field => normalizeSearchText(field).includes(term))
  })
}
