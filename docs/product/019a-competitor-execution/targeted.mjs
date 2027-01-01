import { chromium } from '../../../node_modules/@playwright/test/index.mjs'
import fs from 'node:fs/promises'
const dir=new URL('.',import.meta.url)
const b=await chromium.launch({channel:'chrome',args:['--disable-background-networking']})
try{
 for(const [id,url] of [['J4','https://www.jsonfyi.com/'],['C4','https://www.browserling.com/tools/csv-to-json'],['C5','https://jsonformatter.org/csv-to-json']]){
  const c=await b.newContext({viewport:{width:1440,height:900}})
  const p=await c.newPage(),rec={id,url,date:new Date().toISOString(),browser:b.version(),results:[]}
  let phase='load',input='';const net=[],cdp=await c.newCDPSession(p);await cdp.send('Network.enable')
  cdp.on('Network.requestWillBeSent',e=>{const r=e.request;let origin;try{origin=new URL(r.url).origin}catch{origin='UNKNOWN'}const hay=r.url+' '+(r.postData||'');net.push({phase,origin,method:r.method,type:e.type,marker:!!input&&(hay.includes(input)||hay.includes(encodeURIComponent(input))||hay.includes(JSON.stringify(input).slice(1,-1))||['9007199254740993','00123'].some(x=>input.includes(x)&&hay.includes(x))),payload:r.hasPostData&&!r.postData?'UNKNOWN':r.postData?'visible':'none',redirect:!!e.redirectResponse})})
  try{
   await p.goto(url,{waitUntil:'domcontentloaded',timeout:15000});await p.waitForTimeout(1500)
   if(id==='J4'){
    for(const [sid,s] of [['J01','{"b":2,"a":[true,"x"]}'],['J02','{"id":9007199254740993,"p":1.2300,"e":1e3,"z":-0}'],['J05','{"x":1,"x":2}']]){
     input=s;phase=sid+'-paste';await p.locator('textarea').first().fill(s,{timeout:3000});phase=sid+'-format'
     await p.locator('button:has-text("format")').first().click({timeout:3500});await p.waitForTimeout(300)
     rec.results.push({sid,source:s,output:await p.locator('textarea').first().inputValue(),messages:await p.locator('[role=alert],[role=status]').allTextContents()})
    }
   }else if(id==='C4'){
    await p.screenshot({path:new URL('C4-visibility.png',dir).pathname})
    rec.controls=await p.evaluate(()=>['#csv-to-json-text','#csv-to-json-submit'].map(s=>{const e=document.querySelector(s);const r=e.getBoundingClientRect();const n=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return {selector:s,value:e.getAttribute('value'),rect:[r.x,r.y,r.width,r.height],top:{tag:n?.tagName,id:n?.id,cls:String(n?.className).slice(0,120)},disabled:e.disabled}}))
    rec.reverse=await p.getByRole('link',{name:'JSON to CSV converter tool'}).first().getAttribute('href').catch(()=>null)
   } else {
    rec.options=await p.evaluate(()=>[...document.querySelectorAll('input:not([type=hidden])')].filter(e=>e.offsetWidth>0).map(e=>({id:e.id,value:e.value,placeholder:e.placeholder,type:e.type})))
   }
  }catch(e){rec.error=String(e).split('\n')[0]}
  phase='leave';await p.goto('about:blank').catch(()=>{});await fs.writeFile(new URL(id+'-targeted.json',dir),JSON.stringify(rec,null,2)+'\n');await fs.writeFile(new URL(id+'-targeted-network.json',dir),JSON.stringify(net,null,2)+'\n');await c.close();console.log(id,rec.results.length,rec.error||'')
 }
}finally{await b.close()}
