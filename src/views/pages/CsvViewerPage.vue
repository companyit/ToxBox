<script setup lang="ts">
import { reference } from '@/data/toolReferences/csvViewer'
import TransferActions from "@/components/tools/TransferActions.vue"
import { consumeToolTransfer } from "@/utils/toolTransfer"

import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import ToolPageLayout from '@/components/layout/ToolPageLayout.vue'
import { readCsvView, filterCsvRows, exportCsvView, exportCsvClipboard, type CsvView } from '@/utils/csvViewer'

const input = ref(''), hasHeader = ref(true), view = ref<CsvView>(), error = ref(''), message = ref('')
const query = ref(''), column = ref(-1), caseSensitive = ref(false), page = ref(1)
const editor = ref<HTMLTextAreaElement>(), fileInput = ref<HTMLInputElement>(), loading = ref(false)
const exportingExcel = ref(false), excelButton = ref<HTMLButtonElement>()
const copying = ref(false), manualCopy = ref<string>(), copyEditor = ref<HTMLTextAreaElement>()
let copyVersion = 0
let version = 0, exportVersion = 0, downloadUrl = '', excelUrl = ''
const filtered = computed(() => view.value ? filterCsvRows(view.value, query.value, column.value, caseSensitive.value) : [])
const pages = computed(() => Math.max(1, Math.ceil(filtered.value.length / 20)))
const visible = computed(() => filtered.value.slice((page.value - 1) * 20, page.value * 20))
function revoke() {
  if (downloadUrl) URL.revokeObjectURL(downloadUrl)
  downloadUrl = ''
}
function revokeExcel() {
  exportVersion++; exportingExcel.value = false
  if (excelUrl) URL.revokeObjectURL(excelUrl)
  excelUrl = ''
}
function invalidateCopy() {
  copyVersion++; copying.value = false; manualCopy.value = undefined
}
function invalidate() {
  version++; loading.value = false; invalidateCopy(); revoke(); revokeExcel(); view.value = undefined; error.value = ''; message.value = ''
  query.value = ''; column.value = -1; caseSensitive.value = false; page.value = 1
}
watch([input, hasHeader], invalidate, { flush: 'sync' })
watch([query, column, caseSensitive], () => { page.value = 1; invalidateCopy(); revoke(); revokeExcel(); message.value = '' }, { flush: 'sync' })
const transferText = computed(() => view.value ? exportCsvView(view.value, filtered.value) : '')
const hasExportRows = computed(() => !!view.value && (view.value.hasHeader || filtered.value.length > 0))
function parse() {
  invalidate()
  try { view.value = readCsvView(input.value, hasHeader.value) }
  catch (failure) { error.value = failure instanceof Error ? failure.message : '无法解析 CSV。' }
}
async function importFile(event: Event) {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  target.value = ''
  if (!file) return
  invalidate()
  const current = version
  loading.value = true
  try {
    if (!/\.csv$/i.test(file.name) || file.size > 400003) throw new Error('请选择不超过 400003 字节的 UTF-8 CSV 文件。')
    const bytes = await file.arrayBuffer()
    if (current !== version) return
    const text = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes)
    if (text.length > 100000) throw new Error('输入超过 100,000 个 UTF-16 码元。')
    input.value = text
    parse()
  } catch (failure) {
    if (current === version) error.value = failure instanceof TypeError ? '文件不是有效的 UTF-8 文本。' : failure instanceof Error ? failure.message : '无法读取文件。'
  } finally { if (current === version) loading.value = false }
}
function cancelRead() { invalidate(); message.value = '已取消文件读取，原文仍保留。'; fileInput.value?.focus() }
function clear() {
  input.value = ''; hasHeader.value = true; invalidate()
  if (fileInput.value) fileInput.value.value = ''
}
async function copyTable() {
  if (!view.value || !hasExportRows.value || copying.value) return
  invalidateCopy()
  let text: string
  try { text = exportCsvClipboard(view.value, filtered.value) }
  catch (failure) { message.value = failure instanceof Error ? failure.message : '无法生成复制内容。'; return }
  const current = copyVersion
  copying.value = true
  try {
    await navigator.clipboard.writeText(text)
    if (current === copyVersion) message.value = '已复制全部匹配表格，可粘贴到预先设置为文本的单元格。'
  } catch {
    if (current !== copyVersion) return
    manualCopy.value = text
    message.value = '无法自动复制，已选中表格文本，请手动复制。'
    await nextTick()
    if (current === copyVersion) { copyEditor.value?.focus(); copyEditor.value?.select() }
  } finally { if (current === copyVersion) copying.value = false }
}
function download() {
  if (!view.value) return
  try {
    if (!downloadUrl) downloadUrl = URL.createObjectURL(new Blob([exportCsvView(view.value, filtered.value)], { type: 'text/csv;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = downloadUrl; link.download = 'filtered.csv'; link.click()
    message.value = '已请求浏览器下载，请确认实际保存。'
  } catch {
    revoke(); message.value = '无法启动下载，请重试。'
  }
}
async function downloadExcel() {
  if (!view.value || !hasExportRows.value || exportingExcel.value) return
  const current = exportVersion, snapshot = view.value, matches = filtered.value
  exportingExcel.value = true
  message.value = '正在准备筛选后的 Excel…'
  try {
    if (!excelUrl) {
      const { csvViewToExcel } = await import('@/utils/excelCsv')
      if (current !== exportVersion) return
      const result = await csvViewToExcel(snapshot, matches)
      if (current !== exportVersion) return
      excelUrl = URL.createObjectURL(new Blob([result.buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }))
    }
    const link = document.createElement('a')
    link.href = excelUrl; link.download = 'filtered.xlsx'; link.click()
    message.value = '已请求浏览器下载 Excel，请确认实际保存。'
  } catch (failure) {
    if (current === exportVersion) { revokeExcel(); message.value = failure instanceof Error ? `无法导出 Excel：${failure.message}仍可下载 CSV。` : '无法导出 Excel，仍可下载 CSV。' }
  } finally { if (current === exportVersion) exportingExcel.value = false }
}
async function cancelExcel() {
  revokeExcel(); message.value = '已取消 Excel 导出，筛选结果仍保留。'
  await nextTick(); excelButton.value?.focus()
}
onMounted(() => { window.addEventListener('pagehide', clear); const data = consumeToolTransfer('csv-viewer'); if (data?.kind === 'text' && !input.value) { hasHeader.value=data.hasHeader??true; input.value=data.text; parse(); if(view.value) message.value='已接力 CSV。' } })
onBeforeUnmount(() => { window.removeEventListener('pagehide', clear); clear() })
</script>

<template>
  <ToolPageLayout page-name="csv-viewer" :reference="reference">
    <section class="csv-viewer">
      <p>粘贴或选择 UTF-8 CSV。英文逗号分隔，所有字段按文本处理；最多 100,000 个码元、1,000 条数据、100 列。</p>
      <label for="csv-viewer-file">导入 CSV 文件</label>
      <input id="csv-viewer-file" ref="fileInput" type="file" accept=".csv,text/csv" @change="importFile">
      <label for="csv-viewer-source">CSV 原文</label>
      <textarea id="csv-viewer-source" ref="editor" v-model="input" rows="8" autocomplete="off" spellcheck="false" :aria-invalid="!!error" aria-describedby="csv-viewer-status" />
      <label><input v-model="hasHeader" type="checkbox"> 首行作为表头</label>
      <div class="viewer-actions">
        <button class="primary-action" type="button" :disabled="loading" @click="parse">查看表格</button>
        <button v-if="loading" type="button" @click="cancelRead">取消读取</button>
        <button type="button" @click="clear(); editor?.focus()">清空</button>
      </div>
      <p id="csv-viewer-status" role="status">{{ loading ? '正在读取文件…' : error || message }}</p>
      <template v-if="view">
        <div class="viewer-filters" role="group" aria-label="筛选条件">
          <div><label for="csv-viewer-query">筛选文本</label>
            <input id="csv-viewer-query" v-model="query" type="search" maxlength="1000" autocomplete="off" placeholder="输入要查找的文本">
          </div>
          <div><label for="csv-viewer-column">筛选列</label>
            <select id="csv-viewer-column" v-model="column">
              <option :value="-1">所有列</option>
              <option v-for="(header, index) in view.headers" :key="index" :value="index">第 {{ index + 1 }} 列：{{ header || '空表头' }}</option>
            </select>
          </div>
          <label class="viewer-case"><input v-model="caseSensitive" type="checkbox"> 区分大小写</label>
        </div>
        <p role="status">匹配 {{ filtered.length }} / {{ view.rows.length }} 条，{{ view.headers.length }} 列，第 {{ page }} / {{ pages }} 页。</p>
        <div class="viewer-table" tabindex="0" role="region" aria-label="CSV 筛选结果">
          <table><thead><tr><th v-for="(header, index) in view.headers" :key="index" scope="col">{{ header || '（空）' }}</th></tr></thead>
            <tbody><tr v-for="(row, index) in visible" :key="index"><td v-for="(cell, col) in row" :key="col">{{ cell }}</td></tr></tbody></table>
        </div>
        <p v-if="!filtered.length">没有匹配记录。</p>
        <div class="viewer-toolbar">
          <div class="viewer-actions" role="group" aria-label="结果分页">
            <button type="button" :disabled="page === 1" @click="page--">上一页</button>
            <button type="button" :disabled="page === pages" @click="page++">下一页</button>
          </div>
          <div class="viewer-actions" role="group" aria-label="导出全部匹配记录">
            <button class="primary-action" type="button" :disabled="!hasExportRows || copying" @click="copyTable">{{ copying ? '复制中…' : '复制筛选表格' }}</button>
            <button type="button" @click="download">下载筛选 CSV</button>
            <button ref="excelButton" type="button" :disabled="!hasExportRows || exportingExcel" @click="downloadExcel">下载筛选 Excel</button>
            <button v-if="exportingExcel" type="button" @click="cancelExcel">取消 Excel 导出</button>
          </div>
        </div>
        <template v-if="manualCopy !== undefined">
          <label for="csv-viewer-copy">待手动复制的表格</label>
          <textarea id="csv-viewer-copy" ref="copyEditor" :value="manualCopy" readonly rows="5" />
        </template>
        <p>复制使用 Tab 分隔全部匹配记录，粘贴前将目标单元格设为文本；复杂字段请直接下载 Excel。</p>
        <p v-if="!hasExportRows">当前没有匹配记录且未设置表头，无法生成 Excel 文件。</p>
        <p>下载包含全部匹配记录，保留字段文本和顺序。Excel 直接将字段写为文本，最多 1,000 行（含表头）。CSV 在其他表格软件中打开时，请按文本导入。</p>
      </template>
    </section>
    <TransferActions v-if="hasExportRows && transferText" source="csv-viewer" :data="{kind:'text',text:transferText,hasHeader}" />
  </ToolPageLayout>
</template>

<style scoped>
.csv-viewer { display: grid; grid-template-columns: minmax(0, 1fr); gap: .75rem; min-width: 0; }
.csv-viewer p { margin: 0; color: var(--color-muted); overflow-wrap: anywhere; }
.csv-viewer label { font-weight: 650; }
.csv-viewer textarea, .csv-viewer input[type=search], .csv-viewer select, .csv-viewer input[type=file] { max-width: 100%; min-width: 0; }
.csv-viewer :is(textarea, input[type=search], select, button) { box-sizing: border-box; border: 1px solid var(--color-control-border); border-radius: var(--ui-control-radius); background: var(--color-surface); color: var(--color-text); font: inherit; }
.csv-viewer textarea { padding: 12px; resize: vertical; font-family: ui-monospace, monospace; line-height: 1.6; }
.csv-viewer :is(input[type=search], select, button) { min-height: 44px; padding: 8px 14px; }
.csv-viewer button { cursor: pointer; max-width: 100%; overflow-wrap: anywhere; }
.csv-viewer button:disabled { opacity: .55; }
.viewer-filters { display: grid; grid-template-columns: minmax(0, 1fr); gap: .75rem; padding: 12px; border-radius: var(--ui-control-radius); background: var(--color-field); }
.viewer-filters > div { min-width: 0; display: grid; grid-template-columns: minmax(0, 1fr); gap: 6px; }
.viewer-case { display: flex; align-items: center; min-height: 44px; gap: 6px; }
.viewer-toolbar, .viewer-actions { display: flex; flex-wrap: wrap; gap: .5rem; align-items: center; }
.viewer-toolbar { justify-content: space-between; }
.viewer-table { max-width: 100%; overflow: auto; border: 1px solid var(--color-border); border-radius: var(--ui-control-radius); }
table { border-collapse: collapse; width: max-content; min-width: 100%; }
th, td { border: 1px solid var(--color-border); padding: .5rem; max-width: 24rem; overflow-wrap: anywhere; white-space: pre-wrap; text-align: left; }
th { background: var(--color-field); }
@media (min-width: 768px) { .viewer-filters { grid-template-columns: minmax(0, 3fr) minmax(0, 2fr) auto; align-items: end; } }
</style>
