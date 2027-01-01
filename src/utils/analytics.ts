import config from '../../config/adsense-readiness.json' with { type: 'json' }
import { isSensitiveRoute } from './sensitivePages'
import type { Router, RouteLocationNormalized } from 'vue-router'
import { getPage } from '../data/pages'

const productionOrigin = 'https://www.v7luck.com'
const measurementId = 'G-FT0EKJ0B5K'
type AnalyticsWindow = Window & {
  dataLayer?: unknown[]
  gtag?: (...args: unknown[]) => void
}

// 独立许可列表。新增工具、未知路径和文件别名一律不自动取得统计许可。
const analyticsPages = new Set([
  'home', 'office', 'developer', 'about', 'privacy', 'contact', 'terms',
  'json-formatter', 'base64', 'timestamp', 'uuid', 'url-encoder',
  'text-statistics', 'date-calculator',
])
export function analyticsPage(name: string) {
  return analyticsPages.has(name) && !isSensitiveRoute(name)
}
export function permitsAnalytics(route: RouteLocationNormalized) {
  return typeof route.name === 'string' && analyticsPage(route.name) &&
    getPage(route.name).path === route.path && route.fullPath === route.path &&
    Object.keys(route.query).length === 0
}

function cleanLocation(target: Window, route: RouteLocationNormalized) {
  const { href, origin, search, hash } = target.location
  return !search && !hash && href === origin + route.path && permitsAnalytics(route)
}

// 统计独立于 SEO 索引模式；仅发布构建在正式 origin 启用。
export function startAnalytics(router: Router, releaseBuild: boolean, target: Window = window) {
  if (!config.analyticsEnabled || !releaseBuild || target.location.origin !== productionOrigin || !cleanLocation(target, router.currentRoute.value)) return
  const client = target as AnalyticsWindow
  if (client.document.getElementById('workdev-google-tag')) return
  client.dataLayer ??= []
  const gtag = function (..._args: unknown[]) { client.dataLayer!.push(arguments) }
  client.gtag = gtag
  let previousLocation = ''
  let previousName: unknown
  const report = (route: RouteLocationNormalized) => {
    if (!cleanLocation(target, route)) return
    const name = route.name
    if (name === previousName) return
    const page = getPage(name)
    const location = `${productionOrigin}${page.path}`
    const parameters = { page_location: location, page_title: page.title, page_referrer: previousLocation }
    // 同步全局上下文，避免后续自动事件重新读取原始 URL。
    gtag('set', parameters)
    gtag('event', 'page_view', { ...parameters, send_to: measurementId })
    previousName = name
    previousLocation = location
  }
  const initial = getPage(router.currentRoute.value.name)
  gtag('js', new Date())
  gtag('config', measurementId, {
    send_page_view: false,
    page_location: `${productionOrigin}${initial.path}`,
    page_title: initial.title,
    page_referrer: '',
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  })
  report(router.currentRoute.value)
  router.afterEach((to, _from, failure) => { if (!failure) report(to) })
  const script = client.document.createElement('script')
  script.id = 'workdev-google-tag'
  script.async = true
  script.referrerPolicy = 'no-referrer'
  script.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`
  client.document.head.append(script)
}
