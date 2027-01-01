// @vitest-environment jsdom
import { test, expect } from 'vitest'
import fs from 'node:fs/promises'
import { pages, notFoundPage } from '../../src/data/pages'
import { tools } from '../../src/data/tools'
test('preview 全部页面无索引泄露，首页和分类保留可抓取工具入口与推广顺序',async()=>{
 for(const p of [...pages,notFoundPage]){
  const html=await fs.readFile('dist-ssg/'+(p===notFoundPage?'404.html':p.path.slice(1)+'index.html'),'utf8')
  const doc=new DOMParser().parseFromString(html,'text/html')
  expect(doc.querySelector('meta[name=robots]')?.getAttribute('content')).toBe('noindex,follow')
  expect(doc.querySelectorAll('link[rel=canonical],script[type="application/ld+json"],meta[name="google-adsense-account"]')).toHaveLength(0)
  expect(doc.title).toBe(p.title)
 }
 const home=new DOMParser().parseFromString(await fs.readFile('dist-ssg/index.html','utf8'),'text/html')
 expect(home.querySelector('.hero-description')?.textContent).toContain('PDF、图片、文本与开发工具')
 expect([...home.querySelectorAll('.tool-card a')].map(a=>a.getAttribute('href'))).toEqual(tools.map(t=>pages.find(p=>t.status==='preview'&&p.routeName===t.routeName)!.path))
 const office=new DOMParser().parseFromString(await fs.readFile('dist-ssg/office/index.html','utf8'),'text/html')
 expect(office.querySelector('.page-heading p')?.textContent).toContain('PDF合并')
 expect(office.querySelector('.tool-card h3')?.textContent).toBe('图片压缩与格式转换')
})

import config from '../../config/site-release.json'
import { createPageHead } from '../../src/utils/seo'
import { resolveSeoEnvironment } from '../../src/utils/seoEnvironment'
import { getToolCategory } from '../../src/data/tools'
import { toolGuides } from '../../src/data/toolGuides'
import type { ToolPageName } from '../../src/data/pages'

test('35工具预览导航及面包屑分类正确，正式图谱问答与可见正文相同', async () => {
 const environment = resolveSeoEnvironment({mode:'production',origin:config.productionOrigin},config)
 for (const tool of tools) {
  if (tool.status!=='preview') continue
  const page = pages.find(p=>p.routeName===tool.routeName)!
  const doc = new DOMParser().parseFromString(await fs.readFile('dist-ssg/'+page.path.slice(1)+'index.html','utf8'),'text/html')
  const category = getToolCategory(page.routeName)!
  expect(doc.querySelectorAll('.site-header nav a[aria-current=page]')).toHaveLength(1)
  expect(doc.querySelector('.site-header nav a[aria-current=page]')?.getAttribute('href')).toBe('/'+category+'/')
  expect(doc.querySelector('.breadcrumbs a[href="/'+category+'/"]')?.textContent).toBe(category==='office'?'办公工具':'开发者工具')
  expect(doc.querySelector('meta[name=description]')?.getAttribute('content')).toBe(page.description)
  const actual = [...doc.querySelectorAll('#tool-guide .guide-block h4')].map(h=>({question:h.textContent,answer:h.closest('details')?.querySelector('p')?.textContent}))
  expect(actual).toEqual(toolGuides[page.routeName as ToolPageName].questions)
  if (page.indexable) {
   const graph=createPageHead(page,environment).structuredData!['@graph'] as Record<string, unknown>[]
   expect(graph[2]?.mainEntity).toEqual(actual.map(({question,answer})=>({'@type':'Question',name:question,acceptedAnswer:{'@type':'Answer',text:answer}})))
  }
 }
})
