// Used only by the in-memory browser fixture build with a substituted config.
import '@/assets/base.css'
import { createApp, h, ref, reactive } from 'vue'
import { routeLocationKey } from 'vue-router'
import AdSlot from '@/components/monetization/AdSlot.vue'
import { adSlotEnvironmentKey } from '@/components/monetization/adSlotEnvironment'

const shown = ref(false)
const route = reactive({ name: 'home', fullPath: '/' })
const app = createApp({
  render: () => h('main', [
    h('div', { id: 'before', style: 'height:60px' }, 'Before'),
    h(AdSlot, { pageName: 'home' }, {
      default: () => shown.value ? h('div', { id: 'fixture-content', style: 'height:400px' }, 'Synthetic content') : null,
    }),
    h('div', { id: 'after', style: 'height:60px' }, 'After'),
  ]),
})
// The minimal test route mimics the two fields used by AdSlot.
app.provide(routeLocationKey as symbol, route)
app.provide(adSlotEnvironmentKey, { mode: 'production', approvedOrigin: 'https://www.v7luck.com' })
app.mount('#fixture')
Reflect.set(window, 'fillFixture', () => { shown.value = true })
