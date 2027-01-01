import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { createSSRApp, h, nextTick, reactive } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { createMemoryHistory, createRouter, routeLocationKey } from 'vue-router'
import config from '../../config/adsense-readiness.json'
import AdSlot from '@/components/monetization/AdSlot.vue'
import { adSlotEnvironmentKey } from '@/components/monetization/adSlotEnvironment'
import { getPage, type PageName } from '@/data/pages'
import type { SeoEnvironment } from '@/types/seo'

vi.mock('../../config/adsense-readiness.json', async importOriginal => {
  const actual = await importOriginal<{ default: typeof config }>()
  return { default: { ...actual.default, allowedPaths: [...actual.default.allowedPaths] } }
})
const production = { mode: 'production', approvedOrigin: config.productionOrigin } as const
const original = [...config.allowedPaths]
const network = vi.fn()
beforeEach(() => {
  config.adScriptEnabled = false
  config.analyticsEnabled = false
  vi.stubGlobal('fetch', network)
})
afterEach(() => {
  config.adScriptEnabled = false
  config.allowedPaths.splice(0, config.allowedPaths.length, ...original)
  vi.unstubAllGlobals()
  network.mockClear()
})

function fixture(pageName: PageName, environment: SeoEnvironment = production, fullPath = getPage(pageName).path) {
  const route = reactive({ name: pageName, fullPath })
  const content = vi.fn(() => h('span', { class: 'synthetic-content' }, '测试内容'))
  const wrapper = mount(AdSlot, {
    props: { pageName },
    slots: { default: content },
    global: { provide: { [routeLocationKey as symbol]: route, [adSlotEnvironmentKey as symbol]: environment } },
  })
  return { wrapper, content, route }
}

describe('E103 component contract', () => {
  it('does not render a layout element or invoke prospective content while off', () => {
    const {wrapper,content} = fixture('home')
    expect(wrapper.element.nodeType).toBe(Node.COMMENT_NODE)
    expect(wrapper.find('[data-ad-slot]').exists()).toBe(false)
    expect(content).not.toHaveBeenCalled()
    expect(network).not.toHaveBeenCalled()
    wrapper.unmount()
  })
  it('permits an isolated positive fixture, reserves a single labelled container, and denies a route mismatch', async () => {
    config.adScriptEnabled = true
    const {wrapper,route,content} = fixture('home')
    expect(wrapper.get('[data-ad-slot="inline"]').attributes('aria-label')).toBe('广告')
    expect(wrapper.get('.synthetic-content').text()).toBe('测试内容')
    expect(wrapper.findAll('[data-ad-slot]')).toHaveLength(1)
    expect(content).toHaveBeenCalledTimes(1)
    expect(wrapper.find('script,iframe,ins,[data-ad-client]').exists()).toBe(false)
    expect(network).not.toHaveBeenCalled()
    route.fullPath = '/?private=1'
    await nextTick()
    expect(wrapper.find('[data-ad-slot]').exists()).toBe(false)
    expect(network).not.toHaveBeenCalled()
    wrapper.unmount()
  })
  it('rejects permanent and sensitive pages even with hypothetical allowlist expansion and enablement', () => {
    config.adScriptEnabled = true
    for (const name of ['totp','json-redact','contact','privacy','terms','pdf-merge','csv-json'] as const) {
      config.allowedPaths.push(getPage(name).path)
      const {wrapper,content} = fixture(name)
      expect(wrapper.find('[data-ad-slot]').exists(),name).toBe(false)
      expect(content).not.toHaveBeenCalled()
      wrapper.unmount()
    }
    const {wrapper} = fixture('home',{mode:'preview'})
    expect(wrapper.find('[data-ad-slot]').exists()).toBe(false)
    wrapper.unmount()
    expect(network).not.toHaveBeenCalled()
  })
  it('SSR uses the same policy without a mounted hook', async () => {
    const router = createRouter({history:createMemoryHistory(),routes:[{path:'/',name:'home',component:{}}]})
    await router.push('/')
    const render = async () => {
      const app = createSSRApp({render:() => h(AdSlot,{pageName:'home'})})
      app.use(router)
      app.provide(adSlotEnvironmentKey,production)
      return renderToString(app)
    }
    expect(await render()).toMatch(/^<!--(?:v-if)?-->$/)
    config.adScriptEnabled = true
    expect(await render()).toContain('data-ad-slot="inline"')
    expect(network).not.toHaveBeenCalled()
  })
  it('missing route or environment fails closed without warnings', () => {
    config.adScriptEnabled = true
    const wrapper = mount(AdSlot,{props:{pageName:'home'}})
    expect(wrapper.element.nodeType).toBe(Node.COMMENT_NODE)
    expect(network).not.toHaveBeenCalled()
    wrapper.unmount()
  })
})
