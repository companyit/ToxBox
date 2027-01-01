<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { JSON_INPUT_LIMIT, processJson } from '@/utils/jsonFormatter'
import type { JsonAction, JsonErrorCode, JsonIndent, JsonResult } from '@/types/jsonFormatter'
import { describeLocation, inputLocation } from '@/utils/inputDiagnostic'
import { focusInputLocation } from '@/utils/focusInputLocation'

const props = defineProps<{ exactPreset?: boolean; exampleText?: string }>()
const editor = ref<HTMLTextAreaElement | null>(null)
const outputEditor = ref<HTMLTextAreaElement | null>(null)
const exactModeRadio = ref<HTMLInputElement | null>(null)
const input = ref('')
const indent = ref<JsonIndent>(2)
const preserveNumbers = ref(Boolean(props.exactPreset))
const result = ref<JsonResult | null>(null)
const composing = ref(false)
const pendingCopy = ref<number | null>(null)
const processing = ref(false)
const message = ref('')
const revision = ref(0)
let disposed = false
let downloadUrl = ''
function releaseDownload() { if (downloadUrl) URL.revokeObjectURL(downloadUrl); downloadUrl = '' }
const messages: Record<JsonErrorCode, string> = {
  empty: '请输入 JSON。',
  'input-too-large': '输入超过 100,000 个 UTF-16 码元，原文已保留，请缩短后重试。',
  'too-deep': 'JSON 嵌套超过 100 层，请减少嵌套后重试。',
  'invalid-json': 'JSON 语法错误，请检查引号、逗号或括号。',
  'duplicate-key': '保留数字原文模式检测到重复属性名，请核对后重试。',
  'invalid-unicode': '保留数字原文模式检测到空字符或孤立代理项，请核对后重试。',
  'unsafe-integer': '存在超出安全整数范围的数字，默认模式无法安全转换。精确原文模式可保留数字写法。',
  'non-finite-number': '数字超出 JavaScript 有限数范围，默认模式无法安全转换。精确原文模式可保留数字写法。',
  'output-too-large': '输出超过 1,000,000 个 UTF-16 码元，请缩小内容后重试。',
  unexpected: '处理 JSON 时发生异常，原文已保留，请缩小内容后重试。',
}
const tooLong = computed(() => input.value.length > JSON_INPUT_LIMIT)
const output = computed(() => result.value?.status === 'converted' ? result.value.output : '')
const outputLines = computed(() => output.value ? output.value.split('\n').length : 0)
const error = computed(() => tooLong.value ? messages['input-too-large'] : result.value?.status === 'error' ? messages[result.value.code] : '')
const location = computed(() => result.value?.status === 'error' ? inputLocation(input.value, result.value.detection) : undefined)
const errorStatus = computed(() => location.value ? `${describeLocation(location.value)}：${error.value}` : error.value)
const risk = computed(() => result.value?.status === 'converted' && result.value.negativeZeroNormalized
  ? '默认模式将结果中的负零数值输出为 0。' : '')
const status = computed(() => [errorStatus.value, risk.value, composing.value ? '输入中，完成后可手动处理。' : message.value].filter(Boolean).join(' '))
const offerExactMode = computed(() => result.value?.status === 'error' &&
  (result.value.code === 'unsafe-integer' || result.value.code === 'non-finite-number') && !preserveNumbers.value && !composing.value)
