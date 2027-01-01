<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import { buildJsonTree, jsonTreePointer, JSON_TREE_PAGE, matchJsonFields, visibleJsonNodes, type JsonTreeNode } from '@/utils/jsonTree'
import { JsonFailure } from '@/utils/jsonReader'

const props = defineProps<{ source: string }>()
const emit = defineEmits<{ close: [] }>()
const panel = ref<HTMLElement | null>(null)
const list = ref<HTMLOListElement | null>(null)
const pathText = ref<HTMLElement | null>(null)
const nodes = shallowRef<JsonTreeNode[]>([])
const error = ref('')
try {
  nodes.value = buildJsonTree(props.source)
} catch (failure) {
  const errors = {
    'invalid-json': 'JSON 语法错误，请校验输入后重试。',
    'duplicate-key': '树形查看拒绝重复字段，请检查输入。',
    unicode: '树形查看拒绝空字符或孤立代理项。',
    depth: 'JSON 嵌套超过 100 层，请减少嵌套后重试。',
    nodes: '树形查看超出解析预算，请缩短输入后重试。',
  }
  error.value = failure instanceof JsonFailure ? errors[failure.code] : '无法查看树形结构，请缩短输入后重试。'
}
const expanded = shallowRef(new Set<number>([0]))
const page = ref(1)
const selected = ref(0)
const query = ref('')
const composing = ref(false)
const matchPosition = ref(-1)
const copyMessage = ref('')
const copying = ref(false)
let navigationVersion = 0
let copyVersion = 0
const visible = computed(() => visibleJsonNodes(nodes.value, expanded.value))
const pages = computed(() => Math.max(1, Math.ceil(visible.value.length / JSON_TREE_PAGE)))
const rows = computed(() => visible.value.slice((page.value - 1) * JSON_TREE_PAGE, page.value * JSON_TREE_PAGE).map(id => nodes.value[id]!))
const matches = computed(() => matchJsonFields(nodes.value, query.value))
const matchSet = computed(() => new Set(matches.value))
const pointer = computed(() => nodes.value.length ? jsonTreePointer(nodes.value, selected.value) : '')
const matchStatus = computed(() => composing.value ? '正在输入查找内容…'
  : !query.value ? '输入字段名即可查找。'
    : !matches.value.length ? '没有匹配的字段。'
      : matchPosition.value < 0 ? '找到 ' + matches.value.length + ' 处，尚未定位。'
        : '当前第 ' + (matchPosition.value + 1) + ' / ' + matches.value.length + ' 处。')

