import { test, expect } from 'vitest'
import config from '../../config/site-release.json'
import { indexablePages } from '../../src/data/indexing'
import { pages, getPage, notFoundPage } from '../../src/data/pages'
import { createPageHead, serializeStructuredData } from '../../src/utils/seo'
import { resolveSeoEnvironment } from '../../src/utils/seoEnvironment'
import { isSensitiveRoute } from '../../src/utils/sensitivePages'
import { getToolCategory, tools } from '../../src/data/tools'
import { toolGuides } from '../../src/data/toolGuides'
import type { ToolPageName } from '../../src/data/pages'
import { orderTools } from '../../src/utils/toolOrder'
import { searchTools } from '../../src/utils/toolSearch'
import type { Tool } from '../../src/types/tool'
const production = resolveSeoEnvironment({mode:'production',origin:config.productionOrigin}, config)
test('44个显式索引页面、33工具与排除项一致，敏感索引不放宽脚本隔离',()=>{
 expect(indexablePages).toHaveLength(44)
 expect(pages.filter(p=>p.indexable).map(p=>p.routeName).sort()).toEqual([...config.indexableRouteNames].sort())
 expect(new Set(indexablePages.map(p=>p.path)).size).toBe(44)
 const heads=pages.map(p=>createPageHead(p,production))
 expect(heads.filter(h=>h.canonical)).toHaveLength(44)
 for(const name of ['totp','file-translation','contact','terms','not-found']){const h=createPageHead(getPage(name),production);expect(h.robots).toContain('noindex');expect(h.canonical).toBeUndefined();expect(h.structuredData).toBeUndefined()}
 for(const p of pages)for(const mode of ['local','preview'] as const){const h=createPageHead(p,{mode});expect(h.canonical).toBeUndefined();expect(h.structuredData).toBeUndefined();expect(h.robots).toContain('noindex')}
 expect(createPageHead(notFoundPage,production).canonical).toBeUndefined()
 expect(isSensitiveRoute('image-crop')).toBe(true);expect(createPageHead(getPage('image-crop'),production).canonical).toBe(config.productionOrigin+'/office/image-crop/')
})
test('批准清单拒绝遗漏、重复、越权路由、错误origin和动态属性',()=>{
 for(const names of [config.indexableRouteNames.slice(1),[...config.indexableRouteNames,'totp'],[...config.indexableRouteNames.slice(1),config.indexableRouteNames[1]]])expect(()=>resolveSeoEnvironment({mode:'production',origin:config.productionOrigin},{...config,indexableRouteNames:names})).toThrow()
 for(const origin of ['https://v7luck.com','http://www.v7luck.com','https://www.v7luck.com/','https://www.v7luck.com?a=1'])expect(()=>resolveSeoEnvironment({mode:'production',origin},config)).toThrow()
 const malicious=Object.defineProperty({...config},'schemaVersion',{get(){throw Error('must not run')}});expect(()=>resolveSeoEnvironment({},malicious)).toThrow('动态属性')
})
test('准确用途标题、真实面包屑和JSON-LD脚本安全序列化',()=>{
 expect(new Set(pages.map(p=>p.title)).size).toBe(pages.length)
 expect(getPage('home').title).toContain('PDF、图片、文本')
 expect(getPage('word-to-pdf').title).toContain('DOCX');expect(getPage('word-to-pdf').description).toContain('不支持旧DOC')
 const site=createPageHead(getPage('home'),production).structuredData!
 expect(site['@type']).toBe('WebSite');expect(site).not.toHaveProperty('potentialAction')
 const schema=createPageHead(getPage('image-crop'),production).structuredData!
 const breadcrumb=(schema['@graph'] as Record<string, unknown>[])[0]!
 expect(breadcrumb['@type']).toBe('BreadcrumbList');expect(breadcrumb.itemListElement).toEqual([
  {'@type':'ListItem',position:1,name:'首页',item:config.productionOrigin+'/'},
  {'@type':'ListItem',position:2,name:'办公工具',item:config.productionOrigin+'/office/'},
  {'@type':'ListItem',position:3,name:'图片尺寸与裁剪',item:config.productionOrigin+'/office/image-crop/'}])
 const value={name:'</script><script>alert(1)</script>\u2028\u2029&"'}
 const serialized=serializeStructuredData(value)
 expect(serialized).not.toContain('<');expect(serialized).not.toContain('\u2028');expect(serialized).not.toContain('\u2029');expect(JSON.parse(serialized)).toEqual(value)
 expect(breadcrumb).not.toHaveProperty('aggregateRating')
})
test('用途优先级、稳定排序、不修改调用方与搜索顺序一致',()=>{
 expect(tools.filter(t=>t.category==='office').slice(0,6).map(t=>t.id)).toEqual(['image-convert','pdf-merge','pdf-split','pdf-compress','images-to-pdf','image-crop'])
 expect(tools.filter(t=>t.category==='developer').slice(0,3).map(t=>t.id)).toEqual(['json-formatter','timestamp','base64'])
 expect(searchTools(tools,'PDF').map(t=>t.id)).toEqual(['pdf-merge','pdf-split','pdf-compress','images-to-pdf','pdf-organizer','word-to-pdf'])
 const unknown:Tool={id:'unknown',name:'候选',description:'候选',category:'office',status:'planned'}
 const input=[unknown,tools[1]!,tools[0]!,{...unknown,id:'unknown-2'}];const before=[...input]
 expect(orderTools(input).map(t=>t.id)).toEqual([tools[0]!.id,tools[1]!.id,'unknown','unknown-2']);expect(input).toEqual(before)
})

