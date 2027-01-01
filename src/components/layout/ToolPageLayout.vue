<script setup lang="ts">
import { computed, inject, nextTick, ref, watch } from 'vue'
import { RouterLink, routeLocationKey } from 'vue-router'
import AdSlot from '@/components/monetization/AdSlot.vue'
import ToolIcon from '@/components/tools/ToolIcon.vue'
import { interactionReadyKey } from '@/interactionReady'
import { getPage } from '@/data/pages'
import type { ToolPageName } from '@/data/pages'
import { toolPresets, getToolPreset, type PresetPageName } from '@/data/toolPresets'
import { toolGuides, type ToolGuide } from '@/data/toolGuides'
import ToolReference from '@/components/tools/ToolReference.vue'
import type { ToolReference as ToolReferenceData } from '@/data/toolReferences/types'
import { relatedWorkflows } from '@/data/relatedTools'
import { getToolCategory, tools } from '@/data/tools'

const ready = inject(interactionReadyKey, ref(false))
const props = defineProps<{ pageName: ToolPageName; reference?: ToolReferenceData; presetName?: PresetPageName }>()
const route = inject(routeLocationKey, null)
const preset = getToolPreset(props.presetName)
const page = getPage(props.presetName ?? props.pageName)
const presetLinks = Object.entries(toolPresets).filter(([, entry]) => entry.parent === props.pageName)
const hasOwnWorkspace = ['ndjson', 'base64', 'uuid', 'timestamp', 'url-query', 'regex-tester'].includes(props.pageName)
const guide: ToolGuide = preset?.guide ?? toolGuides[props.pageName]
const recommendations = relatedWorkflows[props.pageName].map(([name, role]) => {
  const tool = tools.find(item => item.status === 'preview' && item.routeName === name)
  return { name, role, title: tool?.name ?? getPage(name).heading, description: tool?.description ?? getPage(name).description }
})
const category = getToolCategory(props.pageName)
if (!category) throw new Error('工具目录缺少分类。')

// Keep the SSG links and readable guide until hydration. Only JSON opts in.
const inlineGuide = computed(() => props.pageName === 'json-formatter' && !preset && ready.value)
const expanded = ref(false)
const trigger = ref<HTMLButtonElement>()
const panel = ref<HTMLElement>()
let position: number | undefined
let revision = 0
let selection: { start: number; end: number; direction: HTMLTextAreaElement['selectionDirection'] } | undefined

if (props.pageName === 'json-formatter' && !preset) {
  watch(() => route?.hash, hash => {
    revision++
    position = undefined
    expanded.value = hash === '#tool-guide'
    // A history traversal can restore the old offset while the guide is still hidden.
    if (expanded.value && panel.value) {
      const current = revision
      requestAnimationFrame(() => {
        const node = panel.value
        if (current !== revision || !node || document.activeElement !== node) return
        const bounds = node.getBoundingClientRect()
        if (bounds.top >= innerHeight || bounds.bottom <= 0) node.scrollIntoView({ block: 'start' })
      })
    }
  }, { immediate: true })
}

