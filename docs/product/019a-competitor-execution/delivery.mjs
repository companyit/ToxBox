import {chromium} from '../../../node_modules/@playwright/test/index.mjs'
import fs from 'node:fs/promises'
import {createHash} from 'node:crypto'
const dir=new URL('.',import.meta.url)
const b=await chromium.launch({channel:'chrome',args:['--disable-background-networking']})
const list=[
['J2','https://jsonformatter.org/','.ace_editor','button:has-text("Format / Beautify")','ace','button:has-text("Download")'],
['J4','https://www.jsonfyi.com/','textarea','button:has-text("minify")','textarea','button:has-text("Download")'],
['J5','https://codebeautify.org/jsonviewer','.ace_editor','button:has-text("Beautify")','ace','button:has-text("Download")'],
['C3','https://tableconvert.com/csv-to-json','textarea',null,'textarea','button:has-text("Download File")'],
['C5','https://jsonformatter.org/csv-to-json','.ace_editor','#defaultaction','ace','button:has-text("Download")']]
try{
 for(const [id,url,field,action,type,download] of list){
  const c=await b.newContext({viewport:{width:1440,height:900},acceptDownloads:true}),p=await c.newPage()
  const input=id[0]==='J'?'{"b":2,"a":[true,"x"]}':'id,note\n00123,blue'
  const rec={id,url,source:input,date:new Date().toISOString(),browser:b.version()},net=[];let phase='load'
  const cd=await c.newCDPSession(p);await cd.send('Network.enable');cd.on('Network.requestWillBeSent',e=>{const r=e.request;let origin;try{origin=new URL(r.url).origin}catch{origin='UNKNOWN'}const h=r.url+' '+(r.postData||'');net.push({phase,origin,method:r.method,type:e.type,marker:h.includes(input)||h.includes(encodeURIComponent(input))||h.includes(JSON.stringify(input).slice(1,-1)),payload:r.hasPostData&&!r.postData?'UNKNOWN':r.postData?'visible':'none'})})
  try{
   await c.grantPermissions(['clipboard-read','clipboard-write'],{origin:new URL(url).origin});await p.goto(url,{waitUntil:'domcontentloaded',timeout:15000});await p.waitForTimeout(800)
   phase='paste'
   if(type==='ace'){await p.locator(field).first().click({timeout:3000});await p.keyboard.press('Meta+a');await p.keyboard.insertText(input)}
   else if(id==='C3'){await p.locator(field).first().click({timeout:3000});await p.evaluate(s=>navigator.clipboard.writeText(s),input);await p.keyboard.press('Meta+v')}
   else await p.locator(field).first().fill(input,{timeout:3000})
   phase='execute';if(action)await p.locator(action).first().click({timeout:3500});await p.waitForTimeout(500)
   rec.output=await p.evaluate(type=>type==='ace'?[...document.querySelectorAll('.ace_editor')].at(-1)?.env?.editor?.getValue():[...document.querySelectorAll('textarea')].filter(e=>e.offsetWidth).at(-1)?.value,type)
   phase='copy';await p.evaluate(()=>navigator.clipboard.writeText('019A-SYNTHETIC-SENTINEL'))
   if(id==='J4')await p.locator('button:has-text("Copy")').first().click({timeout:3000})
   else if(id==='C3')await p.getByRole('button',{name:'Copy to Clipboard',exact:true}).click({timeout:3000})
   else{await p.locator('.ace_editor').last().click({timeout:3000});await p.keyboard.press('Meta+a');await p.keyboard.press('Meta+c')}
   let clip=await p.evaluate(()=>navigator.clipboard.readText());rec.copy={matches:clip===rec.output,output:clip==='019A-SYNTHETIC-SENTINEL'?null:clip}
   phase='download'
   try{const [d]=await Promise.all([p.waitForEvent('download',{timeout:5000}),p.locator(download).first().click({timeout:3000})]);const bytes=await fs.readFile(await d.path());if(bytes.length>1e6||!/\.(csv|json|txt)$/i.test(d.suggestedFilename()))rec.download={status:'BLOCKED',reason:'unexpected type or size'};else{const content=new TextDecoder('utf-8',{fatal:true}).decode(bytes);rec.download={content,sha256:createHash('sha256').update(bytes).digest('hex'),bytes:bytes.length,bom:bytes.subarray(0,3).equals(Buffer.from([239,187,191])),terminalNewline:/[\r\n]$/.test(content),crlf:content.includes('\r\n'),matches:content===rec.output}}await d.delete()}catch(e){rec.download={status:'NOT VERIFIED',reason:String(e).split('\n')[0]}}
  }catch(e){rec.error=String(e).split('\n')[0]}
  phase='leave';await p.goto('about:blank').catch(()=>{});await fs.writeFile(new URL(id+'-delivery.json',dir),JSON.stringify(rec,null,2)+'\n');await fs.writeFile(new URL(id+'-delivery-network.json',dir),JSON.stringify(net,null,2)+'\n');await c.close();console.log(id,rec.copy?.matches,rec.download?.matches,rec.error||'')
 }
}finally{await b.close()}
