import { inspectImage } from './imageInspect'
import { IMAGE_PDF_LIMITS } from './imagePdfLimits'

export type OcrLanguage = 'eng' | 'chi_sim' | 'eng+chi_sim'
export const OCR_RESULT_LIMIT = 100000
export function validateOcrFile(file: Pick<File,'name'|'size'>) {
  if (!/\.(png|jpe?g)$/i.test(file.name)||!file.size||file.size>IMAGE_PDF_LIMITS.fileBytes) throw Error('请选择非空 JPG 或 PNG 图片，每张最多 10 MiB。')
}
export function inspectOcrImage(bytes: Uint8Array, name: string) {
  try {return inspectImage(bytes,name)}
  catch {throw Error('图片格式无效或超限，请使用普通 JPG/PNG，最多 2000 万像素。')}
}
export function validOcrLanguage(language: string): language is OcrLanguage {return ['eng','chi_sim','eng+chi_sim'].includes(language)}
export type OcrStage = 'load' | 'loadLanguage' | 'initialize' | 'recognize'
interface OcrMessage {jobId:string;workerId:string;action:OcrStage;status:'progress'|'resolve'|'reject';data:unknown}
export class LocalOcrSession {
  private worker: Worker
  private closed=false
  private current?: {jobId:string;action:OcrStage;resolve:(data:unknown)=>void;reject:(error:Error)=>void}
  private nextId=0
  private readonly root: string
  constructor(origin: string, private progress: (stage:OcrStage, value:number)=>void) {
    this.root=new URL('/ocr-assets/',origin).href
    this.worker=new Worker(new URL('worker-local.js',this.root))
    this.worker.onmessage=(event:MessageEvent<OcrMessage>)=>{
      const message=event.data, job=this.current
      if(this.closed||!job||message.workerId!=='local-ocr'||message.jobId!==job.jobId||message.action!==job.action)return
      if(message.status==='progress'){
        const data=message.data as {progress?:number}
        this.progress(job.action,Number.isFinite(data?.progress)?Math.max(0,Math.min(1,data.progress!)):0)
        return
      }
      this.current=undefined
      if(message.status==='resolve')job.resolve(message.data)
      else job.reject(Error('本地识别失败，请检查图片或稍后重试。'))
    }
    this.worker.onerror=()=>this.close('本地识别资源加载或运行失败。')
    this.worker.onmessageerror=()=>this.close('本地识别消息无效。')
  }
  private job(action:OcrStage,payload:object,transfer:Transferable[]=[]){
    if(this.closed||this.current)return Promise.reject(Error('识别任务已停止。'))
    return new Promise<unknown>((resolve,reject)=>{
      const jobId=String(++this.nextId)
      this.current={jobId,action,resolve,reject}
      try{this.worker.postMessage({workerId:'local-ocr',jobId,action,payload},transfer)}
      catch{this.current=undefined;reject(Error('无法启动识别。'))}
    })
  }
  async recognize(bytes: Uint8Array, language: OcrLanguage):Promise<string>{
    if(!validOcrLanguage(language))throw Error('不支持的识别语言。')
    await this.job('load',{options:{lstmOnly:true,corePath:new URL('tesseract-core-lstm.js',this.root).href,logging:false}})
    await this.job('loadLanguage',{langs:language,options:{langPath:new URL('lang/',this.root).href,gzip:true,cacheMethod:'none',lstmOnly:true}})
    await this.job('initialize',{langs:language,oem:1,config:{}})
    const image=Uint8Array.from(bytes)
    const data=await this.job('recognize',{image,options:{tessedit_pageseg_mode:'3'},output:{text:true}},[image.buffer]) as {text?:unknown}
    if(typeof data?.text!=='string'||data.text.length>OCR_RESULT_LIMIT)throw Error('识别结果无效或超过100,000个码元。')
    return data.text
  }
  close(reason='识别任务已停止。'){
    if(this.closed)return
    this.closed=true;this.worker.terminate()
    const job=this.current;this.current=undefined;job?.reject(Error(reason))
  }
}

export function compactHanWhitespace(text: string): string {
  return text.replace(/(\p{Script=Han})[ \t\u00a0]+(?=\p{Script=Han})/gu, '$1')
}
export function overallOcrProgress(stage: OcrStage, value: number, previous: number): number {
  const ranges: Record<OcrStage, readonly [number, number]> = {
    load: [0, 20], loadLanguage: [20, 45], initialize: [45, 60], recognize: [60, 100],
  }
  const [start,end]=ranges[stage]
  const fraction=Number.isFinite(value)?Math.max(0,Math.min(1,value)):0
  return Math.max(previous,Math.round(start+(end-start)*fraction))
}
