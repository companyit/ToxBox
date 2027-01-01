import { test,expect,hydrated } from './helpers'
import { PDFDocument,PDFName,PDFDict,PDFRawStream } from 'pdf-lib'
import { makeCompressionFixture,pageContent } from '../tests/helpers/pdfCompressFixture'
import { readFile } from 'node:fs/promises'

async function renderPages(page:import('@playwright/test').Page,bytes:Uint8Array,pages:number){
  await page.goto('/office/pdf-organizer/');await hydrated(page)
  await page.getByLabel('选择待整理的 PDF',{exact:true}).setInputFiles({name:'synthetic.pdf',mimeType:'application/pdf',buffer:Buffer.from(bytes)})
  const results:string[]=[]
  for(let i=0;i<pages;i++){
    const card=page.locator('[data-page="'+i+'"]')
    await card.scrollIntoViewIfNeeded()
    const image=card.locator('img')
    await expect(image).toBeVisible()
    await expect.poll(()=>image.evaluate((node:HTMLImageElement)=>node.complete&&node.naturalWidth>0)).toBe(true)
    results.push(await image.evaluate((node:HTMLImageElement)=>{
      const canvas=document.createElement('canvas');canvas.width=node.naturalWidth;canvas.height=node.naturalHeight
      canvas.getContext('2d')!.drawImage(node,0,0)
      return canvas.toDataURL('image/png')
    }))
  }
  return results
}
test('无损压缩真实下载及PDF.js逐页像素一致',async({page},info)=>{
  const source=await makeCompressionFixture()
  await page.setViewportSize({width:375,height:900})
  const before=await renderPages(page,source,2)
  await page.goto('/office/pdf-compress/');await hydrated(page)
  await page.locator('#pdf-compress-file').setInputFiles({name:'synthetic.pdf',mimeType:'application/pdf',buffer:Buffer.from(source)})
  await page.getByRole('button',{name:'开始压缩'}).click()
  const link=page.getByRole('link',{name:'下载压缩后 PDF'})
  await expect(link).toBeVisible()
  const pending=page.waitForEvent('download');await link.click()
  const saved=await readFile((await(await pending).path())!)
  expect(saved.length).toBeLessThan(source.length*.2)
  const original=await PDFDocument.load(source),output=await PDFDocument.load(saved)
  expect(pageContent(output)).toEqual(pageContent(original))
  expect(output.getPages().map(p=>[p.getMediaBox(),p.getCropBox(),p.getRotation().angle])).toEqual(original.getPages().map(p=>[p.getMediaBox(),p.getCropBox(),p.getRotation().angle]))
  const after=await renderPages(page,saved,2)
  expect(after).toEqual(before)
  await info.attach('lossless-evidence',{body:JSON.stringify({originalBytes:source.length,outputBytes:saved.length,pages:2,contentStreamsEqual:true,renderedPixelsEqual:true}),contentType:'application/json'})
})
test('有损JPEG压缩实际缩小图片，保留页面内容并验证渲染质量',async({page},info)=>{
  await page.goto('/office/pdf-compress/');await hydrated(page)
  const jpeg=await page.evaluate(()=>{
    const canvas=document.createElement('canvas');canvas.width=2200;canvas.height=1400
    const ctx=canvas.getContext('2d')!
    const data=ctx.createImageData(canvas.width,canvas.height)
    for(let y=0;y<canvas.height;y++)for(let x=0;x<canvas.width;x++){
      const i=(y*canvas.width+x)*4
      data.data[i]=Math.round(x*255/canvas.width);data.data[i+1]=Math.round(y*255/canvas.height);data.data[i+2]=((x*7+y*3)%64)+80;data.data[i+3]=255
    }
    ctx.putImageData(data,0,0);return canvas.toDataURL('image/jpeg',1).split(',')[1]!
  })
  const doc=await PDFDocument.create();const p=doc.addPage([330,240])
  p.drawImage(await doc.embedJpg(Buffer.from(jpeg,'base64')),{x:0,y:0,width:330,height:210});p.drawText('Photo page',{x:10,y:220,size:12})
  const source=await doc.save()
  const before=await renderPages(page,source,1)
  await page.goto('/office/pdf-compress/');await hydrated(page)
  await page.locator('#pdf-compress-file').setInputFiles({name:'synthetic-photo.pdf',mimeType:'application/pdf',buffer:Buffer.from(source)})
  await page.getByRole('radio',{name:'图片压缩（有损）'}).check()
  await page.getByRole('button',{name:'开始压缩'}).click()
  const link=page.getByRole('link',{name:'下载压缩后 PDF'});await expect(link).toBeVisible()
  const pending=page.waitForEvent('download');await link.click()
  const bytes=await readFile((await(await pending).path())!)
  expect(bytes.length).toBeLessThan(source.length)
  const out=await PDFDocument.load(bytes),original=await PDFDocument.load(source)
  expect(pageContent(out)).toEqual(pageContent(original))
  const xobjects=out.getPage(0).node.Resources()!.lookup(PDFName.of('XObject'),PDFDict)
  const img=xobjects.lookup(xobjects.keys()[0]!)
  if(!(img instanceof PDFRawStream))throw Error('Expected image stream')
  expect(img.dict.get(PDFName.of('Width'))?.toString()).toBe('1600')
  const after=await renderPages(page,bytes,1)
  const mean=await page.evaluate(async([a,b])=>{
    async function pixels(url:string){const im=new Image();im.src=url;await im.decode();const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const ctx=c.getContext('2d')!;ctx.drawImage(im,0,0);return ctx.getImageData(0,0,c.width,c.height).data}
    const [x,y]=await Promise.all([pixels(a!),pixels(b!)])
    if(x.length!==y.length)return 255
    return x.reduce((sum,v,i)=>sum+Math.abs(v-y[i]!),0)/x.length
  },[before[0],after[0]])
  expect(mean).toBeLessThan(12)
  await info.attach('image-evidence',{body:JSON.stringify({sourceBytes:source.length,outputBytes:bytes.length,pageContentEqual:true,imageWidth:1600,meanAbsolutePixelDifference:mean}),contentType:'application/json'})
})
test('文件错误、模式撤销、pagehide 和原文件回退',async({page})=>{
  await page.goto('/office/pdf-compress/');await hydrated(page)
  const picker=page.locator('#pdf-compress-file')
  await picker.setInputFiles({name:'bad.pdf',mimeType:'application/pdf',buffer:Buffer.from('bad')})
  await page.getByRole('button',{name:'开始压缩'}).click()
  await expect(page.getByRole('status')).toContainText('PDF')
  await expect(page.getByRole('link',{name:/下载.*PDF/})).toHaveCount(0)
  await picker.setInputFiles({name:'input.pdf',mimeType:'application/pdf',buffer:Buffer.from(await makeCompressionFixture())})
  await page.getByRole('button',{name:'开始压缩'}).click()
  await expect(page.getByRole('link',{name:'下载压缩后 PDF'})).toBeVisible()
  await page.getByRole('radio',{name:'图片压缩（有损）'}).check()
  await expect(page.getByRole('link',{name:/下载.*PDF/})).toHaveCount(0)
  await page.evaluate(()=>window.dispatchEvent(new Event('pagehide')))
  await expect(page.getByRole('button',{name:'开始压缩'})).toBeDisabled()
})
test('取消Worker、过期任务丢弃及结果URL撤销',async({page})=>{
  await page.goto('/office/pdf-compress/');await hydrated(page)
  await page.evaluate(()=>{
    const original=Worker
    const revoked:string[]=[]
    const revoke=URL.revokeObjectURL
    URL.revokeObjectURL=(url:string)=>{revoked.push(url);revoke.call(URL,url)}
    Object.assign(window,{revokedCompressionUrls:revoked})
    window.Worker=class extends original{
      override postMessage(message:unknown,...args:[]){setTimeout(()=>{try{super.postMessage(message,...args)}catch{}},300)}
    }
  })
  await page.locator('#pdf-compress-file').setInputFiles({name:'synthetic.pdf',mimeType:'application/pdf',buffer:Buffer.from(await makeCompressionFixture())})
  await page.getByRole('button',{name:'开始压缩'}).click()
  await page.getByRole('button',{name:'取消处理'}).click()
  await page.waitForTimeout(400)
  await expect(page.getByRole('link',{name:/下载.*PDF/})).toHaveCount(0)
  await expect(page.getByRole('status')).toContainText('已取消')
  await page.getByRole('button',{name:'开始压缩'}).click()
  const link=page.getByRole('link',{name:'下载压缩后 PDF'})
  await expect(link).toBeVisible()
  const href=await link.getAttribute('href')
  await page.getByRole('button',{name:'清空'}).click()
  await expect(link).toHaveCount(0)
  expect(await page.evaluate(value=>(window as unknown as {revokedCompressionUrls:string[]}).revokedCompressionUrls.includes(value!),href)).toBe(true)
})
