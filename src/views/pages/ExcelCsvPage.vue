<script setup lang="ts">
import { reference } from '@/data/toolReferences/excelCsv'
import TransferActions from "@/components/tools/TransferActions.vue"
import { consumeToolTransfer } from "@/utils/toolTransfer"

import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import ToolPageLayout from '@/components/layout/ToolPageLayout.vue'
import { EXCEL_FILE_LIMIT } from '@/utils/excelCsvLimits'
import type { ExcelBook } from '@/utils/excelCsv'

const direction = ref<'csv-to-excel'|'excel-to-csv'>('csv-to-excel')
const input=ref(''), selected=ref(0), book=shallowRef<ExcelBook>(), rows=shallowRef<string[][]>(), output=shallowRef<ArrayBuffer|string>()
const status=ref(''), busy=ref(false), fileInput=ref<HTMLInputElement>(), editor=ref<HTMLTextAreaElement>(), action=ref<HTMLButtonElement>()
let revision=0, url=''
const columns=computed(()=>rows.value?.[0]?.length??0)
function revoke(){if(url)URL.revokeObjectURL(url);url=''}
function invalidate(){revision++;busy.value=false;revoke();rows.value=undefined;output.value=undefined;status.value=''}
function clearContent(){invalidate();book.value=undefined;selected.value=0;input.value='';if(fileInput.value)fileInput.value.value=''}
watch(direction,clearContent,{flush:'sync'})
watch(input,()=>invalidate(),{flush:'sync'})
watch(selected,()=>invalidate(),{flush:'sync'})
function message(error:unknown){return error instanceof Error?error.message:'无法完成转换。'}
async function importFile(event:Event){
  const target=event.target as HTMLInputElement,file=target.files?.[0];target.value=''
  if(!file)return
  invalidate();book.value=undefined;selected.value=0
  const current=revision;busy.value=true
  try{
    if(direction.value==='csv-to-excel'){
      if(!/\.csv$/i.test(file.name)||file.size>400003)throw Error('请选择不超过400003字节的UTF-8 CSV文件。')
      const bytes=await file.arrayBuffer()
      if(current!==revision)return
      const text=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(bytes)
      if(text.length>100000)throw Error('CSV 输入超过100,000码元。')
      input.value=text;status.value='CSV 已读取，请点击转换。'
    }else{
      if(!/\.xlsx$/i.test(file.name)||file.size>EXCEL_FILE_LIMIT)throw Error('请选择不超过2 MiB的 .xlsx 文件。')
      const bytes=await file.arrayBuffer()
      if(current!==revision)return
      const {openExcel}=await import('@/utils/excelCsv')
      if(current!==revision)return
      const result=await openExcel(bytes)
      if(current!==revision)return
      book.value=result;status.value='工作簿已读取，请选择工作表并转换。'
    }
  }catch(error){if(current===revision)status.value=error instanceof TypeError?'文件编码或内容无效。':message(error)}
  finally{if(current===revision)busy.value=false}
}
async function convert(downloadAfter: boolean){
  if(busy.value)return
  if(downloadAfter && output.value !== undefined){download();return}
  invalidate()
  const current=revision;busy.value=true
  try{
    const {csvToExcel,excelSheetToCsv}=await import('@/utils/excelCsv')
    if(current!==revision)return
    if(direction.value==='csv-to-excel'){
      const result=await csvToExcel(input.value)
      if(current!==revision)return
      output.value=result.buffer;rows.value=result.rows
    }else{
      if(!book.value)throw Error('请先选择 Excel 工作簿。')
      const result=excelSheetToCsv(book.value,selected.value)
      output.value=result.csv;rows.value=result.rows
    }
    status.value='转换完成，请核对预览后下载。'
    if(downloadAfter && current===revision)download()
  }catch(error){if(current===revision)status.value=message(error)}
  finally{if(current===revision)busy.value=false}
}
async function cancel(){invalidate();status.value='已取消，可重新操作。';await nextTick();(action.value?.disabled?fileInput.value:action.value)?.focus()}
function download(){
  if(output.value===undefined)return
  try{
    const excel=direction.value==='csv-to-excel'
    if(!url)url=URL.createObjectURL(new Blob([output.value],{type:excel?'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet':'text/csv;charset=utf-8'}))
    const link=document.createElement('a');link.href=url;link.download=excel?'converted.xlsx':'converted.csv';link.click()
    status.value='已请求浏览器下载，请确认实际保存。'
  }catch{revoke();status.value='无法启动下载，请重试。'}
}
onMounted(() => { window.addEventListener('pagehide', clearContent); const data = consumeToolTransfer('excel-csv'); if (data?.kind === 'text' && !input.value) { input.value=data.text; status.value='已接力 CSV，请核对后转换。' } })
onBeforeUnmount(()=>{window.removeEventListener('pagehide',clearContent);clearContent()})
</script>

