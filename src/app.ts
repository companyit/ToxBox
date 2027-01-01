import { createApp, createSSRApp, ref } from 'vue'
import type { RouterHistory } from 'vue-router'
import App from './App.vue'
import { createSiteRouter } from './router'
import { siteSeoEnvironment } from './config/seo'
import { adSlotEnvironmentKey } from './components/monetization/adSlotEnvironment'
import { interactionReadyKey } from './interactionReady'
export function createSiteApp(history: RouterHistory, hydrate = true, browser = false, boundary?: (fullPath: string) => boolean) {
  const app = (hydrate ? createSSRApp : createApp)(App)
  const router = createSiteRouter(history, browser, boundary)
  const ready = ref(false)
  app.provide(interactionReadyKey, ready)
  app.provide(adSlotEnvironmentKey, siteSeoEnvironment)
  app.use(router)
  return { app, router, ready }
}