const initial = computed(() => input.value === '' && result.value === null && message.value === '' && indent.value === 2 && preserveNumbers.value === Boolean(props.exactPreset))
function invalidate() {
  releaseDownload()
  revision.value++
  result.value = null
  message.value = ''
}
function onInput(event: Event) {
  invalidate()
  input.value = (event.target as HTMLTextAreaElement).value
}
function onCompositionStart() { invalidate(); composing.value = true }
function onCompositionEnd(event: CompositionEvent) { composing.value = false; onInput(event) }
function changeIndent(event: Event) {
  invalidate()
  indent.value = (event.target as HTMLSelectElement).value === '4' ? 4 : 2
}
function changePrecision(exact: boolean) {
  if (composing.value || preserveNumbers.value === exact) return
  invalidate()
  preserveNumbers.value = exact
}
function switchToExactMode() {
  if (!offerExactMode.value) return
  changePrecision(true)
  exactModeRadio.value?.focus()
}
function locateError() {
  const target = editor.value, point = location.value
  if (!target || !point) return
  const current = revision.value, snapshot = input.value
  focusInputLocation(target, point, () => !disposed && !composing.value && current === revision.value && target.value === snapshot)
}
function execute(action: JsonAction) {
  if (composing.value || processing.value) return
  invalidate()
  processing.value = true
  try {
    result.value = processJson({ input: input.value, action, indent: indent.value, preserveNumbers: preserveNumbers.value, diagnostics: true })
    if (result.value.status === 'validated') {
      message.value = preserveNumbers.value ? '已通过精确原文模式校验。' : 'JSON 语法合法，未检查转换后的数值精度。'
    } else if (result.value.status === 'converted') {
      const operation = action === 'format' ? '已格式化' : '已压缩'
      message.value = preserveNumbers.value ? operation + '，数字原文已保留。' : operation + '（默认原生模式）。'
    }
  } catch { result.value = { status: 'error', code: 'unexpected' } }
  finally { processing.value = false }
}
function fillExample() {
  if (input.value !== '' || composing.value) return
  invalidate()
  input.value = props.exampleText ?? '{"name":"ToolHug","enabled":true,"items":[1,"你好",null]}'
  message.value = '已填入示例，请选择操作。'
  editor.value?.focus()
}
function releaseContent() {
  composing.value = false
  invalidate()
  input.value = ''
  indent.value = 2
  preserveNumbers.value = Boolean(props.exactPreset)
}
function clear() {
  if (composing.value) return
  releaseContent()
  editor.value?.focus()
}
async function copyResult() {
  if (!output.value || pendingCopy.value !== null || composing.value) return
  const snapshot = output.value
  const copiedRevision = revision.value
  pendingCopy.value = copiedRevision
  message.value = '正在复制…'
  try {
    if (!window.isSecureContext || !navigator.clipboard?.writeText) throw new Error('Clipboard unavailable')
    await navigator.clipboard.writeText(snapshot)
    if (!disposed && copiedRevision === revision.value) message.value = '结果已复制。'
  } catch {
    if (!disposed && copiedRevision === revision.value) {
      outputEditor.value?.focus()
      outputEditor.value?.select()
      message.value = '无法自动复制，请选中结果后手动复制。'
    }
  } finally { if (!disposed) pendingCopy.value = null }
}
function downloadResult() {
  if (!output.value || composing.value) return
  const link = document.createElement('a')
  try {
    downloadUrl ||= URL.createObjectURL(new Blob([output.value], { type: 'application/json;charset=utf-8' }))
    link.href = downloadUrl; link.download = 'formatted.json'; link.hidden = true
    document.body.append(link); link.click()
    message.value = '已请求浏览器下载，请确认实际保存。'
  } catch {
    releaseDownload()
    message.value = '无法启动下载，请重试或复制结果后保存。'
  } finally { link.remove() }
}
function onPageShow(event: PageTransitionEvent) {
  if (event.persisted) releaseContent()
}
onMounted(() => {
  window.addEventListener('pagehide', invalidate)
  window.addEventListener('pageshow', onPageShow)
})
onBeforeUnmount(() => {
  window.removeEventListener('pagehide', invalidate)
  window.removeEventListener('pageshow', onPageShow)
  disposed = true
  releaseDownload()
  revision.value++
})
</script>

