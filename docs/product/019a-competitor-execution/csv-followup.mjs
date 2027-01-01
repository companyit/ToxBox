import {chromium} from '../../../node_modules/@playwright/test/index.mjs'
import fs from 'node:fs/promises'
import {createHash} from 'node:crypto'
const dir=new URL('.',import.meta.url)
const text=await fs.readFile(new URL('../english-competitor-test-matrix.md',dir),'utf8')
const samples=Object.fromEntries([...text.matchAll(/^### ([JC]\w+)\n\n```(?:json|csv)\n([\s\S]*?)\n```/gm)].map(m=>[m[1],m[2]]))
const hash=s=>createHash('sha256').update(s).digest('hex')
const b=await chromium.launch({channel:'chrome',args:['--disable-background-networking']})
async function write(k,x){await fs.writeFile(new URL(k,dir),JSON.stringify(x,null,2)+'\n')}
try{
for(const id of ['C1','C2','C3','C4','C5']){
 const c=await b.newContext({viewport:{width:1440,height:900},acceptDownloads:true})
 for(const index of [0,1]){
  const k=id+'-'+index
  let probe
  try{probe=JSON.parse(await fs.readFile(new URL(k+'-probe.json',dir),'utf8'))}catch{continue}
  const p=await c.newPage(),records=[],net=[];let phase='load',input=''
  await c.grantPermissions(['clipboard-read','clipboard-write'],{origin:new URL(probe.url).origin})
  const cdp=await c.newCDPSession(p);await cdp.send('Network.enable')
  cdp.on('Network.requestWillBeSent',e=>{const r=e.request;let origin;try{origin=new URL(r.url).origin}catch{origin='UNKNOWN'}const s=r.url+' '+(r.postData||'');net.push({phase,origin,type:e.type,method:r.method,marker:!!input&&(s.includes(input)||s.includes(encodeURIComponent(input))||s.includes(JSON.stringify(input).slice(1,-1))||['9007199254740993','00123'].some(x=>input.includes(x)&&s.includes(x))),payload:r.hasPostData&&!r.postData?'UNKNOWN':r.postData?'visible':'none',redirect:!!e.redirectResponse})})
  const targets=index===0?['C01','C02','C03','C05','C07a','C07b','C07c']:['C04','C06','C08']
  try{
   for(const sid of ['C2','C3'].includes(id)?targets:index===0?['C01','C02']:['C06']){
    input=samples[sid]
    const rec={sid,source:input,sourceSha256:hash(input),date:new Date().toISOString(),mode:'default, actual clipboard paste'}
    try{
     const resp=await p.goto(probe.url,{waitUntil:'domcontentloaded',timeout:15000})
     if(resp.status()>=400||new URL(p.url()).origin!==new URL(probe.url).origin)throw Error('access blocked or origin changed')
     await p.waitForTimeout(500)
     if(id==='C1'){
      rec.options=await p.evaluate(()=>[...document.querySelectorAll('input[type=checkbox],input[type=radio]')].filter(e=>e.offsetWidth).map(x=>({id:x.id,name:x.name,checked:x.checked,label:x.labels?.[0]?.innerText||x.parentElement.innerText.slice(0,100)})))
      if(index===0){
       const opt=rec.options.find(x=>/all.*string|all.*text|force.*string/i.test(x.label))
       if(opt?.id){await p.locator('#'+opt.id).check({timeout:2000});rec.mode+='; '+opt.label}
      }
     }
     phase=sid+'-paste'
     const field=id==='C1'?'#txt1':id==='C4'?'#csv-to-json-text':id==='C5'?'.ace_editor':'textarea'
     const loc=p.locator(field).first();await loc.click({timeout:3000});await p.keyboard.press('Meta+a')
     await p.evaluate(s=>navigator.clipboard.writeText(s),input);await p.keyboard.press('Meta+v')
     phase=sid+'-execute'
     if(id==='C1')await p.locator('#btnRun').click({timeout:3500})
     if(id==='C4')await p.locator('#csv-to-json-submit').click({timeout:3500})
     if(id==='C5')await p.locator('#defaultaction').click({timeout:3500})
     await p.waitForTimeout(800)
     rec.editors=await p.evaluate(()=>({text:[...document.querySelectorAll('textarea:not(.ace_text-input)')].filter(e=>e.offsetWidth).map(e=>({id:e.id,value:e.value,label:e.getAttribute('aria-label')||e.getAttribute('placeholder')})),ace:[...document.querySelectorAll('.ace_editor')].map(e=>e.env?.editor?.getValue()??null),alerts:[...document.querySelectorAll('[role=alert],[role=status],.alert-danger')].filter(e=>e.offsetWidth).map(e=>e.innerText.slice(0,500))}))
     if(id==='C5')rec.output=rec.editors.ace[1]??null
     else if(id==='C1')rec.output=rec.editors.text.find(e=>e.id==='txta')?.value??null
     else if(id==='C3')rec.output=rec.editors.text.find(x=>x.label==='Generator Result')?.value??rec.editors.text.at(-1)?.value??null
     else if(id==='C4')rec.output=rec.editors.text.find(e=>e.id==='csv-to-json-text')?.value??null
     if(['C2','C3'].includes(id)||sid==='C01'||sid==='C06'){
      phase=sid+'-copy'
      await p.evaluate(()=>navigator.clipboard.writeText('019A-SYNTHETIC-SENTINEL'))
      if(id==='C2')await p.getByRole('button',{name:'Copy',exact:true}).last().click({timeout:3000})
      else if(id==='C3')await p.getByRole('button',{name:'Copy to Clipboard',exact:true}).click({timeout:3000})
      else if(id==='C4')await p.locator('#copy-to-clipboard').click({timeout:3000})
      else if(id==='C1'){await p.locator('#txta').click();await p.keyboard.press('Meta+a');await p.keyboard.press('Meta+c')}
      else if(id==='C5'){await p.locator('.ace_editor').last().click();await p.keyboard.press('Meta+a');await p.keyboard.press('Meta+c')}
      const out=await p.evaluate(()=>navigator.clipboard.readText())
      rec.copy={output:out==='019A-SYNTHETIC-SENTINEL'?null:out,matches:rec.output==null?null:out===rec.output}
      if(id==='C2')rec.output=rec.copy.output
     }
     if(sid==='C01'||sid==='C06'){
      await p.screenshot({path:new URL(k+'-paste-'+sid+'.png',dir).pathname,timeout:6000});rec.screenshot=k+'-paste-'+sid+'.png'
     }
    }catch(e){rec.error=String(e).split('\n')[0]}
    records.push(rec)
   }
  }finally{phase='leave';await p.goto('about:blank').catch(()=>{});await write(k+'-paste-run.json',{url:probe.url,browser:b.version(),records});await write(k+'-paste-network.json',net);await p.close();console.log(k,records.length,records.filter(x=>x.error).length)}
 }
 await c.close()
}
}finally{await b.close()}
