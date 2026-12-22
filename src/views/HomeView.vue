<script setup lang="ts">
import { computed, inject, onBeforeUnmount, onMounted, ref } from 'vue'
import { interactionReadyKey } from '@/interactionReady'
import { searchTools, TOOL_SEARCH_LIMIT, TOOL_SEARCH_LIMIT_MESSAGE } from '@/utils/toolSearch'
import { RouterLink, useRouter } from 'vue-router'
import ToolStack from '@/components/brand/ToolStack.vue'
import ToolCard from '@/components/tools/ToolCard.vue'
import { tools } from '@/data/tools'
const ready = inject(interactionReadyKey, ref(false))
const router = useRouter()
const query = ref('')
const composing = ref(false)
const searchInput = ref<HTMLInputElement>()
const searchError = computed(() => query.value.length > TOOL_SEARCH_LIMIT ? TOOL_SEARCH_LIMIT_MESSAGE : '')
const matches = computed(() => searchError.value ? [] : searchTools(tools, query.value))
const uniqueMatch = computed(() => {
  const first = matches.value[0]
  if (query.value.trim() && matches.value.length === 1 && first?.status === 'preview') return first
})
const visibleCategories = computed(() => categories.filter(section => matches.value.some(tool => tool.category === section.category)))
function releaseQuery() { query.value = ''; composing.value = false }
onMounted(() => window.addEventListener('pagehide', releaseQuery))
onBeforeUnmount(() => { window.removeEventListener('pagehide', releaseQuery); releaseQuery() })
function clearSearch() { query.value = ''; searchInput.value?.focus() }
function openSingleMatch(event: KeyboardEvent) {
  const tool = uniqueMatch.value
  if (!ready.value || composing.value || event.isComposing || event.keyCode === 229 || !tool) return
  event.preventDefault()
  void router.push({ name: tool.routeName })
}
const categories = [
  { id: 'office-tools', category: 'office', title: '办公工具' },
  { id: 'developer-tools', category: 'developer', title: '开发者工具' },
] as const
</script>

