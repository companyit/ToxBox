<script setup lang="ts">
import { defineAsyncComponent, computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import { imagePdfErrors, validateImageFiles, type ImagePdfErrorCode } from '@/utils/imagePdfLimits'
import type { ImagePdfOptions } from '@/utils/imagePdf'
const PdfResultCompress = defineAsyncComponent(() => import('./PdfResultCompress.vue'))

const props = defineProps<{ files: File[] }>()
const direction = ref<ImagePdfOptions['direction']>('portrait'), margin = ref<ImagePdfOptions['margin']>(12)
const pdf = shallowRef<File>(), url = ref(''), busy = ref(false), status = ref(''), start = ref<HTMLButtonElement>()
const problem = computed(() => {
  if (props.files.some(file => !/\.(jpe?g|png)$/i.test(file.name))) return '请选择 JPG/PNG 输出后继续生成 PDF。'
  try { validateImageFiles(props.files); return '' }
  catch (error) { return imagePdfErrors[(error as { code: ImagePdfErrorCode }).code] ?? imagePdfErrors.failed }
})
let worker: Worker | undefined, timer: ReturnType<typeof setTimeout> | undefined, version = 0
function reset() {
  version++
  worker?.terminate()
  worker = undefined
  clearTimeout(timer)
  busy.value = false
  if (url.value) URL.revokeObjectURL(url.value)
  url.value = ''
  pdf.value = undefined
  status.value = ''
}
function cancel() {
  reset()
  status.value = '已取消 PDF 生成，可重新处理。'
  void nextTick(() => start.value?.focus())
}
function generate() {
  if (busy.value || problem.value) return
  reset()
  const revision = version
  busy.value = true
  status.value = '正在从当前图片生成 PDF…'
  function fail(message: string) {
    if (revision !== version) return
    reset()
    status.value = message
  }
  try {
    worker = new Worker(new URL('../../workers/imagesToPdf.worker.ts', import.meta.url), { type: 'module' })
    worker.onerror = () => fail(imagePdfErrors.failed)
    timer = setTimeout(() => fail('生成超过 30 秒，已停止。'), 30000)
    worker.onmessage = (event: MessageEvent<{ ok: true; bytes: Uint8Array<ArrayBuffer> } | { ok: false; code: ImagePdfErrorCode }>) => {
      if (revision !== version) return
      const result = event.data
      if (!result.ok) { fail(imagePdfErrors[result.code] ?? imagePdfErrors.failed); return }
      try {
        const output = new File([result.bytes], 'processed-images.pdf', { type: 'application/pdf' })
        reset()
        url.value = URL.createObjectURL(output)
        pdf.value = output
        status.value = `PDF 已生成，共 ${props.files.length} 页。`
      } catch { reset(); status.value = '无法创建 PDF 下载链接，请重试。' }
    }
    worker.postMessage({ files: props.files, options: { direction: direction.value, margin: margin.value } })
  } catch { fail(imagePdfErrors.capability) }
}
watch([() => props.files, direction, margin], reset, { flush: 'sync' })
onMounted(() => window.addEventListener('pagehide', reset))
onBeforeUnmount(() => { reset(); window.removeEventListener('pagehide', reset) })
</script>

<template>
  <section class="file-continuation" aria-label="图片后续处理">
    <h2>继续生成 PDF</h2>
    <p>使用当前处理结果，按图片顺序一图一页，完整居中，透明区域铺白。原图片可继续下载。</p>
    <p v-if="problem">{{ problem }}</p>
    <div class="continuation-options">
      <label>A4 页面方向
    <select id="result-pdf-direction" v-model="direction" :disabled="!!problem || busy"><option value="portrait">纵向</option><option value="landscape">横向</option></select></label>
      <label>页面边距
    <select id="result-pdf-margin" v-model="margin" :disabled="!!problem || busy"><option :value="0">0 mm</option><option :value="12">12 mm</option><option :value="20">20 mm</option></select></label>
    </div>
    <div class="actions">
      <button ref="start" class="primary-action" type="button" :disabled="!!problem || busy" @click="generate">将结果生成 PDF</button>
      <button v-if="busy" type="button" @click="cancel">取消 PDF 生成</button>
      <a v-if="url" :href="url" download="processed-images.pdf">下载图片 PDF</a>
    </div>
    <p class="continuation-status" aria-live="polite">{{ status }}</p>
    <PdfResultCompress v-if="pdf" :file="pdf" :pages="files.length" />
  </section>
</template>