<template>
  <div class="json-tool">
    <div id="json-rules" class="rules">
      <p>JSON 语法校验支持对象、数组、字符串、数字、布尔值和 null；校验成功不代表转换可以安全执行。</p>
      <p>最多 100,000 个 UTF-16 码元、100 层嵌套，输出最多 1,000,000 个码元。仅在当前浏览器内存中处理，不上传或保存；刷新或收起工具后清空。</p>
      <fieldset class="precision-options" :disabled="composing" aria-describedby="json-mode-help">
        <legend>处理模式</legend>
        <label class="precision-option"><input id="json-mode-native" type="radio" name="json-mode" :checked="!preserveNumbers" @change="changePrecision(false)"> 默认原生模式</label>
        <label class="precision-option"><input id="json-mode-exact" ref="exactModeRadio" type="radio" name="json-mode" :checked="preserveNumbers" @change="changePrecision(true)"> 精确原文模式</label>
        <p id="json-mode-help" v-if="preserveNumbers">保留数字写法和对象键顺序。拒绝重复键、空字符和孤立代理项。</p>
        <p id="json-mode-help" v-else>按 JavaScript 数值语义处理。数字可能舍入、下溢或改变写法，重复键保留最后一个值。</p>
      </fieldset>
      <details class="mode-details">
        <summary>查看模式差异</summary>
        <p>默认原生模式可能将 1.2300 写成 1.23、将 1.20e+03 写成 1200；转换拒绝不安全整数和非有限数。原生模式可接受某些精确模式拒绝的转义字符。</p>
        <p>精确原文模式保留大整数、小数尾零、指数和负零的写法。字符串的转义写法和空白可能改变，其他程序读取时仍可能改变精度。</p>
      </details>
    </div>
    <div class="workspace">
    <div class="editor-pane">
    <div class="editor-heading">
      <label for="json-input">输入或粘贴 JSON</label>
      <span>{{ input.length.toLocaleString('zh-CN') }} / {{ JSON_INPUT_LIMIT.toLocaleString('zh-CN') }} UTF-16 码元</span>
    </div>
    <textarea id="json-input" ref="editor" :value="input" rows="12" aria-describedby="json-rules json-status" :aria-invalid="error ? 'true' : undefined" autocomplete="off" autocapitalize="off" :spellcheck="false" placeholder='例如：{"name":"ToolHug"}' @input="onInput" @compositionstart="onCompositionStart" @compositionend="onCompositionEnd" />
    <div class="actions">
      <label for="json-indent">缩进</label>
      <select id="json-indent" :value="indent" :disabled="composing" @change="changeIndent"><option value="2">2 空格</option><option value="4">4 空格</option></select>
      <button type="button" :disabled="composing || processing || tooLong" @click="execute('validate')">校验语法</button>
      <button type="button" :disabled="composing || processing || tooLong" class="action-primary" @click="execute('format')">格式化</button>
      <button type="button" :disabled="composing || processing || tooLong" @click="execute('minify')">压缩</button>
      <button type="button" :disabled="input !== '' || composing" class="action-quiet" @click="fillExample">填入示例</button>
      <button type="button" :disabled="initial || composing" class="action-quiet" @click="clear">清空</button>
    </div>
    <p id="json-status" class="status" role="status" aria-live="polite" aria-atomic="true">{{ status }}</p>
    <button v-if="location && !composing" type="button" aria-describedby="json-status" @click="locateError">定位到输入</button>
    <button v-if="offerExactMode" type="button" aria-describedby="json-status" @click="switchToExactMode">切换至精确原文模式</button>
    </div>
    <div class="output-pane">
    <div class="editor-heading"><label for="json-output">处理结果（只读）</label><span v-if="output" id="json-result-size">{{ output.length.toLocaleString('zh-CN') }} 个 UTF-16 码元 · {{ outputLines.toLocaleString('zh-CN') }} 行</span></div>
    <textarea id="json-output" ref="outputEditor" :value="output" rows="12" readonly aria-describedby="json-rules json-status" :spellcheck="false" autocomplete="off" />
    <div class="actions"><button type="button" :disabled="!output || pendingCopy !== null || composing" :aria-describedby="risk ? 'json-status' : undefined" @click="copyResult">{{ pendingCopy === revision ? '复制中…' : '复制结果' }}</button><button v-if="output" type="button" :disabled="composing" @click="downloadResult">下载 JSON</button></div>
    </div>
    </div>
  </div>
</template>

<style scoped>
.json-tool { margin-top: var(--space-5); min-width: 0; }
.rules { color: var(--color-muted); font-size: 0.875rem; margin-bottom: var(--space-5); }
.rules p + p { margin-top: var(--space-3); }
.precision-options { min-inline-size: 0; margin: var(--space-3) 0 0; padding: 0; border: 0; }
.precision-options legend { font-weight: 650; color: var(--color-text); }
.precision-option { display: inline-flex; align-items: center; gap: 8px; min-height: 44px; margin-inline-end: var(--space-3); color: var(--color-text); cursor: pointer; }
.precision-option input { accent-color: var(--color-accent); }
.precision-option input:focus-visible, .mode-details summary:focus-visible { outline: 3px solid var(--color-focus); outline-offset: 3px; }
.mode-details { margin-top: var(--space-2); color: var(--color-accent); }
.mode-details p { color: var(--color-muted); }
@media (min-width: 960px) {
  .rules { display: grid; grid-template-columns: 1fr 1fr; column-gap: 32px; align-content: start; }
  .precision-options { grid-column: 2; grid-row: 1 / 4; margin: 0; padding-left: 24px; border-left: 1px solid var(--color-border); }
  .precision-options legend { padding: 0; }
  .mode-details { grid-column: 1; }
}
.mode-details summary { display: list-item; min-height: 44px; align-content: center; cursor: pointer; }
.editor-heading { display: flex; flex-wrap: wrap; justify-content: space-between; gap: var(--space-2); margin-bottom: var(--space-3); }
.editor-heading span { color: var(--color-muted); font-size: 0.875rem; }
label { font-weight: 650; }
textarea { display: block; width: 100%; max-width: 100%; min-width: 0; padding: var(--space-4); resize: vertical; border: 1px solid var(--color-border); border-radius: var(--radius-small); background: var(--color-surface); color: var(--color-text); font: inherit; overflow-wrap: anywhere; }
#json-output { margin-top: var(--space-3); }
.actions { display: flex; align-items: center; flex-wrap: wrap; gap: var(--space-3); margin-top: var(--space-4); }
button, select { min-height: 44px; max-width: 100%; padding: var(--space-2) var(--space-4); border: 1px solid var(--color-border); border-radius: var(--radius-small); background: var(--color-surface); color: var(--color-accent); font: inherit; }
button { cursor: pointer; font-weight: 600; }
button:disabled, select:disabled { color: var(--color-muted); cursor: default; opacity: 0.65; }
textarea:focus-visible, button:focus-visible, select:focus-visible { outline: 3px solid var(--color-focus); outline-offset: 4px; }
.status { min-height: 1.7em; margin-block: var(--space-3); color: var(--color-muted); overflow-wrap: anywhere; }

