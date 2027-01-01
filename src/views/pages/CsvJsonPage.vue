<script setup lang="ts">
import { getToolPreset, type PresetPageName } from '@/data/toolPresets'
import TransferActions from '@/components/tools/TransferActions.vue'
import { reference } from '@/data/toolReferences/csvJson'
import { consumeToolTransfer } from "@/utils/toolTransfer"

import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useResultContinuation } from '@/composables/useResultContinuation'
import ToolPageLayout from '@/components/layout/ToolPageLayout.vue'
import { TABLE_INPUT_LIMIT, convertTable, tableErrors, type CsvOutput, type TableDirection, type TableError, type TablePreview } from '@/utils/csvJson'
import { jsonTableNotices, type JsonTableNotice } from '@/utils/jsonTable'
import { describeLocation, inputLocation, type DetectionKind, type InputLocation } from '@/utils/inputDiagnostic'
import { focusInputLocation } from '@/utils/focusInputLocation'

const props = defineProps<{ presetName?: PresetPageName }>()
const preset = getToolPreset(props.presetName)
const nested = props.presetName === 'nested-json-to-csv'
const leading = props.presetName === 'csv-to-json-leading-zeros'
const direction = ref<TableDirection>(nested ? 'json-to-csv' : 'csv-to-json'), input = ref(''), output = ref('')
const hasResult = ref(false)
const preview = ref<TablePreview>()
const downloadName = computed(() => direction.value === 'csv-to-json' ? 'converted.json' : 'converted.csv')
let downloadUrl = ''
function releaseDownload() { if (downloadUrl) URL.revokeObjectURL(downloadUrl); downloadUrl = '' }
const message = ref(''), error = ref(''), dimensions = ref(''), composing = ref(false), copying = ref(false)
const jsonMode = ref<'compatible' | 'strict'>(nested ? 'strict' : 'compatible'), recordPath = ref(''), notices = ref<JsonTableNotice[]>([]), format = ref(''), errorCode = ref<TableError | ''>('')
const csvOutput = ref<CsvOutput>(leading ? 'objects' : 'matrix')
const recordScope = ref<'root' | 'each'>('root'), flattenObjects = ref(nested)
const jsonExamples = {
  nested: { label: '嵌套对象：展开部门与城市', input: getToolPreset('nested-json-to-csv')!.sample, path: '' },
  objects: { label: '对象数组：自动表头与不同字段', input: JSON.stringify([{ id: '001', name: '甲', active: true, tags: ['A', 'B'], profile: { city: '上海' }, note: null }, { id: '002', name: '乙', score: 98.5 }], null, 2), path: '' },
  object: { label: '单个对象：嵌套信息保留', input: JSON.stringify({ name: '甲', active: true, address: { city: '上海' }, tags: ['A', 'B'], note: null }, null, 2), path: '' },
  matrix: { label: '二维数组：混合类型与大整数', input: '[[9007199254740993, true, null], ["001", {"city":"上海"}]]', path: '' },
  values: { label: '混合数组：value 单列保留', input: '["001", 9007199254740993, true, null, {"name":"甲"}, [1,2]]', path: '' },
  wrapped: { label: '接口对象数组：逐条提取 data 并展开', input: JSON.stringify(Array.from({ length: 2 }, () => ({ code: 200, message: '操作成功', data: { id: 1001, name: '示例名称', isActive: true, score: 95.5, tags: ['标签一', '标签二', '标签三'], profile: { email: 'example@domain.com', phone: '13800138000' }, createdAt: '2026-11-14T08:00:00Z' } })), null, 2), path: '/data' },
  response: { label: '接口返回：选择 /data/items', input: JSON.stringify({ code: 0, data: { items: [{ id: '001', name: '甲' }, { id: '002', name: '乙', active: false }] } }, null, 2), path: '/data/items' },
}
const exampleKind = ref<keyof typeof jsonExamples>(nested ? 'nested' : 'objects')
const editor = ref<HTMLTextAreaElement>(), resultEditor = ref<HTMLTextAreaElement>()
const rules = computed(() => direction.value === 'csv-to-json'
  ? '字段按字符串读取，不推断类型。英文逗号分隔，引号内可含逗号或换行，双引号用两个双引号表示。闭引号后仅允许逗号、换行或结束，不自动去除字段空白或修复非法 CSV。' + (csvOutput.value === 'objects' ? '首行作字段名，不能空白或重复，字段顺序不作保证。' : '首行是普通数据。')
  : '支持对象、数组和基本值。对象按字段首次出现顺序合并表头，缺失字段和 JSON 短行补空。普通或混合数组使用 value 单列。数字写法作为单元格文本保留，CSV 不携带原始 JSON 类型。所有字段加双引号，记录用 LF 分隔。')
