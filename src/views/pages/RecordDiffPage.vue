<script setup lang="ts">
import { consumeToolTransfer } from "@/utils/toolTransfer"

import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, shallowReactive, shallowRef, watch } from 'vue'
import ToolPageLayout from '@/components/layout/ToolPageLayout.vue'
import { TABLE_INPUT_LIMIT } from '@/utils/csvJson'
import { fileReadStatus } from '@/utils/fileReadStatus'
import { decodeStrictUtf8 } from '@/utils/utf8'
import {
  RECORD_DIFF_PAGE, RecordDiffFailure, recordDiffErrors, recordDiffLabels, recordDiffReport,
  type RecordDiffError, type RecordDiffFilter, type RecordDiffReply, type RecordDiffRequest, type RecordDiffResult,
} from '@/utils/recordDiff'

const format = ref<RecordDiffRequest['format']>('csv')
const field = ref('')
const candidateFields = shallowRef<string[]>([])
const selectedField = ref<number | ''>('')
const sides = ['before', 'after'] as const
type Side = typeof sides[number]
const sideLabels = { before: '原记录', after: '新记录' }
const fileByteLimit = 400_000
const drafts = reactive({ before: '', after: '' })
const fileMessages = reactive({ before: '', after: '' })
const reads = shallowReactive<Partial<Record<Side, { reader: FileReader; timer: ReturnType<typeof setTimeout> }>>>({})
const reading = computed(() => sides.some(side => reads[side]))
const inputs: Partial<Record<Side, HTMLInputElement>> = {}
const pickers: Partial<Record<Side, HTMLButtonElement>> = {}
const cancelButtons: Partial<Record<Side, HTMLButtonElement | null>> = {}
const beforeEditor = ref<HTMLTextAreaElement>()
const runButton = ref<HTMLButtonElement>()
const fieldsButton = ref<HTMLButtonElement>()
const reportEditor = ref<HTMLTextAreaElement>()
const result = shallowRef<RecordDiffResult>()
const error = ref<RecordDiffError>()
const feedback = ref('')
const report = ref('')
const activeTask = ref<RecordDiffRequest['action']>()
const composing = ref(false)
const copying = ref(false)
const filter = ref<RecordDiffFilter>('all')
const page = ref(1)
const feedbackError = computed(() => {
  const issue = error.value
  if (!issue) return ''
  const side = issue.side === 'before' ? '原记录。' : issue.side === 'after' ? '新记录。' : ''
  const position = issue.record !== undefined ? `第 ${issue.record} 条数据。`
    : issue.line !== undefined ? `第 ${issue.line} 行${issue.column === undefined ? '' : `第 ${issue.column} 列`}。` : ''
  return side + position + recordDiffErrors[issue.code]
})
const filtered = computed(() => {
  const changes = result.value?.changes ?? []
  const category = filter.value
  return category === 'all' ? changes : changes.filter(change => change.kind === category)
})
const pages = computed(() => Math.max(1, Math.ceil(filtered.value.length / RECORD_DIFF_PAGE)))
const visible = computed(() => filtered.value.slice((page.value - 1) * RECORD_DIFF_PAGE, page.value * RECORD_DIFF_PAGE))
let version = 0
let worker: Worker | undefined
let timer: ReturnType<typeof setTimeout> | undefined

function stop() {
  version++
  worker?.terminate()
  worker = undefined
  clearTimeout(timer)
  timer = undefined
  activeTask.value = undefined
}

function invalidate() {
  stop()
  result.value = undefined
  error.value = undefined
  feedback.value = ''
  report.value = ''
  page.value = 1
}
function clearCandidates() {
  selectedField.value = ''
  candidateFields.value = []
}

function invalidateDraft() {
  clearCandidates()
  invalidate()
}
watch(drafts, invalidateDraft, { flush: 'sync' })
watch(format, () => {
  for (const side of sides) resetFile(side, true)
  invalidateDraft()
}, { flush: 'sync' })
watch([field, selectedField], invalidate, { flush: 'sync' })
watch(filter, () => {
  version++
  page.value = 1
  feedback.value = ''
  report.value = ''
}, { flush: 'sync' })

