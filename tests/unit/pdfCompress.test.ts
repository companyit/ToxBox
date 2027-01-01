import { expect,test,vi } from 'vitest'
import { PDFDocument, PDFName, PDFRawStream } from 'pdf-lib'
import { compressPdf } from '../../src/utils/pdfCompress'
import { makeCompressionFixture,pageContent } from '../helpers/pdfCompressFixture'
const file=(bytes:Uint8Array)=>new File([Uint8Array.from(bytes).buffer],'synthetic.pdf')
test('无损压缩显著减少实际字节，全部页面内容流与页面几何保持',async()=>{
  const input=await makeCompressionFixture()
  const result=await compressPdf(file(input),'lossless')
  expect(result.unchanged).toBe(false);expect(result.streams).toBeGreaterThanOrEqual(2)
  expect(result.bytes.length).toBeLessThan(input.length*.2)
  const before=await PDFDocument.load(input),after=await PDFDocument.load(result.bytes)
  expect(pageContent(after)).toEqual(pageContent(before))
  expect(after.getPages().map(p=>[p.getMediaBox(),p.getCropBox(),p.getRotation().angle])).toEqual(before.getPages().map(p=>[p.getMediaBox(),p.getCropBox(),p.getRotation().angle]))
  expect(after.getTitle()).toBe(before.getTitle())
})
test('候选不小于原文件时返回原始字节并清零统计',async()=>{
  const input=await makeCompressionFixture()
  const spy=vi.spyOn(PDFDocument.prototype,'save').mockResolvedValue(new Uint8Array(input.length+1))
  try{const result=await compressPdf(file(input),'lossless');expect(result.unchanged).toBe(true);expect(result.bytes).toEqual(input);expect(result.streams).toBe(0);expect(result.images).toBe(0)}
  finally{spy.mockRestore()}
})
test('文件格式、空文件、表单、签名和页数限制',async()=>{
  await expect(compressPdf(new File(['not pdf'],'x.pdf'),'lossless')).rejects.toThrow()
  await expect(compressPdf(new File([],'x.pdf'),'lossless')).rejects.toThrow()
  const form=await PDFDocument.create();form.addPage();form.getForm().createTextField('synthetic')
  await expect(compressPdf(file(await form.save()),'lossless')).rejects.toThrow('表单')
  const signed=await PDFDocument.create();signed.addPage()
  signed.context.register(signed.context.obj({Type:'Sig',ByteRange:[0,1,2,3]}))
  await expect(compressPdf(file(await signed.save()),'lossless')).rejects.toThrow('签名')
  const large=await PDFDocument.create();for(let i=0;i<101;i++)large.addPage()
  await expect(compressPdf(file(await large.save()),'lossless')).rejects.toThrow('100')
})
test('不处理带特殊过滤器的流，JPEG模式无浏览器能力时保持',async()=>{
  const doc=await PDFDocument.create();const page=doc.addPage()
  const data=new Uint8Array([1,2,3,4,5])
  const ref=doc.context.register(doc.context.stream(data,{Filter:'ASCIIHexDecode'}))
  page.node.addContentStream(ref)
  const input=await doc.save({useObjectStreams:false})
  const result=await compressPdf(file(input),'images')
  const out=await PDFDocument.load(result.bytes)
  const stream=out.context.lookup(ref)
  expect(stream).toBeInstanceOf(PDFRawStream)
  expect((stream as PDFRawStream).getContents()).toEqual(data)
  expect((stream as PDFRawStream).dict.get(PDFName.of('Filter'))).toBe(PDFName.of('ASCIIHexDecode'))
  expect(result.images).toBe(0)
})
test('缺失EOF标记、目录签名权限拒绝',async()=>{
  const input=await makeCompressionFixture()
  await expect(compressPdf(file(input.slice(0,-6)),'lossless')).rejects.toThrow('损坏')
  const doc=await PDFDocument.create();doc.addPage()
  doc.catalog.set(PDFName.of('Perms'),doc.context.obj({}))
  await expect(compressPdf(file(await doc.save()),'lossless')).rejects.toThrow('签名')
})