function rememberSelection() {
  const input = document.activeElement
  if (input instanceof HTMLTextAreaElement && input.id === 'json-input') {
    selection = { start: input.selectionStart, end: input.selectionEnd, direction: input.selectionDirection }
  }
}
function onKey(event: KeyboardEvent) {
  if (event.key === 'Tab') rememberSelection()
}
function resetSelection(event: Event) {
  if ((event.target as HTMLElement).id === 'json-input') selection = undefined
}
async function toggleGuide() {
  const current = ++revision
  if (!expanded.value) position = window.scrollY
  expanded.value = !expanded.value
  await nextTick()
  if (current !== revision || !trigger.value || !panel.value) return
  const input = document.querySelector<HTMLTextAreaElement>('#json-input')
  if (input && selection) {
    const { scrollTop, scrollLeft } = input
    input.setSelectionRange(selection.start, selection.end, selection.direction)
    input.scrollTop = scrollTop
    input.scrollLeft = scrollLeft
  }
  if (expanded.value) {
    panel.value.focus({ preventScroll: true })
    panel.value.scrollIntoView({ block: 'start' })
  } else {
    trigger.value.focus({ preventScroll: true })
    if (position === undefined) trigger.value.scrollIntoView({ block: 'center' })
    else {
      // Firefox may carry a fractional offset from the collapsed layout into scrollTo.
      // Reset the origin in the same paint when restoring an integral position.
      if (Number.isInteger(position) && !Number.isInteger(window.scrollY)) window.scrollTo(0, 0)
      window.scrollTo(0, position)
    }
    position = undefined
  }
}
</script>
<template>
  <div class="page-content tool-page" v-on="inlineGuide ? {
    pointerdownCapture: rememberSelection, keydownCapture: onKey, input: resetSelection, focusin: resetSelection
  } : {}">
    <div class="tool-topline">
      <nav class="breadcrumbs" aria-label="面包屑">
        <RouterLink :to="{ name: 'home' }">首页</RouterLink><span aria-hidden="true"> / </span>
        <RouterLink :to="{ name: category }">{{ category === 'office' ? '办公工具' : '开发者工具' }}</RouterLink>
      </nav>
      <button v-if="inlineGuide" ref="trigger" type="button" class="tool-jump"
        aria-controls="tool-guide" :aria-expanded="expanded" @click="toggleGuide"><svg viewBox="0 0 24 24" aria-hidden="true" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 6q-4-3-10-1v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14"/></svg>查看使用指南</button>
      <RouterLink v-else :to="{ path: route?.path ?? page.path, query: route?.query, hash: '#tool-guide' }" custom v-slot="{ navigate }">
        <a class="tool-jump" href="#tool-guide" @click="navigate"><svg viewBox="0 0 24 24" aria-hidden="true" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 6q-4-3-10-1v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14"/></svg>查看使用指南</a>
      </RouterLink>
    </div>
    <header class="page-heading">
      <ToolIcon :name="pageName" />
      <h1 tabindex="-1">{{ page.heading }}</h1>
      <p>{{ page.description }} <span class="trust-strip"><span>本地处理 · 不上传</span><span>离页即清</span></span></p>
    </header>
    <fieldset
      id="tool-operation"
      class="hydration-controls"
      :class="{ 'tool-operation-panel': !hasOwnWorkspace }"
      :disabled="!ready"
      tabindex="-1"
      aria-label="工具操作"
    ><slot /></fieldset>
    <AdSlot :page-name="presetName ?? pageName" />
    <nav v-if="presetLinks.length" class="preset-links" aria-label="专用转换场景">
      <RouterLink v-if="preset" :to="{ name: pageName }">返回完整工具</RouterLink>
      <template v-else><h2>专用转换场景</h2><ul><li v-for="[name, entry] in presetLinks" :key="name"><RouterLink :to="{ name }">{{ entry.heading }}</RouterLink></li></ul></template>
    </nav>
    <nav class="related-tools" aria-label="相关工具">
      <h2>相关工具</h2>
      <p>相关链接打开目标工具；结果区提供接力按钮时，可主动传入结果。切换前请保存结果，离页后输入会清除。</p>
      <ul>
        <li v-for="item in recommendations" :key="item.name">
          <RouterLink :to="{ name: item.name }" :aria-labelledby="`related-title-${item.name}`" :aria-describedby="`related-role-${item.name} related-description-${item.name}`">
            <span :id="`related-title-${item.name}`" class="related-title">{{ item.title }} <span aria-hidden="true">→</span></span>
            <span :id="`related-role-${item.name}`" class="related-role">{{ item.role }}</span>
            <span :id="`related-description-${item.name}`" class="related-description">{{ item.description }}</span>
          </RouterLink>
        </li>
      </ul>
    </nav>
    <section id="tool-guide" ref="panel" :hidden="inlineGuide && !expanded"
      @keydown.esc="inlineGuide && expanded && toggleGuide()" class="tool-guide" tabindex="-1" aria-labelledby="guide-heading">
      <div class="guide-header">
        <h2 id="guide-heading">使用指南</h2>
        <button v-if="inlineGuide && expanded" type="button" class="tool-jump" @click="toggleGuide">关闭指南并返回</button>
        <RouterLink v-else-if="!inlineGuide" :to="{ path: route?.path ?? page.path, query: route?.query, hash: '#tool-operation' }" custom v-slot="{ navigate }">
          <a class="tool-jump" href="#tool-operation" @click="navigate">返回工具操作</a>
        </RouterLink>
      </div>
      <div class="guide-grid">
        <div class="guide-block">
          <h3>使用步骤</h3>
          <p>{{ guide.scenario }}</p>
          <ol><li v-for="step in guide.steps" :key="step">{{ step }}</li></ol>
        </div>
        <div class="guide-block">
          <h3>示例解读</h3>
          <dl class="guide-example">
            <div><dt>输入或选择</dt><dd>{{ guide.example.input }}</dd></div>
            <div><dt>结果</dt><dd>{{ guide.example.result }}</dd></div>
          </dl>
          <p>{{ guide.example.explanation }}</p>
        </div>
        <div class="guide-block">
          <h3>注意事项</h3>
          <ul><li v-for="caution in guide.cautions" :key="caution">{{ caution }}</li></ul>
        </div>
        <div class="guide-block">
          <h3>常见问题</h3>
          <details v-for="item in guide.questions" :key="item.question" class="guide-faq">
            <summary><h4>{{ item.question }}</h4></summary><p>{{ item.answer }}</p>
          </details>
        </div>
      </div>
      <button v-if="inlineGuide && expanded" type="button" class="tool-jump guide-end" @click="toggleGuide">关闭使用指南</button>
      <p v-if="guide.nextStep" class="next-step">
        <RouterLink class="tool-jump" :to="{ name: guide.nextStep.routeName }">{{ guide.nextStep.label }}</RouterLink>
        请先复制需要的内容，离页后输入会清除。
      </p>
    </section>
    <ToolReference v-if="reference" :reference="reference" />
    <div class="tool-privacy">
      <p>离开页面后清除工具输入，不自动保存。</p>
      <RouterLink class="tool-jump" :to="{ name: 'privacy' }">查看隐私说明</RouterLink>
    </div>
  </div>
