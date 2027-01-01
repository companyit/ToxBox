<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { cleanupText, CLEANUP_INPUT_LIMIT } from '@/utils/textCleanup'
import ResultTextStats from './ResultTextStats.vue'

const props = defineProps<{ text: string }>()
const trim = ref(true), removeEmpty = ref(false), output = ref<string>(), status = ref(''), url = ref('')
const copying = ref(false), editor = ref<HTMLTextAreaElement>()
const eligible = computed(() => props.text.length > 0 && props.text.length <= CLEANUP_INPUT_LIMIT && (trim.value || removeEmpty.value))
let version = 0
function reset() {
  version++
  if (url.value) URL.revokeObjectURL(url.value)
  url.value = ''
  output.value = undefined
  copying.value = false
  status.value = ''
}
function run() {
  if (!eligible.value) return
  reset()
  let text = props.text
  for (const operation of [...(trim.value ? ['trim' as const] : []), ...(removeEmpty.value ? ['remove-empty' as const] : [])]) {
    const result = cleanupText({ input: text, operation })
    if (result.status === 'error') { status.value = result.message; return }
    text = result.status === 'success' ? result.output : ''
  }
  output.value = text
  status.value = text ? '整理完成，请核对文字。' : '整理完成，结果为空。'
}
async function copy() {
  if (!output.value || copying.value) return
  const revision = version
  copying.value = true
  try {
    await navigator.clipboard.writeText(output.value)
    if (revision === version) status.value = '整理结果已复制。'
  } catch {
    if (revision === version) {
      status.value = '无法自动复制，请手动复制已选中的文字。'
      editor.value?.focus(); editor.value?.select()
    }
  } finally { if (revision === version) copying.value = false }
}
function download() {
  if (output.value === undefined) return
  try {
    if (!url.value) url.value = URL.createObjectURL(new Blob([output.value], { type: 'text/plain;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url.value; link.download = 'cleaned-text.txt'; link.click()
    status.value = '已请求下载整理结果，请确认实际保存。'
  } catch { status.value = '无法启动下载，请重试。' }
}
watch([() => props.text, trim, removeEmpty], reset, { flush: 'sync' })
onMounted(() => window.addEventListener('pagehide', reset))
onBeforeUnmount(() => { reset(); window.removeEventListener('pagehide', reset) })
</script>
<template>
  <section class="file-continuation" aria-label="提取文字整理">
    <h2>继续整理文字</h2>
    <p>使用当前提取结果，按顺序清理空白。行首尾的制表符也会移除，原文字仍可查看和下载。</p>
    <p v-if="text.length > CLEANUP_INPUT_LIMIT">正文超过10万个码元，无法直接整理。</p>
    <div class="actions">
      <label><input v-model="trim" type="checkbox"> 清理每行首尾空白</label>
      <label><input v-model="removeEmpty" type="checkbox"> 删除空白行</label>
    </div>
    <div class="actions">
      <button class="primary-action" type="button" :disabled="!eligible" @click="run">整理提取文字</button>
      <button v-if="output !== undefined" type="button" :disabled="!output || copying" @click="copy">复制整理结果</button>
      <button v-if="output !== undefined" type="button" @click="download">下载整理结果 TXT</button>
    </div>
    <template v-if="output !== undefined">
      <textarea ref="editor" :value="output" readonly rows="6" aria-label="整理结果" />
      <ResultTextStats :text="output" />
    </template>
    <p class="continuation-status" aria-live="polite">{{ status }}</p>
  </section>
</template>

<style scoped>
.actions label { display: inline-flex; align-items: center; gap: 8px; min-height: 44px; max-width: 100%; }
.actions label input { flex-shrink: 0; }
</style>
