// Run after build:preview, from repository root. All routes are served from disk.
import { chromium, firefox, webkit } from '@playwright/test'
import { mkdir, readdir, writeFile, readFile } from 'node:fs/promises'
import { gzipSync } from 'node:zlib'
import assert from 'node:assert/strict'
const stage=process.argv[2]
assert(['before','after'].includes(stage))
const engine=process.argv[3]??'chromium'
const out='.ci/ui/'+stage+(engine==='chromium'?'':'-'+engine)
await mkdir(out,{recursive:true})
const files=await readdir('dist-ssg',{recursive:true})
const pages=files.filter(x=>x.endsWith('.html')).sort()
assert.equal(pages.length,38)
const origin='http://127.0.0.1:4368'
const browser=await ({chromium,firefox,webkit})[engine].launch()
const rows=[], errors=[]
try {
 const ctx=await browser.newContext({locale:'zh-CN',serviceWorkers:'block',reducedMotion:'reduce'})
 const assets=new Set()
 await ctx.route('**/*',route=>{
   const u=new URL(route.request().url())
   const file=u.pathname.slice(1)+(u.pathname.endsWith('/')?'index.html':'')
   if(u.origin!==origin||!files.includes(file)){errors.push(u.pathname);return route.abort()}
   assets.add(file)
   return route.fulfill({path:'dist-ssg/'+file,status:file==='404.html'?404:200})
 })
 const p=await ctx.newPage()
 p.on('pageerror',e=>errors.push(e.message))
 for(const file of pages){
  const path='/'+file.replace(/index.html$/,'')
  const name=path.split('/').filter(Boolean).at(-1)||'home'
  await p.setViewportSize({width:1440,height:940})
  assets.clear()
  await p.goto(origin+path)
  await p.waitForFunction(()=>!!document.querySelector('#app')?.__vue_app__)
  await p.evaluate(()=>document.fonts.ready)
  const bytes=(await Promise.all([...assets].map(async a=>gzipSync(await readFile('dist-ssg/'+a)).length))).reduce((a,b)=>a+b,0)
  for(const width of [1440,375,390,768,1024,1280,1920]){
   await p.setViewportSize({width,height:width<500?812:940})
   await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
   const row=await p.evaluate(()=>{
    const q=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s)), rect=e=>e.getBoundingClientRect()
    const sizes=s=>all(s).map(n=>Math.round(rect(n).height))
    const cards=all('.tool-grid,.category-grid').map(g=>{
     const a=Array.from(g.querySelectorAll('.tool-card'))
     const heights=a.map(n=>rect(n).height)
     return [Math.min(...heights),Math.max(...heights),...['h3','p','a'].map(s=>{
      const offsets=a.map(n=>rect(n.querySelector(s)).y-rect(n).y)
      return Math.max(...offsets)-Math.min(...offsets)
     })]
    })
    return {title:q('h1')?.textContent,head:sizes('.site-header')[0],foot:sizes('.site-footer')[0],height:document.documentElement.scrollHeight,
      overflow:document.documentElement.scrollWidth-innerWidth,main:rect(q('main')).width,
      outside:all('main button, main select,main input,main textarea, main a').filter(n=>rect(n).width>2&&(rect(n).left<-.5||rect(n).right>innerWidth+.5)).map(n=>n.id||n.tagName),
      cards,tool:!!q('#tool-operation'),description:!!q('.page-heading p'),guide:all('#tool-guide h3').length,
      controls:all('#tool-operation button, #tool-operation select, .tool-card a, .tool-topline .tool-jump').map(n=>rect(n).height),editors:sizes('#tool-operation textarea'),
      states:all('#tool-operation [role=status],#tool-operation [role=alert]').length}
   })
   // Stress actual status regions with synthetic messages. Restore their original nodes.
   if (row.tool && stage==='after') {
    row.feedback=await p.evaluate(()=>{
     const nodes=Array.from(document.querySelectorAll('#tool-operation [role=status],#tool-operation [role=alert]'))
     const originals=nodes.map(n=>Array.from(n.childNodes))
     const result=[]
     for (const text of ['已处理 1000 条合成记录。','请检查合成数据。'+'X'.repeat(160)]){
      for (const n of nodes) n.textContent=text
      result.push(document.documentElement.scrollWidth-innerWidth)
     }
     nodes.forEach((n,i)=>n.replaceChildren(...originals[i]))
     return result
    })
   }
   rows.push({path,width,bytes,...row})
   if(engine==='chromium'&&[375,1440].includes(width)){
    await p.screenshot({path:out+'/'+name+'-'+width+'.jpg',type:'jpeg',quality:84,fullPage:true})
    if(['home','json-formatter','image-convert','csv-json','text-cleanup','developer','privacy'].includes(name)){
     await p.emulateMedia({colorScheme:'dark'})
     await p.screenshot({path:out+'/'+name+'-'+width+'-dark.jpg',type:'jpeg',quality:83})
     await p.emulateMedia({colorScheme:'light'})
    }
   }
  }
  console.log(name,bytes)
 }
}finally{
 await browser.close()
 await writeFile(out+'/metrics.json',JSON.stringify({rows,errors},null,2))
}
assert.equal(rows.length,266)
assert.equal(rows.filter(r=>r.tool).length,210)
assert.deepEqual(errors,[])
if(stage==='after'){
 assert.deepEqual(rows.filter(r=>r.overflow>0||r.outside.length||!r.title||r.controls.some(n=>n>0&&n<44)||r.tool&&(!r.description||r.guide!==4||!r.states||r.feedback.some(n=>n>0))).map(r=>[r.path,r.width,r.outside,r.feedback,r.controls]),[])
 assert.deepEqual(rows.filter(r=>r.cards.some(([a,b,...d])=>b-a>1||d.some(x=>x>1))).map(r=>[r.path,r.width,r.cards]),[])
}
