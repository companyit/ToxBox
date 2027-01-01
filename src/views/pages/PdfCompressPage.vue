<script setup lang="ts">
import { reference } from '@/data/toolReferences/pdfCompress'
import TransferActions from "@/components/tools/TransferActions.vue"
import { consumeToolTransfer } from "@/utils/toolTransfer"

import { computed, ref, shallowRef, onMounted, onBeforeUnmount, watch } from 'vue'
import ToolPageLayout from '@/components/layout/ToolPageLayout.vue'
import { validateOrganizerFile } from '@/utils/pdfOrganizerPlan'
import type { PdfCompressMode, PdfCompressResult } from '@/utils/pdfCompress'

const file=shallowRef<File>(), mode=ref<PdfCompressMode>('lossless'), busy=ref(false), status=ref('请选择本地 PDF。')
const summary=shallowRef<Omit<PdfCompressResult,'bytes'>>(), url=ref(''), picker=ref<HTMLInputElement>(), start=ref<HTMLButtonElement>()
let worker:Worker|undefined, timer:ReturnType<typeof setTimeout>|undefined, version=0
const reduction=computed(()=>summary.value?100*(summary.value.originalBytes-resultSize.value)/summary.value.originalBytes:0)
const resultSize=ref(0)
const pdfResult=shallowRef<File>()
function invalidate(){
  version++;worker?.terminate();worker=undefined;clearTimeout(timer);busy.value=false
  if(url.value)URL.revokeObjectURL(url.value)
  pdfResult.value=undefined;url.value='';summary.value=undefined;resultSize.value=0
}
function clear(){invalidate();file.value=undefined;mode.value='lossless';if(picker.value)picker.value.value='';status.value='已清空。'}
watch(mode,()=>{invalidate();status.value=file.value?'模式已更新，请重新压缩。':'请选择本地 PDF。'},{flush:'sync'})
function select(event:Event){
  const target=event.target as HTMLInputElement,next=target.files?.[0];target.value=''
  if (next) acceptFile(next)
}
function acceptFile(next: File) {
  invalidate();file.value=undefined
  try{validateOrganizerFile(next);file.value=next;status.value='文件已选择，请开始压缩。'}
  catch(error){status.value=error instanceof Error?error.message:'请选择有效 PDF。'}
}
function cancel(){invalidate();status.value='已取消，可重新压缩。';start.value?.focus()}
function run(){
  if(!file.value)return
  invalidate();const current=version;busy.value=true;status.value='正在压缩并核对文件…'
  try{
    worker=new Worker(new URL('../../workers/pdfCompress.worker.ts',import.meta.url),{type:'module'})
    timer=setTimeout(()=>{if(current===version){invalidate();status.value='处理超过30秒，已停止，请减少文件后重试。'}},30000)
    worker.onerror=()=>{if(current===version){invalidate();status.value='PDF 处理失败，请重试。'}}
    worker.onmessage=event=>{
      if(current!==version)return
      const result=event.data as (PdfCompressResult&{ok:true})|{ok:false;message:string}
      invalidate()
      if(!result.ok){status.value=result.message;return}
      try{
        const {bytes,...stats}=result
        pdfResult.value=new File([Uint8Array.from(bytes)],'compressed.pdf',{type:'application/pdf'});url.value=URL.createObjectURL(pdfResult.value)
        summary.value=stats;resultSize.value=bytes.byteLength
        status.value=result.unchanged?'未能获得更小的结果，提供已检查的原始文件。':'压缩完成，页数及页面几何核对通过。'
      }catch{invalidate();status.value='无法创建下载链接，请重试。'}
    }
    worker.postMessage({file:file.value,mode:mode.value})
  }catch{invalidate();status.value='无法启动本地 Worker，请重试或更新浏览器。'}
}
onMounted(() => { window.addEventListener('pagehide', clear); const data = consumeToolTransfer('pdf-compress'); if (data?.kind === 'file' && !file.value) acceptFile(data.file) })
onBeforeUnmount(()=>{window.removeEventListener('pagehide',clear);clear()})
</script>

<template>
  <ToolPageLayout page-name="pdf-compress" :reference="reference">
    <section class="compress-workspace">
      <p>请选择一份本地 PDF（最多 20 MiB、100 页）。默认无损优化；可选 JPEG 图片压缩，保留页面文本及布局，不整页转换为图片。</p>
      <label for="pdf-compress-file">选择 PDF 文件</label>
      <input id="pdf-compress-file" ref="picker" type="file" accept=".pdf,application/pdf" @change="select">
      <p v-if="file" class="file-summary">{{ file.name }} · {{ file.size.toLocaleString('zh-CN') }} 字节</p>
      <fieldset><legend>压缩模式</legend>
        <label><input v-model="mode" type="radio" value="lossless"> 无损优化（推荐）</label>
        <label><input v-model="mode" type="radio" value="images"> 图片压缩（有损）</label>
        <p v-if="mode==='images'">仅尝试符合条件的普通 RGB JPEG 图片，最长边 1600 像素、JPEG 质量 80%；复杂图片保持原样，视觉细节可能改变，请核对结果。</p>
        <p v-else>压缩支持的无过滤数据流并优化对象存储，不改变图像像素，也不会保证每份文件都变小。</p>
      </fieldset>
      <div class="compress-actions">
        <button ref="start" class="action-primary" type="button" :disabled="!file||busy" @click="run">开始压缩</button>
        <button v-if="busy" type="button" @click="cancel">取消处理</button>
        <button type="button" @click="clear">清空</button>
      </div>
      <p role="status">{{ status }}</p>
      <dl v-if="summary" class="compress-results">
        <div><dt>原文件</dt><dd>{{ summary.originalBytes.toLocaleString('zh-CN') }} 字节</dd></div>
        <div><dt>结果文件</dt><dd>{{ resultSize.toLocaleString('zh-CN') }} 字节</dd></div>
        <div><dt>节省空间</dt><dd>{{ (summary.originalBytes-resultSize).toLocaleString('zh-CN') }} 字节（{{ reduction.toFixed(1) }}%）</dd></div>
        <div><dt>页数</dt><dd>{{ summary.pages }}</dd></div>
        <div><dt>优化流</dt><dd>{{ summary.streams }}</dd></div>
        <div><dt>重新压缩图片</dt><dd>{{ summary.images }}</dd></div>
      </dl>
      <a v-if="url" :href="url" :download="summary?.unchanged?'original.pdf':'compressed.pdf'">下载{{ summary?.unchanged?'原始':'压缩后' }} PDF</a>
      <p>不支持加密、表单或数字签名文件。请核对下载结果；高级 PDF 功能、PDF/A 合规及安全清洗不作保证。文件只在浏览器内处理，30 秒超时停止。</p>
    </section>
    <TransferActions v-if="pdfResult" source="pdf-compress" :data="{kind:'file',file:pdfResult}" />
  </ToolPageLayout>
</template>
<style scoped>
.compress-workspace{display:grid;gap:1rem;min-width:0}
.compress-workspace fieldset{display:grid;gap:.5rem;min-width:0}
.compress-workspace input[type=file]{max-width:100%;min-width:0}
.file-summary{overflow-wrap:anywhere}
.compress-actions{display:flex;flex-wrap:wrap;gap:.5rem}
.compress-results{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,9rem),1fr));gap:.75rem}
.compress-results div{padding:.5rem;border:1px solid var(--color-border);border-radius:.5rem;min-width:0}
.compress-results dd{margin:0;overflow-wrap:anywhere;font-weight:600}
</style>
