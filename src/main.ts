import './assets/main.css'
import { installDocumentBoundary } from './utils/documentBoundary'
import { createWebHistory } from 'vue-router'
import { createSiteApp } from './app'
import { canonicalPath } from './data/pages'
import { siteSeoEnvironment } from './config/seo'
import { startAnalytics } from './utils/analytics'
import { legacyToolPath } from './utils/legacyToolLinks'
// Resolve obsolete home anchors before hydration or analytics; the destination gets its own document.
const legacyPath = legacyToolPath(window.location.pathname, window.location.hash)
const directory = canonicalPath(window.location.pathname)
if (directory && directory !== window.location.pathname) {
  // 静态托管直接返回文件时，在挂载及任何第三方加载前规范化。
  window.location.replace(directory + window.location.search + window.location.hash)
} else if (legacyPath) {
  window.location.replace(legacyPath)
} else {
  const boundary = siteSeoEnvironment.mode === 'production' ? installDocumentBoundary(siteSeoEnvironment) : undefined
  const hydrate = document.getElementById('app')?.dataset.renderMode === 'ssg'
  const { app, router } = createSiteApp(createWebHistory(import.meta.env.BASE_URL), hydrate, true, boundary)
  await router.isReady()
  app.mount('#app')

  startAnalytics(router, import.meta.env.PROD && siteSeoEnvironment.mode === 'production')
}
