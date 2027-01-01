<script setup lang="ts">
import { RouterLink } from 'vue-router'
import ToolIcon from './ToolIcon.vue'
import type { Tool } from '@/types/tool'
defineProps<{ tool: Tool }>()
const abilities: Record<string, string> = { 'image-ocr':'OCR', 'image-convert':'批量', 'uuid':'批量', 'pdf-merge':'批量', 'images-to-pdf':'批量', 'json-formatter':'高精度', 'json-diff':'高精度', 'ndjson':'高精度', 'csv-json':'高精度', 'excel-csv':'高精度' }
</script>

<template>
  <article class="tool-card" :aria-labelledby="`tool-${tool.id}`">
    <div v-if="tool.status === 'preview'" class="capability">{{ abilities[tool.id] ?? '本地' }}</div>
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
.tool-card { position: relative; display: flex; flex-direction: column; min-width: 0; height: 100%; padding: 12px 16px 6px; background: var(--color-elevated); border: 1px solid var(--color-border); border-radius: var(--radius-card); box-shadow: var(--card-shadow); }
.capability { align-self:flex-end; font-size:.75rem; line-height:1.3; color:var(--color-muted); padding:2px 6px; border-radius:5px; background:var(--color-field); }
.card-meta { display: flex; align-items: center; gap: 12px; min-height: 48px; }
h3 { display: flex; align-items: center; min-height: 48px; font-size: 1.0625rem; line-height: 1.4; letter-spacing: -.015em; text-wrap: balance; }
p { margin-top: 10px; color: var(--color-muted); font-size: var(--type-label); line-height: 1.65; }
.availability { margin-top: auto; padding-top: 4px; }
.availability a { display: flex; align-items: center; gap: 8px; min-height: var(--touch-size); font-weight: 650; }
.availability a::after { content: ''; position: absolute; inset: 0; border-radius: var(--radius-card); }
.entry-arrow { font-size: 1.125rem; }
.tool-card:hover, .tool-card:focus-within { border-color: var(--color-accent); box-shadow: var(--card-hover-shadow); }
@media (prefers-reduced-motion: no-preference) {
  .tool-card { transition: border-color .16s, box-shadow .16s, background-color .16s; }
  .entry-arrow { transition: transform .16s; }
  .tool-card:hover .entry-arrow { transform: translateX(4px); }
}
@media (max-width: 639px) { .tool-card { padding: 14px 16px 4px; } .availability { padding-top: 4px; } }
</style>
