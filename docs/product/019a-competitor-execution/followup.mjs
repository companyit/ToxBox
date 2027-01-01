import { chromium } from '../../../node_modules/@playwright/test/index.mjs'
import fs from 'node:fs/promises'
import {createHash} from 'node:crypto'
const dir=new URL('.',import.meta.url), matrix=await fs.readFile(new URL('../english-competitor-test-matrix.md',dir),'utf8')
const samples=Object.fromEntries([...matrix.matchAll(/^### ([JC]\w+)\n\n```(?:json|csv)\n([\s\S]*?)\n```/gm)].map(x=>[x[1],x[2]]))
const hash=s=>createHash('sha256').update(s).digest('hex')
const browser=await chromium.launch({channel:'chrome',args:['--disable-background-networking']})
const safe=s=>{try{return new URL(s).origin}catch{return 'UNKNOWN'}}
try{
 for(const id of ['J1','J2','J4','J5']){
  const probe=JSON.parse(await fs.readFile(new URL(id+'-0-probe.json',dir),'utf8'))
  const c=await browser.newContext({viewport:{width:1440,height:900},acceptDownloads:true})
  const p=await c.newPage(),records=[],network=[];let phase='load',input=''
  const cdp=await c.newCDPSession(p);await cdp.send('Network.enable')
  cdp.on('Network.requestWillBeSent',e=>{const r=e.request,hay=r.url+' '+(r.postData||'');network.push({phase,origin:safe(r.url),method:r.method,type:e.type,marker:!!input&&(hay.includes(input)||hay.includes(encodeURIComponent(input))||hay.includes(JSON.stringify(input).slice(1,-1))||(input.includes('9007199254740993')&&hay.includes('9007199254740993'))),payload:r.hasPostData&&!r.postData?'UNKNOWN':r.postData?'visible':'none',redirect:!!e.redirectResponse})})
  try{
   await c.grantPermissions(['clipboard-read','clipboard-write'],{origin:new URL(probe.url).origin})
   await p.goto(probe.url,{waitUntil:'domcontentloaded',timeout:15000})
   await p.waitForTimeout(1000)
   for(const sid of id==='J1'?['J01','J02','J03','J04','J05','J06','J07a','J07b','J07c']:['J01','J02','J05']){
    input=samples[sid];const rec={sid,source:input,sourceSha256:hash(input),date:new Date().toISOString(),mode:'format'}
    try{
     if(id==='J1'&&sid!=='J01'){await p.reload({waitUntil:'domcontentloaded',timeout:12000});await p.waitForTimeout(300)}
     if(id==='J5'&&sid==='J02'){
      const big=p.getByText('Big Num',{exact:true})
      if(await big.count()===1){const parent=big.locator('xpath=..');rec.bigControl=await parent.evaluate(e=>({tag:e.tagName,types:[...e.querySelectorAll('input')].map(x=>({type:x.type,checked:x.checked}))}));const check=parent.locator('input[type=checkbox]');if(await check.count()===1){await check.check({timeout:2500});rec.mode='Big Num';rec.checked=await check.isChecked()}}
     }
     phase=sid+'-paste'
     if(['J2','J5'].includes(id)){await p.locator('.ace_editor').first().click({timeout:3000});await p.keyboard.press('Meta+a');await p.keyboard.insertText(input)}
     else await p.locator('textarea').first().fill(input,{timeout:3000})
     phase=sid+'-format'
     const action={J1:'Format JSON',J2:'Format / Beautify',J4:'format',J5:'Beautify'}[id]
     await p.getByRole('button',{name:action,exact:true}).click({timeout:3500})
     await p.waitForTimeout(400)
     rec.visibleStatus=await p.evaluate(()=>[...document.querySelectorAll('[role=status],[role=alert],.alert-danger')].filter(e=>e.offsetWidth).map(e=>e.innerText.slice(0,500)))
     rec.editor=await p.evaluate(()=>({text:[...document.querySelectorAll('textarea:not(.ace_text-input)')].filter(e=>e.offsetWidth).map(e=>e.value),ace:[...document.querySelectorAll('.ace_editor')].map(e=>e.env?.editor?.getValue()??null)}))
     const expected=['J2','J5'].includes(id)?rec.editor.ace[1]:rec.editor.text[0]
     if(id==='J1'||id==='J4'){
      phase=sid+'-copy'
      await p.evaluate(()=>navigator.clipboard.writeText('019A-SYNTHETIC-SENTINEL'))
      await p.getByRole('button',{name:'Copy',exact:true}).click({timeout:3000})
      const copied=await p.evaluate(async()=>await navigator.clipboard.readText())
      rec.copy={observed:copied!=='019A-SYNTHETIC-SENTINEL',matchesEditor:expected===undefined?null:copied===expected,output:copied==='019A-SYNTHETIC-SENTINEL'?null:copied}
     }
     if(sid==='J01'){
      await p.screenshot({path:new URL(id+'-format-J01.png',dir).pathname,timeout:6000})
      rec.screenshot=id+'-format-J01.png'
      const btn=p.getByRole('button',{name:'Download',exact:true})
      if(await btn.count()===1&&await btn.isVisible()){
       try{phase=sid+'-download';const [d]=await Promise.all([p.waitForEvent('download',{timeout:4000}),btn.click({timeout:3000})]);const b=await fs.readFile(await d.path());const name=d.suggestedFilename();if(b.length>1000000||!/\.(json|txt)$/i.test(name))rec.download={status:'BLOCKED',reason:'unexpected type or size'};else{const text=new TextDecoder('utf-8',{fatal:true}).decode(b);rec.download={sha256:hash(b),bytes:b.length,bom:b.subarray(0,3).equals(Buffer.from([239,187,191])),terminalNewline:/[\r\n]$/.test(text),content:text,matchesEditor:expected===undefined?null:text===expected}}await d.delete()}catch(e){rec.download={status:'NOT VERIFIED',reason:String(e).split('\n')[0]}}
      }
     }
    }catch(e){rec.error=String(e).split('\n')[0]}
    records.push(rec)
    if(rec.download?.status==='BLOCKED')break
   }
  }catch(e){records.push({error:String(e).split('\n')[0]})}
  phase='leave';await p.goto('about:blank').catch(()=>{})
  await fs.writeFile(new URL(id+'-format-run.json',dir),JSON.stringify({url:probe.url,browser:browser.version(),records},null,2)+'\n')
  await fs.writeFile(new URL(id+'-format-network.json',dir),JSON.stringify(network,null,2)+'\n')
  console.log(id,records.length,records.filter(e=>e.error).length)
  await c.close()
 }
}finally{await browser.close()}