.workspace { display: grid; grid-template-columns: minmax(0, 1fr); gap: 24px; align-items: start; }
.editor-pane, .output-pane { min-width: 0; padding: 16px; border: 1px solid var(--color-border); border-radius: var(--ui-panel-radius); background: var(--color-surface); }
textarea { font-size: 16px; line-height: 1.7; border-radius: var(--ui-control-radius); }
button, select { border-radius: var(--ui-control-radius); }
button:not(:disabled):hover { border-color: var(--color-accent); background: var(--color-accent-soft); }
button.action-primary { background: var(--color-accent); color: var(--color-on-accent); border-color: var(--color-accent); }
button.action-primary:not(:disabled):hover { background: var(--color-accent); box-shadow: inset 0 0 0 2px color-mix(in srgb, var(--color-on-accent) 32%, transparent); }
button.action-primary:disabled { background: var(--color-surface); color: var(--color-muted); border-color: var(--color-border); }
button.action-quiet { background: transparent; }
@media (min-width: 640px) { .editor-pane, .output-pane { padding: 24px; } }
@media (min-width: 1200px) { .workspace { grid-template-columns: repeat(2, minmax(0, 1fr)); } textarea { height: 384px; } }
textarea { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }
#json-output { margin-top: 0; }
.output-pane > .editor-heading { min-height: 27px; }

/* 原生select保持语义与事件，统一实际控件盒子并保留下拉指示。 */
select {
  box-sizing: border-box;
  min-height: 44px;
  height: auto;
  -webkit-appearance: none;
  appearance: none;
  line-height: 1.5;
  padding-inline-end: 2.5rem;
  background-image:
    linear-gradient(45deg, transparent 50%, currentColor 50%),
    linear-gradient(135deg, currentColor 50%, transparent 50%);
  background-position:
    calc(100% - 18px) 50%, calc(100% - 13px) 50%;
  background-size: 5px 5px;
  background-repeat: no-repeat;
}

/* B3-1：仅缩短窄屏编辑与操作路径，桌面工作台及原生select保护保持原样。 */
@media (width < 1200px) {
  textarea { height: clamp(14rem, 36vw, 18rem); min-height: 12rem; }
}
@media (width < 640px) {
  .workspace { gap: var(--space-4); }
  .actions { gap: var(--space-2); }
  .rules p + p { margin-top: var(--space-2); }
  .rules { margin-bottom: var(--space-4); }
}

/* B3-2B：仅手机输入动作紧凑Flex及原status错误层级，保留原生select修复。 */
@media (width < 640px) {
  .editor-pane > .actions > button {
    padding-inline: var(--space-2);
    min-width: 44px;
    flex: 0 0 auto;
  }
  .editor-pane > .actions > label,
  .editor-pane > .actions > select { flex: 0 0 auto; }
  .editor-pane > .actions > button:last-child { flex-grow: 1; }
  .editor-pane > textarea[aria-invalid="true"] ~ .status {
    color: var(--color-text);
    font-weight: 650;
    border-inline-start: 3px solid var(--color-accent);
    background: var(--color-accent-soft);
    padding: var(--space-2) var(--space-3);
    margin-block-start: var(--space-2);
    min-width: 0;
    overflow-wrap: anywhere;
  }
}
</style>
