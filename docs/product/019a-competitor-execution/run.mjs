import { chromium } from '../../../node_modules/@playwright/test/index.mjs'
import fs from 'node:fs/promises'
import os from 'node:os'
import { createHash } from 'node:crypto'
const dir=new URL('.',import.meta.url)
const matrix=await fs.readFile(new URL('../english-competitor-test-matrix.md',dir),'utf8')
const cases=Object.fromEntries([...matrix.matchAll(/^### ([JC]\w+)\n\n```(?:json|csv)\n([\s\S]*?)\n```/gm)].map(m=>[m[1],m[2]]))
Object.assign(cases,{J02a:'{"id":9007199254740993}',J02b:'{"p":1.2300}',J02c:'{"e":1e3}',J02d:'{"z":-0}'})
const hash=s=>createHash('sha256').update(s).digest('hex')
const browser=await chromium.launch({channel:'chrome',args:['--disable-background-networking']})
const ids=['J1','J2','J4','J5','C1','C2','C3','C4','C5']
const configurations={
J1:{input:'textarea',action:'button:has-text("Minify")',out:'textarea'},
J2:{ace:true,action:'button:has-text("Minify / Compact")'},
J4:{input:'textarea[aria-label="JSON input"],textarea',action:'button:has-text("minify")',out:'textarea'},
J5:{ace:true,action:'button:has-text("Minify")'},
C1:{input:'#txt1',action:'#btnRun',out:'#txta',download:'button:has-text("Download Result")'},
C2:{input:'textarea',auto:true,download:'button[aria-label="Download"]'},
C3:{input:'textarea',auto:true,out:'textarea[placeholder="Generator Result"]',download:'button:has-text("Download File")'},
C4:{input:'#csv-to-json-text',action:'#csv-to-json-submit',out:'#csv-to-json-text'},
C5:{ace:true,action:'#defaultaction'}
}
const dirCases=(id,reverse)=>id[0]==='J'?Object.keys(cases).filter(k=>k[0]==='J'):reverse?['C04','C06','C08']:['C01','C02','C03','C05','C07a','C07b','C07c']
const write=(name,d)=>fs.writeFile(new URL(name,dir),JSON.stringify(d,null,2)+'\n')
function safeOrigin(s){try{return new URL(s).origin}catch{return 'UNKNOWN'}}
function marker(s,input){return !!input&&typeof s==='string'&&[input,encodeURIComponent(input),JSON.stringify(input).slice(1,-1),...['9007199254740993','00123','1.2300','blue, "large"'].filter(x=>input.includes(x))].some(x=>s.includes(x))}
async function readEditors(p){return p.evaluate(()=>({textareas:[...document.querySelectorAll('textarea')].filter(e=>e.offsetWidth>0&&!e.classList.contains('ace_text-input')).map(e=>({id:e.id,label:e.getAttribute('placeholder'),value:e.value})),ace:[...document.querySelectorAll('.ace_editor')].map(e=>e.env?.editor?.getValue()??null),alerts:[...document.querySelectorAll('[role=alert],.alert-danger,.error-message,.jsoneditor-validation-error,.ace_error')].filter(e=>e.getBoundingClientRect().width).map(e=>(e.innerText||e.title||'').slice(0,500)).slice(0,10),status:[...document.querySelectorAll('[role=status]')].map(e=>e.innerText.slice(0,500)).slice(0,10)}))}
async function getDownload(page,selector,expected){
 const candidates=page.locator(selector); if(!await candidates.count())return {status:'NOT VERIFIED',reason:'download control not found'}
 const target=candidates.last(); if(!await target.isVisible())return {status:'NOT VERIFIED',reason:'control hidden'}
 try{
 const [d]=await Promise.all([page.waitForEvent('download',{timeout:4500}),target.click({timeout:3000})])
 const path=await d.path();const b=await fs.readFile(path)
 if(b.length>1000000){await d.delete();return {status:'BLOCKED',reason:'unexpected size'}}
 const name=d.suggestedFilename()
 if(!/\.(json|csv|txt|tsv)$/i.test(name)){await d.delete();return {status:'BLOCKED',reason:'unexpected file type'}}
 const text=new TextDecoder('utf-8',{fatal:true}).decode(b),bom=b.subarray(0,3).equals(Buffer.from([239,187,191]))
 await d.delete()
 return {status:expected===null?'NOT VERIFIED':text===expected?'PASS':'FAIL',sha256:hash(b),bytes:b.length,bom,terminalNewline:/[\r\n]$/.test(text),crlf:text.includes('\r\n'),content:text,compare:'decoded UTF-8 vs result editor'}
 }catch(e){return {status:'NOT VERIFIED',reason:String(e).split('\n')[0]}}
}
try{
 for(const id of ids){
  const cfg=configurations[id],context=await browser.newContext({viewport:{width:1440,height:900},acceptDownloads:true})
  for(let index=0;index<2;index++){
   let probe
   try{probe=JSON.parse(await fs.readFile(new URL(id+'-'+index+'-probe.json',dir),'utf8'))}catch{continue}
   const key=id+'-'+index,page=await context.newPage(),results=[],net=[]
   let phase='load',input='',unknown=0
   const session=await context.newCDPSession(page);await session.send('Network.enable')
   session.on('Network.requestWillBeSent',e=>{let r=e.request;net.push({phase,origin:safeOrigin(r.url),method:r.method,type:e.type,redirect:!!e.redirectResponse,marker:marker(r.url,input)||marker(r.postData,input),payload:r.hasPostData&&!r.postData?'UNKNOWN':r.postData?'visible':'none',time:e.timestamp})})
   session.on('Network.webSocketFrameSent',e=>net.push({phase,type:'WebSocket',marker:marker(e.response.payloadData,input),payload:e.response.opcode===1?'visible':'UNKNOWN',time:e.timestamp}))
   try{
    const response=await page.goto(probe.url,{waitUntil:'domcontentloaded',timeout:18000})
    if(response.status()>=400||new URL(page.url()).origin!==new URL(probe.url).origin)throw Error('blocked or origin changed: '+response.status())
    await page.waitForTimeout(1200)
    for(const sid of dirCases(id,index===1)){
     input=cases[sid];phase=sid+'-paste'
     const rec={sid,source:input,sourceSha256:hash(input),mode:'default',date:new Date().toISOString()}
     try{
      if(cfg.ace){
       const editor=page.locator('.ace_editor').first();await editor.click({timeout:4000});await page.keyboard.press('Meta+a');await page.keyboard.insertText(input)
      }else await page.locator(cfg.input).first().fill(input,{timeout:4000})
      phase=sid+'-execute'
      if(cfg.action)await page.locator(cfg.action).first().click({timeout:4000})
      await page.waitForTimeout(350)
      rec.editors=await readEditors(page)
      if(cfg.ace){rec.output=rec.editors.ace.length>1?rec.editors.ace[1]:null}
      else if(cfg.out){const loc=page.locator(cfg.out).last();rec.output=await loc.count()?await loc.inputValue({timeout:1500}):null}
      else if(id==='C2'){const btns=page.getByRole('button',{name:'Copy',exact:true});if(await btns.count()>=2){await context.grantPermissions(['clipboard-read','clipboard-write'],{origin:new URL(page.url()).origin});await page.evaluate(()=>navigator.clipboard.writeText('019A-SYNTHETIC-SENTINEL'));phase=sid+'-copy';await btns.last().click({timeout:3000});rec.output=await page.evaluate(async()=>{const t=await navigator.clipboard.readText();return t==='019A-SYNTHETIC-SENTINEL'?null:t});rec.copy={status:rec.output===null?'NOT VERIFIED':'NOT VERIFIED',reason:'copy observed, compare with independent result needed'}}}
      if(rec.output!==null&&rec.output!==undefined)rec.outputSha256=hash(rec.output)
      if(sid==='J01'||sid==='C01'||sid==='C06'){
       await page.screenshot({path:new URL(key+'-'+sid+'.png',dir).pathname})
       rec.screenshot=key+'-'+sid+'.png'
       if(cfg.download){phase=sid+'-download';rec.download=await getDownload(page,cfg.download,rec.output??null);if(rec.download.status==='BLOCKED'){results.push(rec);break}}
      }
     }catch(e){rec.error=String(e).split('\n')[0]}
     results.push(rec)
    }
    if(id==='J5'){const big=page.getByText('Big Num',{exact:true});if(await big.count())results.push({sid:'J02',mode:'Big Num',status:'NOT VERIFIED',reason:'option visible; output mapping not confirmed'})}
   }catch(e){results.push({error:String(e).split('\n')[0]})}
   phase='leave';await page.goto('about:blank').catch(()=>{});await page.waitForTimeout(150)
   await write(key+'-run.json',{id,key,url:probe.url,date:new Date().toISOString(),browser:browser.version(),os:os.version(),viewport:[1440,900],results})
   await write(key+'-network.json',net)
   console.log(key,results.length,results.filter(r=>r.output!=null).length,results.filter(r=>r.error).length)
   await page.close()
  }
  await context.close()
 }
}finally{await browser.close()}
