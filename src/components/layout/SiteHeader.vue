<script setup lang="ts">
import { computed, onMounted, onBeforeUnmount, ref } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import ToolQuickSearch from "@/components/layout/ToolQuickSearch.vue"
import BrandMark from '@/components/brand/BrandMark.vue'
import { site } from '@/data/site'
import { isEnglishPage, languagePair } from '@/data/englishPages'
import { getPageCategory } from '@/data/tools'
const route = useRoute()
const english = computed(() => isEnglishPage(route.name))
const pair = computed(() => languagePair(route.name))
const category = computed(() => route.name === 'office' || route.name === 'developer' ? route.name : getPageCategory(route.name))
const header = ref<HTMLElement | null>(null)
let observer: ResizeObserver | undefined
onMounted(() => {
  const updateHeight = () => {
    if (header.value) document.documentElement.style.setProperty('--site-header-height', `${header.value.getBoundingClientRect().height}px`)
  }
  updateHeight()
  observer = new ResizeObserver(updateHeight)
  if (header.value) observer.observe(header.value)
})
onBeforeUnmount(() => {
  observer?.disconnect()
  document.documentElement.style.removeProperty('--site-header-height')
})
function focusMain() {
  document.getElementById('main-content')?.focus()
}
</script>

<template>
  <a class="skip-link" href="#main-content" @click="focusMain">{{ english ? 'Skip to main content' : '跳转到主内容' }}</a>
  <header ref="header" id="top" class="site-header">
    <div class="container header-content">
      <RouterLink class="brand" :to="{ name: english ? 'en-home' : 'home' }" :aria-label="english ? 'ToolHug, home' : `${site.displayName}，返回首页`">
        <span class="brand-mark" aria-hidden="true"><BrandMark /></span>
        <span class="brand-name">{{ english ? site.englishName : site.name }}<small v-if="!english">{{ site.englishName }}</small></span>
      </RouterLink>
      <nav v-if="english" aria-label="Main navigation">
        <RouterLink :to="{name:'en-json-formatter'}" :aria-current="route.name==='en-json-formatter' ? 'page' : undefined">JSON</RouterLink>
        <RouterLink :to="{name:'en-csv-json'}" :aria-current="route.name==='en-csv-json' ? 'page' : undefined">CSV / JSON</RouterLink>
        <RouterLink :to="{name:pair?.chinese ?? 'home'}" lang="zh-CN" hreflang="zh-CN">中文</RouterLink>
      </nav>
      <nav v-else aria-label="主导航">
        <RouterLink :to="{ name: 'office' }" :aria-current="category === 'office' ? 'page' : undefined">办公工具</RouterLink>
        <RouterLink :to="{ name: 'developer' }" :aria-current="category === 'developer' ? 'page' : undefined">开发者工具</RouterLink>
        <RouterLink :to="{ name: 'privacy' }">隐私说明</RouterLink>
      </nav>
      <ToolQuickSearch :english="english" />
    </div>
  </header>
</template>

<style scoped>
.site-header { background: var(--header-surface); }
@supports (backdrop-filter: blur(12px)) {
  .site-header { background: var(--header-translucent); backdrop-filter: blur(12px); }
}
@media (prefers-reduced-transparency: reduce), (forced-colors: active) {
  .site-header { background: var(--header-surface); backdrop-filter: none; }
}
.header-content { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: var(--space-4); min-height: 68px; padding-block: 8px; }
.brand { display: inline-flex; align-items: center; min-height: 44px; gap: var(--space-3); color: var(--color-text); font-weight: 750; text-decoration: none; }
.brand-mark { display: grid; place-items: center; width: 2.25rem; height: 2.25rem; flex-shrink: 0; color: var(--color-accent); padding: 5px; background: var(--brand-blue); border-radius: 10px; }
.brand-name { display: grid; gap: 1px; line-height: 1.25; font-size: 1.125rem; }
.brand-name small { font-size: .6875rem; font-weight: 700; color: var(--color-accent); letter-spacing: .045em; }
nav { font-size: .9375rem; font-weight: 550; display: flex; flex-wrap: wrap; gap: var(--space-2) var(--space-5); }
nav a { display: inline-flex; align-items: center; min-height: 44px; padding: 8px 14px; border-radius: var(--ui-control-radius); color: var(--color-muted); text-decoration: none; }
nav a[aria-current="page"] { background: var(--color-accent-soft); color: var(--color-accent); box-shadow: inset 0 -2px var(--color-accent); }
nav a:hover { color: var(--color-accent); background: var(--color-accent-soft); }
@media (max-width: 639px) { nav { width: 100%; gap: 8px; } .header-content { gap: 8px; } }
@media (min-width: 360px) and (max-width: 639px) {
  .header-content { column-gap: 4px; min-height:56px; padding-block:4px; }
  .brand { gap: 8px; }
  .brand-name { font-size: .875rem; }
  nav { width: auto; gap: 0; }
  nav a { font-size: .75rem; padding-inline: 4px; }
}
@media(max-width:359px) { .header-content { display:grid; grid-template-columns:1fr auto; } nav { grid-row:2; grid-column:1 / -1; } }
</style>
