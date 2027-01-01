<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { computed, inject, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { interactionReadyKey } from '@/interactionReady'
import { searchTools, TOOL_SEARCH_LIMIT, TOOL_SEARCH_LIMIT_MESSAGE } from '@/utils/toolSearch'
import ToolCard from '@/components/tools/ToolCard.vue'
import { tools } from '@/data/tools'
import { getPage } from '@/data/pages'
import type { ToolCategory } from '@/types/tool'
const props = defineProps<{ category: ToolCategory }>()
const page = computed(()=>getPage(props.category))
const ready=inject(interactionReadyKey,ref(false))
const query=ref(''), search=ref<HTMLInputElement>()
const error=computed(()=>query.value.length>TOOL_SEARCH_LIMIT?TOOL_SEARCH_LIMIT_MESSAGE:'')
const matches=computed(()=>error.value?[]:searchTools(tools.filter(tool=>tool.category===props.category),query.value))
function release(){query.value=''}
function clear(){release();search.value?.focus()}
watch(()=>props.category,release)
onMounted(()=>window.addEventListener('pagehide',release))
onBeforeUnmount(()=>{window.removeEventListener('pagehide',release);release()})
</script>
<template>
  <div class="page-content category-directory" :class="`category-directory--${category}`">
    <nav class="breadcrumbs" aria-label="面包屑"><RouterLink :to="{ name: 'home' }">首页</RouterLink></nav>
    <header class="page-heading"><h1 tabindex="-1">{{ page.heading }}</h1><p>{{ page.description }}</p></header>
    <section aria-labelledby="category-tools"><div class="directory-heading"><h2 id="category-tools">在线工具目录</h2><span>{{ matches.length }} 个工具</span></div>
      <div class="category-search">
        <label for="category-search-input">搜索本分类工具</label>
        <div class="category-search-controls"><input id="category-search-input" ref="search" v-model="query" :disabled="!ready" autocomplete="off" spellcheck="false" :aria-invalid="!!error" aria-describedby="category-search-status" placeholder="名称、用途或缩写"><button type="button" :disabled="!ready" @click="clear">清除搜索</button></div>
        <p id="category-search-status" role="status" :class="{'sr-only':!query}">{{ error || `找到 ${matches.length} 个工具` }}</p>
        <p v-if="!error&&!matches.length">没有匹配工具，请调整关键词或清除搜索。</p>
      </div>
      <ul class="category-grid"><li v-for="tool in matches" :key="tool.id"><ToolCard :tool="tool" /></li></ul>
    </section>
  </div>
</template>

<style scoped>
.directory-heading { display: flex; align-items: baseline; flex-wrap: wrap; gap: 12px; }
.directory-heading span { color: var(--color-muted); font-size: .875rem; }
.page-heading { padding: clamp(20px,3vw,36px); margin-top: 12px; background: linear-gradient(105deg,var(--color-surface),var(--hero-surface)); border-radius: var(--ui-panel-radius); border: 1px solid var(--color-border); }
.page-heading p { max-width: var(--layout-prose-width); }
.directory-heading h2 { font-size: var(--type-section); }
.category-search{display:grid;grid-template-columns:minmax(0,1fr);gap:.5rem;margin-top:1rem;max-width:36rem;min-width:0}
.category-search-controls{min-width:0;display:flex;flex-wrap:wrap;gap:.5rem}
.category-search-controls input{flex:1 1 12rem;min-width:0;max-width:100%;min-height:46px;font-size:1rem;padding:.5rem .75rem;border:1px solid var(--color-control-border);border-radius:var(--ui-control-radius);color:var(--color-text);background:var(--color-surface)}
.category-search-controls button{min-height:46px;padding:.5rem .75rem}
.category-search-controls input:focus-visible{outline:3px solid var(--color-focus);outline-offset:3px}
</style>