test('全35工具分类与独立预期一致，目录和未知路由不会误分类', () => {
 const office = ['file-translation', 'image-ocr', 'pdf-compress', 'excel-csv', 'csv-viewer', 'record-diff', 'file-diff', 'markdown-table', 'image-crop', 'pdf-organizer', 'text-workbench', 'text-diff', 'image-convert', 'images-to-pdf', 'date-calculator', 'csv-json', 'text-cleanup', 'text-statistics', 'pdf-merge', 'word-to-pdf', 'pdf-split']
 const developer = ['ipv4-subnet', 'ndjson', 'cron-preview', 'regex-tester', 'url-query', 'json-redact', 'json-diff', 'totp', 'json-yaml', 'json-formatter', 'url-encoder', 'base64', 'timestamp', 'uuid']
 expect(tools.filter(t=>t.category==='office')).toHaveLength(21)
 expect(tools.filter(t=>t.category==='developer')).toHaveLength(14)
 expect(new Set([...office,...developer]).size).toBe(35)
 for (const name of office) expect(getToolCategory(name)).toBe('office')
 for (const name of developer) expect(getToolCategory(name)).toBe('developer')
 for (const name of ['home','office','developer','privacy','about','contact','terms','not-found','text-stats',undefined,Symbol()]) expect(getToolCategory(name)).toBeUndefined()
})
test('指定16工具具有差异化SEO标题、准确描述及14个新增索引页', () => {
 const names = ['file-translation','image-ocr','pdf-compress','excel-csv','csv-viewer','record-diff','file-diff','markdown-table','ipv4-subnet','ndjson','cron-preview','regex-tester','url-query','json-redact','json-diff','totp']
 for (const name of names) {
  const page = getPage(name)
  expect(page.title).not.toBe(page.heading + '｜顺手集 ToolHug')
  expect(page.title).toMatch(/｜顺手集 ToolHug$/)
  expect(page.description).toMatch(/本地/)
  expect(page.description).toMatch(/不上传/)
  expect(page.indexable).toBe(!['file-translation','totp'].includes(name))
 }
 expect(new Set(pages.map(p=>p.description)).size).toBe(48)
 expect(pages.filter(p=>p.indexable && getToolCategory(p.routeName))).toHaveLength(33)
 expect(pages.filter(p=>p.indexable).every(p=>p.lastModified===((getToolCategory(p.routeName) || ['home','en-home','en-json-formatter','en-csv-json','csv-to-json-leading-zeros','nested-json-to-csv','json-bigint-formatter'].includes(p.routeName)) ? '2026-12-28' : '2026-12-27'))).toBe(true)
})
test('33个正式工具JSON-LD图谱与真实目录和FAQ逐项一致', () => {
 for (const page of pages.filter(p=>p.indexable && getToolCategory(p.routeName))) {
  const head = createPageHead(page, production)
  const schema = head.structuredData!
  expect(schema['@context']).toBe('https://schema.org')
  const graph = schema['@graph'] as Record<string, unknown>[]
  expect(graph.map(node=>node['@type'])).toEqual(['BreadcrumbList','WebApplication','FAQPage'])
  const category = getToolCategory(page.routeName)!
  expect(graph[0]?.itemListElement).toEqual([
   {'@type':'ListItem',position:1,name:'首页',item:config.productionOrigin+'/'},
   {'@type':'ListItem',position:2,name:category==='office'?'办公工具':'开发者工具',item:config.productionOrigin+'/'+category+'/'},
   {'@type':'ListItem',position:3,name:page.heading,item:head.canonical},
  ])
  expect(graph[1]).toEqual({'@type':'WebApplication',name:page.heading,url:head.canonical,description:page.description,operatingSystem:'All',isAccessibleForFree:true,applicationCategory:category==='office'?'BusinessApplication':'DeveloperApplication'})
  expect(graph[2]?.mainEntity).toEqual(toolGuides[page.routeName as ToolPageName].questions.map(({question,answer})=>({'@type':'Question',name:question,acceptedAnswer:{'@type':'Answer',text:answer}})))
  expect(JSON.stringify(schema)).not.toMatch(/"(?:aggregateRating|review|ratingValue|ratingCount|reviewCount)"/)
 }
 for (const name of ['office','developer']) expect(createPageHead(getPage(name),production).structuredData?.['@type']).toBe('BreadcrumbList')
})
