<script setup lang="ts">
import { computed, inject, nextTick, onMounted, onBeforeUnmount, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { interactionReadyKey } from '@/interactionReady'
import { searchDestinations } from '@/data/toolSearchDestinations'
import { TOOL_SEARCH_LIMIT, TOOL_SEARCH_LIMIT_MESSAGE } from '@/utils/toolSearch'
const props = defineProps<{ english?: boolean }>()
const ready = inject(interactionReadyKey, ref(false))
const router = useRouter()
const dialog = ref<HTMLDialogElement>()
const editor = ref<HTMLInputElement>()
const query = ref('')
const index = ref(0)
const opened = ref(false)
let previous: HTMLElement | undefined
const error = computed(() => query.value.length > TOOL_SEARCH_LIMIT ? (props.english ? 'Search is limited to 100 UTF-16 code units.' : TOOL_SEARCH_LIMIT_MESSAGE) : '')
const matches = computed(() => error.value ? [] : searchDestinations(query.value, Boolean(props.english)))
watch([query, () => props.english], () => { index.value = 0 })
async function show() {
  if (!ready.value || opened.value || !dialog.value) return
  previous = document.activeElement instanceof HTMLElement ? document.activeElement : undefined
  dialog.value.showModal()
  opened.value = true
  await nextTick()
  editor.value?.focus()
}
function close(restore = true) {
  if (dialog.value?.open) dialog.value.close()
  opened.value = false
  query.value = ''
  index.value = 0
  if (restore && previous?.isConnected) previous.focus({preventScroll:true})
  previous = undefined
}
function select(position: number) {
  const tool = matches.value[position]
  if (!tool?.routeName) return
  close(false)
  void router.push({name: tool.routeName})
}
function handleKeys(event: KeyboardEvent) {
  if (event.isComposing || event.keyCode === 229 || !matches.value.length) return
  if (event.key === 'Enter') { event.preventDefault(); select(index.value) }
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault()
    index.value = (index.value + (event.key === 'ArrowDown' ? 1 : -1) + matches.value.length) % matches.value.length
    document.getElementById('quick-tool-'+index.value)?.scrollIntoView({block:'nearest'})
  }
}
function shortcut(event: KeyboardEvent) {
  if ((event.ctrlKey || event.metaKey) && !event.altKey && !event.shiftKey && event.key.toLowerCase() === 'k' && !event.isComposing) {
    event.preventDefault()
    void show()
  }
}
function release() { close(false) }
watch(() => router.currentRoute.value.fullPath, release)
onMounted(() => { window.addEventListener('keydown', shortcut); window.addEventListener('pagehide', release) })
onBeforeUnmount(() => { window.removeEventListener('keydown', shortcut); window.removeEventListener('pagehide', release); release() })
</script>
<template>
  <button type="button" class="quick-search-trigger" :aria-label="english ? 'Search tools' : '快捷搜索工具'" aria-keyshortcuts="Control+K Meta+K" :disabled="!ready" @click="show">
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10" cy="10" r="7"/><path d="m16 16 5 5"/></svg><span>{{ english ? 'Search' : '搜索' }} ⌘K</span>
  </button>
  <dialog ref="dialog" class="quick-search" aria-labelledby="quick-search-title" @cancel.prevent="close()">
    <div class="quick-heading"><h2 id="quick-search-title">{{ english ? 'Search tools' : '快捷搜索工具' }}</h2><button type="button" @click="close()">{{ english ? 'Close' : '关闭' }}</button></div>
    <label for="quick-search-input" class="sr-only">{{ english ? 'Search by name or task' : '搜索名称、用途或缩写' }}</label>
    <input id="quick-search-input" ref="editor" v-model="query" role="combobox" :aria-expanded="opened" aria-controls="quick-search-results" :aria-activedescendant="matches.length ? 'quick-tool-'+index : undefined" autocomplete="off" spellcheck="false" :placeholder="english ? 'Search by name or task' : '搜索名称、用途或缩写'" @keydown="handleKeys">
    <p role="status">{{ error || (english ? matches.length+' tools found' : '找到 '+matches.length+' 个工具') }}</p>
    <ul id="quick-search-results" role="listbox" :aria-label="english ? 'Search results' : '搜索结果'">
      <li v-for="(tool,position) in matches" :id="'quick-tool-'+position" :key="tool.routeName" role="option" :aria-selected="position===index" @click="select(position)"><span>{{tool.name}}</span><small>{{tool.description}}</small></li>
    </ul>
  </dialog>
</template>
<style scoped>
.quick-search-trigger { min-height:44px; min-width:44px; display:inline-flex; align-items:center; justify-content:center; gap:6px; padding:6px 10px; background:var(--color-surface); color:var(--color-accent); border:1px solid var(--color-border); border-radius:var(--ui-control-radius); font:inherit; }
.quick-search { width:min(calc(100% - 32px), 540px); max-height:80vh; margin:auto; padding:16px; border:1px solid var(--color-border); border-radius:var(--ui-panel-radius); background:var(--color-surface); color:var(--color-text); }
.quick-search::backdrop { background:#18243c80; }
.quick-heading { display:flex; align-items:center; justify-content:space-between; gap:8px; }
.quick-heading h2 { font-size:1.125rem; }
.quick-search input { width:100%; min-height:44px; margin-block:8px; font:inherit; padding:8px 12px; }
.quick-search p { color:var(--color-muted); font-size:.875rem; }
.quick-search ul { padding:0; margin:8px 0 0; list-style:none; overflow:auto; max-height:48vh; }
.quick-search li { min-height:44px; padding:8px; display:grid; cursor:pointer; border-radius:var(--ui-control-radius); }
.quick-search li[aria-selected="true"], .quick-search li:hover { background:var(--color-accent-soft); color:var(--color-accent); }
.quick-search small { color:var(--color-muted); }
@media(max-width:639px) { .quick-search-trigger span { display:none; } .quick-search-trigger { padding:6px; } }
</style>
