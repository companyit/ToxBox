<script setup lang="ts">
import TransferActions from "@/components/tools/TransferActions.vue"

import { defineAsyncComponent, computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import ToolPageLayout from '@/components/layout/ToolPageLayout.vue'
import { LocalOcrSession, inspectOcrImage, validateOcrFile, compactHanWhitespace, overallOcrProgress, type OcrLanguage, type OcrStage } from '@/utils/imageOcr'

const ExtractedTextCleanup = defineAsyncComponent(() => import('@/components/tools/ExtractedTextCleanup.vue'))
const file=shallowRef<File>(), sourceBytes=shallowRef<Uint8Array>(), dimensions=ref(''), previewUrl=ref(''), checking=ref(false)
const language=ref<OcrLanguage>('eng+chi_sim'), busy=ref(false), status=ref('请选择本地图片。')
const rawResult=ref(''), compact=ref(false), url=ref(''), progress=ref(0), picker=ref<HTMLInputElement>(), start=ref<HTMLButtonElement>(), resultEditor=ref<HTMLTextAreaElement>()
let session:LocalOcrSession|undefined, timer:ReturnType<typeof setTimeout>|undefined, revision=0, selectionRevision=0, exportRevision=0
const stageText:Record<OcrStage,string>={load:'加载本地识别引擎',loadLanguage:'加载同源语言模型',initialize:'初始化识别引擎',recognize:'识别图片文字'}
const result=computed(()=>compact.value?compactHanWhitespace(rawResult.value):rawResult.value)
const canCopy=computed(()=>!!result.value&&!busy.value)
function revokeDownload(){exportRevision++;if(url.value)URL.revokeObjectURL(url.value);url.value=''}
function invalidate(){
  revision++;session?.close();session=undefined;clearTimeout(timer);busy.value=false;rawResult.value='';compact.value=false;progress.value=0
  revokeDownload()
}
function releaseSelection(){
  selectionRevision++;checking.value=false;sourceBytes.value=undefined;file.value=undefined;dimensions.value=''
  if(previewUrl.value)URL.revokeObjectURL(previewUrl.value)
  previewUrl.value=''
}
function clear(){invalidate();releaseSelection();if(picker.value)picker.value.value='';status.value='已清空。'}
watch(language,()=>{invalidate();status.value=checking.value?'正在检查图片…':sourceBytes.value?'识别语言已更改，请重新识别。':'请选择有效本地图片。'},{flush:'sync'})
async function select(event:Event){
  const target=event.target as HTMLInputElement,next=target.files?.[0];target.value=''
  if(!next)return
  invalidate();releaseSelection()
  const current=selectionRevision
  try{
    validateOcrFile(next);file.value=next;checking.value=true;status.value='正在检查图片…'
    const bytes=new Uint8Array(await next.arrayBuffer())
    if(current!==selectionRevision)return
    const info=inspectOcrImage(bytes,next.name)
    sourceBytes.value=bytes;dimensions.value=`${info.width} × ${info.height} 像素`
    try{previewUrl.value=URL.createObjectURL(next.slice(0,next.size,info.type))}
    catch{previewUrl.value=''}
    status.value=previewUrl.value?'图片已选择，请开始识别。':'图片已检查，预览不可用，可开始识别。'
  }catch(error){if(current===selectionRevision)status.value=error instanceof Error?error.message:'无法读取图片。'}
  finally{if(current===selectionRevision)checking.value=false}
}
async function cancel(){invalidate();status.value='已取消识别，可重试。';await nextTick();start.value?.focus()}
function previewFailed(event:Event){
  if((event.target as HTMLImageElement).src!==previewUrl.value)return
  URL.revokeObjectURL(previewUrl.value);previewUrl.value=''
}
function refreshDownload(){
  revokeDownload()
  if(!result.value.trim())return
  try{url.value=URL.createObjectURL(new Blob([result.value],{type:'text/plain;charset=utf-8'}));status.value='识别完成，请核对原图与文字。'}
  catch{status.value='识别完成，无法创建下载链接，可复制文字。'}
}
watch(compact,()=>{if(rawResult.value)refreshDownload()},{flush:'sync'})
async function run(){
  if(!sourceBytes.value||checking.value)return
  invalidate();const current=revision,bytes=sourceBytes.value;busy.value=true;status.value='正在启动本地识别…'
  timer=setTimeout(()=>{if(current===revision){invalidate();status.value='识别超过60秒，已停止，请尝试缩小图片。'}},60000)
  try{
    session=new LocalOcrSession(location.origin,(stage,value)=>{
      if(current===revision){status.value=stageText[stage]+'…';progress.value=overallOcrProgress(stage,value,progress.value)}
    })
    const text=await session.recognize(bytes,language.value)
    if(current!==revision)return
    invalidate()
    if(!text.trim()){status.value='未识别到文字，请尝试更清晰的图片。';return}
    rawResult.value=text;refreshDownload()
  }catch(error){if(current===revision){invalidate();status.value=error instanceof Error?error.message:'本地识别失败。'}}
}
async function copy(){
  if(!canCopy.value)return
  const current=exportRevision,text=result.value
  try{await navigator.clipboard.writeText(text);if(current===exportRevision)status.value='文字已复制。'}
  catch{if(current===exportRevision){status.value='无法自动复制，请选中结果后手动复制。';resultEditor.value?.focus();resultEditor.value?.select()}}
}
onMounted(()=>window.addEventListener('pagehide',clear))
onBeforeUnmount(()=>{window.removeEventListener('pagehide',clear);clear()})
</script>
<template>
  <ToolPageLayout page-name="image-ocr">
    <section class="ocr-workspace">
      <p>图片只在当前浏览器中处理。支持一张普通 JPG/PNG，最多10 MiB、2000万像素；识别准确率受清晰度、字体和排版影响。</p>
      <label for="ocr-file">选择图片</label>
      <input id="ocr-file" ref="picker" type="file" accept=".jpg,.jpeg,.png,image/jpeg,image/png" @change="select">
      <p v-if="file" class="ocr-filename">{{ file.name }} · {{ file.size.toLocaleString('zh-CN') }} 字节<template v-if="dimensions"> · {{ dimensions }}</template></p>
      <label for="ocr-language">识别语言</label>
      <select id="ocr-language" v-model="language">
        <option value="eng+chi_sim">简体中文 + 英文</option>
        <option value="chi_sim">简体中文</option>
        <option value="eng">英文</option>
      </select>
      <div class="ocr-actions">
        <button ref="start" class="action-primary" type="button" :disabled="!sourceBytes||busy||checking" @click="run">开始识别</button>
        <button v-if="busy" type="button" @click="cancel">取消识别</button>
        <button type="button" @click="clear">清空</button>
      </div>
      <p id="ocr-status" role="status">{{ status }}</p>
      <progress v-if="busy" :value="progress" max="100" aria-label="识别总进度" />
      <div class="ocr-review" :class="{'has-preview':!!previewUrl}">
        <figure v-if="previewUrl" class="ocr-preview">
          <figcaption>原图预览</figcaption>
          <img :src="previewUrl" alt="待识别的本地原图" @error="previewFailed">
        </figure>
        <div class="ocr-output">
          <label for="ocr-result">识别结果（只读）</label>
          <textarea id="ocr-result" ref="resultEditor" :value="result" rows="12" readonly spellcheck="false" autocomplete="off" />
          <label v-if="rawResult" class="ocr-option"><input v-model="compact" type="checkbox"> 合并相邻汉字间空格</label>
          <div class="ocr-actions">
            <button type="button" :disabled="!canCopy" @click="copy">复制文字</button>
            <a v-if="url" :href="url" download="recognized.txt">下载 TXT</a>
          </div>
        </div>
      </div>
      <ExtractedTextCleanup v-if="result" :text="result" />
      <p>首次识别按需加载本站语言模型和引擎。默认保留原始识别文字，按需合并汉字空格，下载与当前显示一致。</p>
    </section>
    <TransferActions v-if="result" source="image-ocr" :data="{kind:'text',text:result}" />
  </ToolPageLayout>
</template>
<style scoped>
.ocr-workspace,.ocr-output,.ocr-review{display:grid;gap:.75rem;min-width:0}
.ocr-workspace :is(input,textarea,select,progress){max-width:100%;min-width:0}
.ocr-filename{overflow-wrap:anywhere}
.ocr-actions{display:flex;gap:.5rem;flex-wrap:wrap;align-items:center}
.ocr-actions a,.ocr-option{min-height:44px;display:inline-flex;align-items:center;gap:.5rem}
.ocr-preview{margin:0;min-width:0;display:grid;align-content:start;gap:.5rem}
.ocr-preview img{display:block;width:100%;max-height:320px;object-fit:contain;background:var(--color-field);border:1px solid var(--color-border);border-radius:var(--ui-control-radius)}
@media(min-width:960px){.ocr-review.has-preview{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}}
</style>