<template>
  <ToolPageLayout page-name="excel-csv" :reference="reference">
    <section class="excel-workspace">
      <label for="excel-direction">转换方向</label>
      <select id="excel-direction" v-model="direction"><option value="csv-to-excel">CSV → Excel (.xlsx)</option><option value="excel-to-csv">Excel (.xlsx) → CSV</option></select>
      <p>本地处理 UTF-8 CSV 和普通 .xlsx，最多 1,000 行、100 列，单元格最多 32,767 个码元、253 个换行。CSV 转 Excel 将所有字段写为文本；Excel 转 CSV 使用底层值，日期、样式及格式不复原，包含公式的工作表拒绝转换。</p>
      <label for="excel-file">选择{{ direction==='csv-to-excel'?' CSV':' Excel' }}文件</label>
      <input id="excel-file" ref="fileInput" type="file" :accept="direction==='csv-to-excel'?'.csv,text/csv':'.xlsx'" @change="importFile">
      <template v-if="direction==='csv-to-excel'">
        <label for="excel-source">CSV 原文</label>
        <textarea id="excel-source" ref="editor" v-model="input" rows="8" autocomplete="off" spellcheck="false" />
      </template>
      <template v-if="book">
        <label for="excel-sheet">工作表</label>
        <select id="excel-sheet" v-model="selected"><option v-for="(sheet,index) in book.sheets" :key="index" :value="index">{{ sheet.name }}</option></select>
      </template>
      <div class="excel-actions">
        <button ref="action" type="button" class="action-primary" :disabled="busy || (direction==='excel-to-csv'&&!book)" @click="convert(false)">开始转换</button>
        <button type="button" :disabled="busy || (direction==='excel-to-csv'&&!book)" @click="convert(true)">转换并下载</button>
        <button v-if="busy" type="button" @click="cancel">取消</button>
        <button type="button" @click="clearContent">清空</button>
      </div>
      <p role="status">{{ busy?'正在处理…':status }}</p>
      <template v-if="rows">
        <p>{{ rows.length }} 行，{{ columns }} 列。预览前 12 行、12 列；下载包含完整结果。</p>
        <div class="excel-preview" role="region" aria-label="转换表格预览" tabindex="0">
          <table><tbody><tr v-for="(row,i) in rows.slice(0,12)" :key="i"><td v-for="(cell,j) in row.slice(0,12)" :key="j">{{ cell }}</td></tr></tbody></table>
        </div>
        <button type="button" @click="download">下载{{ direction==='csv-to-excel'?' Excel':' CSV' }}</button>
        <p>CSV 文件中的公式样文本可能被其他表格软件解释，导入时请选择文本格式。</p>
      </template>
    </section>
    <TransferActions v-if="typeof output === 'string' && output" source="excel-csv" :data="{kind:'text',text:output}" />
  </ToolPageLayout>
</template>
<style scoped>
.excel-workspace { display:grid; gap:.75rem; min-width:0; }
.excel-workspace :is(input,textarea,select) { max-width:100%; min-width:0; }
.excel-actions { display:flex; flex-wrap:wrap; gap:.5rem; }
.excel-preview { overflow:auto; max-width:100%; }
table { border-collapse:collapse; min-width:100%; }
td { border:1px solid currentColor; padding:.5rem; max-width:24rem; overflow-wrap:anywhere; white-space:pre-wrap; }
</style>
