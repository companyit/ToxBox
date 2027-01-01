<script setup lang="ts">
import TransferActions from '@/components/tools/TransferActions.vue'
import { consumeToolTransfer } from "@/utils/toolTransfer"

import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import DiffTable from '@/components/tools/DiffTable.vue'
import ResultTextStats from '@/components/tools/ResultTextStats.vue'
import { useResultContinuation } from '@/composables/useResultContinuation'
import { diffErrors, type DiffCode, type DiffResult } from '@/utils/textDiff'
import ToolPageLayout from '@/components/layout/ToolPageLayout.vue'
import { cleanupText, cleanupOfficeText, CLEANUP_INPUT_LIMIT, type CleanupOperation, type OfficeCleanupPreset } from '@/utils/textCleanup'

type Operation = CleanupOperation | OfficeCleanupPreset
const operations: { value: Operation; label: string; description: string; example: string }[] = [
  { value: 'office-whitespace', label: '一键清理空白', description: '清理每行首尾空白并删除空行，保留行内空格和原顺序。', example: '  甲  \n \n乙  ' },
  { value: 'office-list', label: '一键整理名单', description: '清理行首尾空白、删除空行、精确去重，保留第一次出现的顺序。', example: '  乙  \n甲\n  乙\n ' },
  { value: 'trim', label: '清理每行首尾空白', description: '按 ECMAScript trim 规则清理每行两端空白，保留行内空格。', example: '  甲 乙  \n\t丙\t' },
  { value: 'remove-empty', label: '删除空白行', description: '只删除去掉空白后为空的行，其余行原样保留。', example: '  甲  \n \n乙\n' },
  { value: 'dedupe', label: '按行去重', description: '按整行精确比较，区分大小写和首尾空白，保留第一次出现及原顺序。', example: '甲\n乙\n甲' },
  { value: 'ascending', label: '按行升序', description: '按固定 UTF-16 字符串顺序升序，空行参与；不是拼音或自然数字排序。', example: 'b\na\n10\n2' },
  { value: 'descending', label: '按行降序', description: '按固定 UTF-16 字符串顺序降序，空行参与；不是拼音或自然数字排序。', example: 'b\na\n10\n2' },
  { value: 'replace', label: '普通文本批量替换', description: '非重叠、区分大小写的普通文本匹配，不支持正则；$&、$1 均按字面文本处理。查找不能为空，替换可以为空。', example: 'aaaa' },
]
const input = ref(''), find = ref(''), replacement = ref(''), operation = ref<Operation>('trim')
const output = ref(''), message = ref(''), error = ref(''), copying = ref(false), composing = ref(false)
const editor = ref<HTMLTextAreaElement>(), resultEditor = ref<HTMLTextAreaElement>()
const currentOperation = computed(() => operations.find(item => item.value === operation.value)!)
let version = 0, disposed = false, downloadUrl = ''
const continuation = useResultContinuation(() => ({ input: input.value }), state => { input.value = state.input; invalidate() })
const { applying, canUndo } = continuation
const hasResult = ref(false)
const comparison = ref<DiffResult>()
const comparing = ref(false)
const comparisonMessage = ref('')
const compareButton = ref<HTMLButtonElement>()
const previewLimit = 100
const changes = computed(() => comparison.value?.rows.filter(row => row.kind !== 'same').slice(0, previewLimit) ?? [])
let compareWorker: Worker | undefined
let compareTimer: ReturnType<typeof setTimeout> | undefined

function stopComparison() {
  compareWorker?.terminate()
  compareWorker = undefined
  clearTimeout(compareTimer)
  compareTimer = undefined
  comparing.value = false
}

function compareResult() {
  if (!hasResult.value || composing.value || comparing.value) return
  comparison.value = undefined
  comparisonMessage.value = '正在对比…'

  function fail(text: string) {
    stopComparison()
    comparisonMessage.value = text
  }

  try {
    const worker = new Worker(new URL('../../workers/textDiff.worker.ts', import.meta.url), { type: 'module' })
    compareWorker = worker
    comparing.value = true
    compareTimer = setTimeout(() => fail('对比超过 10 秒，已停止。'), 10_000)
    worker.onerror = event => {
      event.preventDefault()
      if (compareWorker === worker) fail(diffErrors.failed)
    }
    worker.onmessage = event => {
      if (compareWorker !== worker) return
      const data = event.data
      if (!data.ok) {
        fail(diffErrors[data.code as DiffCode] ?? diffErrors.failed)
        return
      }
      stopComparison()
      comparison.value = data.result
      comparisonMessage.value = '对比完成。'
    }
    worker.postMessage({ before: input.value, after: output.value })
  } catch {
    fail(diffErrors.failed)
  }
}

