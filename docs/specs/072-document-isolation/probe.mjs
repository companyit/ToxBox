// Research only. Run from repository root. Never included in application builds.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { extname } from 'node:path'
import { chromium, firefox, webkit } from '@playwright/test'
import { directories, checkHttp } from '../../../tests/release/approved-pages.mjs'

const root = '.ci/release-01/candidates/toolhug-20261221115407635-e3c04cde/'
const receipt = await readFile(root + 'receipt.json')
const digest = bytes => createHash('sha256').update(bytes).digest('hex')
assert.equal(digest(receipt), 'e3c82c3bdd4d894e18437214e4faf42ddbd7468aa2ac2b8fbfb6b5660b1afa14')
const files = new Map()
for (const [name, entry] of Object.entries(JSON.parse(receipt).output.files)) {
  const bytes = await readFile(root + 'output/dist-ssg/' + name)
  assert.equal(digest(bytes), entry.sha256)
  files.set(name, bytes)
}
const requests = []
const server = createServer((req,res) => {
  const u = new URL(req.url,'http://127.0.0.1')
  const path = u.pathname
  const send = (status, body, type='text/html; charset=utf-8') => {
    res.writeHead(status,{'content-type':type})
    res.end(body)
  }
  if (path === '/lab/') return send(200, '<meta name="referrer" content="no-referrer"><input id="sample">')
  if (path === '/frame/') return send(200, `<script>
    addEventListener('message', event => {
      if (event.source !== parent || event.data !== 'inspect') return
      let urlBlocked=false, domBlocked=false
      try { void parent.location.hash } catch(e) { urlBlocked=e.name==='SecurityError' }
      try { void parent.document.body } catch(e) { domBlocked=e.name==='SecurityError' }
      parent.postMessage({urlBlocked,domBlocked,empty:!document.referrer,localOnly:!location.hash}, '*')
    })
  </script>`)
  const target = directories.find(dir => path === dir+'index.html' || (dir !== '/' && path === dir.slice(0,-1)))
  if (target) {
    requests.push([path,308])
    res.writeHead(308, {location:target+u.search})
    return res.end()
  }
  const file = path.slice(1)+(path.endsWith('/')?'index.html':'')
  if (!files.has(file) || file === '404.html') return send(404,files.get('404.html'))
  if (file.endsWith('.html')) requests.push([path,200])
  send(200,files.get(file),{'.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.wasm':'application/wasm'}[extname(file)])
})
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
const base = 'http://127.0.0.1:'+server.address().port
const query = '?x=one&x=two&empty=&encoded=%2B%23'
async function run(browser, withoutAPI) {
  const context = await browser.newContext({serviceWorkers:'block'})
  const errors = []
  let intentRead=false
  await context.exposeFunction('reportIntent',()=>{intentRead=true})
  try {
    await context.addInitScript(disabled => {
      if (disabled) Object.defineProperty(window,'navigation',{value:undefined})
      window.instance = crypto.randomUUID()
      window.shows = 0
      addEventListener('pageshow',e=>{if(e.isTrusted && e.persisted)window.shows++})
    }, withoutAPI)
    // Only loopback is allowed through. Fulfill the R2 ad loader locally.
    await context.route('**/*',route=>{
      const request = route.request()
      const url = new URL(request.url())
      if (url.origin===base) return route.continue()
      if (url.origin==='https://pagead2.googlesyndication.com' &&
          url.pathname==='/pagead/js/adsbygoogle.js' && !request.headers().referer &&
          request.method()==='GET' && !url.href.includes('SYNTH')) {
        return route.fulfill({contentType:'application/javascript',headers:{'access-control-allow-origin':'*'},
          body:`window.oldReader=()=>location.hash.includes('SYNTH')||location.search.includes('SYNTH')
          window.addEventListener('click',e=>{
            if(e.target.closest('a')?.hash.includes('SYNTH')) window.reportIntent()
          },true)`})
      }
      errors.push('unexpected external request')
      return route.abort()
    })
    const p = await context.newPage()
    p.setDefaultTimeout(10000)
    p.on('pageerror',err=>errors.push(err.name))
    async function ready(path, ad, previous='') {
      await p.waitForFunction(([url,ad,previous])=>location.href===url && window.instance!==previous &&
        document.readyState==='complete' && !!document.querySelector('#app')?.__vue_app__ &&
        (!ad||!!window.oldReader),[base+path,ad,previous])
      const state=await p.evaluate(()=>({id:window.instance,reader:!!window.oldReader,api:!!window.navigation,
        source:document.referrer,ga:!!window.dataLayer,restored:window.shows}))
      assert.equal(state.api,!withoutAPI)
      assert.equal(state.reader,ad)
      assert.equal(state.ga,false) // R2 GA requires the production origin.
      assert.equal(state.source,'')
      assert.deepEqual(errors,[])
      return state
    }
    const result={engine:browser.browserType().name(),version:browser.version(),withoutAPI}
    await p.goto(base+'/office/')
    let state=await ready('/office/',true)
    for (const method of ['pushState','replaceState']) {
      const target='/office/?marker=SYNTH'
      const read=await p.evaluate(([method,target])=>{
        const read=window.oldReader
        history[method](null,'',target)
        return read()
      },[method,target])
      assert.equal(read,false)
      state=await ready(target,false,state.id)
      await p.evaluate(()=>history.replaceState(null,'','/office/'))
      state=await ready('/office/',true,state.id)
    }
    result.historyWrites=2
    // Explicitly vary the request path before changing the fragment.
    requests.length=0
    result.aliasSync=await p.evaluate(()=>{
      const read=window.oldReader
      location.assign('/office/index.html#SYNTH')
      return read()
    })
    assert.equal(result.aliasSync,false)
    state=await ready('/office/#SYNTH',false,state.id)
    assert.deepEqual(requests,[['/office/index.html',308],['/office/',200]])
    result.aliasRequests=requests.length
    await p.evaluate(()=>{location.hash='second'})
    const same=await ready('/office/#second',false)
    assert.equal(same.id,state.id)
    result.sameRestrictedDocument=true
    await p.goBack({waitUntil:'commit'})
    assert.equal((await ready('/office/#SYNTH',false)).id,state.id)
    await p.goBack({waitUntil:'commit'})
    state=await ready('/office/',true,state.id)
    await p.goForward({waitUntil:'commit'})
    state=await ready('/office/#SYNTH',false,state.id)
    await p.goto(base+'/')
    state=await ready('/',true)
    await p.locator('.skip-link').evaluate(link=>link.click())
    state=await ready('/#main-content',false,state.id)
    await p.goto(base+'/office/')
    state=await ready('/office/',true)
    await p.evaluate(()=>{
      const link=document.createElement('a')
      link.href='#SYNTH'
      document.body.append(link)
      link.click()
    })
    await ready('/office/#SYNTH',false,state.id)
    result.intentRead=intentRead
    await p.goto(base+'/developer/json-formatter/')
    state=await ready('/developer/json-formatter/',false)
    await p.fill('#json-input','SYNTH')
    // Local UX alternative, deliberately no URL mutation or storage.
    result.scrollOnly=await p.evaluate(()=>{
      const guide=document.getElementById('tool-guide')
      guide.tabIndex=-1
      guide.focus({preventScroll:true})
      guide.scrollIntoView()
      return document.activeElement===guide && !location.hash &&
        document.querySelector('#json-input').value==='SYNTH'
    })
    assert.equal(result.scrollOnly,true)
    await p.locator('.tool-jump[href="#tool-guide"]').click()
    state=await ready('/developer/json-formatter/#tool-guide',false,state.id)
    result.draftLost=await p.inputValue('#json-input')===''
    await p.goto(base+'/')
    state=await ready('/',true)
    await p.locator('.tool-card a[href="/developer/2fa/"]').click()
    state=await ready('/developer/2fa/',false,state.id)
    await p.fill('#totp-secret','SYNTH')
    await p.goBack({waitUntil:'commit'})
    state=await ready('/',true,state.id)
    await p.goForward({waitUntil:'commit'})
    state=await ready('/developer/2fa/',false,state.id)
    assert.equal(await p.inputValue('#totp-secret'),'')
    await p.evaluate(()=>{window.dispatchEvent(new Event('focus'));document.dispatchEvent(new Event('visibilitychange'))})
    await ready('/developer/2fa/',false)
    result.restores=state.restored
    await p.goto(base+'/index.html#totp',{waitUntil:'commit'})
    await ready('/developer/2fa/',false)
    await p.goto(base+'/office/index.html'+query+'#main-content')
    await ready('/office/'+query+'#main-content',false)
    result.legacyAndDeepLink=true
    await p.goto(base+'/office/')
    state=await ready('/office/',true)
    // Negative control. Read from an already executing substitute, in the same task.
    result.nativeSync=await p.evaluate(()=>{
      const read=window.oldReader
      location.hash='SYNTH'
      return read()
    })
    await ready('/office/#SYNTH',false,state.id)
    assert.equal(result.nativeSync,withoutAPI)
    // C: no top-level third-party code. This child reports booleans only.
    await p.goto(base+'/lab/')
    result.sandbox=await p.evaluate(async()=>{
      const frame=document.createElement('iframe')
      frame.sandbox='allow-scripts'
      frame.referrerPolicy='no-referrer'
      frame.src='/frame/'
      const loaded=new Promise(resolve=>frame.onload=resolve)
      document.body.append(frame)
      await loaded
      const check=()=>new Promise((resolve,reject)=>{
        const timer=setTimeout(()=>reject(Error('child timeout')),3000)
        function receive(e){
          if(e.source!==frame.contentWindow || e.origin!=='null')return
          removeEventListener('message',receive)
          clearTimeout(timer)
          resolve(e.data)
        }
        addEventListener('message',receive)
        frame.contentWindow.postMessage('inspect','*')
      })
      const before=await check()
      location.hash='SYNTH'
      return [before,await check()]
    })
    for(const item of result.sandbox) assert.deepEqual(item,{urlBlocked:true,domBlocked:true,empty:true,localOnly:true})
    assert.deepEqual(errors,[])
    console.log(JSON.stringify(result))
  } finally { await context.close() }
}
try {
  await checkHttp(base)
  for (const engine of [chromium,firefox,webkit]) {
    const browser=await engine.launch()
    try {
      for(const missing of [false,true]){
        try { await run(browser,missing) }
        catch(error){console.error(engine.name(),missing,error);process.exitCode=1}
      }
    } finally {await browser.close()}
  }
} finally { server.close() }
