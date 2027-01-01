<script setup lang="ts">
import TransferActions from "@/components/tools/TransferActions.vue"

import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useResultContinuation } from '@/composables/useResultContinuation'
import ToolPageLayout from '@/components/layout/ToolPageLayout.vue'
import { decodeTranslationFile, nativeTranslator, translationPair, translateDocument, TranslationError,
  validateTranslationFile, validateTranslationInput, TRANSLATION_TIMEOUT, type NativeTranslator,
  type TranslationAvailability, type TranslationDirection } from '@/utils/fileTranslation'

const input = ref(''), output = ref(''), direction = ref<TranslationDirection>('en-zh')
const capability = ref<TranslationAvailability | 'checking' | 'unsupported'>('checking')
const status = ref(''), reading = ref(false), busy = ref(false), copying = ref(false), progress = ref<number>(), downloadUrl = ref('')
const fileInput = ref<HTMLInputElement>(), editor = ref<HTMLTextAreaElement>(), resultEditor = ref<HTMLTextAreaElement>(), start = ref<HTMLButtonElement>()
const capabilityText = computed(() => ({ checking:'正在检查浏览器翻译能力…', unsupported:'当前浏览器或访问环境不支持原生本地翻译。请使用支持 Translator API 的 HTTPS 浏览器。', unavailable:'当前设备、语言对或浏览器策略不允许本地翻译。', downloadable:'可使用本地翻译，首次开始时浏览器可能下载语言模型。', downloading:'浏览器正在准备语言模型，可开始等待模型就绪。', available:'浏览器报告语言模型可用。' })[capability.value])
const canStart = computed(() => ['available','downloadable','downloading'].includes(capability.value) && !reading.value && !busy.value && !!input.value.trim())
let readVersion = 0, revision = 0, capabilityVersion = 0, active = false
let controller: AbortController | undefined, translator: NativeTranslator | undefined, timer: ReturnType<typeof setTimeout> | undefined
let capabilityTimer: ReturnType<typeof setTimeout> | undefined

const continuation = useResultContinuation(
  () => ({ input: input.value, direction: direction.value }),
  state => { input.value = state.input; direction.value = state.direction; invalidate() },
)
const { canUndo, applying } = continuation