function cancelComparison() {
  stopComparison()
  comparisonMessage.value = '已取消对比。'
  compareButton.value?.focus()
}

function invalidate() {
  version++
  if (downloadUrl) URL.revokeObjectURL(downloadUrl)
  downloadUrl = ''
  hasResult.value = false
  output.value = ''
  message.value = ''
  error.value = ''
  stopComparison()
  comparison.value = undefined
  comparisonMessage.value = ''
}
watch([input, find, replacement, operation], () => { continuation.edited(); invalidate() }, { flush: 'sync' })
function run() {
  if (composing.value) return
  invalidate()
  const result = operation.value === 'office-list' || operation.value === 'office-whitespace'
    ? cleanupOfficeText(input.value, operation.value)
    : cleanupText(operation.value === 'replace'
    ? { input: input.value, operation: 'replace', find: find.value, replacement: replacement.value }
    : { input: input.value, operation: operation.value })
  if (result.status === 'error') error.value = result.message
  else if (result.status === 'empty') message.value = '暂无内容。'
  else { hasResult.value = true; output.value = result.output; message.value = result.output ? '处理完成。' : '结果为空。' }
}
function runPreset(preset: OfficeCleanupPreset) {
  if (composing.value || copying.value || applying.value) return
  operation.value = preset
  run()
}
function download() {
  if (!hasResult.value || composing.value) return
  try {
    if (!downloadUrl) downloadUrl = URL.createObjectURL(new Blob([output.value], { type: 'text/plain;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = downloadUrl; link.download = 'cleaned-text.txt'; link.click()
    message.value = '已请求下载整理结果，请确认实际保存。'
  } catch { message.value = '无法启动下载，请重试或复制结果。' }
}
function releaseContent() { continuation.clear(); composing.value = false; input.value = ''; find.value = ''; replacement.value = ''; operation.value = 'trim'; invalidate() }
function clear() { if (composing.value) return; releaseContent(); editor.value?.focus() }
function example() {
  if (composing.value) return
  if (input.value || find.value || replacement.value) { message.value = '请先清空现有输入，再填入示例。'; return }
  input.value = currentOperation.value.example
  if (operation.value === 'replace') { find.value = 'aa'; replacement.value = 'b' }
  editor.value?.focus()
}
async function continueResult() {
  if (!hasResult.value || copying.value || composing.value || applying.value) return
  if (output.value.length > CLEANUP_INPUT_LIMIT) { message.value = '结果超过输入上限，原文和结果已保留。'; return }
  if (await continuation.continueWith({ input: output.value })) {
    message.value = '已将结果作为输入，请选择下一次操作。'; editor.value?.focus()
  }
}
async function undoContinuation() {
  if (copying.value || composing.value || applying.value) return
  if (await continuation.undo()) { message.value = '已恢复接力前输入，请重新执行。'; editor.value?.focus() }
}
async function copy() {
  if (!output.value || copying.value || composing.value) return
  const snapshot = output.value, revision = version
  copying.value = true
  try {
    if (!window.isSecureContext || !navigator.clipboard?.writeText) throw new Error()
    await navigator.clipboard.writeText(snapshot)
    if (!disposed && revision === version) message.value = '结果已复制。'
  } catch {
    if (!disposed && revision === version) { message.value = '无法自动复制，请选中结果后手动复制。'; resultEditor.value?.focus(); resultEditor.value?.select() }
  } finally { if (!disposed) copying.value = false }
}
function compositionStart() { composing.value = true; continuation.edited(); invalidate() }
onMounted(() => { window.addEventListener('pagehide', releaseContent); const data = consumeToolTransfer('text-cleanup'); if (data?.kind === 'text' && !input.value) { input.value=data.text; message.value='已接力文本。' } })
onBeforeUnmount(() => { disposed = true; window.removeEventListener('pagehide', releaseContent); releaseContent() })
</script>

<template>
  <ToolPageLayout page-name="text-cleanup">
    <div class="cleanup-tool">
      <p id="cleanup-rules">支持一键组合整理或独立操作，保留原输入。输入最多 100,000、查找与替换各 1,000、结果最多 1,000,000 个 UTF-16 码元，不截断。CRLF、CR 统一为 LF；结尾换行后的空串视为一行。内容仅在当前页面内存中处理，不上传或保存。</p>
      <label for="cleanup-operation">整理操作</label>
      <select id="cleanup-operation" v-model="operation" :disabled="composing" aria-describedby="cleanup-operation-help">
        <option v-for="item in operations" :key="item.value" :value="item.value">{{ item.label }}</option>
      </select>
      <p id="cleanup-operation-help">{{ currentOperation.description }}</p>
      <div class="conversion-pair">
        <div class="conversion-pane">
          <label for="cleanup-input">待整理文本</label>
          <textarea id="cleanup-input" ref="editor" v-model="input" rows="8" autocomplete="off" autocapitalize="off" :spellcheck="false" :aria-invalid="!!error" aria-describedby="cleanup-rules cleanup-status" @compositionstart="compositionStart" @compositionend="composing = false" />
          <template v-if="operation === 'replace'">
            <label for="cleanup-find">查找文本</label>
            <textarea id="cleanup-find" v-model="find" rows="2" autocomplete="off" :spellcheck="false" aria-describedby="cleanup-operation-help cleanup-status" @compositionstart="compositionStart" @compositionend="composing = false" />
            <label for="cleanup-replacement">替换为（可为空）</label>
            <textarea id="cleanup-replacement" v-model="replacement" rows="2" autocomplete="off" :spellcheck="false" aria-describedby="cleanup-operation-help cleanup-status" @compositionstart="compositionStart" @compositionend="composing = false" />
          </template>
          <div class="actions">
            <button class="primary-action" type="button" :disabled="composing" @click="run">处理文本</button>
            <button type="button" :disabled="composing" @click="example">填入示例</button>
            <button type="button" :disabled="composing" @click="clear">清空</button>
            <button v-if="canUndo" type="button" :disabled="composing || copying || applying" @click="undoContinuation">撤销结果接力</button>
          </div>
          <div class="actions" role="group" aria-label="常用一键整理">
            <button type="button" :disabled="!input || composing || copying || applying" @click="runPreset('office-list')">一键整理名单</button>
            <button type="button" :disabled="!input || composing || copying || applying" @click="runPreset('office-whitespace')">一键清理空白</button>
          </div>
          <p id="cleanup-status" role="status" aria-live="polite">{{ error || message }}</p>
        </div>
        <div class="conversion-pane">
          <label for="cleanup-result">整理结果（只读）</label>
          <textarea id="cleanup-result" ref="resultEditor" :value="output" readonly rows="8" :spellcheck="false" aria-describedby="cleanup-status" />
          <ResultTextStats v-if="hasResult" :text="output" />
          <div class="actions">
            <button type="button" :disabled="!output || copying || composing" @click="copy">复制结果</button>
            <button v-if="hasResult" type="button" :disabled="composing" @click="download">下载整理 TXT</button>
            <button type="button" :disabled="!hasResult || copying || composing || applying" @click="continueResult">将结果作为输入</button>
            <button v-if="hasResult" ref="compareButton" type="button" :aria-disabled="comparing"
              @click="compareResult">查看原文与结果差异</button>
            <button v-if="comparing" type="button" @click="cancelComparison">取消对比</button>
          </div>
          <TransferActions v-if="output && !composing" source="text-cleanup" :data="{kind:'text',text:output}" />
          <p v-if="hasResult" role="status">{{ comparisonMessage }}</p>
        </div>
      </div>
      <section v-if="comparison" class="cleanup-diff" aria-labelledby="cleanup-diff-heading">
        <h2 id="cleanup-diff-heading">原文与结果差异</h2>
        <p>新增 {{ comparison.added }} 行 · 删除 {{ comparison.removed }} 行</p>
        <DiffTable v-if="changes.length" :rows="changes" />
        <p v-else>原文与整理结果没有逐行变化。</p>
        <p v-if="comparison.added + comparison.removed > previewLimit">仅显示前 {{ previewLimit }} 条变化。</p>
      </section>
    </div>
  </ToolPageLayout>
</template>

<style scoped>
.cleanup-diff { display: grid; gap: 12px; min-width: 0; }
.cleanup-diff h2 { font-size: 1.25rem; }
.cleanup-tool { display: grid; gap: 12px; min-width: 0; margin-block: 24px; }
p { color: var(--color-muted); overflow-wrap: anywhere; line-height: 1.7; }
label { font-weight: 650; }
textarea, select, button { box-sizing: border-box; max-width: 100%; min-width: 0; border: 1px solid var(--color-border); border-radius: var(--ui-control-radius); background: var(--color-surface); color: var(--color-text); font: inherit; }
textarea { width: 100%; padding: 16px; resize: vertical; font-family: ui-monospace, monospace; line-height: 1.6; }
button, select { min-height: 44px; padding: 8px 16px; }
button { justify-self: start; cursor: pointer; }
button:disabled, select:disabled { opacity: .6; cursor: default; }
.actions { display: flex; flex-wrap: wrap; gap: 12px; }
textarea:focus-visible, button:focus-visible, select:focus-visible { outline: 3px solid var(--color-focus); outline-offset: 3px; }
[role=status] { min-height: 1.7em; }
</style>
