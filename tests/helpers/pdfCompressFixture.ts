import { PDFDocument, PDFName, PDFRawStream, degrees, rgb, decodePDFRawStream } from 'pdf-lib'
export async function makeCompressionFixture() {
  const doc=await PDFDocument.create({updateMetadata:false})
  doc.setTitle('Synthetic compression fixture')
  for(let i=0;i<2;i++){
    const page=doc.addPage([320+i*20,420])
    page.drawText('Compression page '+(i+1),{x:15,y:300,size:18})
    page.drawRectangle({x:30,y:30,width:100,height:100,color:rgb(.8,.2,.1)})
    page.setRotation(degrees(i*90))
    if(i)page.setCropBox(5,10,300,380)
    page.node.addContentStream(doc.context.register(doc.context.stream('% synthetic repeated padding\n'.repeat(1500))))
  }
  return Uint8Array.from(await doc.save({useObjectStreams:false}))
}
export function pageContent(doc:PDFDocument){
  return doc.getPages().map(page=>{
    const contents=page.node.Contents()
    if(!contents)return []
    const refs='asArray' in contents?contents.asArray():[contents]
    return refs.map(ref=>{
      const stream=doc.context.lookup(ref)
      if(!(stream instanceof PDFRawStream))throw Error('expected raw stream')
      return stream.dict.has(PDFName.of('Filter'))?decodePDFRawStream(stream).decode():stream.getContents()
    }).map(bytes=>Buffer.from(bytes).toString('base64'))
  })
}
