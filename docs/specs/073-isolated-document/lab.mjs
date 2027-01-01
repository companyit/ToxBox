// Research fixture. All domains are reserved for tests. No route is forwarded.
import assert from 'node:assert/strict'
import {chromium,firefox,webkit} from '@playwright/test'
import {guideHTML, checkGuide} from './guide.mjs'

const host='https://app.lab.test', sub='https://frame.lab.test', other='https://apart.test'
const common="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'none'; base-uri 'none'; form-action 'none'"
const headers={'content-type':'text/html; charset=utf-8','referrer-policy':'no-referrer',
  'permissions-policy':'camera=(), microphone=(), geolocation=()'}
const wrapper=(fn,...args)=>'<script>('+fn.toString()+')(...'+JSON.stringify(args)+')</script>'

// A fixture under the direct control of the experiment. No provider SDK.
function child(origin) {
  const sample=document.querySelector('input')
  sample.value='SYNTH_CHILD'
  window.received=[]
  window.rejected=[]
  let epoch=null, seq=0
  addEventListener('message',e=>{
    const m=e.data
    const reject=why=>window.rejected.push(why)
    if(!e.isTrusted || e.origin!==origin || e.source!==parent) return reject('sender')
    if(!m || typeof m!=='object' || Array.isArray(m) ||
       Object.keys(m).sort().join()!=='epoch,kind,page,seq,v' ||
       m.v!==1 || m.kind!=='view' || !['home','office','developer','about'].includes(m.page) ||
       !Number.isSafeInteger(m.seq) || typeof m.epoch!=='string' ||
       !/^[a-f0-9-]{36}$/.test(m.epoch)) return reject('schema')
    if((epoch!==null && epoch!==m.epoch) || m.seq!==seq+1) return reject('sequence')
    epoch=m.epoch
    seq=m.seq
    window.received.push(m.page)
    parent.postMessage({v:1,kind:'ack',epoch,seq},origin)
  })
  window.readTop=()=>{
    function readable(fn){try{return fn()}catch(e){if(e.name!=='SecurityError')throw e;return false}}
    return {
      dom:readable(()=>parent.document.querySelector('textarea').value==='SYNTH_PARENT'),
      query:readable(()=>parent.location.search.includes('SYNTH_QUERY')),
      hash:readable(()=>parent.location.hash.includes('SYNTH_HASH')),
      frame:readable(()=>!!parent.document.body && !!window.frameElement),
      referrer:document.referrer!=='',
      own:location.href.includes('SYNTH'),
    }
  }
  window.storage=async()=>{
    const result={}
    try {
      document.cookie='child=1; SameSite=None; Secure; Path=/'
      result.cookie=document.cookie.includes('child=1')
      result.parentCookie=document.cookie.includes('parent=1')
    }catch{result.cookie=result.parentCookie=false}
    for(const key of ['localStorage','sessionStorage']){
      try{window[key].setItem('test','1');result[key]=window[key].getItem('test')==='1'}
      catch{result[key]=false}
    }
    try{
      result.idb=await new Promise((resolve,reject)=>{
        const q=indexedDB.open('local-fixture',1)
        q.onupgradeneeded=()=>q.result.createObjectStore('items')
        q.onerror=reject
        q.onsuccess=()=>{
          const db=q.result
          const s=db.transaction('items','readwrite').objectStore('items')
          s.put(1,'k')
          const r=s.get('k')
          r.onsuccess=()=>{db.close();resolve(r.result===1)}
          r.onerror=reject
        }
      })
    }catch{result.idb=false}
    result.camera=document.featurePolicy?.allowsFeature('camera')??null
    return result
  }
}
function parentPage(frameOrigin) {
  document.querySelector('textarea').value='SYNTH_PARENT'
  document.cookie='parent=1; Secure; SameSite=Lax; Path=/'
  window.acks=0
  window.sensitiveMessage=false
  window.denied=[]
  let session=null
  const remove=()=>{
    const node=session?.node
    session=null
    node?.remove()
  }
  window.revoke=remove
  addEventListener('pagehide',remove)
  window.grant=()=>{
    remove()
    const node=document.createElement('iframe')
    node.name='trusted'
    node.sandbox='allow-scripts allow-same-origin'
    node.referrerPolicy='no-referrer'
    node.src=frameOrigin+'/child'
    session={node,epoch:crypto.randomUUID(),sent:0,accepted:0}
    document.body.append(node)
  }
  window.sendView=()=>{
    if(!session || session.sent!==session.accepted)return false
    const {node,epoch}=session
    node.contentWindow.postMessage({v:1,kind:'view',page:'office',epoch,seq:++session.sent},frameOrigin)
    return true
  }
  window.snapshot=()=>session?{epoch:session.epoch,seq:session.sent}:null
  addEventListener('message',e=>{
    const m=e.data
    if(JSON.stringify(m)?.includes('SYNTH'))window.sensitiveMessage=true
    const reject=why=>window.denied.push(why)
    if(!session)return reject('closed')
    if(!e.isTrusted)return reject('synthetic')
    if(e.origin!==frameOrigin)return reject('origin')
    if(e.source!==session.node.contentWindow)return reject('source')
    if(!m || typeof m!=='object'|| Array.isArray(m) ||
       Object.keys(m).sort().join()!=='epoch,kind,seq,v'||m.kind!=='ack'||m.v!==1)return reject('schema')
    if(m.epoch!==session.epoch || m.seq!==session.sent || m.seq!==session.accepted+1)return reject('sequence')
    session.accepted++
    window.acks++
  })
}
const shell='<meta charset=utf-8><meta name="viewport" content="width=device-width,initial-scale=1"><style>iframe{width:100%;height:96px;border:0;display:block}textarea{max-width:90%}</style>'
async function fixture(browser,width=390){
  const ctx=await browser.newContext({serviceWorkers:'block',viewport:{width,height:800}})
  const unexpected=[]
  await ctx.route('**/*',r=>{
    const u=new URL(r.request().url())
    const top=u.origin===host
    let html
    if([host,sub,other].includes(u.origin)&&u.pathname==='/child')
      html='<style>body{margin:0}input{max-width:90%}</style><div>模拟占位</div><input>'+wrapper(child,host)
    else if(top&&['/ordinary','/sensitive','/messages'].includes(u.pathname))
      html='<textarea></textarea>'+wrapper(parentPage,sub)
    else if(top&&u.pathname==='/guide')html=guideHTML
    else if(top&&u.pathname==='/help')html='<h1>合成帮助</h1>'
    else if(top&&u.pathname==='/empty')html='<p>暂无内容</p>'
    if(!html||r.request().method()!=='GET'||r.request().postData()){
      unexpected.push('unexpected');return r.abort()
    }
    if(u.pathname==='/child' && (r.request().headers().referer||u.search||u.hash))unexpected.push('source')
    const policy=common+'; frame-ancestors '+host+'; frame-src '+[host,sub,other].join(' ')
    return r.fulfill({headers:{...headers,'content-security-policy':policy},body:shell+html})
  })
  const p=await ctx.newPage()
  p.setDefaultTimeout(6000)
  p.on('pageerror',e=>unexpected.push([e.name,e.message]))
  return {p,ctx,unexpected}
}
async function attach(p,origin,sandbox,name='test'){
  await p.evaluate(({origin,sandbox,name})=>new Promise(resolve=>{
    const f=document.createElement('iframe')
    f.name=name
    if(sandbox!==null)f.setAttribute('sandbox',sandbox)
    f.referrerPolicy='no-referrer'
    f.src=origin+'/child'
    f.onload=()=>resolve()
    document.body.append(f)
  }),{origin,sandbox,name})
  return p.frame({name})
}
async function matrix(browser){
  const rows=[]
  for(const [label,origin,flags,read] of [
    ['same-path-control',host,null,true],
    ['same-both',host,'allow-scripts allow-same-origin',true],
    ['same-opaque',host,'allow-scripts',false],
    ['subdomain',sub,'allow-scripts allow-same-origin',false],
    ['separate-site',other,'allow-scripts allow-same-origin',false],
    ['no-script',host,'',false],
  ]){
    const {p,ctx,unexpected}=await fixture(browser)
    try{
      // Intentional adversarial placement on a synthetic sensitive page only.
      await p.goto(host+'/sensitive?x=SYNTH_QUERY')
      const f=await attach(p,origin,flags)
      const parentReads=await p.evaluate(()=>{
        try{return frames[0].document.querySelector('input').value==='SYNTH_CHILD'}
        catch(e){if(e.name!=='SecurityError')throw e;return false}
      })
      assert.equal(parentReads,read,label)
      if(flags===''){
        assert.equal(await f.evaluate(()=>typeof window.readTop),'undefined')
        assert.deepEqual(unexpected,[])
        rows.push({label,script:false,parentReads})
        continue
      }
      const first=await f.evaluate(()=>window.readTop())
      assert.equal(first.hash,false)
      await p.evaluate(()=>{location.hash='SYNTH_HASH'})
      const after=await f.evaluate(()=>window.readTop())
      for(const k of ['dom','hash','query','frame'])assert.equal(after[k],read,label+' '+k)
      assert.equal(after.referrer,false)
      assert.equal(after.own,false)
      const storage=await f.evaluate(()=>window.storage())
      const csp=await f.evaluate(async()=>{
        const result=new Promise(resolve=>{
          document.addEventListener('securitypolicyviolation',e=>resolve(e.effectiveDirective),{once:true})
          setTimeout(()=>resolve('unobserved'),1000)
        })
        await fetch('/sentinel').catch(()=>{})
        return result
      })
      assert.equal(csp,'connect-src')
      assert.deepEqual(unexpected,[],label+' '+JSON.stringify(unexpected))
      rows.push({label,parentReads,after,storage,csp})
    }finally{await ctx.close()}
  }
  return rows
}
async function messages(browser){
  const {p,ctx,unexpected}=await fixture(browser)
  try{
    await p.goto(host+'/messages')
    assert.equal(await p.evaluate(()=>window.sendView()),false)
    assert.equal(p.frames().length,1)
    const open=async()=>{
      await p.evaluate(()=>window.grant())
      await p.frameLocator('[name=trusted]').locator('input').waitFor()
      return p.frame({name:'trusted'})
    }
    const frame=await open()
    assert(await p.evaluate(()=>window.sendView()))
    await p.waitForFunction(()=>window.acks===1)
    const saved=await p.evaluate(()=>({v:1,kind:'ack',...window.snapshot()}))
    const sibling=await attach(p,sub,'allow-scripts allow-same-origin','sibling')
    const foreign=await attach(p,other,'allow-scripts allow-same-origin','foreign')
    const opaque=await attach(p,host,'allow-scripts','opaque')
    const attack=async(f,packet,reason)=>{
      const n=await p.evaluate(()=>window.denied.length)
      await f.evaluate(([data,to])=>parent.postMessage(data,to),[packet,host])
      await p.waitForFunction(n=>window.denied.length>n,n)
      assert.equal(await p.evaluate(()=>window.denied.at(-1)),reason)
    }
    await attack(foreign,saved,'origin')
    await attack(opaque,saved,'origin')
    await attack(sibling,saved,'source')
    await attack(frame,{...saved,kind:'request_input'},'schema')
    await attack(frame,{...saved,extra:1},'schema')
    await attack(frame,saved,'sequence')
    await attack(frame,{...saved,seq:2},'sequence')
    await p.evaluate(([data,origin])=>{
      const event=new MessageEvent('message',{data,origin})
      Object.defineProperty(event,'source',{value:document.querySelector('[name=trusted]').contentWindow})
      dispatchEvent(event)
    },[saved,sub])
    assert.equal(await p.evaluate(()=>window.denied.at(-1)),'synthetic')
    await p.evaluate(([saved,dest])=>{
      const view={...saved,kind:'view',page:'office'}
      const child=document.querySelector('[name=trusted]').contentWindow
      for(const m of [view,{...view,kind:'request_input'},{...view,page:'unknown'},{...view,extra:1}])child.postMessage(m,dest)
    },[saved,sub])
    await sibling.evaluate(dest=>parent.frames[0].postMessage({kind:'view'},dest),sub)
    await frame.waitForFunction(()=>window.rejected.length===5)
    const childRejects=await frame.evaluate(()=>window.rejected)
    assert.deepEqual(childRejects.sort(),['schema','schema','schema','sender','sequence'])
    assert.deepEqual(await frame.evaluate(()=>window.received),['office'])
    assert.equal(await p.evaluate(()=>window.sensitiveMessage),false)
    assert.equal(await p.evaluate(()=>window.acks),1)
    await p.evaluate(()=>window.revoke())
    await p.waitForFunction(()=>!document.querySelector('[name=trusted]'))
    assert(frame.isDetached())
    assert.equal(await p.evaluate(()=>window.snapshot()),null)
    assert.equal(await p.evaluate(()=>window.sendView()),false)
    await attack(sibling,saved,'closed')
    const second=await open()
    assert.notEqual(await p.evaluate(()=>window.snapshot().epoch),saved.epoch)
    await attack(second,saved,'sequence')
    assert(await p.evaluate(()=>window.sendView()))
    await p.waitForFunction(()=>window.acks===2)
    // Frame removal is not a clear-storage operation.
    await second.evaluate(()=>localStorage.setItem('probe','1'))
    await p.evaluate(()=>window.revoke())
    const last=await open()
    const retained=await last.evaluate(()=>localStorage.getItem('probe')==='1')
    const summary=await p.evaluate(()=>({parentRejects:window.denied,acks:window.acks,sensitiveMessage:window.sensitiveMessage}))
    assert.equal(summary.sensitiveMessage,false)
    await p.evaluate(()=>window.revoke())
    assert.deepEqual(unexpected,[])
    return {...summary,childRejects,retained}
  }finally{await ctx.close()}
}
async function layout(browser,width){
  const {p,ctx,unexpected}=await fixture(browser,width)
  try{
    await p.goto(host+'/ordinary')
    await attach(p,sub,'allow-scripts allow-same-origin')
    const w=await p.locator('iframe').evaluate(f=>f.getBoundingClientRect().width)
    assert(w<=width&&w>0)
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    // Synthetic timeout/no fill. Preserve the reserved space and replace with inert text.
    await p.locator('iframe').evaluate(f=>{
      const fallback=document.createElement('div')
      fallback.style.height=f.offsetHeight+'px'
      fallback.textContent='暂无内容'
      f.replaceWith(fallback)
    })
    assert.equal(await p.getByText('暂无内容').evaluate(el=>el.offsetHeight),96)
    assert.deepEqual(unexpected,[])
    return w
  }finally{await ctx.close()}
}
for(const engine of [chromium,firefox,webkit]){
  const b=await engine.launch()
  try{
    for(const [name,run] of Object.entries({matrix,messages,
      layout:async b=>Promise.all([320,390,1024].map(w=>layout(b,w))),
      guide:async b=>checkGuide(b,fixture,host)})){
      try{console.log(JSON.stringify({engine:engine.name(),version:b.version(),name,result:await run(b)}))}
      catch(e){console.error(engine.name(),name,e);process.exitCode=1}
    }
  }finally{await b.close()}
}
