<script setup lang="ts">
import { defineAsyncComponent, computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { extractDocxText, type PreviewNode } from '@/utils/docxPreview'
const ExtractedTextCleanup = defineAsyncComponent(() => import('./ExtractedTextCleanup.vue'))
const props = defineProps<{ model: PreviewNode[] }>()
const text = computed(() => {
  try { return extractDocxText(props.model) }
  catch { return '' }
})
const status = ref(''), url = ref(''), expanded = ref(false), editor = ref<HTMLTextAreaElement>()
let version = 0
function reset() {
  version++
  if (url.value) URL.revokeObjectURL(url.value)
  url.value = ''
  expanded.value = false
  status.value = ''
}
async function copy() {
  const revision = version
  try {
    await navigator.clipboard.writeText(text.value)
    if (revision === version) status.value = '正文已复制。'
  } catch {
    if (revision !== version) return
    expanded.value = true
    await nextTick()
    if (revision !== version) return
    editor.value?.focus()
    editor.value?.select()
    status.value = '无法自动复制，已选中正文，请手动复制。'
  }
}
function download() {
  try {
    if (!url.value) url.value = URL.createObjectURL(new Blob([text.value], { type: 'text/plain;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url.value
    link.download = 'document-text.txt'
    link.click()
    status.value = '已请求下载正文，请确认浏览器保存结果。'
  } catch { status.value = '无法创建正文下载，请重试或复制正文。' }
}
watch(() => props.model, reset, { flush: 'sync' })
onMounted(() => window.addEventListener('pagehide', reset))
onBeforeUnmount(() => { reset(); window.removeEventListener('pagehide', reset) })
</script>
<template>
  <section class="file-continuation" aria-label="文档后续处理">
    <h2>提取文档正文</h2>
    <p>直接使用简版预览中的文字，保留段落与表格分隔，省略图片及排版。</p>
    <p v-if="!text.trim()">没有可提取文字或正文超过限额。</p>
    <div class="actions">
      <button class="primary-action" type="button" :disabled="!text.trim()" @click="copy">复制正文</button>
      <button type="button" :disabled="!text.trim()" @click="download">下载正文 TXT</button>
      <button type="button" :disabled="!text.trim()" :aria-expanded="expanded" @click="expanded = !expanded">{{ expanded ? '收起正文' : '查看正文' }}</button>
    </div>
    <textarea v-if="expanded" ref="editor" aria-label="提取的正文" :value="text" readonly rows="8" />
    <ExtractedTextCleanup v-if="text.trim()" :text="text" />
    <p class="continuation-status" aria-live="polite">{{ status }}</p>
  </section>
</template>