<template>
  <div class="discovery-panel">
    <ToolStack class="stack-art" />
    <section class="hero" aria-labelledby="home-title">
      <p class="hero-eyebrow"><span aria-hidden="true"></span>免费在线工具箱</p>
      <h1 id="home-title" tabindex="-1">让日常工作，<span>轻松一点。</span></h1>
      <p class="hero-description">PDF、图片、文本与开发工具，免费免登录，在浏览器本地处理。</p>
    </section>

    <section class="tool-search" aria-labelledby="search-heading">
      <h2 id="search-heading" class="sr-only">查找顺手的工具</h2>
      <label for="tool-search" class="sr-only">搜索工具</label>
      <div class="search-controls">
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="10" cy="10" r="7"/><path d="m16 16 5 5"/></svg>
        <input id="tool-search" ref="searchInput" v-model="query" type="text" :disabled="!ready" autocomplete="off" :spellcheck="false"
          :aria-invalid="!!searchError" aria-describedby="search-status" placeholder="搜索名称、用途或缩写"
          @compositionstart="composing = true" @compositionend="composing = false" @keydown.enter="openSingleMatch" />
        <button type="button" autocomplete="off" :disabled="!ready" @click="clearSearch">清除搜索</button>
      </div>
      <div v-if="!query" class="quick-tools">
        <span>常用</span>
        <RouterLink :to="{ name: 'image-convert' }">图片压缩</RouterLink>
        <RouterLink :to="{ name: 'pdf-merge' }">PDF 合并</RouterLink>
        <RouterLink :to="{ name: 'json-formatter' }">JSON 格式化</RouterLink>
        <RouterLink :to="{ name: 'text-cleanup' }">文本整理</RouterLink>
      </div>
      <p id="search-status" :class="{ 'sr-only': !query }" role="status" aria-live="polite">{{ searchError || `找到 ${matches.length} 个工具` }}<template v-if="uniqueMatch">，按 Enter 打开</template></p>
      <p v-if="!searchError && !matches.length">没有找到匹配工具，请调整关键词或清除搜索条件。</p>
    </section>
  </div>
  <nav v-if="visibleCategories.length" class="category-shortcuts" aria-label="工具分类快捷入口">
    <a v-for="section in visibleCategories" :key="section.id" :href="`#${section.id}`"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">
      <path v-if="section.category === 'office'" d="M3 7h18v14H3zM8 7V4h8v3M3 12h18M10 12v2h4v-2"/>
      <path v-else d="M8 6l-6 6 6 6M16 6l6 6-6 6M14 4l-4 16"/>
    </svg>{{ section.title }}<span>{{ matches.filter(tool => tool.category === section.category).length }}</span></a>
  </nav>
  <div class="directory-sections">
  <section v-for="section in visibleCategories" :id="section.id" :key="section.id" class="tool-section" :class="section.category" :aria-labelledby="`${section.id}-title`">
    <div class="section-heading">
      <h2 :id="`${section.id}-title`">{{ section.title }}</h2>
      <span class="tool-count">{{ matches.filter(tool => tool.category === section.category).length }} 个</span>
    </div>
    <ul class="tool-grid">
      <li v-for="tool in matches.filter(tool => tool.category === section.category)" :key="tool.id">
        <ToolCard :tool="tool" />
      </li>
    </ul>
  </section>

  </div>

  <section id="privacy" class="privacy-section" aria-labelledby="privacy-title">
    <h2 id="privacy-title">在本地处理，放心完成。</h2>
    <p>工具输入在浏览器本地处理，应用不主动上传或保存历史，请在离页前清空输入。正式站点在部分页面使用 Google Analytics 统计访问。AdSense 仅接入首页、办公工具分类、开发者工具分类和关于页。</p>
    <p><RouterLink :to="{ name: 'privacy' }">查看完整隐私说明</RouterLink></p>
  </section>
</template>