function resetNavigation() { navigationVersion++; matchPosition.value = -1 }
watch(query, resetNavigation, { flush: 'sync' })
watch(selected, () => { copyVersion++; copying.value = false; copyMessage.value = '' }, { flush: 'sync' })
function toggle(id: number) {
  resetNavigation()
  const next = new Set(expanded.value)
  if (next.has(id)) next.delete(id)
  else next.add(id)
  expanded.value = next
  page.value = Math.min(page.value, pages.value)
}
function expandAll() {
  resetNavigation()
  expanded.value = new Set(nodes.value.filter(node => node.children.length).map(node => node.id))
  page.value = 1
}
function collapseAll() {
  resetNavigation()
  expanded.value = new Set()
  page.value = 1
  selected.value = 0
}
function selectNode(id: number) {
  resetNavigation()
  selected.value = id
}
function changePage(next: number) {
  resetNavigation()
  page.value = next
}
function compositionStart() { composing.value = true; resetNavigation() }
function searchEnter(event: KeyboardEvent) {
  if (composing.value || event.isComposing || event.keyCode === 229) return
  event.preventDefault()
  void locate(0)
}
async function locate(position: number) {
  if (composing.value || position < 0 || position >= matches.value.length) return
  const version = ++navigationVersion
  const id = matches.value[position]!
  const next = new Set(expanded.value)
  let parent = nodes.value[id]!.parent
  while (parent !== null) {
    next.add(parent)
    parent = nodes.value[parent]!.parent
  }
  expanded.value = next
  page.value = Math.floor(visible.value.indexOf(id) / JSON_TREE_PAGE) + 1
  selected.value = id
  matchPosition.value = position
  await nextTick()
  if (version !== navigationVersion) return
  const target = list.value?.querySelector<HTMLButtonElement>('[data-tree-node="' + id + '"]')
  target?.focus({preventScroll:true})
  target?.scrollIntoView?.({block:'center',behavior:'auto'})
}
async function copyPointer() {
  if (copying.value) return
  const version = ++copyVersion
  const text = pointer.value
  copying.value = true
  try {
    if (!window.isSecureContext || !navigator.clipboard?.writeText) throw new Error()
    await navigator.clipboard.writeText(text)
    if (version === copyVersion) copyMessage.value = '路径已复制。'
  } catch {
    if (version !== copyVersion) return
    copyMessage.value = text === '' ? '无法自动复制，根节点路径为空字符串。' : '无法自动复制，请手动复制已选中的路径。'
    if (text && pathText.value) {
      pathText.value.focus()
      const range = document.createRange()
      range.selectNodeContents(pathText.value)
      const selection = document.getSelection()
      selection?.removeAllRanges()
      selection?.addRange(range)
    }
  } finally { if (version === copyVersion) copying.value = false }
}
onMounted(() => {
  panel.value?.focus({preventScroll:true})
  panel.value?.scrollIntoView?.({block:'start',behavior:'auto'})
})
onBeforeUnmount(() => { navigationVersion++; copyVersion++ })
</script>

<template>
  <section id="json-tree" ref="panel" class="tree-panel" tabindex="-1" aria-labelledby="json-tree-title">
    <div class="tree-heading">
      <h2 id="json-tree-title">JSON 树形结构</h2>
      <button type="button" @click="emit('close')">关闭树形结构</button>
    </div>
    <p class="help">按精确原文规则查看，保留数字写法及字段顺序，拒绝重复键和非法 Unicode。</p>
    <p v-if="error" role="status" class="tree-error">{{ error }}</p>
    <template v-else>
      <div class="tree-actions">
        <button type="button" @click="expandAll">全部展开</button>
        <button type="button" @click="collapseAll">全部折叠</button>
      </div>
      <label for="json-tree-search">查找字段名</label>
      <input id="json-tree-search" v-model="query" type="search" maxlength="1000" autocomplete="off" :spellcheck="false" aria-describedby="json-tree-search-help json-tree-search-status" @compositionstart="compositionStart" @compositionend="composing=false" @keydown.enter="searchEnter" />
      <p id="json-tree-search-help" class="help">区分大小写，按字段名文字查找。数组下标和字段值不参与匹配。</p>
      <div class="tree-actions">
        <button type="button" :disabled="composing || !matches.length" @click="locate(0)">定位首处</button>
        <button type="button" :disabled="composing || matchPosition <= 0" @click="locate(matchPosition-1)">上一处</button>
        <button type="button" :disabled="composing || !matches.length || matchPosition===matches.length-1" @click="locate(matchPosition+1)">下一处</button>
      </div>
      <p id="json-tree-search-status" role="status" aria-live="polite">{{ matchStatus }}</p>
      <div class="path-panel">
        <span class="path-label">选中节点路径（JSON Pointer）</span>
        <code v-if="pointer" ref="pathText" tabindex="-1" class="path-value">{{ pointer }}</code>
        <p v-else class="help">根节点，空字符串。</p>
        <button type="button" :disabled="copying" @click="copyPointer">复制路径</button>
        <p role="status" aria-live="polite">{{ copyMessage }}</p>
      </div>
      <ol ref="list" class="tree-list" aria-label="JSON 节点列表">
        <li v-for="node in rows" :key="node.id" class="tree-row" :class="{match: matchSet.has(node.id)}" :style="{'--tree-indent': Math.min(node.depth, 8) * 12 + 'px'}">
          <button v-if="node.children.length" type="button" class="toggle" :aria-expanded="expanded.has(node.id)" :aria-label="(expanded.has(node.id) ? '折叠 ' : '展开 ') + node.label" @click="toggle(node.id)">{{ expanded.has(node.id) ? '▾' : '▸' }}</button>
          <span v-else class="toggle-spacer" aria-hidden="true"></span>
          <button type="button" class="node" :data-tree-node="node.id" :aria-current="selected===node.id ? 'true' : undefined" @click="selectNode(node.id)">
            <span class="depth">第 {{ node.depth }} 层</span><strong>{{ node.label }}</strong>
            <span class="node-value">{{ node.value }}</span>
          </button>
        </li>
      </ol>
      <nav class="tree-actions" aria-label="树形结构分页">
        <button type="button" :disabled="page===1" @click="changePage(page-1)">上一页</button>
        <span>第 {{ page }} / {{ pages }} 页 · {{ visible.length }} 个可见节点</span>
        <button type="button" :disabled="page===pages" @click="changePage(page+1)">下一页</button>
      </nav>
    </template>
  </section>
