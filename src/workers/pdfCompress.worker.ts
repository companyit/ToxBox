import { compressPdf, type PdfCompressMode } from '../utils/pdfCompress'
for(const method of ['log','warn','error','info','debug'] as const)console[method]=()=>{}
self.onmessage=async(event:MessageEvent<{file:File;mode:PdfCompressMode}>)=>{
  try{
    const result=await compressPdf(event.data.file,event.data.mode)
    self.postMessage({ok:true,...result},{transfer:[result.bytes.buffer as ArrayBuffer]})
  }catch(error){
    self.postMessage({ok:false,message:error instanceof Error&&/^(请选择|文件头|无法读取 PDF|不支持|PDF 页数|页面尺寸|压缩结果)/.test(error.message)?error.message:'PDF 压缩失败，请检查文件后重试。'})
  }
}
