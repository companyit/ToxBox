import { adSenseScriptFor, ADSENSE_SCRIPT_ID } from './adsense.ts'
import adsense from '../../config/adsense-readiness.json' with { type: 'json' }
import { englishPages, isEnglishPage, pageLanguage, languagePair, type SiteLanguage } from '../data/englishPages.ts'
import { site } from '../data/site.ts'
import type { PageDefinition, PageName, ToolPageName } from '../data/pages.ts'
import { getToolPreset } from '../data/toolPresets.ts'
import { getPageCategory } from '../data/tools.ts'
import { toolGuides } from '../data/toolGuides.ts'
import { approvedIndexablePages } from './seoEnvironment.ts'
import type { SeoEnvironment } from '../types/seo'
export type { SeoEnvironment } from '../types/seo'
export type OpenGraphProperty = 'og:title' | 'og:description' | 'og:url' | 'og:type' | 'og:site_name' | 'og:locale'
export interface PageHead {
  title: string; description: string; robots: string; lang: SiteLanguage; alternate?: Readonly<Record<'en' | 'zh-CN' | 'x-default', string>>; canonical?: string; adsenseAccount?: string; adsenseScript?: string
  openGraph?: Readonly<Record<OpenGraphProperty, string>>
  structuredData?: Readonly<Record<string, unknown>>
}
export function createPageHead(page: PageDefinition, environment: SeoEnvironment): PageHead {
  if (!['local', 'preview', 'production'].includes(environment.mode)) throw new Error('SEO环境模式无效。')
  let origin: string | undefined
  if (environment.mode === 'production') {
    const value = environment.approvedOrigin
    if (!value) throw new Error('正式 SEO 配置缺少已批准域名。')
    let url: URL
    try { url = new URL(value) } catch { throw new Error('正式 SEO 域名配置无效。') }
    if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash || (url.pathname !== '/' && url.pathname !== '') || value !== url.origin) {
      throw new Error('正式 SEO 配置必须是已批准的 HTTPS origin。')
    }
    origin = url.origin
  }
  const approved = approvedIndexablePages.some(known => known.routeName === page.routeName && known.path === page.path)
  const names = environment.indexableRouteNames
  if (names && (new Set(names).size !== names.length || names.some(name => !approvedIndexablePages.some(known => known.routeName === name)))) {
    throw new Error('SEO索引清单包含重复或未批准页面。')
  }
  const indexable = Boolean(origin && page.indexable && approved && (!names || names.includes(page.routeName as PageName)))
  const canonical = indexable ? origin! + page.path : undefined
  const pair = languagePair(page.routeName)
  const paired = Boolean(canonical && pair && [pair.english, pair.chinese].every(name => approvedIndexablePages.some(known => known.routeName === name) && (!names || names.includes(name))))
  const alternate = paired && pair ? { en: origin! + pair.enPath, 'zh-CN': origin! + pair.zhPath, 'x-default': origin! + pair.zhPath } : undefined
  const structuredData = canonical ? createStructuredData(page, origin!) : undefined
  return {
    title: page.title, description: page.description, lang: pageLanguage(page.routeName),
    ...(alternate ? { alternate } : {}),
    ...(adSenseScriptFor(page.path, environment) ? { adsenseScript: adSenseScriptFor(page.path, environment) } : {}),
    ...(origin === adsense.productionOrigin && page.routeName === 'home' && page.path === '/' && adsense.verificationMethod === 'meta-home'
      && /^ca-pub-\d{16}$/.test(adsense.publisherId) ? { adsenseAccount: adsense.publisherId } : {}),
    ...(structuredData ? { structuredData } : {}),
    robots: indexable ? 'index,follow' : 'noindex,follow',
    ...(canonical ? { canonical, openGraph: {
      'og:title': page.title, 'og:description': page.description, 'og:url': canonical,
      'og:type': 'website', 'og:site_name': isEnglishPage(page.routeName) ? site.englishName : site.displayName, 'og:locale': isEnglishPage(page.routeName) ? 'en_US' : 'zh_CN',
    } } : {}),
  }
}
/** JSON-LD follows visible breadcrumbs and never includes user inputs or fictitious reviews. */
function createStructuredData(page: PageDefinition, origin: string): Readonly<Record<string, unknown>> | undefined {
  if (isEnglishPage(page.routeName)) {
    if (page.routeName === 'en-home') return { '@context': 'https://schema.org', '@type': 'WebSite', name: site.englishName, url: origin + page.path, description: page.description, inLanguage: 'en' }
    const url = origin + page.path
    return { '@context': 'https://schema.org', '@graph': [
      { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: origin + '/en/' }, { '@type': 'ListItem', position: 2, name: page.heading, item: url }] },
      { '@type': 'WebApplication', name: page.heading, url, description: page.description, inLanguage: 'en', operatingSystem: 'All', isAccessibleForFree: true, applicationCategory: page.routeName === 'en-json-formatter' ? 'DeveloperApplication' : 'BusinessApplication' },
      { '@type': 'FAQPage', mainEntity: englishPages[page.routeName].questions.map(({ question, answer }) => ({ '@type': 'Question', name: question, acceptedAnswer: { '@type': 'Answer', text: answer } })) },
    ] }
  }
  if (page.routeName === 'home') return { '@context': 'https://schema.org', '@type': 'WebSite', name: site.name, alternateName: site.englishName, url: origin + '/', description: page.description }
  const toolCategory = getPageCategory(page.routeName)
  const category = page.routeName === 'office' || page.routeName === 'developer' ? page.routeName : toolCategory
  if (!category) return undefined
  const categoryName = category === 'office' ? '办公工具' : '开发者工具'
  const items = [{ name: '首页', item: origin + '/' }, { name: categoryName, item: origin + '/' + category + '/' }]
  if (toolCategory) items.push({ name: page.heading, item: origin + page.path })
  const breadcrumb = { '@type': 'BreadcrumbList', itemListElement: items.map((item, index) => ({ '@type': 'ListItem', position: index + 1, ...item })) }
  if (!toolCategory) return { '@context': 'https://schema.org', ...breadcrumb }
  const url = origin + page.path
  const questions = (getToolPreset(page.routeName)?.guide ?? toolGuides[page.routeName as ToolPageName]).questions
  return {
    '@context': 'https://schema.org',
    '@graph': [
      breadcrumb,
      {
        '@type': 'WebApplication', name: page.heading, url, description: page.description,
        operatingSystem: 'All', isAccessibleForFree: true,
        applicationCategory: toolCategory === 'office' ? 'BusinessApplication' : 'DeveloperApplication',
      },
      {
        '@type': 'FAQPage', mainEntity: questions.map(({ question, answer }) => ({
          '@type': 'Question', name: question, acceptedAnswer: { '@type': 'Answer', text: answer },
        })),
      },
    ],
  }
}
export function serializeStructuredData(value: Readonly<Record<string, unknown>>): string {
  return JSON.stringify(value).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029')
}

