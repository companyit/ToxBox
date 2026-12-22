<script setup lang="ts">
import { RouterLink } from 'vue-router'
import ToolIcon from './ToolIcon.vue'
import type { Tool } from '@/types/tool'
defineProps<{ tool: Tool }>()
</script>

<template>
  <article class="tool-card" :aria-labelledby="`tool-${tool.id}`">
    <div class="card-meta">
      <ToolIcon v-if="tool.status === 'preview'" :name="tool.routeName" />
      <h3 :id="`tool-${tool.id}`">{{ tool.name }}</h3>
    </div>
    <p>{{ tool.description }}</p>
    <p v-if="tool.status === 'planned'" class="availability">规划中，尚未开放使用</p>
    <p v-else class="availability"><RouterLink :to="{ name: tool.routeName }">打开工具<span class="sr-only">：{{ tool.name }}</span><span class="entry-arrow" aria-hidden="true">→</span></RouterLink></p>
  </article>
</template>

<style scoped>
.tool-card { position: relative; display: flex; flex-direction: column; min-width: 0; height: 100%; padding: 20px 20px 8px; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-card); box-shadow: var(--card-shadow); }
.card-meta { display: flex; align-items: center; gap: 12px; min-height: 48px; }
h3 { display: flex; align-items: center; min-height: 48px; font-size: 1.0625rem; line-height: 1.4; letter-spacing: -.015em; text-wrap: balance; }
p { margin-top: 10px; color: var(--color-muted); font-size: var(--type-label); line-height: 1.65; }
.availability { margin-top: auto; padding-top: 10px; }
.availability a { display: flex; align-items: center; gap: 8px; min-height: var(--touch-size); font-weight: 650; }
.availability a::after { content: ''; position: absolute; inset: 0; border-radius: var(--radius-card); }
.entry-arrow { font-size: 1.125rem; }
.tool-card:hover, .tool-card:focus-within { border-color: var(--color-accent); box-shadow: var(--card-hover-shadow); }
@media (prefers-reduced-motion: no-preference) {
  .tool-card { transition: border-color .16s, box-shadow .16s; }
  .entry-arrow { transition: transform .16s; }
  .tool-card:hover .entry-arrow { transform: translateX(4px); }
}
@media (max-width: 639px) { .tool-card { padding: 14px 16px 4px; } .availability { padding-top: 4px; } }
</style>