</template>

<style scoped>
.hydration-controls { border: 0; padding: 0; margin: 0; min-width: 0; }
.tool-page { min-width: 0; }
.tool-operation-panel {
  padding: clamp(10px, 2vw, 20px);
  border: 1px solid var(--color-border);
  border-radius: var(--ui-panel-radius);
  background: var(--color-elevated);
}
@media (max-width: 359px) {
  .tool-operation-panel { padding-inline: 0; border-inline: 0; background: transparent; }
  .tool-topline { column-gap: 4px; }
  .tool-topline .tool-jump { padding-inline: 5px; }
}
.tool-page :is(#tool-operation, #tool-guide):focus-visible {
  outline: 3px solid var(--color-focus);
  outline-offset: 3px;
}
.tool-topline, .tool-privacy {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 16px;
}
.tool-jump {
  gap: 6px;
  display: inline-flex;
  align-items: center;
  min-height: var(--touch-size);
  padding: 6px 12px;
  border: 1px solid var(--color-border);
  border-radius: var(--ui-control-radius);
  background: var(--color-surface);
  font: inherit;
  font-size: var(--type-label);
  color: var(--color-accent);
  cursor: pointer;
  font-weight: 650;
}
.preset-links { margin-top: 20px; overflow-wrap: anywhere; }
.preset-links h2 { font-size: 1.125rem; }
.preset-links ul { display: flex; flex-wrap: wrap; gap: 12px; margin: 6px 0 0; padding: 0; list-style: none; }
.preset-links a { display: inline-flex; align-items: center; min-height: 44px; }
.related-tools { margin-top: 24px; min-width: 0; }
.related-tools h2 { font-size: 1.125rem; }
.related-tools p { margin: 6px 0 12px; color: var(--color-muted); font-size: var(--type-label); overflow-wrap: anywhere; }
.related-tools ul { list-style: none; display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr)); gap: 10px; padding: 0; margin: 0; }
.related-tools li { min-width: 0; }
.related-tools a { height: 100%; min-height: 44px; display: grid; align-content: start; gap: 6px; padding: 12px; border: 1px solid var(--color-border); border-radius: var(--ui-control-radius); background: var(--color-surface); text-decoration: none; overflow-wrap: anywhere; }
.related-tools a:hover { border-color: var(--color-accent); background: var(--color-accent-soft); }
.related-tools a:focus-visible { outline: 3px solid var(--color-focus); outline-offset: 3px; }
.related-title { color: var(--color-accent); font-weight: 650; }
.related-role { color: var(--color-text); font-size: var(--type-label); font-weight: 600; }
.related-description { color: var(--color-muted); font-size: var(--type-label); line-height: 1.5; }
.guide-end { margin-top: 16px; }
.tool-jump:hover { border-color: var(--color-accent); background: var(--color-accent-soft); }
.tool-guide {
  margin-block: 32px;
  padding-top: 24px;
  border-top: 1px solid var(--color-border);
  overflow-wrap: anywhere;
  line-height: 1.65;
}
.guide-header { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px 16px; }
.guide-header h2 { font-size: 1.5rem; }
.guide-grid {
  --guide-gap: 12px;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, max(26rem, calc((100% - var(--guide-gap)) / 2))), 1fr));
  gap: var(--guide-gap);
  margin-top: 16px;
}
.guide-block {
  min-width: 0;
  padding: clamp(12px, 2vw, 20px);
  border: 1px solid var(--color-border);
  border-radius: var(--ui-control-radius);
  background: var(--color-surface);
}
.guide-block h3 { display: flex; align-items: center; gap: 10px; font-size: 1.125rem; }
.guide-block h3::before { content: ''; background: var(--color-accent); width: 4px; height: 1em; border-radius: 4px; }
.guide-block { box-shadow: var(--card-shadow); font-size: .9375rem; }
.guide-block :is(p, li) { color: var(--color-muted); }
.guide-block li::marker { color: var(--color-accent); font-weight: 650; }
.guide-example > div { background: var(--color-field); padding: 12px; border-radius: var(--radius-small); }
.guide-example dd { font-family: var(--font-mono); font-size: var(--type-label); }