function destroy(instance?: NativeTranslator) { try { instance?.destroy() } catch { /* Already aborted or released by browser. */ } }
function revoke() {
  if (downloadUrl.value) URL.revokeObjectURL(downloadUrl.value)
  downloadUrl.value = ''
}
function invalidate() {
  revision++; controller?.abort(); controller = undefined; destroy(translator); translator = undefined
  clearTimeout(timer); timer = undefined; busy.value = false; output.value = ''; copying.value = false; progress.value = undefined; revoke()
}
function stopRead() { readVersion++; reading.value = false }
watch(input, () => { continuation.edited(); stopRead(); invalidate(); status.value = '' }, { flush:'sync' })
watch(direction, () => { continuation.edited(); stopRead(); invalidate(); status.value = ''; if (active) void checkCapability() }, { flush:'sync' })
async function checkCapability() {
  clearTimeout(capabilityTimer)
  const current = ++capabilityVersion, api = nativeTranslator()
  if (!api) { capability.value = 'unsupported'; return }
  capability.value = 'checking'
  capabilityTimer = setTimeout(() => {
    if (current === capabilityVersion && active) { capabilityVersion++; capability.value = 'unavailable' }
  }, 10_000)
  try {
    const result = await api.availability(translationPair(direction.value))
    if (current !== capabilityVersion || !active) return
    capability.value = ['available','downloadable','downloading'].includes(result) ? result : 'unavailable'
  } catch { if (current === capabilityVersion && active) capability.value = 'unavailable' }
  finally { if (current === capabilityVersion) clearTimeout(capabilityTimer) }
}
async function importFile(event: Event) {
  const field = event.target as HTMLInputElement, file = field.files?.[0]; field.value = ''
  if (!file) return
  continuation.clear(); stopRead(); invalidate(); const current = readVersion
  reading.value = true; status.value = '正在读取本地文件…'
  try {
    validateTranslationFile(file.name, file.size)
    const bytes = new Uint8Array(await file.arrayBuffer())
    if (current !== readVersion) return
    input.value = decodeTranslationFile(bytes)
    status.value = '文件已读取，请核对原文后开始翻译。'; editor.value?.focus()
  } catch (error) { if (current === readVersion) status.value = error instanceof TranslationError ? error.message : '无法读取文件，原文仍保留。' }
  finally { if (current === readVersion) reading.value = false }
}
function clear() { continuation.clear(); stopRead(); invalidate(); input.value = ''; direction.value = 'en-zh'; status.value = '已清空。'; if (fileInput.value) fileInput.value.value = '' }
function release() { active = false; capabilityVersion++; clearTimeout(capabilityTimer); clear(); capability.value = 'checking' }
function resume() { if (!active) { active = true; void checkCapability() } }
async function cancel() {
  const wasReading = reading.value
  stopRead(); invalidate(); status.value = wasReading ? '已取消读取，原文仍保留。' : '已取消翻译，原文仍保留，可重试。'
  await nextTick(); if (wasReading) fileInput.value?.focus(); else start.value?.focus()
}
function failureMessage(error: unknown) {
  if (error instanceof TranslationError) return error.message
  if (error instanceof Error && error.name === 'QuotaExceededError') return '浏览器翻译额度不足，请缩短原文后重试。'
  if (error instanceof Error && (error.name === 'NotAllowedError' || error.name === 'NotSupportedError')) return '浏览器无法准备本地模型，请检查设备、网络或策略后重试。'
  return '本地翻译失败，请重试。原文仍保留。'
}
async function run() {
  if (!canStart.value) return
  const api = nativeTranslator()
  if (!api) { capability.value = 'unsupported'; return }
  try { validateTranslationInput(input.value) } catch (error) { status.value = failureMessage(error); editor.value?.focus(); return }
  invalidate(); const current = revision, source = input.value, abort = new AbortController(); controller = abort; busy.value = true; status.value = '正在准备浏览器本地翻译模型…'
  timer = setTimeout(() => { if (current === revision) { invalidate(); status.value = '翻译超过 180 秒，已停止。请缩短原文或等待模型准备后重试。' } }, TRANSLATION_TIMEOUT)
  try {
    // Keep create within the click's activation, without awaiting another availability check.
    const instance = await api.create({ ...translationPair(direction.value), signal: abort.signal, monitor(monitor) {
      monitor.addEventListener('downloadprogress', event => {
        if (current !== revision || !busy.value) return
        const loaded = (event as ProgressEvent).loaded
        if (Number.isFinite(loaded) && loaded >= 0 && loaded <= 1) {
          progress.value = Math.max(progress.value ?? 0, Math.round(loaded * 100)); status.value = `正在准备语言模型… ${progress.value}%`
        }
      })
    } })
    if (current !== revision) { destroy(instance); return }
    translator = instance; capability.value = 'available'; progress.value = undefined; status.value = '正在本地翻译…'
    const text = await translateDocument(instance, source, abort.signal, (done, total) => {
      if (current === revision) status.value = `正在本地翻译… ${done}/${total} 段`
    })
    if (current !== revision) return
    invalidate(); output.value = text; status.value = '翻译完成，请核对原文与译文。'
  } catch (error) {
    if (current === revision) { invalidate(); status.value = failureMessage(error) }
  }
}
async function copy() {
  if (!output.value || copying.value) return
  const current = revision, text = output.value; copying.value = true
  try { await navigator.clipboard.writeText(text); if (current === revision) status.value = '译文已复制。' }
  catch { if (current === revision) { status.value = '无法自动复制，请手动复制已选中的译文。'; resultEditor.value?.focus(); resultEditor.value?.select() } }
  finally { if (current === revision) copying.value = false }
}
async function reverseResult() {
  if (!output.value || copying.value || busy.value || reading.value || applying.value) return
  try { validateTranslationInput(output.value) } catch (error) { status.value = failureMessage(error); return }
  if (await continuation.continueWith({ input: output.value, direction: direction.value === 'en-zh' ? 'zh-en' : 'en-zh' })) {
    status.value = '已将译文作为反向原文，请核对后开始翻译。'; editor.value?.focus()
  }
}
async function undoContinuation() {
  if (busy.value || reading.value || copying.value || applying.value) return
  if (await continuation.undo()) { status.value = '已恢复接力前原文和方向，请重新翻译。'; editor.value?.focus() }
}
function download() {
  if (!output.value) return
  try {
    if (!downloadUrl.value) downloadUrl.value = URL.createObjectURL(new Blob([output.value], { type:'text/plain;charset=utf-8' }))
    const link = document.createElement('a'); link.href = downloadUrl.value; link.download = 'translation.txt'; link.click(); status.value = '已请求浏览器下载，请确认实际保存。'
  } catch { revoke(); status.value = '无法启动下载，可复制译文。' }
}
onMounted(() => { resume(); window.addEventListener('pagehide', release); window.addEventListener('pageshow', resume) })
onBeforeUnmount(() => { window.removeEventListener('pagehide', release); window.removeEventListener('pageshow', resume); release() })
</script>
<template>
  <ToolPageLayout page-name="file-translation">
    <section class="translation-workspace">
      <p>导入或粘贴纯文本，中英文互译。文件最多 1 MiB，原文最多 100,000 个码元。Markdown、CSV、JSON 仅按纯文本处理，译文不保留原文件结构。</p>
      <div class="translation-capability">
        <p id="translation-capability" role="status">{{ capabilityText }}</p>
        <p v-if="capability === 'unsupported' || capability === 'unavailable' || status.includes('超过 180 秒')">可以保留原文，换用支持原生翻译的本机浏览器后重试。若只需整理原文，请先复制到文本整理工具。本站不提供云端翻译。</p>
        <button v-if="capability === 'unavailable' || capability === 'unsupported'" type="button" @click="checkCapability">重新检查</button>
      </div>
      <p>翻译由浏览器自带的本地模型执行。首次使用可能由浏览器下载语言模型，模型缓存由浏览器管理；本站不上传正文。机器译文需人工核对。</p>
      <label for="translation-direction">翻译方向</label>
      <select id="translation-direction" v-model="direction"><option value="en-zh">英文 → 简体中文</option><option value="zh-en">简体中文 → 英文</option></select>
      <label for="translation-file">导入本地文本文件</label>
      <input id="translation-file" ref="fileInput" type="file" accept=".txt,.md,.markdown,.csv,.json" @change="importFile">
      <div class="translation-editors">
        <div class="translation-field">
          <label for="translation-source">原文</label>
          <textarea id="translation-source" ref="editor" v-model="input" rows="8" spellcheck="false" autocomplete="off" placeholder="输入或导入待翻译文本" aria-describedby="translation-status" />
          <p class="translation-count">{{ input.length.toLocaleString('zh-CN') }} / 100,000 码元</p>
          <div class="actions">
            <button ref="start" type="button" class="primary-action" :disabled="!canStart" @click="run">开始翻译</button>
            <button v-if="reading || busy" type="button" @click="cancel">{{ reading ? '取消读取' : '取消翻译' }}</button>
            <button type="button" @click="clear(); editor?.focus()">清空</button>
          </div>
          <progress v-if="busy && progress !== undefined" :value="progress" max="100" aria-label="语言模型准备进度" />
          <p id="translation-status" role="status">{{ status }}</p>
        </div>
        <div class="translation-field translation-result">
          <label for="translation-result">译文（只读）</label>
          <textarea id="translation-result" ref="resultEditor" :value="output" rows="8" readonly spellcheck="false" placeholder="完成翻译后在此显示译文" aria-describedby="translation-status" />
          <div class="actions">
            <button type="button" :disabled="!output || copying" @click="copy">{{ copying ? '复制中…' : '复制译文' }}</button>
            <button type="button" :disabled="!output" @click="download">下载 TXT</button>
            <button v-if="output" type="button" :disabled="busy || reading || copying || applying" @click="reverseResult">将译文作为反向原文</button>
            <button v-if="canUndo" type="button" :disabled="busy || reading || copying || applying" @click="undoContinuation">撤销结果接力</button>
          </div>
        </div>
      </div>
    </section>
    <TransferActions v-if="output" source="file-translation" :data="{kind:'text',text:output}" />
  </ToolPageLayout>
