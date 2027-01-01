import { PDFName, PDFNumber, PDFRawStream, PDFDict, type PDFDocument } from 'pdf-lib'
import { loadPdf } from './pdfMerge'
import { validateOrganizerFile } from './pdfOrganizerPlan'
import { inspectImage } from './imageInspect'
import { checkConvertPixels, fitImage } from './imageConvert'

export type PdfCompressMode = 'lossless' | 'images'
export interface PdfCompressResult {
  bytes: Uint8Array
  originalBytes: number
  pages: number
  streams: number
  images: number
  unchanged: boolean
}
const name = PDFName.of
const sameName = (object: unknown, value: string) => object === name(value)
const excluded = ['F','FFilter','FDecodeParms','DecodeParms','DL']
function geometry(doc: PDFDocument) {
  return doc.getPages().map(page => {
    const boxes = [page.getMediaBox(),page.getCropBox(),page.getBleedBox(),page.getTrimBox(),page.getArtBox()]
    const rotation=page.getRotation().angle
    if (boxes.some(box=>!Object.values(box).every(Number.isFinite)||box.width<=0||box.height<=0)||!Number.isFinite(rotation)||rotation%90!==0) throw Error('页面尺寸或旋转无效。')
    return {ref:page.ref.toString(),boxes,rotation}
  })
}
function eligibleJpeg(stream: PDFRawStream) {
  const dict = stream.dict
  const width= dict.get(name('Width')), height=dict.get(name('Height')), bits=dict.get(name('BitsPerComponent'))
  if (!sameName(dict.get(name('Subtype')),'Image') || !sameName(dict.get(name('Filter')),'DCTDecode') ||
    !sameName(dict.get(name('ColorSpace')),'DeviceRGB') || !(bits instanceof PDFNumber) || bits.asNumber()!==8 ||
    !(width instanceof PDFNumber)|| !(height instanceof PDFNumber) ||
    [...excluded,'Mask','SMask','ImageMask','Decode','Alternates','SMaskInData','Intent','Metadata','OC','OPI'].some(key=>dict.has(name(key)))) return
  return {width:width.asNumber(),height:height.asNumber()}
}
async function compressJpeg(stream: PDFRawStream, pixels: number) {
  const dimensions=eligibleJpeg(stream)
  if(!dimensions||typeof createImageBitmap!=='function'||typeof OffscreenCanvas==='undefined')return
  let canvas: OffscreenCanvas|undefined,bitmap: ImageBitmap|undefined
  try {
    const bytes=stream.getContents()
    const info=inspectImage(bytes,'image.jpg')
    if(info.orientation!==1||info.width!==dimensions.width||info.height!==dimensions.height)return
    checkConvertPixels(info.width,info.height,pixels)
    const {width,height}=fitImage(info.width,info.height,1600)
    bitmap=await createImageBitmap(new Blob([Uint8Array.from(bytes)],{type:'image/jpeg'}),{imageOrientation:'none',colorSpaceConversion:'none'})
    if(bitmap.width!==info.width||bitmap.height!==info.height)return {pixels:info.width*info.height}
    canvas=new OffscreenCanvas(width,height)
    const ctx=canvas.getContext('2d')
    if(!ctx)return {pixels:info.width*info.height}
    ctx.drawImage(bitmap,0,0,width,height)
    const blob=await canvas.convertToBlob({type:'image/jpeg',quality:.8})
    if(blob.type!=='image/jpeg'||blob.size>=bytes.length)return {pixels:info.width*info.height}
    const contents=new Uint8Array(await blob.arrayBuffer())
    const outputInfo=inspectImage(contents,'image.jpg')
    if(outputInfo.width!==width||outputInfo.height!==height)return {pixels:info.width*info.height}
    const dict=stream.dict.clone()
    dict.set(name('Width'),PDFNumber.of(width));dict.set(name('Height'),PDFNumber.of(height))
    return {pixels:info.width*info.height,stream:PDFRawStream.of(dict,contents)}
  } catch { return {pixels: Math.max(0, dimensions.width*dimensions.height)} }
  finally {bitmap?.close();if(canvas)canvas.width=canvas.height=0}
}
export async function compressPdf(file: File, mode: PdfCompressMode): Promise<PdfCompressResult> {
  validateOrganizerFile(file)
  if(mode!=='lossless'&&mode!=='images')throw Error('不支持的压缩模式。')
  const original=new Uint8Array(await file.arrayBuffer())
  const trailer = new TextDecoder('ascii').decode(original.subarray(Math.max(0,original.length-2048)))
  if(!/%%EOF[\x00\t\n\f\r ]*$/.test(trailer))throw Error('无法读取 PDF，请检查文件是否损坏。')
  const doc=await loadPdf(original.buffer)
  if(doc.catalog.has(name('Perms')))throw Error('不支持带数字签名的 PDF。')
  if(doc.getPageCount()>100)throw Error('PDF 页数须为 1～100 页。')
  const before=geometry(doc)
  let streams=0,images=0,pixels=0
  for(const [ref,object] of doc.context.enumerateIndirectObjects()){
    const dict=object instanceof PDFDict?object:object instanceof PDFRawStream?object.dict:undefined
    if(dict&&(sameName(dict.get(name('Type')),'Sig')||sameName(dict.get(name('FT')),'Sig')||dict.has(name('ByteRange'))))throw Error('不支持带数字签名的 PDF。')
    if(!(object instanceof PDFRawStream))continue
    if(mode==='images'&&pixels<60_000_000){
      const result=await compressJpeg(object,pixels)
      if(result){pixels+=result.pixels;if(result.stream){doc.context.assign(ref,result.stream);images++;continue}}
    }
    if(object.dict.has(name('Filter'))||excluded.some(key=>object.dict.has(name(key)))||
      ['XRef','Metadata','ObjStm'].some(value=>sameName(object.dict.get(name('Type')),value)))continue
    const compressed=doc.context.flateStream(object.getContents()).getContents()
    if(compressed.length+24>=object.getContentsSize())continue
    const replacement=object.dict.clone()
    replacement.set(name('Filter'),name('FlateDecode'))
    doc.context.assign(ref,PDFRawStream.of(replacement,compressed));streams++
  }
  const bytes=Uint8Array.from(await doc.save({useObjectStreams:true,addDefaultPage:false,updateFieldAppearances:false}))
  if(bytes.byteLength>=original.byteLength)return {bytes:original,originalBytes:original.byteLength,pages:before.length,streams:0,images:0,unchanged:true}
  const reloaded=await loadPdf(bytes.buffer)
  if(JSON.stringify(geometry(reloaded))!==JSON.stringify(before))throw Error('压缩结果页面核对失败。')
  return {bytes,originalBytes:original.byteLength,pages:before.length,streams,images,unchanged:false}
}