.guide-block h4 { display:inline; font-size: .9375rem; font-weight:650; }
.guide-faq { border-top:1px solid var(--color-border); margin-top:10px; }
.guide-faq summary { cursor:pointer; padding-block:10px; min-height:44px; color:var(--color-text); }
.guide-faq > p { padding:0 8px 8px; }
.trust-strip { display:flex; flex-wrap:wrap; align-items:center; gap:4px 8px; margin-top:6px; font-size:var(--type-small); }
.trust-strip span { color:var(--color-secondary); background:var(--color-field); border-radius:5px; padding:1px 6px; }
@media(max-width:639px) { .trust-strip { display:inline; margin:0; font-size:.75rem; } .trust-strip span { display:inline; padding:0 3px; } }
@media print { .trust-strip { display:none; } }
.guide-block p, .guide-block ol, .guide-block ul { margin: 8px 0 0; }
.next-step { margin-top: 16px; font-size: .875rem; }
.guide-example { display: grid; gap: 8px; margin: 8px 0 0; }
.guide-example dt { font-weight: 650; }
.guide-example dd { margin: 4px 0 0; white-space: pre-wrap; }
.guide-block :is(ol, ul) { padding-inline-start: 1.4rem; }
.guide-block li + li { margin-top: 8px; }
.tool-page .page-heading { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 6px 14px; align-items: center; margin-block: 12px 24px; }
.page-heading p { grid-column: 2; max-width: 60rem; text-wrap: pretty; }
@media(max-width: 639px) { .page-heading p { grid-column: 1 / -1; font-size: var(--type-label); } }
.tool-page .page-heading h1 { font-size: var(--type-title); margin: 0; }
.breadcrumbs { font-size: .875rem; }
.tool-privacy { font-size: .875rem; margin-top: 32px; padding-top: 24px; border-top: 1px solid var(--color-border); }
.hydration-controls :deep(input[type="file"]) { min-height: 44px; width: 100%; min-width: 0; max-width: 100%; color: var(--color-muted); font: inherit; }
.hydration-controls :deep(input[type="file"]::file-selector-button) { min-height: 44px; margin-right: 12px; padding: 8px 16px; background: var(--color-surface); border: 1px solid var(--color-muted); border-radius: var(--ui-control-radius); color: var(--color-text); font: inherit; cursor: pointer; }
.hydration-controls :deep(input[type="file"]:disabled) { opacity: .6; }
.hydration-controls :deep(input[type="file"]:focus-visible) { outline: 3px solid var(--color-focus); outline-offset: 3px; }
@media screen and (max-height: 400px) {
  .tool-guide { padding-top: 12px; scroll-margin-top: 0; }
}
@media print {
  .tool-jump, .tool-guide, .tool-privacy, .related-tools, .preset-links { display: none; }
  .tool-operation-panel { padding: 0; border: 0; background: transparent; }
  .tool-topline { column-gap: 4px; }
  .tool-topline .tool-jump { padding-inline: 5px; }
}
@media(max-width:639px) { .tool-page { padding-top:4px; } .tool-topline { gap:4px; } .tool-page .page-heading { margin-block:2px 6px; gap:2px 8px; } .tool-page .page-heading :deep(.tool-icon) { width:28px; height:28px; border-radius:8px; } .tool-page .page-heading h1 { font-size:clamp(1.125rem,5vw,1.5rem); } .tool-page .page-heading p { font-size:.8125rem; line-height:1.3; } }
</style>
