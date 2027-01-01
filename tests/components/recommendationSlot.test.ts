import { afterEach, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { createSSRApp, h, nextTick, reactive } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { routeLocationKey } from 'vue-router'
import RecommendationSlot from '@/components/monetization/RecommendationSlot.vue'
import { adSlotEnvironmentKey } from '@/components/monetization/adSlotEnvironment'
import config from '../../config/recommendation-readiness.json'
import ads from '../../config/adsense-readiness.json'
import type { ApprovedOffer } from '@/utils/recommendation'

vi.mock('../../config/recommendation-readiness.json',()=>({default:{enabled:false,approvedOffers:[]}}))
const policy = config as {enabled:boolean; approvedOffers:ApprovedOffer[]}
const entry = {title:'合成推荐',summary:'仅限测试',href:'https://example.test/product?partner=fixture',approvedOrigin:'https://example.test',reviewReference:'TEST-ONLY'}
const production = {mode:'production' as const,approvedOrigin:ads.productionOrigin}
const route = reactive({name:'about',fullPath:'/about/'})
const providers = {[routeLocationKey as symbol]:route,[adSlotEnvironmentKey as symbol]:production}
afterEach(()=>{ policy.enabled=false;policy.approvedOffers=[];route.name='about';route.fullPath='/about/';vi.unstubAllGlobals() })

it('disabled configuration has no element, link or network action in SSR and client',async()=>{
  const network=vi.fn();vi.stubGlobal('fetch',network)
  const wrapper=mount(RecommendationSlot,{global:{provide:providers}})
  expect(wrapper.element.nodeType).toBe(Node.COMMENT_NODE)
  expect(wrapper.find('a').exists()).toBe(false)
  const app=createSSRApp({render:()=>h(RecommendationSlot)})
  app.provide(routeLocationKey as symbol,route);app.provide(adSlotEnvironmentKey,production)
  expect(await renderToString(app)).toMatch(/^<!--(?:v-if)?-->$/)
  expect(network).not.toHaveBeenCalled()
  wrapper.unmount()
})
it('synthetic approved fixture discloses the commission next to an explicit paid link',async()=>{
  const network=vi.fn();vi.stubGlobal('fetch',network)
  policy.enabled=true;policy.approvedOffers=[entry]
  const wrapper=mount(RecommendationSlot,{global:{provide:providers}})
  expect(wrapper.get('h2').text()).toContain('含联盟链接')
  expect(wrapper.get('.recommendation-disclosure').text()).toContain('获得佣金')
  const link=wrapper.get('a')
  expect(link.attributes()).toMatchObject({href:entry.href,target:'_blank',rel:'sponsored noopener noreferrer',referrerpolicy:'no-referrer'})
  expect(wrapper.find('img,iframe,script,form').exists()).toBe(false)
  expect(network).not.toHaveBeenCalled()
  route.name='totp';route.fullPath='/developer/2fa/'
  await nextTick()
  expect(wrapper.find('[data-recommendation-slot]').exists()).toBe(false)
  expect(network).not.toHaveBeenCalled()
  wrapper.unmount()
})
