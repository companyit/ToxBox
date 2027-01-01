import { test, expect } from 'vitest'
import config from '../../config/site-release.json'
import { pages } from '../../src/data/pages'
import { resolveSeoEnvironment } from '../../src/utils/seoEnvironment'
import { createSitemap, validateSitemap } from '../../scripts/ssg.mjs'

test('正式sitemap 44条规范URL与页面维护日期确定一致，拒绝越权、重复和错误日期', async () => {
 const production = resolveSeoEnvironment({mode:'production',origin:config.productionOrigin}, config)
 const xml = createSitemap(production)
 expect(createSitemap(production)).toBe(xml)
 await expect(validateSitemap(xml, production)).resolves.toBeUndefined()
 const entries = [...xml.matchAll(/<url><loc>([^<]+)<\/loc><lastmod>([^<]+)<\/lastmod><\/url>/g)]
 expect(entries).toHaveLength(44)
 expect(entries.map(match=>[match[1],match[2]])).toEqual(pages.filter(p=>p.indexable).map(p=>[config.productionOrigin+p.path,p.lastModified]))
 expect(xml).not.toContain('/office/file-translation/')
 expect(xml).not.toContain('/developer/2fa/')
 expect(()=>createSitemap({mode:'preview'})).toThrow()
 for (const bad of [
  xml.replace('<lastmod>2026-12-27</lastmod>',''),
  xml.replace('<lastmod>2026-12-27</lastmod>','<lastmod>2026-02-30</lastmod>'),
  xml.replace('<lastmod>2026-12-27</lastmod>','<lastmod>2026-12-26</lastmod>'),
  xml.replace('<loc>https://www.v7luck.com/office/</loc>','<loc>https://www.v7luck.com/</loc>'),
  xml.replace('<loc>https://www.v7luck.com/office/</loc>','<loc>https://www.v7luck.com/office/file-translation/</loc>'),
  xml.replace('<url><loc>','<url xmlns=""><loc>'),
 ]) await expect(validateSitemap(bad, production)).rejects.toThrow(/sitemap/)
})

