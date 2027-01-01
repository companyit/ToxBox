import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createHash } from 'node:crypto'
const root=fileURLToPath(new URL('../',import.meta.url))
const packages={'tesseract.js':'7.0.0','tesseract.js-core':'7.0.0','@tesseract.js-data/eng':'1.0.0','@tesseract.js-data/chi_sim':'1.0.0'}
const sources={
  'worker-local.js':'scripts/ocr-worker-local.js',
  'worker.min.js':'node_modules/tesseract.js/dist/worker.min.js',
  'worker.min.js.LICENSE.txt':'node_modules/tesseract.js/dist/worker.min.js.LICENSE.txt',
  'tesseract-core-lstm.js':'node_modules/tesseract.js-core/tesseract-core-lstm.js',
  'tesseract-core-lstm.wasm':'node_modules/tesseract.js-core/tesseract-core-lstm.wasm',
  'lang/eng.traineddata.gz':'node_modules/@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz',
  'lang/chi_sim.traineddata.gz':'node_modules/@tesseract.js-data/chi_sim/4.0.0_best_int/chi_sim.traineddata.gz',
  'licenses/tesseract.txt':'node_modules/tesseract.js/LICENSE.md',
  'licenses/core.txt':'node_modules/tesseract.js-core/LICENSE',
  'licenses/regenerator.txt':'node_modules/regenerator-runtime/LICENSE',
  'licenses/zlib.txt':'node_modules/zlibjs/LICENSE',
}
export async function ocrResourceFiles(){
  for(const [name,version] of Object.entries(packages)){
    const pkg=JSON.parse(await fs.readFile(path.join(root,'node_modules',name,'package.json'),'utf8'))
    if(pkg.version!==version)throw Error('OCR 资源版本不符合批准版本')
  }
  const result=new Map()
  for(const [name,source] of Object.entries(sources)){
    const bytes=await fs.readFile(path.join(root,source))
    result.set('ocr-assets/'+name,{bytes,size:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')})
  }
  return result
}
export function ocrResourcesPlugin(){
  return {name:'approved-ocr-resources',async generateBundle(_options,bundle){
    if(Object.values(bundle).some(x=>x.type==='chunk'&&x.isEntry&&x.facadeModuleId?.endsWith('entry-server.ts')))return
    for(const [fileName,{bytes}] of await ocrResourceFiles())this.emitFile({type:'asset',fileName,source:bytes})
  },configureServer(server){
    server.middlewares.use(async(req,res,next)=>{
      const url=new URL(req.url??'/','http://localhost')
      if(!url.pathname.startsWith('/ocr-assets/'))return next()
      try{
        const item=(await ocrResourceFiles()).get(url.pathname.slice(1))
        if(!item){res.statusCode=404;res.end('Not Found');return}
        const ext=path.extname(url.pathname)
        res.setHeader('Content-Type',ext==='.js'?'text/javascript; charset=utf-8':ext==='.wasm'?'application/wasm':ext==='.txt'?'text/plain; charset=utf-8':'application/gzip')
        res.end(item.bytes)
      }catch{res.statusCode=500;res.end('OCR resources unavailable')}
    })
  }}
}
