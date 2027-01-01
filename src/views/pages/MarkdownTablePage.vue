<script setup lang="ts">
import { consumeToolTransfer } from "@/utils/toolTransfer"

import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import ToolPageLayout from '@/components/layout/ToolPageLayout.vue'
import { tableErrors } from '@/utils/csvJson'
import { toMarkdownTable, type MarkdownTable, type MarkdownTableFormat } from '@/utils/markdownTable'

const input = ref('')
const format = ref<MarkdownTableFormat>('tsv')
const firstRowIsHeader = ref(true)
const result = ref<MarkdownTable>()
const status = ref('')
const error = ref('')
const copying = ref(false)
const composing = ref(false)
const inputEditor = ref<HTMLTextAreaElement>()
const outputEditor = ref<HTMLTextAreaElement>()
let revision = 0

function invalidate() {
  revision++
  result.value = undefined
  status.value = ''
  error.value = ''
}
watch([input, format, firstRowIsHeader], invalidate, { flush: 'sync' })

function convert() {
  if (composing.value) return
  invalidate()
  const converted = toMarkdownTable(input.value, format.value, firstRowIsHeader.value)
  if (converted.status === 'empty') {
    error.value = '请粘贴要转换的表格。'
  } else if (converted.status === 'error') {
    const reason = converted.code === 'invalid-csv' ? '引号格式无效，请检查字段的引号与分隔符。' : tableErrors[converted.code]
    error.value = converted.line === undefined ? reason : `第 ${converted.line} 行，第 ${converted.column} 列。 ${reason}`
  } else {
    result.value = converted
    status.value = `已转换 ${converted.rowCount} 条数据，${converted.headers.length} 列。`
  }
}

function release() {
  input.value = ''
  composing.value = false
  invalidate()
}
function clear() {
  release()
  inputEditor.value?.focus()
}
async function copy() {
  if (!result.value || copying.value) return
  const current = revision
  const output = result.value.output
  copying.value = true
  try {
    await navigator.clipboard.writeText(output)
    if (current === revision) status.value = 'Markdown 已复制。'
  } catch {
    if (current === revision) {
      status.value = '无法自动复制，已选中 Markdown，请手动复制。'
      outputEditor.value?.focus()
      outputEditor.value?.select()
    }
  } finally {
    copying.value = false
  }
}
function fillExample() {
  if (input.value) { status.value='当前输入已保留，请清空后试用示例。'; return }
  const separator = format.value === 'csv' ? ',' : '\t'
  input.value = [['编号','姓名'],['001','小明']].map(row=>row.join(separator)).join('\n')
}
onMounted(() => { window.addEventListener('pagehide', release); const data = consumeToolTransfer('markdown-table'); if (data?.kind === 'text' && !input.value) { format.value='csv'; firstRowIsHeader.value=data.hasHeader??true; input.value=data.text } })
onBeforeUnmount(() => {
  window.removeEventListener('pagehide', release)
  release()
})
</script>