</template>

<style scoped>
.tree-panel { scroll-margin-top: 80px; min-width: 0; margin-top: 24px; border: 1px solid var(--color-border); border-radius: var(--ui-panel-radius); padding: 16px; background: var(--color-surface); }
.tree-heading { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px; }
.tree-heading h2 { margin: 0; font-size: 1.2rem; color: var(--color-text); }
.help, .depth { font-size: 0.875rem; color: var(--color-muted); }
.tree-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-block: 12px; }
label, .path-label { font-weight: 650; display: block; }
input { width: 100%; max-width: 360px; margin-block: 6px; min-height: 44px; padding: 8px; border: 1px solid var(--color-border); color: var(--color-text); background: var(--color-surface); border-radius: var(--ui-control-radius); font: inherit; }
button { min-height: 44px; max-width: 100%; border: 1px solid var(--color-border); border-radius: var(--ui-control-radius); padding: 8px 12px; color: var(--color-accent); background: var(--color-surface); font: inherit; cursor: pointer; }
button:disabled { opacity: .65; color: var(--color-muted); cursor: default; }
.tree-panel:focus-visible, button:focus-visible, input:focus-visible, code:focus-visible { outline: 3px solid var(--color-focus); outline-offset: 3px; }
.path-panel { border: 1px solid var(--color-border); padding: 12px; margin-block: 12px; border-radius: var(--ui-control-radius); min-width: 0; }
.path-value { display: block; margin-block: 8px; white-space: pre-wrap; overflow-wrap: anywhere; }
.tree-list { list-style: none; margin: 12px 0; padding: 0; }
.tree-row { padding-inline-start: var(--tree-indent, 0px); display: flex; align-items: flex-start; gap: 4px; min-width: 0; border-bottom: 1px solid var(--color-border); padding-block: 3px; }
.toggle, .toggle-spacer { flex: 0 0 44px; padding-inline: 0; text-align: center; }
.node { min-width: 0; flex: 1; display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 12px; text-align: start; overflow-wrap: anywhere; color: var(--color-text); border-color: transparent; }
.node strong, .node-value { min-width: 0; white-space: pre-wrap; overflow-wrap: anywhere; }
.node-value { font-family: ui-monospace, monospace; }
.match .node { border-color: var(--color-accent); }
.node[aria-current="true"] { background: var(--color-accent-soft); border-color: var(--color-accent); }
@media (max-width: 480px) { .tree-row { padding-inline-start: min(48px, var(--tree-indent, 0px)); } .toggle, .toggle-spacer { flex-basis: 44px; } }
</style>
