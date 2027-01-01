import { englishPages } from './englishPages'
import { toolPresets, type PresetPageName } from './toolPresets'
import { tools } from './tools'
import type { PageName } from './pages'
import { searchTools, normalizeSearchText, TOOL_SEARCH_LIMIT, TOOL_SEARCH_LIMIT_MESSAGE } from '@/utils/toolSearch'

export interface SearchDestination {
  routeName: PageName
  name: string
  description: string
}
const presetKeywords: Record<PresetPageName, readonly string[]> = {
  'csv-to-json-leading-zeros': ['前导零', 'leading zeros', '编号保留'],
  'nested-json-to-csv': ['嵌套json', '展开对象', 'flatten json', 'nested json'],
  'json-bigint-formatter': ['大整数', '长整数', 'bigint', '精确原文', 'large integer'],
}
export function searchPresetDestinations(query: string): SearchDestination[] {
  if (query.length > TOOL_SEARCH_LIMIT) throw new Error(TOOL_SEARCH_LIMIT_MESSAGE)
  const term = normalizeSearchText(query)
  if (!term) return []
  const words = query.normalize('NFKC').toLowerCase().trim().split(/\s+/u).filter(Boolean)
  return (Object.keys(toolPresets) as PresetPageName[]).filter(name => {
    const preset = toolPresets[name]
    const keywords = presetKeywords[name]
    const searchable = normalizeSearchText([preset.heading, preset.description, ...keywords].join(' '))
    return keywords.some(keyword => term.includes(normalizeSearchText(keyword))) &&
      (words.length < 2 || words.every(word => searchable.includes(normalizeSearchText(word))))
  }).map(routeName => ({routeName, name:toolPresets[routeName].heading, description:toolPresets[routeName].description}))
}
const englishTools = ['en-json-formatter', 'en-csv-json'] as const
const englishAliases: Record<(typeof englishTools)[number], readonly string[]> = {
  'en-json-formatter': ['BigInt', 'large number', 'pretty print', 'JSON lint', 'minify JSON'],
  'en-csv-json': ['leading zero', 'spreadsheet', 'flatten JSON', 'CSV converter'],
}
export function searchDestinations(query: string, english: boolean): SearchDestination[] {
  if (query.length > TOOL_SEARCH_LIMIT) throw new Error(english ? 'Search is limited to 100 UTF-16 code units.' : TOOL_SEARCH_LIMIT_MESSAGE)
  if (english) {
    const term = normalizeSearchText(query)
    const words = query.normalize('NFKC').toLowerCase().trim().split(/\s+/u).filter(Boolean)
    return englishTools.filter(name => {
      const entry=englishPages[name]
      const text=normalizeSearchText([entry.title, entry.description, ...englishAliases[name]].join(' '))
      return !term || text.includes(term) || words.every(word=>text.includes(normalizeSearchText(word)))
    }).map(routeName=>({routeName, name:englishPages[routeName].heading, description:englishPages[routeName].description}))
  }
  return [...searchPresetDestinations(query), ...searchTools(tools, query).flatMap(tool => tool.status==='preview' ? [{routeName:tool.routeName,name:tool.name,description:tool.description}] : [])]
}