<template>
  <ToolPageLayout page-name="markdown-table">
    <div class="markdown-tool">
      <form class="input-form" @submit.prevent="convert">
        <div class="format-options">
          <div class="format-field">
            <label for="markdown-table-format">输入格式</label>
            <select id="markdown-table-format" v-model="format">
              <option value="tsv">TSV（制表符分隔）</option>
              <option value="csv">CSV（逗号分隔）</option>
            </select>
          </div>
          <label class="header-option"><input v-model="firstRowIsHeader" type="checkbox">首行作为表头</label>
        </div>
        <label for="markdown-table-input">粘贴表格</label>
        <textarea id="markdown-table-input" ref="inputEditor" v-model="input" rows="6" spellcheck="false" autocomplete="off"
          :aria-invalid="!!error" aria-describedby="markdown-table-help markdown-table-error"
          @compositionstart="composing = true; invalidate()" @compositionend="composing = false" />
        <p id="markdown-table-help">从表格软件复制单元格可直接使用 TSV。最多 1,000 条数据、100 列和 100,000 个 UTF-16 码元。内容仅在浏览器本地处理。</p>
        <div class="actions">
          <button class="primary" type="submit" :disabled="composing">转换为 Markdown</button>
          <button type="button" :disabled="composing" @click="fillExample">填入示例</button><button type="button" :disabled="composing || !input" @click="clear">清空</button>
        </div>
        <p id="markdown-table-error" role="alert">{{ error }}</p>
      </form>
      <p role="status">{{ status }}</p>
      <div v-if="result" class="results">
        <section class="result-panel" aria-labelledby="markdown-preview-title">
          <h2 id="markdown-preview-title">表格预览</h2>
          <p v-if="result.rowCount > result.preview.length">预览前 {{ result.preview.length }} 条数据，复制包含全部 {{ result.rowCount }} 条。</p>
          <div class="preview-scroll" role="region" aria-labelledby="markdown-preview-title" tabindex="0">
            <table aria-label="转换前的表格内容">
              <thead><tr><th v-for="(cell, column) in result.headers" :key="column" scope="col">{{ cell }}</th></tr></thead>
              <tbody>
                <tr v-for="(row, index) in result.preview" :key="index">
                  <td v-for="(cell, column) in row" :key="column">{{ cell }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
        <section class="result-panel" aria-labelledby="markdown-output-title">
          <h2 id="markdown-output-title">Markdown 源码</h2>
          <textarea ref="outputEditor" :value="result.output" aria-labelledby="markdown-output-title" rows="8" readonly spellcheck="false" />
          <button type="button" :disabled="copying" @click="copy">复制 Markdown</button>
        </section>
      </div>
    </div>
  </ToolPageLayout>
</template>

<style scoped>
.markdown-tool, .input-form, .result-panel { display: grid; grid-template-columns:minmax(0,1fr); gap: 12px; min-width: 0; }
.format-options, .actions { display: flex; flex-wrap: wrap; align-items: end; gap: 12px 16px; }
.format-field { display: grid; grid-template-columns:minmax(0,1fr); gap: 6px; min-width: 0; max-width:100%; }
.header-option { display: inline-flex; gap: 8px; min-height: 44px; align-items: center; }
label { font-weight: 650; }
textarea, select, button {
  font: inherit;
  color: var(--color-text);
  background: var(--color-surface);
  border: 1px solid var(--color-control-border);
  border-radius: var(--ui-control-radius);
}
textarea { width: 100%; min-width: 0; padding: 12px; resize: vertical; font-family: ui-monospace, monospace; }
select, button { min-height: 44px; max-width: 100%; padding: 8px 12px; justify-self: start; }
button:not(:disabled) { cursor: pointer; }
button:disabled { opacity: .6; }
.primary { color: var(--color-on-accent); background: var(--color-accent); border-color: var(--color-accent); }
:is(input, textarea, select, button, .preview-scroll):focus-visible { outline: 3px solid var(--color-focus); outline-offset: 3px; }
#markdown-table-help, .result-panel p { color: var(--color-muted); font-size: .875rem; }
[role="alert"]:empty, [role="status"]:empty { display: none; }
#markdown-table-error { color: var(--color-text); font-weight: 650; }
.results { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 22rem), 1fr)); gap: 16px; }
.result-panel { align-content: start; }
.result-panel h2 { font-size: 1.125rem; }
.preview-scroll { min-width: 0; overflow: auto; max-height: 24rem; border: 1px solid var(--color-border); border-radius: var(--ui-control-radius); }
table { border-collapse: collapse; width: 100%; text-align: start; }
th, td { padding: 8px 12px; border-bottom: 1px solid var(--color-border); text-align: start; white-space: pre-wrap; overflow-wrap: anywhere; min-width: 5rem; }
th { background: var(--color-accent-soft); }
</style>