const showFidelity = computed(() => direction.value === 'json-to-csv' && hasResult.value && output.value !== '')
const location = ref<InputLocation>()
const detectionMessages: Record<DetectionKind, string> = {
  'csv-width': '在此记录结束时检测到列数不一致，请检查此记录的字段数量或分隔符。',
  'csv-unclosed-quote': 'CSV 引号格式无效，到输入末尾仍有引号未闭合。请向前检查引号是否配对。',
  'csv-after-quote': 'CSV 引号格式无效，闭引号后出现非法字符。请检查双引号转义及闭引号后的逗号或换行。',
  'csv-in-field-quote': 'CSV 引号格式无效，未用引号包围的字段中出现引号。请检查字段边界和双引号转义。',
}
let version = 0, disposed = false
const continuation = useResultContinuation(
  () => ({ input: input.value, direction: direction.value, jsonMode: jsonMode.value, recordPath: recordPath.value,
    recordScope: recordScope.value, flattenObjects: flattenObjects.value, csvOutput: csvOutput.value, exampleKind: exampleKind.value }),
  state => {
    input.value = state.input; direction.value = state.direction; jsonMode.value = state.jsonMode
    recordPath.value = state.recordPath; recordScope.value = state.recordScope; flattenObjects.value = state.flattenObjects
    csvOutput.value = state.csvOutput; exampleKind.value = state.exampleKind; invalidate()
  },
)
const { canUndo, applying } = continuation
function invalidate() { releaseDownload(); hasResult.value = false; preview.value = undefined; version++; output.value = ''; dimensions.value = ''; message.value = ''; error.value = ''; errorCode.value = ''; notices.value = []; format.value = ''; location.value = undefined }
watch([input, direction, jsonMode, recordPath, recordScope, flattenObjects, csvOutput], () => { continuation.edited(); invalidate() }, { flush: 'sync' })
watch(exampleKind, continuation.edited, { flush: 'sync' })
function run() {
  if (composing.value) return
  invalidate()
  const snapshot = input.value
  const result = convertTable(snapshot, direction.value, { csvOutput: csvOutput.value, jsonMode: jsonMode.value, recordPath: recordPath.value, recordScope: recordScope.value, flattenObjects: flattenObjects.value, diagnostics: true, preview: true })
  if (result.status === 'empty') message.value = '暂无内容。'
  else if (result.status === 'error') {
    errorCode.value = result.code
    location.value = inputLocation(snapshot, result.detection)
    const reason = result.detection?.kind ? detectionMessages[result.detection.kind] : tableErrors[result.code]
    error.value = (location.value ? `${describeLocation(location.value)}：` : '') + reason
  }
  else {
    hasResult.value = true
    output.value = result.output
    preview.value = result.preview
    dimensions.value = `${result.rows} 条记录，${result.columns} 列。`
    message.value = result.output ? '转换完成。' : '结果为空。'
    notices.value = result.notices ?? []
    const formats = { matrix: '', objects: '对象数组；CSV 包含表头，记录统计不含表头。', object: '单个对象；CSV 包含表头。', values: '单列数组；CSV 包含 value 表头。', value: '单个值；CSV 包含 value 表头。' }
    format.value = result.format ? formats[result.format] : ''
  }
}
function locateError() {
  const target = editor.value, point = location.value
  if (!target || !point) return
  const current = version, snapshot = input.value
  focusInputLocation(target, point, () => !disposed && !composing.value && current === version && target.value === snapshot)
}
function releaseContent() { continuation.clear(); composing.value = false; csvOutput.value = leading ? 'objects' : 'matrix'; input.value = ''; direction.value = nested ? 'json-to-csv' : 'csv-to-json'; jsonMode.value = nested ? 'strict' : 'compatible'; recordPath.value = ''; recordScope.value = 'root'; flattenObjects.value = nested; exampleKind.value = nested ? 'nested' : 'objects'; invalidate() }
function clear() { if (composing.value) return; releaseContent(); editor.value?.focus() }
function example() {
  if (composing.value) return
  if (input.value) { error.value = ''; errorCode.value = ''; location.value = undefined; message.value = '请先清空现有输入，再填入示例。'; return }
  if (direction.value === 'csv-to-json' && leading && csvOutput.value === 'objects') input.value = preset!.sample
  else if (direction.value === 'csv-to-json') input.value = (csvOutput.value === 'objects' ? 'id,name\n' : '') + '001,"甲,乙"\n002,"他说""好"""'
  else {
    const sample = jsonExamples[exampleKind.value]
    recordPath.value = sample.path; recordScope.value = exampleKind.value === 'wrapped' ? 'each' : 'root'; flattenObjects.value = exampleKind.value === 'wrapped' || exampleKind.value === 'nested'; input.value = sample.input
  }
  editor.value?.focus()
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
function downloadResult() {
  if (!hasResult.value || composing.value) return
  let link: HTMLAnchorElement | undefined
  try {
    if (!downloadUrl) {
      const type = direction.value === 'csv-to-json' ? 'application/json;charset=utf-8' : 'text/csv;charset=utf-8'
      downloadUrl = URL.createObjectURL(new Blob([output.value], { type }))
    }
    link = document.createElement('a')
    link.href = downloadUrl; link.download = downloadName.value; link.hidden = true
    document.body.append(link); link.click()
    message.value = '已请求浏览器下载，请确认实际保存。'
  } catch {
    releaseDownload()
    message.value = '无法启动下载，请重试或复制结果后保存。'
  } finally { link?.remove() }
}
function convertAndDownload() {
  if (composing.value || applying.value) return
  run()
  if (hasResult.value) downloadResult()
}
async function reverseResult() {
  if (!output.value || copying.value || composing.value || applying.value) return
  if (output.value.length > TABLE_INPUT_LIMIT) { message.value = '结果超过输入上限，原文和结果已保留。'; return }
  const nextDirection = direction.value === 'csv-to-json' ? 'json-to-csv' : 'csv-to-json'
  if (await continuation.continueWith({
    input: output.value, direction: nextDirection, jsonMode: 'strict', recordPath: '',
    recordScope: 'root', flattenObjects: false, csvOutput: preview.value?.headers ? 'objects' : 'matrix', exampleKind: 'objects',
  })) {
    message.value = '已切换反向输入，请核对格式后转换。往返可能丢失原类型或结构。'; editor.value?.focus()
  }
}
async function undoContinuation() {
  if (copying.value || composing.value || applying.value) return
  if (await continuation.undo()) { message.value = '已恢复接力前输入和配置，请重新转换。'; editor.value?.focus() }
}
function compositionStart() { composing.value = true; continuation.edited(); invalidate() }
onMounted(() => { window.addEventListener('pagehide', releaseContent); const data = props.presetName ? undefined : consumeToolTransfer('csv-json'); if (data?.kind === 'text' && !input.value) { csvOutput.value=data.hasHeader === true ? 'objects' : 'matrix'; input.value=data.text; message.value='已接力 CSV，请核对后转换。' } })
onBeforeUnmount(() => { disposed = true; window.removeEventListener('pagehide', releaseContent); releaseContent() })
</script>

<template>
  <ToolPageLayout page-name="csv-json" :preset-name="presetName" :reference="preset ? undefined : reference">
    <div class="table-tool">
      <p id="table-rules">{{ rules }}</p>
      <details class="operation-limits"><summary>处理限制 · 10万码元 / 1,000条记录 / 100列</summary><p id="table-limits">输入最多 100,000、结果最多 1,000,000 个 UTF-16 码元，最多 1,000 条数据记录、100 列，不截断。JSON 嵌套最多 30 层、50,000 个节点。实际 CSV 字段中的 CRLF、CR 统一为 LF；嵌套 JSON 文本保留内部转义。CSV 只移除开头一个 BOM，空行保留，末尾单个换行不增加记录。不接受空字符或孤立代理项。内容仅在当前页面内存中处理，不上传或自动保存。</p></details>
      <label for="table-direction">转换方向</label>
      <select id="table-direction" v-model="direction" :disabled="composing" aria-describedby="table-rules">
        <option value="csv-to-json">CSV → JSON</option>
        <option value="json-to-csv">JSON → CSV</option>
      </select>
      <fieldset v-if="direction === 'csv-to-json'" class="json-options">
        <legend>CSV 输出选项</legend>
        <label for="table-csv-output">JSON 输出格式</label>
        <select id="table-csv-output" v-model="csvOutput" :disabled="composing" aria-describedby="table-csv-help">
          <option value="matrix">二维字符串数组（保留首行）</option>
          <option value="objects">对象数组（首行作字段名）</option>
        </select>
        <p id="table-csv-help">对象模式的记录统计不含表头，最多 1,000 条数据记录；二维模式最多 1,000 条总记录。不推断数字、布尔或日期类型；只有表头时输出 []。</p>
      </fieldset>
      <fieldset v-if="direction === 'json-to-csv'" class="json-options">
        <legend>JSON 输入选项</legend>
        <label for="table-json-mode">JSON 解析方式</label>
        <select id="table-json-mode" v-model="jsonMode" :disabled="composing" aria-describedby="table-json-help">
          <option value="compatible">兼容模式：BOM、注释、尾随逗号</option>
          <option value="strict">严格 JSON 语法</option>
        </select>
        <p id="table-json-help">两种模式都拒绝重复键。兼容模式仅处理开头 BOM、注释和尾随逗号，实际处理会提示。原输入不变，不猜测单引号、裸键或缺失值。</p>
        <label for="table-nested-mode">嵌套对象处理</label>
        <select id="table-nested-mode" v-model="flattenObjects" :disabled="composing" aria-describedby="table-nested-help">
          <option :value="false">保留为 JSON 文本</option>
          <option :value="true">展开为独立列</option>
        </select>
        <p id="table-nested-help" v-if="flattenObjects">只展开对象记录中的非空嵌套对象。数组、空对象和其他形状中的嵌套值仍为 JSON 文本。对象字段名中的点以反斜杠转义，反斜杠写成两个。</p>
        <p id="table-nested-help" v-else>把嵌套对象和数组放在同一个单元格中，以 JSON 文本保留。</p>
        <label for="table-record-scope">路径作用范围</label>
        <select id="table-record-scope" v-model="recordScope" :disabled="composing" aria-describedby="table-path-help">
          <option value="root">从整个 JSON 选择</option>
          <option value="each">从数组每条对象记录选择</option>
        </select>
        <label for="table-record-path">记录路径（可选）</label>
        <input id="table-record-path" v-model="recordPath" type="text" autocomplete="off" :spellcheck="false" placeholder="例如 /data/items，留空使用根数据" :aria-invalid="errorCode === 'record-path'" aria-describedby="table-path-help table-status" @compositionstart="compositionStart" @compositionend="composing = false" />
        <p id="table-path-help">接口数据可用 /data 或 /data/items 选择记录；路径中的 ~0 表示 ~，~1 表示 /。逐条模式可用 /data 提取数组中每条记录的对象；每条都必须存在该路径且结果为对象，否则整次报错。不会自动猜测或删除包装字段，路径最多 1,000 个码元。</p>
        <label for="table-json-example">JSON 示例格式</label>
        <select id="table-json-example" v-model="exampleKind" :disabled="composing">
          <option v-for="(sample, key) in jsonExamples" :key="key" :value="key">{{ sample.label }}</option>
        </select>
      </fieldset>
      <div class="conversion-pair">
        <div class="conversion-pane">
          <label for="table-input">待转换的表格文本</label>
          <textarea id="table-input" ref="editor" v-model="input" rows="9" autocomplete="off" autocapitalize="off" :spellcheck="false" :aria-invalid="!!error && errorCode !== 'record-path'" aria-describedby="table-rules table-limits table-status" @compositionstart="compositionStart" @compositionend="composing = false" />
          <div class="actions">
            <button class="primary-action" type="button" :disabled="composing" @click="run">转换表格</button>
            <button type="button" :disabled="composing || applying" @click="convertAndDownload">转换并下载</button>
            <button type="button" :disabled="composing" @click="example">填入示例</button>
            <button type="button" :disabled="composing" @click="clear">清空</button>
          </div>
          <div id="table-status" role="status" aria-live="polite">
            <p>{{ error || message }} {{ dimensions }}</p>
            <p v-if="format">识别格式：{{ format }}</p>
            <ul v-if="notices.length" aria-label="转换兼容提示"><li v-for="notice in notices" :key="notice">{{ jsonTableNotices[notice] }}</li></ul>
          </div>
          <button v-if="location && !composing" type="button" aria-describedby="table-status" @click="locateError">定位到输入</button>
        </div>
        <div class="conversion-pane">
          <label for="table-result">表格结果（只读）</label>
          <textarea id="table-result" ref="resultEditor" :value="output" readonly rows="9" :spellcheck="false" aria-describedby="table-status" />
          <div v-if="showFidelity" id="table-fidelity">
            <p id="table-fidelity-summary">数字写法以文本保留。CSV 不携带原始 JSON 类型，往返转换可能丢失信息。</p>
            <details>
              <summary>往返转换限制</summary>
              <p>例如，JSON 的 null 和字符串 "null" 可写成同一字段。空字符串与缺失字段补空后可能相同。回读时，嵌套 JSON 文本不会自动变回对象或数组。</p>
              <p>空 JSON 键可导出为空表头，但对象模式拒绝回读。含表头的 1,000 条数据用对象模式回读，二维模式把表头也计为一条记录。</p>
              <p>直接字段内的 CRLF、CR 统一为 LF；嵌套 JSON 文本中的转义保留。回读不能还原原始字节。</p>
            </details>
          </div>
          <div class="actions">
            <button type="button" :disabled="!output || copying || composing" :aria-describedby="showFidelity ? 'table-fidelity-summary' : undefined" @click="copy">复制结果</button>
            <button type="button" :disabled="!hasResult || composing" :aria-describedby="showFidelity ? 'table-download-note table-fidelity-summary' : 'table-download-note'" @click="downloadResult">{{ direction === 'csv-to-json' ? '下载 JSON' : '下载 CSV' }}</button>
            <button v-if="output" type="button" :disabled="composing || copying || applying" @click="reverseResult">将结果作为反向输入</button>
            <button v-if="canUndo" type="button" :disabled="composing || copying || applying" @click="undoContinuation">撤销结果接力</button>
          </div>
          <TransferActions v-if="output && direction === 'json-to-csv' && (!presetName || presetName === 'nested-json-to-csv')" :source="presetName === 'nested-json-to-csv' ? presetName : 'csv-json'" :data="{kind:'text',text:output,hasHeader:Boolean(preview?.headers)}" />
          <p id="table-download-note">下载为 UTF-8 文件，不额外添加 BOM 或换行，内容与结果框一致；空 CSV 结果保存为零字节文件。文件仅在本地生成，是否保存由浏览器和系统处理。</p>
          <details v-if="preview" id="table-preview">
            <summary>查看结果表格预览</summary>
            <p>展示 {{ preview.rows.length }} / {{ preview.totalRows }} 条记录，前 {{ Math.min(12, preview.totalColumns) }} / {{ preview.totalColumns }} 列。<template v-if="preview.clippedCells">有 {{ preview.clippedCells }} 个单元格仅显示前 120 个码元，完整内容请查看结果框或下载。</template> 表头与数据按原表格列序展示，空字段以「空」标记。</p>
            <div v-if="preview.headers || preview.rows.length" class="preview-scroll" role="region" aria-label="结果表格预览" tabindex="0">
              <table><thead><tr><th scope="col">记录</th><th v-for="(header, i) in preview.headers ?? Array.from({ length: Math.min(12, preview.totalColumns) }, (_, i) => `第 ${i + 1} 列`)" :key="i" scope="col">{{ header || '（空）' }}</th></tr></thead>
              <tbody><tr v-for="(row, i) in preview.rows" :key="i"><th scope="row">{{ i + 1 }}</th><td v-for="(cell, j) in row" :key="j">{{ cell || '（空）' }}</td></tr></tbody></table>
            </div><p v-else>无可预览的记录。</p>
          </details>
        </div>
      </div>
    </div>
  </ToolPageLayout>
</template>

<style scoped>
.table-tool { display: grid; gap: 12px; min-width: 0; margin-block: 24px; }
p { color: var(--color-muted); overflow-wrap: anywhere; line-height: 1.7; }
#table-fidelity summary { display: list-item; min-height: 44px; align-content: center; cursor: pointer; }
#table-fidelity summary:focus-visible { outline: 3px solid var(--color-focus); outline-offset: 3px; }
label { font-weight: 650; }
textarea, input, select, button { box-sizing: border-box; max-width: 100%; min-width: 0; border: 1px solid var(--color-control-border); border-radius: var(--ui-control-radius); background: var(--color-surface); color: var(--color-text); font: inherit; }
textarea { width: 100%; padding: 16px; resize: vertical; font-family: ui-monospace, monospace; line-height: 1.6; }
button, select { min-height: 44px; padding: 8px 16px; }
input { width: 100%; min-height: 44px; padding: 8px 16px; }
.json-options { display: grid; gap: 12px; min-width: 0; padding: 16px; border: 1px solid var(--color-border); border-radius: var(--ui-control-radius); }
legend { padding-inline: 4px; font-weight: 650; }
button { justify-self: start; cursor: pointer; }
button:disabled, select:disabled { opacity: .6; cursor: default; }
.actions { display: flex; flex-wrap: wrap; gap: 12px; }
textarea:focus-visible, input:focus-visible, button:focus-visible, select:focus-visible { outline: 3px solid var(--color-focus); outline-offset: 3px; }
[role=status] { min-height: 1.7em; }
#table-preview summary { cursor: pointer; min-height: 44px; align-content: center; color: var(--color-accent); }
.preview-scroll { max-width: 100%; overflow-x: auto; border: 1px solid var(--color-border); }
.preview-scroll table { width: max-content; min-width: 100%; border-collapse: collapse; }
.preview-scroll :is(th, td) { padding: 8px 12px; border: 1px solid var(--color-border); max-width: 16rem; white-space: pre-wrap; overflow-wrap: anywhere; text-align: start; vertical-align: top; }
.preview-scroll th { background: var(--color-accent-soft); }
.preview-scroll:focus-visible, #table-preview summary:focus-visible { outline: 3px solid var(--color-focus); }
</style>
