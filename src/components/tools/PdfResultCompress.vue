<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { PdfCompressResult } from '@/utils/pdfCompress'

const props = defineProps<{ file: File; pages: number }>()
const busy = ref(false), status = ref(''), url = ref(''), start = ref<HTMLButtonElement>()
const eligible = computed(() => props.file.size > 0 && props.file.size <= 20 * 1024 ** 2 && props.pages > 0 && props.pages <= 100)
let worker: Worker | undefined, timer: ReturnType<typeof setTimeout> | undefined, version = 0
function reset() {
  version++
  worker?.terminate()
  worker = undefined
  clearTimeout(timer)
  busy.value = false
  if (url.value) URL.revokeObjectURL(url.value)
  url.value = ''
  status.value = ''
}
function cancel() {
  reset()
  status.value = '已取消压缩，可重新处理。'
  void nextTick(() => start.value?.focus())
}
function compress() {
  if (!eligible.value || busy.value) return
  reset()
  const revision = version
  busy.value = true
  status.value = '正在本地无损压缩…'
  function fail(message: string) {
    if (revision !== version) return
    reset()
    status.value = message
  }
  try {
    worker = new Worker(new URL('../../workers/pdfCompress.worker.ts', import.meta.url), { type: 'module' })
    worker.onerror = () => fail('PDF 压缩失败，请重试。')
    timer = setTimeout(() => fail('压缩超过 30 秒，已停止。'), 30000)
    worker.onmessage = (event: MessageEvent<({ ok: true } & PdfCompressResult) | { ok: false; message: string }>) => {
      if (revision !== version) return
      const result = event.data
      if (!result.ok) { fail(result.message); return }
      try {
        const output = result.unchanged ? props.file : new Blob([new Uint8Array(result.bytes)], { type: 'application/pdf' })
        if (result.pages !== props.pages || output.size > props.file.size) { fail('压缩结果检查失败，请下载原 PDF。'); return }
        reset()
        url.value = URL.createObjectURL(output)
        status.value = result.unchanged ? '没有进一步缩小，提供原文件。' : `压缩完成，${(props.file.size / 1024).toFixed(1)} KiB → ${(output.size / 1024).toFixed(1)} KiB。`
      } catch { reset(); status.value = '无法创建下载链接，请重试。' }
    }
    worker.postMessage({ file: props.file, mode: 'lossless' })
  } catch { fail('无法启动 PDF 压缩，请重试。') }
}
watch(() => props.file, reset, { flush: 'sync' })
onMounted(() => window.addEventListener('pagehide', reset))
onBeforeUnmount(() => { reset(); window.removeEventListener('pagehide', reset) })
</script>

<template>
  <section class="file-continuation" aria-label="PDF 后续处理">
    <h2>继续优化 PDF</h2>
    <p>直接对当前 PDF 无损压缩，可保留原文件下载。最多 20 MiB、100 页。</p>
    <p v-if="!eligible">当前结果超过压缩限额或页数无效，请调整后重新生成。</p>
    <div class="actions">
      <button ref="start" class="primary-action" type="button" :disabled="!eligible || busy" @click="compress">无损压缩当前 PDF</button>
      <button v-if="busy" type="button" @click="cancel">取消压缩</button>
      <a v-if="url" :href="url" :download="file.name.replace(/\.pdf$/i, '-optimized.pdf')">下载优化 PDF</a>
    </div>
    <p class="continuation-status" aria-live="polite">{{ status }}</p>
  </section>
</template>