function start(action: RecordDiffRequest['action']) {
  if (activeTask.value || reading.value || composing.value) return
  const discovering = action === 'fields'
  if (discovering) clearCandidates()
  invalidate()
  filter.value = 'all'
  const current = version
  const taskName = discovering ? '字段识别' : '对比'
  activeTask.value = action
  feedback.value = discovering ? '正在识别共同字段…' : '正在本地对比…'
  function fail(issue: RecordDiffError) {
    if (current !== version) return
    stop()
    feedback.value = ''
    error.value = issue
  }
  try {
    worker = new Worker(new URL('../../workers/recordDiff.worker.ts', import.meta.url), { type: 'module' })
    timer = setTimeout(() => {
      if (current !== version) return
      stop()
      feedback.value = `${taskName}超过 10 秒，已停止。请缩小范围后重试。`
    }, 10_000)
    worker.onerror = () => fail({ code: 'failed' })
    worker.onmessage = (event: MessageEvent<RecordDiffReply>) => {
      if (current !== version) return
      const reply = event.data
      if (!reply.ok) {
        fail(reply.error)
        return
      }
      stop()
      if ('fields' in reply) {
        candidateFields.value = reply.fields
        feedback.value = reply.fields.length ? `找到 ${reply.fields.length} 个共同字段。` : '没有可选择的共同字段，可继续手动输入。'
      } else {
        result.value = reply.result
        feedback.value = '对比完成。'
      }
    }
    const draft = { format: format.value, ...drafts }
    const matchField = selectedField.value === '' ? field.value : candidateFields.value[selectedField.value]!
    const request: RecordDiffRequest = action === 'fields' ? { action, ...draft } : { action, ...draft, field: matchField }
    worker.postMessage(request)
  } catch {
    fail({ code: 'failed' })
  }
}

function stopRead(side: Side, restoreFocus = false) {
  const read = reads[side]
  if (!read) return
  delete reads[side]
  clearTimeout(read.timer)
  if (read.reader.readyState === FileReader.LOADING) read.reader.abort()
  const button = cancelButtons[side]
  if (restoreFocus && button && button.ownerDocument.activeElement === button) pickers[side]?.focus()
}

function resetFile(side: Side, restoreFocus = false) {
  stopRead(side, restoreFocus)
  fileMessages[side] = ''
}

function chooseFile(event: Event, side: Side) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file || activeTask.value || composing.value) return
  resetFile(side, true)
  const extension = '.' + format.value
  if (!file.name.toLowerCase().endsWith(extension)) {
    fileMessages[side] = `请选择 ${extension} 文件。` + fileReadStatus.retained
    return
  }
  if (file.size > fileByteLimit) {
    fileMessages[side] = '每份文件最多 400,000 字节。' + fileReadStatus.retained
    return
  }

  const reader = new FileReader()
  function finish(message: string) {
    if (reads[side]?.reader !== reader) return
    stopRead(side, true)
    fileMessages[side] = message
  }
  reads[side] = { reader, timer: setTimeout(() => finish(fileReadStatus.timeout), 10_000) }
  fileMessages[side] = fileReadStatus.reading
  reader.onerror = () => finish(fileReadStatus.failed)
  reader.onload = () => {
    if (reads[side]?.reader !== reader) return
    let text: string
    try {
      text = decodeStrictUtf8(new Uint8Array(reader.result as ArrayBuffer))
    } catch {
      finish('文件不是有效的 UTF-8，请先另存为 UTF-8 后重试。' + fileReadStatus.retained)
      return
    }
    if (text.length > TABLE_INPUT_LIMIT) {
      finish('解码后超过 100,000 个 UTF-16 码元。' + fileReadStatus.retained)
      return
    }
    if (drafts[side] === text) invalidateDraft()
    else drafts[side] = text
    finish('文件已载入，可编辑后识别共同字段或开始对比。')
  }
  try {
    reader.readAsArrayBuffer(file)
  } catch {
    finish(fileReadStatus.failed)
  }
}

function cancelRead(side: Side) {
  stopRead(side, true)
  fileMessages[side] = fileReadStatus.canceled
}

function cancel() {
  const discovering = activeTask.value === 'fields'
  invalidate()
  feedback.value = discovering ? '已取消字段识别，输入已保留。' : '已取消对比，输入已保留。'
  void nextTick(() => (discovering ? fieldsButton : runButton).value?.focus())
}

function release() {
  for (const side of sides) resetFile(side)
  clearCandidates()
  drafts.before = ''
  drafts.after = ''
  field.value = ''
  format.value = 'csv'
  filter.value = 'all'
  composing.value = false
  invalidate()
}
function clear() {
  release()
  beforeEditor.value?.focus()
}

