import {expect,test,vi} from 'vitest'
import {inspectOcrImage,LocalOcrSession,validateOcrFile,validOcrLanguage} from '../../src/utils/imageOcr'
import {ocrResourceFiles} from '../../scripts/ocr-resources.mjs'
const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAFAAAAAoCAIAAADmAupWAAAAS0lEQVR4nO3PAQkAIBDAQJOYzrDGMoawP1iA3drnjmp9PwAGBgYGBgYeE3A94HrA9YDrAdcDrgdcD7gecD3gesD1gOsB1wOuB1zvAaPtHfFoIvElAAAAAElFTkSuQmCC','base64')
test('文件大小、扩展名、语言、图片签名边界',()=>{
 expect(()=>validateOcrFile({name:'sample.JPG',size:10*1024*1024})).not.toThrow()
 for(const file of [{name:'a.bmp',size:1},{name:'a.png',size:0},{name:'a.png',size:10*1024*1024+1}])expect(()=>validateOcrFile(file)).toThrow()
 expect(validOcrLanguage('eng+chi_sim')).toBe(true);expect(validOcrLanguage('fra')).toBe(false)
 expect(inspectOcrImage(png,'valid.png')).toMatchObject({width:80,height:40,type:'image/png'})
 expect(()=>inspectOcrImage(png.subarray(0,10),'broken.png')).toThrow()
})
test('固定OCR资源集及非空摘要',async()=>{
 const resources=await ocrResourceFiles()
 expect(resources.size).toBe(11)
 expect(resources.has('ocr-assets/tesseract-core-lstm.wasm')).toBe(true)
 expect(resources.has('ocr-assets/lang/eng.traineddata.gz')).toBe(true)
 expect(resources.has('ocr-assets/lang/chi_sim.traineddata.gz')).toBe(true)
 for(const resource of resources.values()){expect(resource.size).toBeGreaterThan(0);expect(resource.sha256).toMatch(/^[a-f\d]{64}$/)}
})
test('固定Worker协议、语言及禁缓存，取消初始化立即终止',async()=>{
 const messages:Record<string,unknown>[]=[]
 class FakeWorker {
  onmessage:((event:MessageEvent)=>void)|undefined
  onerror:unknown;onmessageerror:unknown
  terminate=vi.fn()
  postMessage(message:Record<string,unknown>){messages.push(message);queueMicrotask(()=>this.onmessage?.({data:{...message,status:'resolve',data:message.action==='recognize'?{text:'HELLO'}:undefined}} as MessageEvent))}
 }
 vi.stubGlobal('Worker',FakeWorker)
 try{
  const session=new LocalOcrSession('https://local.test',()=>{})
  expect(await session.recognize(new Uint8Array([1]),'eng')).toBe('HELLO')
  expect(messages.map(m=>m.action)).toEqual(['load','loadLanguage','initialize','recognize'])
  expect(messages[0]!.payload).toMatchObject({options:{corePath:'https://local.test/ocr-assets/tesseract-core-lstm.js'}})
  expect(messages[1]!.payload).toMatchObject({langs:'eng',options:{langPath:'https://local.test/ocr-assets/lang/',cacheMethod:'none'}})
  session.close()
  const cancelled=new LocalOcrSession('https://local.test',()=>{})
  const pending=cancelled.recognize(new Uint8Array([1]),'eng')
  cancelled.close()
  await expect(pending).rejects.toThrow('停止')
 }finally{vi.unstubAllGlobals()}
})

import {compactHanWhitespace,overallOcrProgress} from '../../src/utils/imageOcr'
test('汉字水平空格可逆派生，保留英文、换行及混合边界',()=>{
 const text='本 地 文字\nA B 中 文 C D\n甲\t乙\n甲\n乙'
 expect(compactHanWhitespace(text)).toBe('本地文字\nA B 中文 C D\n甲乙\n甲\n乙')
 expect(text).toContain('本 地')
})
test('多阶段进度单调，异常数值安全',()=>{
 let percent=0
 for(const [stage,value] of [['load',1],['loadLanguage',0],['loadLanguage',1],['initialize',0],['initialize',1],['recognize',.5],['recognize',0],['recognize',1]] as const){
  const next=overallOcrProgress(stage,value,percent);expect(next).toBeGreaterThanOrEqual(percent);percent=next
 }
 expect(percent).toBe(100)
 expect(overallOcrProgress('load',NaN,20)).toBe(20)
})