</template>
<style scoped>
.translation-workspace, .translation-field { display:grid; grid-template-columns:minmax(0,1fr); gap:10px; min-width:0; align-content:start; }
.translation-workspace p { margin:0; color:var(--color-muted); overflow-wrap:anywhere; }
.translation-workspace label { font-weight:650; }
.translation-workspace select { width:fit-content; min-width:0; max-width:100%; padding:8px 12px; font:inherit; }
.translation-capability { display:flex; align-items:center; flex-wrap:wrap; gap:8px; padding:12px; background:var(--color-field); border-radius:var(--ui-control-radius); }
.translation-editors { display:grid; grid-template-columns:minmax(0,1fr); gap:16px; }
.translation-field textarea { width:100%; min-width:0; padding:12px; font:inherit; line-height:1.6; resize:vertical; }
.translation-result { padding:12px; background:var(--color-field); border-radius:var(--ui-control-radius); }
.actions { display:flex; flex-wrap:wrap; gap:8px; }
.actions button,.translation-capability button { min-height:44px; padding:8px 14px; border:1px solid var(--color-control-border); border-radius:var(--ui-control-radius); background:var(--color-surface); color:var(--color-text); font:inherit; cursor:pointer; max-width:100%; overflow-wrap:anywhere; }
.actions button:disabled { opacity:.6; }
.translation-count { font-size:var(--type-label); }
#translation-status { min-height:1.6em; }
progress { width:100%; }
@media(min-width:960px) { .translation-editors { grid-template-columns:repeat(2,minmax(0,1fr)); } }
</style>