// 纯模型可用于两种构建环境；SSR/client生产接线属于后续批次。
export function applyPageHead(document: Document, head: PageHead): void {
  document.title = head.title
  document.documentElement.lang = head.lang
  for (const [name, content] of [['description', head.description], ['robots', head.robots]]) {
    const existing = [...document.head.querySelectorAll<HTMLMetaElement>(`meta[name="${name}"]`)]
    const element = existing.shift() ?? document.createElement('meta')
    existing.forEach(node => node.remove())
    element.name = name!
    element.content = content!
    document.head.append(element)
  }
  document.head.querySelectorAll('meta[name="google-adsense-account"]').forEach(node => node.remove())
  if (head.adsenseAccount) {
    const element = document.createElement('meta')
    element.name = 'google-adsense-account'; element.content = head.adsenseAccount
    document.head.append(element)
  }
  const ads = [...document.head.querySelectorAll<HTMLScriptElement>(`script[id="${ADSENSE_SCRIPT_ID}"]`)]
  const existingAd = ads.shift()
  ads.forEach(node => node.remove())
  if (adsense.adScriptEnabled && head.adsenseScript && document.location &&
      document.location.href === document.location.origin + document.location.pathname &&
      adsense.allowedPaths.includes(document.location.pathname)) {
    if (!existingAd || existingAd.getAttribute('src') !== head.adsenseScript) {
      existingAd?.remove()
      const script = document.createElement('script')
      script.id = ADSENSE_SCRIPT_ID; script.setAttribute('async', ''); script.crossOrigin = 'anonymous'; script.referrerPolicy = 'no-referrer'; script.src = head.adsenseScript
      document.head.append(script)
    }
  } else existingAd?.remove()
  const canonicals = [...document.head.querySelectorAll<HTMLLinkElement>('link[rel="canonical"]')]
  canonicals.forEach(node => node.remove())
  if (head.canonical) {
    const element = document.createElement('link')
    element.rel = 'canonical'; element.href = head.canonical
    document.head.append(element)
  }
  document.head.querySelectorAll('link[rel="alternate"][hreflang]').forEach(node => node.remove())
  for (const [language, href] of Object.entries(head.alternate ?? {})) {
    const element = document.createElement('link')
    element.rel = 'alternate'; element.hreflang = language; element.href = href
    document.head.append(element)
  }
  document.head.querySelectorAll('script[data-workdev-structured-data]').forEach(node => node.remove())
  if (head.structuredData) {
    const script = document.createElement('script')
    script.type = 'application/ld+json'
    script.dataset.workdevStructuredData = ''
    script.textContent = serializeStructuredData(head.structuredData)
    document.head.append(script)
  }
  const managed: readonly OpenGraphProperty[] = ['og:title', 'og:description', 'og:url', 'og:type', 'og:site_name', 'og:locale']
  for (const property of managed) {
    const existing = [...document.head.querySelectorAll<HTMLMetaElement>(`meta[property="${property}"]`)]
    const value = head.openGraph?.[property]
    if (value === undefined) { existing.forEach(node => node.remove()); continue }
    const element = existing.shift() ?? document.createElement('meta')
    existing.forEach(node => node.remove())
    element.setAttribute('property', property)
    element.content = value
    document.head.append(element)
  }
}
