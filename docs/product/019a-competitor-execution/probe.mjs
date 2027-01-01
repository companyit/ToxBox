import { chromium } from '../../../node_modules/@playwright/test/index.mjs'
import fs from 'node:fs/promises'
import os from 'node:os'
const dir=new URL('.',import.meta.url)
export const sites={
J1:['https://jsonlint.com/json-formatter'],J2:['https://jsonformatter.org/'],J3:['https://jsonformatter.curiousconcept.com/'],J4:['https://www.jsonfyi.com/'],J5:['https://codebeautify.org/jsonviewer'],
C1:['https://www.convertcsv.com/csv-to-json.htm','https://www.convertcsv.com/json-to-csv.htm'],C2:['https://csvjson.com/csv2json','https://csvjson.com/json2csv'],C3:['https://tableconvert.com/csv-to-json','https://tableconvert.com/json-to-csv'],C4:['https://www.browserling.com/tools/csv-to-json'],C5:['https://jsonformatter.org/csv-to-json']}
const browser=await chromium.launch({channel:'chrome',args:['--disable-background-networking']})
const write=(name,data)=>fs.writeFile(new URL(name,dir),JSON.stringify(data,null,2)+'\n')
try{
 for(const [id,urls] of Object.entries(sites)){
  const context=await browser.newContext({viewport:{width:1440,height:900}})
  for(let i=0;i<urls.length;i++){
   const page=await context.newPage(),key=id+'-'+i
   const result={id,key,url:urls[i],date:new Date().toISOString(),browser:browser.version(),os:os.version(),viewport:[1440,900]}
   try{
    const r=await page.goto(urls[i],{waitUntil:'domcontentloaded',timeout:18000})
    result.http=r.status();result.finalOrigin=new URL(page.url()).origin
    result.title=await page.title()
    await page.waitForTimeout(1200)
    result.controls=await page.evaluate(()=>Array.from(document.querySelectorAll('textarea,input:not([type=hidden]),[contenteditable=true],button,select,[role=button]')).filter(e=>e.getBoundingClientRect().width&&e.getBoundingClientRect().height).slice(0,100).map(e=>({tag:e.tagName,id:e.id,cls:String(e.className).slice(0,160),type:e.getAttribute('type'),label:(e.getAttribute('aria-label')||e.getAttribute('placeholder')||e.textContent||'').trim().slice(0,100),title:e.title,readonly:e.readOnly||false})))
    result.editors=await page.evaluate(()=>({ace:!!window.ace,cm:!!window.CodeMirror,monaco:!!window.monaco,aceNodes:[...document.querySelectorAll('.ace_editor')].map(e=>e.id),cmNodes:document.querySelectorAll('.cm-editor,.CodeMirror').length,monacoNodes:document.querySelectorAll('.monaco-editor').length}))
   }catch(e){result.error=String(e).split('\n')[0]}
   await write(key+'-probe.json',result)
   console.log(key,result.http,result.title,result.error||'',result.editors)
   await page.close()
  }
  await context.close()
 }
}finally{await browser.close()}
