<script setup lang="ts">
import { computed, inject, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { RouterLink } from 'vue-router'
import TransferActions from '@/components/tools/TransferActions.vue'
import { consumeToolTransfer } from '@/utils/toolTransfer'
import { useResultContinuation } from '@/composables/useResultContinuation'
import { englishPages } from '@/data/englishPages'
import { englishJsonErrors, englishTableErrors } from '@/data/englishErrors'
import { interactionReadyKey } from '@/interactionReady'
import { processJson } from '@/utils/jsonFormatter'
import { convertTable, type CsvOutput, type TableDirection, type TablePreview } from '@/utils/csvJson'
import type { JsonAction, JsonIndent } from '@/types/jsonFormatter'
import { inputLocation, type InputLocation } from '@/utils/inputDiagnostic'

const props = defineProps<{ pageName: 'en-json-formatter' | 'en-csv-json' }>()
const definition = englishPages[props.pageName]
const json = props.pageName === 'en-json-formatter'
const ready = inject(interactionReadyKey, ref(false))
const input = ref(''), output = ref(''), status = ref(''), error = ref(false)
const exact = ref(true), indent = ref<JsonIndent>(2)
const direction = ref<TableDirection>('csv-to-json'), csvOutput = ref<CsvOutput>('objects')
const jsonMode = ref<'strict' | 'compatible'>('strict'), flatten = ref(false), recordPath = ref(''), recordScope = ref<'root' | 'each'>('root')
const hasResult = ref(false)
const preview = ref<TablePreview>(), location = ref<InputLocation>()
const editor = ref<HTMLTextAreaElement>(), resultEditor = ref<HTMLTextAreaElement>()
const composing = ref(false), copying = ref(false)
let revision = 0, downloadUrl = ''
const downloadName = computed(() => json || direction.value === 'csv-to-json' ? 'result.json' : 'result.csv')

function invalidate() {
  revision++
  hasResult.value = false; output.value = ''; preview.value = undefined; location.value = undefined
  status.value = ''; error.value = false; copying.value = false
  if (downloadUrl) URL.revokeObjectURL(downloadUrl)
  downloadUrl = ''
}
const continuation = useResultContinuation(
  () => ({ input:input.value, direction:direction.value, csvOutput:csvOutput.value, jsonMode:jsonMode.value, flatten:flatten.value, recordPath:recordPath.value, recordScope:recordScope.value }),
  state => { input.value=state.input; direction.value=state.direction; csvOutput.value=state.csvOutput; jsonMode.value=state.jsonMode; flatten.value=state.flatten; recordPath.value=state.recordPath; recordScope.value=state.recordScope; invalidate() },
)
const { applying, canUndo } = continuation
watch([input, exact, indent, direction, csvOutput, jsonMode, flatten, recordPath, recordScope], () => { continuation.edited(); invalidate() }, { flush: 'sync' })
function fail(message: string, point?: InputLocation) {
  error.value = true; location.value = point
  status.value = point ? `Line ${point.line}, column ${point.column}: ${message}` : message
}
function run(action: JsonAction = 'format') {
  if (composing.value) return
  invalidate()
  if (json) {
    const result = processJson({ input: input.value, action, indent: indent.value, preserveNumbers: exact.value, diagnostics: true })
    if (result.status === 'error') fail(englishJsonErrors[result.code], inputLocation(input.value, result.detection))
    else if (result.status === 'validated') status.value = exact.value ? 'JSON passed exact-mode validation.' : 'Valid JSON syntax. Numeric conversion precision was not checked.'
    else { hasResult.value = true; output.value = result.output; status.value = exact.value ? 'Done. Number literals preserved.' : 'Done in native number mode.'; if (result.negativeZeroNormalized) status.value += ' Negative zero was normalized to zero.' }
  } else {
    const result = convertTable(input.value, direction.value, { csvOutput: csvOutput.value, jsonMode: jsonMode.value, flattenObjects: flatten.value, recordPath: recordPath.value, recordScope: recordScope.value, diagnostics: true, preview: true })
    if (result.status === 'error') fail(englishTableErrors[result.code], inputLocation(input.value, result.detection))
    else if (result.status === 'empty') fail('Enter data to convert.')
    else { hasResult.value = true; output.value = result.output; preview.value = result.preview; status.value = `Converted ${result.rows} rows and ${result.columns} columns.`; if (result.notices?.length) status.value += ' Compatibility mode removed or normalized permitted JSON syntax.' }
  }
}
function sample() {
  if (input.value || composing.value) return
  if (json) input.value = '{"id":9007199254740993,"amount":123.4500,"scale":1e30}'
  else if (direction.value === 'csv-to-json') input.value = (csvOutput.value === 'objects' ? 'id,name\n' : '') + '00123,Ada\n9007199254740993,Lin'
  else { recordPath.value = ''; recordScope.value = 'root'; input.value = '[{"id":"00123","profile":{"city":"London"},"count":9007199254740993}]' }
  editor.value?.focus()
}
function reset() {
  continuation.clear()
  composing.value = false; input.value = ''; exact.value = true; indent.value = 2
  direction.value = 'csv-to-json'; csvOutput.value = 'objects'; jsonMode.value = 'strict'
  flatten.value = false; recordPath.value = ''; recordScope.value = 'root'; invalidate()
}
function clear() { if (!composing.value) { reset(); editor.value?.focus() } }
function locate() {
  const point = location.value
  if (!point || !editor.value) return
  editor.value.focus(); editor.value.setSelectionRange(point.start, point.end)
}
async function copy() {
  if (!output.value || copying.value || composing.value) return
  const current = revision, value = output.value
  copying.value = true
  try {
    await navigator.clipboard.writeText(value)
    if (current === revision) status.value = 'Copied.'
  } catch {
    if (current === revision) { status.value = 'Copy failed. Select and copy the result manually.'; await nextTick(); if (current === revision) { resultEditor.value?.focus(); resultEditor.value?.select() } }
  } finally { if (current === revision) copying.value = false }
}
function download() {
  if (!hasResult.value || composing.value) return
  try {
    if (!downloadUrl) downloadUrl = URL.createObjectURL(new Blob([output.value], { type: downloadName.value.endsWith('.json') ? 'application/json;charset=utf-8' : 'text/csv;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = downloadUrl; link.download = downloadName.value; link.click()
    status.value = 'Download requested. Check your browser downloads.'
  } catch { status.value = 'Download failed. Copy the result instead.' }
}
function convertAndDownload() {
  if (composing.value || applying.value) return
  run()
  if (hasResult.value) download()
}
async function reverseResult() {
  if (json || !output.value || composing.value || copying.value || applying.value) return
  if (output.value.length > 100_000) { status.value = 'Result exceeds the input limit. Save it before continuing.'; return }
  const nextDirection = direction.value === 'csv-to-json' ? 'json-to-csv' : 'csv-to-json'
  if (await continuation.continueWith({ input:output.value, direction:nextDirection, csvOutput:preview.value?.headers ? 'objects' : 'matrix', jsonMode:'strict', flatten:false, recordPath:'', recordScope:'root' })) {
    status.value = 'Result moved to input. Review the settings before converting.'; editor.value?.focus()
  }
}
async function undoReverse() {
  if (composing.value || copying.value || applying.value) return
  if (await continuation.undo()) { status.value = 'Previous input and settings restored.'; editor.value?.focus() }
}
onMounted(() => {
  window.addEventListener('pagehide', reset)
  const data = consumeToolTransfer(props.pageName)
  if (data?.kind === 'text' && !input.value) {
    if (!json) direction.value = 'json-to-csv'
    input.value = data.text
    status.value = 'Result received. Review the input before processing.'
  }
})
onBeforeUnmount(() => { window.removeEventListener('pagehide', reset); reset() })
</script>
<template>
  <div class="page-content english-tool">
    <nav aria-label="Breadcrumb"><RouterLink :to="{name:'en-home'}">Home</RouterLink><span aria-hidden="true"> / </span><span>{{ definition.heading }}</span></nav>
    <header class="page-heading"><h1 tabindex="-1">{{ definition.heading }}</h1><p>{{ definition.description }}</p></header>
    <fieldset id="tool-operation" class="english-operation" aria-label="Tool workspace" :disabled="!ready">
      <div class="english-options" v-if="json">
        <fieldset><legend>Number mode</legend>
          <label><input type="radio" name="en-number-mode" :value="true" v-model="exact" :disabled="composing"> Exact number mode</label>
          <label><input type="radio" name="en-number-mode" :value="false" v-model="exact" :disabled="composing"> Native number mode</label>
        </fieldset>
        <label>Indentation<select v-model="indent" :disabled="composing"><option :value="2">2 spaces</option><option :value="4">4 spaces</option></select></label>
      </div>
      <div v-else class="english-options">
        <label>Direction<select v-model="direction" :disabled="composing"><option value="csv-to-json">CSV → JSON</option><option value="json-to-csv">JSON → CSV</option></select></label>
        <label v-if="direction === 'csv-to-json'">JSON output<select v-model="csvOutput" :disabled="composing"><option value="objects">Object array (first row as headers)</option><option value="matrix">String matrix (keep first row)</option></select></label>
        <template v-else>
          <label>JSON parsing<select v-model="jsonMode" :disabled="composing"><option value="strict">Strict JSON</option><option value="compatible">Compatible (BOM, comments, trailing commas)</option></select></label>
          <label>Nested objects<select v-model="flatten" :disabled="composing"><option :value="false">Keep as JSON text</option><option :value="true">Flatten nested objects</option></select></label>
          <label>Record scope<select v-model="recordScope" :disabled="composing"><option value="root">Entire JSON</option><option value="each">Each array record</option></select></label>
          <label>Record path<input v-model="recordPath" type="text" placeholder="/data/items" autocomplete="off" spellcheck="false" :disabled="composing"></label>
        </template>
      </div>
      <div class="english-editors">
        <div>
          <label for="en-input">{{ json ? 'JSON input' : 'Input data' }}</label>
          <textarea id="en-input" ref="editor" v-model="input" rows="10" spellcheck="false" autocomplete="off" autocapitalize="off" :aria-invalid="error" aria-describedby="en-status" @compositionstart="composing=true; invalidate()" @compositionend="composing=false" />
          <div class="english-actions">
            <template v-if="json"><button class="primary-action" :disabled="composing" @click="run('format')">Format</button><button :disabled="composing" @click="run('minify')">Minify</button><button :disabled="composing" @click="run('validate')">Validate</button></template>
            <template v-else><button class="primary-action" :disabled="composing" @click="run()">Convert</button><button :disabled="composing || applying" @click="convertAndDownload">Convert and download</button></template>
            <button :disabled="composing || !!input" @click="sample">Load example</button><button :disabled="composing" @click="clear">Clear</button>
          </div>
        </div>
        <div>
          <label for="en-output">Result</label>
          <textarea id="en-output" ref="resultEditor" :value="output" rows="10" readonly spellcheck="false" />
          <div class="english-actions"><button :disabled="!output || copying || composing" @click="copy">{{ copying ? 'Copying…' : 'Copy result' }}</button><button :disabled="!hasResult || composing" @click="download">Download</button><button v-if="!json && output" :disabled="composing || copying || applying" @click="reverseResult">Use result as reverse input</button><button v-if="!json && canUndo" :disabled="composing || copying || applying" @click="undoReverse">Undo result handoff</button></div>
        </div>
      </div>
      <TransferActions v-if="output && !composing && (json || direction === 'csv-to-json')" :source="pageName" :data="{kind:'text',text:output}" />
      <p id="en-status" role="status" aria-live="polite">{{ status }}</p>
      <button v-if="location" type="button" @click="locate">Go to detected location</button>
      <div v-if="preview" class="english-preview" role="region" aria-label="Table preview" tabindex="0">
        <table><caption>Table preview (limited rows and columns)</caption><thead v-if="preview.headers"><tr><th v-for="(header,index) in preview.headers" :key="index" scope="col">{{ header }}</th></tr></thead><tbody><tr v-for="(row,i) in preview.rows" :key="i"><td v-for="(cell,j) in row" :key="j">{{ cell }}</td></tr></tbody></table>
      </div>
    </fieldset>
    <nav aria-label="Related tool" class="english-related"><RouterLink :to="{name:json?'en-csv-json':'en-json-formatter'}">{{ json ? 'Convert CSV and JSON' : 'Format or validate JSON' }} →</RouterLink></nav>
    <section id="tool-guide" tabindex="-1" aria-labelledby="en-guide-heading" class="english-guide">
      <h2 id="en-guide-heading">How to use this tool</h2>
      <ol v-if="json"><li>Paste JSON or load the example.</li><li>Choose exact number mode to preserve numeric literals.</li><li>Format, minify or validate; inspect and copy or download the result.</li></ol>
      <ol v-else><li>Choose a direction and paste data or load the example.</li><li>Choose headers or nested-object options.</li><li>Convert, check the preview, then copy or download.</li></ol>
      <p v-if="json">Limits: 100,000 input code units, 100 nesting levels and 1,000,000 output code units. Native mode rejects unsafe integers during conversion. Validation is not schema validation.</p>
      <p v-else>Limits: 100,000 input code units, 1,000 records, 100 columns and 1,000,000 output code units. CSV fields are strings; CSV does not preserve JSON types. Spreadsheet software may interpret formula-like CSV values.</p>
      <h3>Frequently asked questions</h3>
      <details v-for="item in definition.questions" :key="item.question"><summary><h4>{{ item.question }}</h4></summary><p>{{ item.answer }}</p></details>
    </section>
  </div>
</template>
<style scoped>
.english-tool { display:grid; gap:16px; min-width:0; }
.english-operation { min-width:0; padding:clamp(10px,2vw,20px); border:1px solid var(--color-border); border-radius:var(--ui-panel-radius); display:grid; gap:16px; background:var(--color-elevated); }
.english-options { display:flex; flex-wrap:wrap; gap:12px; align-items:end; }
.english-options > label { flex:1 1 14rem; min-width:0; }
.english-options fieldset { min-width:0; border:0; padding:0; display:flex; flex-wrap:wrap; gap:8px 16px; }
.english-options fieldset label { display:flex; align-items:center; min-height:44px; gap:6px; }
.english-options select,.english-options input[type=text] { display:block; width:100%; min-width:0; }
.english-editors { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,22rem),1fr)); gap:16px; }
.english-editors > div { min-width:0; }
textarea { width:100%; min-width:0; resize:vertical; font-family:var(--font-mono); }
.english-actions { display:flex; flex-wrap:wrap; gap:8px; margin-top:8px; }
.english-actions button { min-height:44px; }
.english-preview { overflow:auto; max-width:100%; }
.english-preview td,.english-preview th { padding:6px; border:1px solid var(--color-border); }
.english-guide { border-top:1px solid var(--color-border); padding-top:16px; overflow-wrap:anywhere; }
.english-guide summary { min-height:44px; cursor:pointer; }
.english-guide h4 { display:inline; }
</style>
