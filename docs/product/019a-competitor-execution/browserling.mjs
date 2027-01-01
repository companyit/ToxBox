import {chromium} from '../../../node_modules/@playwright/test/index.mjs'
import fs from 'node:fs/promises'
import {createHash} from 'node:crypto'
const dir=new URL('.',import.meta.url)
const matrix=await fs.readFile(new URL('../english-competitor-test-matrix.md',dir),'utf8')
const samples=Object.fromEntries([...matrix.matchAll(/^### ([JC]\w+)\n\n```(?:json|csv)\n([\s\S]*?)\n```/gm)].map(m=>[m[1],m[2]]))
const b=await chromium.launch({channel:'chrome',args:['--disable-background-networking']})
const c=await b.newContext({viewport:{width:1440,height:900}})
const p=await c.newPage(),all=[],net=[]
let phase='load',input=''
const session=await c.newCDPSession(p);await session.send('Network.enable')
session.on('Network.requestWillBeSent',e=>{let r=e.request;let origin;try{origin=new URL(r.url).origin}catch{origin='UNKNOWN'}let hay=r.url+' '+(r.postData||'');net.push({phase,origin,type:e.type,method:r.method,marker:!!input&&(hay.includes(input)||hay.includes(encodeURIComponent(input))||hay.includes(JSON.stringify(input).slice(1,-1))||['9007199254740993','00123'].some(x=>input.includes(x)&&hay.includes(x))),payload:r.hasPostData&&!r.postData?'UNKNOWN':r.postData?'visible':'none',redirect:!!e.redirectResponse})})
try{
 await c.grantPermissions(['clipboard-read','clipboard-write'],{origin:'https://www.browserling.com'})
 let url='https://www.browserling.com/tools/csv-to-json'
 for(const index of [0,1]){
  await p.goto(url,{waitUntil:'domcontentloaded',timeout:15000});await p.waitForTimeout(500)
  const close=p.locator('#bfClose');if(await close.isVisible())await close.click({timeout:2500})
  const results=[]
  for(const sid of index===0?['C01','C02','C03','C05','C07a','C07b','C07c']:['C04','C06','C08']){
   const rec={sid,source:samples[sid],date:new Date().toISOString()}
   input=rec.source
   try{
    const prefix=index===0?'csv-to-json':'json-to-csv'
    phase=sid+'-paste';await p.locator('#'+prefix+'-text').fill(input,{timeout:3000})
    phase=sid+'-convert';await p.locator('#'+prefix+'-submit').click({timeout:3000});await p.waitForTimeout(400)
    rec.output=await p.locator('#'+prefix+'-text').inputValue();rec.outputSha256=createHash('sha256').update(rec.output).digest('hex')
    if(sid==='C01'||sid==='C06'){
     phase=sid+'-copy';await p.evaluate(()=>navigator.clipboard.writeText('019A-SYNTHETIC-SENTINEL'));await p.locator('#copy-to-clipboard').click({timeout:3000})
     rec.copy={matches:await p.evaluate(async x=>(await navigator.clipboard.readText())===x,rec.output)}
     await p.screenshot({path:new URL('C4-close-'+sid+'.png',dir).pathname});rec.screenshot='C4-close-'+sid+'.png'
    }
   }catch(e){rec.error=String(e).split('\n')[0]}
   results.push(rec)
  }
  all.push({url,results})
  if(index===0){const href=await p.getByRole('link',{name:'JSON to CSV converter tool'}).getAttribute('href');const dest=new URL(href,url);if(dest.origin!==new URL(url).origin||dest.pathname!=='/tools/json-to-csv')break;url=dest.href}
 }
}catch(e){all.push({error:String(e).split('\n')[0]})}
finally{phase='leave';await p.goto('about:blank').catch(()=>{});await fs.writeFile(new URL('C4-close-run.json',dir),JSON.stringify(all,null,2)+'\n');await fs.writeFile(new URL('C4-close-network.json',dir),JSON.stringify(net,null,2)+'\n');await b.close()}