async function copy() {
  if (!result.value || copying.value) return
  const current = version
  report.value = ''
  let text: string
  try {
    text = recordDiffReport(filtered.value)
  } catch (issue) {
    feedback.value = recordDiffErrors[issue instanceof RecordDiffFailure ? issue.detail.code : 'failed']
    return
  }
  copying.value = true
  try {
    await navigator.clipboard.writeText(text)
    if (current === version) feedback.value = '报告已复制。'
  } catch {
    if (current !== version) return
    feedback.value = '无法自动复制，请手动复制完整报告。'
    report.value = text
    await nextTick()
    if (current === version) {
      reportEditor.value?.focus()
      reportEditor.value?.select()
    }
  } finally {
    copying.value = false
  }
}
function fillExample() {
  if (drafts.before || drafts.after || field.value) { feedback.value='当前输入已保留，请清空后试用示例。'; return }
  drafts.before = format.value === 'csv' ? 'id,name\n001,小明' : '[{"id":"001","name":"小明"}]'
  drafts.after = format.value === 'csv' ? 'id,name\n001,小华' : '[{"id":"001","name":"小华"}]'
  field.value='id'
}
onMounted(() => { window.addEventListener('pagehide', release); const data = consumeToolTransfer('record-diff'); if (data?.kind === 'text' && !drafts.before) { drafts.before=data.text; feedback.value='已接力旧记录，请确认首行为表头，输入新记录并核对主键。' } })
onBeforeUnmount(() => {
  window.removeEventListener('pagehide', release)
  release()
})
</script>

<template>
  <ToolPageLayout page-name="record-diff">
    <div class="record-diff">
      <form class="record-form" @submit.prevent="start('compare')"
        @compositionstart="composing = true; invalidate()" @compositionend="composing = false">
        <div class="record-options">
          <div class="record-field">
            <label for="record-format">输入格式</label>
            <select id="record-format" v-model="format" :disabled="composing">
              <option value="csv">CSV（首行是表头）</option>
              <option value="json">JSON 对象数组</option>
            </select>
          </div>
          <div class="record-field">
            <label for="record-key">匹配字段名</label>
            <input id="record-key" v-model="field" placeholder="例如 编号 或 id" autocomplete="off" spellcheck="false"
              :disabled="selectedField !== ''" :aria-invalid="error?.code === 'missing-field'" aria-describedby="record-help record-error">
          </div>
        </div>
        <p id="record-help">两侧使用同一格式和字段。每侧最多 1,000 条记录、100,000 个 UTF-16 码元。内容在本地处理。</p>
        <div class="record-editors">
          <div v-for="side in sides" :key="side" class="record-field">
            <input :id="'record-file-' + side" :ref="element => { if (element) inputs[side] = element as HTMLInputElement }"
              type="file" hidden tabindex="-1" :accept="'.' + format"
              :aria-label="sideLabels[side] + '文件'" @change="chooseFile($event, side)">
            <div class="file-read-actions">
              <button :ref="element => { if (element) pickers[side] = element as HTMLButtonElement }"
                type="button" :disabled="!!activeTask || composing"
                :aria-describedby="'record-file-limits record-file-status-' + side" @click="inputs[side]?.click()">
                {{ side === 'before' ? '导入原文件' : '导入新文件' }}
              </button>
              <button v-if="reads[side]" :ref="element => { cancelButtons[side] = element as HTMLButtonElement | null }"
                type="button" @click="cancelRead(side)">{{ side === 'before' ? '取消原文件读取' : '取消新文件读取' }}</button>
            </div>
            <p :id="'record-file-status-' + side" class="record-file-status" role="status">{{ fileMessages[side] }}</p>
            <label :for="'record-' + side">{{ sideLabels[side] }}</label>
            <textarea :id="'record-' + side" :ref="element => { if (side === 'before') beforeEditor = element as HTMLTextAreaElement }"
              v-model="drafts[side]" rows="8" spellcheck="false" autocomplete="off"
              :aria-invalid="error?.side === side" aria-describedby="record-error"
              @input="resetFile(side)" @compositionstart="resetFile(side)" />
          </div>
        </div>
        <p id="record-file-limits" class="file-read-limits">支持 UTF-8 {{ '.' + format }}，每份最多 400,000 字节，解码后最多 100,000 个 UTF-16 码元。</p>
        <div class="record-field-choice">
          <button ref="fieldsButton" type="button" :aria-disabled="!!activeTask || reading || composing" @click="start('fields')">识别共同字段</button>
          <div v-if="candidateFields.length" class="record-field">
            <label for="record-candidate">共同字段</label>
            <select id="record-candidate" v-model="selectedField" :disabled="composing" aria-describedby="record-feedback">
              <option value="">使用手动输入</option>
              <option v-for="(name, index) in candidateFields" :key="name" :value="index">{{ JSON.stringify(name) }}</option>
            </select>
          </div>
        </div>
        <div class="record-actions">
          <button ref="runButton" class="primary" type="submit" :disabled="!!activeTask || reading || composing">开始对比</button>
          <button v-if="activeTask" type="button" @click="cancel">{{ activeTask === 'fields' ? '取消字段识别' : '取消对比' }}</button>
          <button type="button" :disabled="composing || reading || !!activeTask" @click="fillExample">填入示例</button><button type="button" :disabled="composing" @click="clear">清空</button>
        </div>
        <p id="record-error" role="alert">{{ feedbackError }}</p>
      </form>
      <p id="record-feedback" role="status">{{ feedback }}</p>
      <section v-if="result" class="record-results" aria-labelledby="record-results-title">
        <h2 id="record-results-title">对比结果</h2>
        <p class="record-summary">新增 {{ result.counts.added }} 条 · 删除 {{ result.counts.removed }} 条 · 修改 {{ result.counts.modified }} 条 · 未变化 {{ result.counts.unchanged }} 条</p>
        <div class="record-actions">
          <label for="record-filter">查看记录</label>
          <select id="record-filter" v-model="filter">
            <option value="all">全部变化</option>
            <option value="added">新增</option>
            <option value="removed">删除</option>
            <option value="modified">修改</option>
          </select>
          <button type="button" :disabled="copying || !filtered.length" @click="copy">复制完整报告</button>
        </div>
        <p v-if="!filtered.length">当前没有符合筛选条件的变化。</p>
        <ol v-else class="record-list">
          <li v-for="(change, index) in visible" :key="index" class="record-item">
            <h3>{{ recordDiffLabels[change.kind] }} · 匹配值 <code>{{ change.key }}</code></h3>
            <template v-if="change.kind === 'modified'">
              <div v-for="item in change.fields" :key="item.name" class="record-change">
                <h4>字段 <code>{{ item.name || '（空字段名）' }}</code></h4>
                <dl>
                  <div><dt>原值</dt><dd>{{ item.before ?? '（不存在）' }}</dd></div>
                  <div><dt>新值</dt><dd>{{ item.after ?? '（不存在）' }}</dd></div>
                </dl>
              </div>
            </template>
            <pre v-else>{{ change.value }}</pre>
          </li>
        </ol>
        <nav v-if="filtered.length" class="record-actions" aria-label="记录对比分页">
          <button type="button" :disabled="page === 1" @click="page--">上一页</button>
          <p role="status">第 {{ page }} / {{ pages }} 页，共 {{ filtered.length }} 条</p>
          <button type="button" :disabled="page === pages" @click="page++">下一页</button>
        </nav>
        <div v-if="report" class="record-field">
          <label for="record-report">完整报告（只读）</label>
          <textarea id="record-report" ref="reportEditor" :value="report" rows="8" readonly />
        </div>
      </section>
    </div>
  </ToolPageLayout>