<style scoped>
.discovery-panel {
  position: relative;
  isolation: isolate;
  margin-block: var(--page-start);
  padding: 36px clamp(24px, 4vw, 60px) 24px;
  border-radius: var(--radius-hero);
  border: 1px solid var(--color-border);
  background: radial-gradient(ellipse at 85% 95%, var(--hero-glow), transparent 55%), linear-gradient(118deg, var(--color-surface), var(--hero-surface) 72%);
}
.discovery-panel::before {
  content: ''; position: absolute; inset: 0; z-index: -2; border-radius: inherit;
  background-image: linear-gradient(var(--grid-line) 1px, transparent 1px), linear-gradient(90deg,var(--grid-line) 1px, transparent 1px);
  background-size: 32px 32px; mask-image: linear-gradient(90deg, transparent 30%, black);
}
.stack-art { position: absolute; z-index: -1; width: 42%; height: 95%; right: 2%; top: 2.5%; }
.hero-eyebrow { display: flex; align-items: center; gap: 10px; margin-bottom: 10px; font-size: var(--type-small); font-weight: 700; letter-spacing: .1em; color: var(--color-accent); }
.hero-eyebrow span { width: 24px; height: 3px; background: currentColor; border-radius: 4px; }
h1 { margin-bottom: 10px; font-size: clamp(1.65rem, 3.65vw, 3.125rem); line-height: 1.26; letter-spacing: -.04em; }
h1 > span { color: var(--color-accent); }
.hero-description { color: var(--color-muted); max-width: 56%; }
.tool-search { width: 56%; margin-top: 22px; }
.search-controls { position: relative; display: flex; align-items: center; }
.search-controls svg { position: absolute; left: 16px; width: 21px; color: var(--color-muted); pointer-events: none; }
.tool-search input { width: 100%; min-width: 0; padding: 12px 7.5rem 12px 48px; height: 58px; background: var(--color-surface); color: var(--color-text); font: inherit; border: 1px solid var(--color-control-border); border-radius: var(--ui-panel-radius); box-shadow: var(--card-shadow); }
.tool-search button { position: absolute; right: 7px; min-height: 44px; padding: 8px 18px; border: none; border-radius: var(--ui-control-radius); font: inherit; font-weight: 600; font-size: var(--type-label); cursor: pointer; background: var(--color-accent); color: var(--color-on-accent); }
.tool-search button:hover { background: var(--color-hover); }
.tool-search input:focus-visible, .tool-search button:focus-visible { outline: 3px solid var(--color-focus); outline-offset: 3px; }
.quick-tools, .tool-search p:not(.sr-only) { display: flex; flex-wrap: wrap; align-items: center; min-height: 44px; column-gap: 16px; margin-top: 6px; font-size: var(--type-small); color: var(--color-muted); }
.quick-tools a { display: inline-flex; align-items: center; min-height: 44px; color: var(--color-text); font-weight: 550; }
.quick-tools a:hover { color: var(--color-accent); }
.category-shortcuts { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin-bottom: 28px; }
.category-shortcuts a { display: inline-flex; align-items: center; gap: 10px; min-height: 44px; padding: 6px 14px; border: 1px solid var(--color-border); border-radius: var(--ui-control-radius); background: var(--color-surface); font-weight: 600; color: var(--color-text); }
.category-shortcuts svg { width: 19px; color: var(--color-accent); }
.category-shortcuts a:hover { border-color: var(--color-accent); }
.category-shortcuts span { padding: 0 7px; border-radius: 8px; background: var(--color-accent-soft); color: var(--color-accent); font-size: var(--type-small); }
.directory-sections { display: grid; gap: 36px; }
.tool-section { min-width: 0; }
.section-heading { display: flex; align-items: center; gap: 12px; margin-bottom: 16px; }
h2 { font-size: var(--type-section); line-height: 1.4; }
.tool-count { color: var(--color-muted); font-size: var(--type-small); }
.privacy-section { margin-block: 32px 40px; padding: 24px; border: 1px solid var(--color-border); border-radius: var(--ui-panel-radius); background: var(--color-surface); }
.privacy-section h2 { font-size: 1rem; }
.privacy-section p { max-width: var(--layout-prose-width); margin-top: 8px; color: var(--color-muted); font-size: var(--type-label); }
@media (max-width: 959px) {
  .discovery-panel { padding: 28px 24px 14px; }
  .stack-art { width: 37%; right: 1%; }
  .hero-description, .tool-search { width: 63%; max-width: none; font-size: var(--type-label); }
  .quick-tools { column-gap: 10px; }
}
@media (max-width: 719px) {
  .discovery-panel { padding: 22px 16px 10px; border-radius: var(--ui-panel-radius); margin-block: 16px; }
  .stack-art { display: none; }
  .hero-description, .tool-search { width: 100%; }
  .tool-search { margin-top: 16px; }
  .tool-search input { font-size: 1rem; padding-inline: 36px 5rem; height: 54px; }
  .search-controls svg { width: 18px; left: 11px; }
  .tool-search button { right: 5px; padding-inline: 9px; font-size: var(--type-small); }
  .quick-tools { justify-content: space-between; gap: 0 6px; }
  .quick-tools span { display: none; }
}
@media (max-width: 359px) {
  .search-controls { flex-wrap: wrap; gap: 8px; }
  .search-controls svg { top: 17px; }
  .tool-search input { padding-right: 12px; }
  .tool-search button { position: static; width: 100%; }
  .quick-tools { display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); }
}
@media (max-width: 719px) {
  .category-shortcuts { gap: 8px; margin-bottom: 20px; }
  .category-shortcuts a { font-size: var(--type-label); padding-inline: 9px; gap: 6px; }
  .privacy-section { padding: 16px; }
}
</style>