</template>

<style scoped>
.record-diff, .record-form, .record-results, .record-field, .record-list, .record-item { display: grid; gap: 12px; min-width: 0; }
.record-options, .record-editors, dl { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr)); gap: 12px; }
.record-actions { display: flex; flex-wrap: wrap; gap: 8px 12px; align-items: center; }
.record-field-choice { display: flex; align-items: end; flex-wrap: wrap; gap: 8px 12px; min-width: 0; }
.record-field-choice .record-field { flex: 1 1 14rem; }
label, dt { font-weight: 650; }
input, textarea, select, button { border: 1px solid var(--color-control-border); color: var(--color-text); background: var(--color-surface); border-radius: var(--ui-control-radius); font: inherit; }
input, textarea, select { min-width: 0; }
input, textarea { width: 100%; }
input, select, button { min-height: 44px; padding: 8px 12px; max-width: 100%; }
textarea { padding: 12px; resize: vertical; font-family: ui-monospace, monospace; }
button:not(:disabled, [aria-disabled="true"]) { cursor: pointer; }
button:disabled, button[aria-disabled="true"] { opacity: .6; }
.primary { background: var(--color-accent); border-color: var(--color-accent); color: var(--color-on-accent); }
:is(input, textarea, select, button):focus-visible { outline: 3px solid var(--color-focus); outline-offset: 3px; }
#record-help { color: var(--color-muted); font-size: .875rem; }
#record-error:empty, #record-feedback:empty, .record-file-status:empty {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}
.record-file-status { margin: 0; }
.record-list { list-style: none; margin: 0; padding: 0; }
.record-item { border: 1px solid var(--color-border); border-radius: var(--ui-control-radius); padding: 12px; }
.record-item h3, .record-change h4 { font-size: 1rem; }
.record-change { border-top: 1px solid var(--color-border); padding-top: 8px; }
dl { margin: 8px 0 0; }
dd { margin: 0; }
pre, dd, code { margin: 0; white-space: pre-wrap; overflow-wrap: anywhere; }
</style>
