// From repository root after build:preview. Local preview files only, no platform tags.
import { chromium, firefox, webkit } from '@playwright/test'
import { createServer } from 'node:http'
import { spawn } from 'node:child_process'
import { mkdtemp, writeFile, readFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, extname } from 'node:path'
import assert from 'node:assert/strict'

// Runs in the real preview document. Only navigation counters and an instance
// identifier enter sessionStorage. The synthetic draft is regenerated locally.
function probe(optIn) {
  const instance = crypto.randomUUID()
  addEventListener('pageshow', async event => {
    if (!event.isTrusted) return
    const step = Number(sessionStorage.step || 0)
    const json = location.pathname === '/developer/json-formatter/'
    const text = JSON.stringify({ sample: 'SYNTH_ONLY', rows: [1,2,3] }, null, 2)
    const frame = () => new Promise(resolve => requestAnimationFrame(resolve))
    while (!document.querySelector('#app')?.__vue_app__) await frame()
    await frame()
    await frame()
    const input = document.querySelector('#json-input')
    if (step === 0) {
      sessionStorage.instance = instance
      if (optIn) document.querySelector('input[type=checkbox]').click()
      input.value = text
      input.dispatchEvent(new Event('input', {bubbles:true}))
      document.querySelector('#tool-operation .action-primary').click()
      await frame()
      document.querySelector('button[aria-controls="tool-guide"]').click()
      await frame()
    }
    const flags = {
      step, json, persisted:event.persisted, same:sessionStorage.instance === instance,
      equal:input?.value === text, empty:input?.value === '',
      open:document.querySelector('button[aria-controls="tool-guide"]')?.ariaExpanded === 'true',
      output:document.querySelector('#json-output')?.value === text,
      outputEmpty:document.querySelector('#json-output')?.value === '',
    }
    sessionStorage.step = step + 1
    await fetch('/flags', {method:'POST', body:JSON.stringify(flags)})
    if (step === 0) location.assign('/about/')
    if (step === 1) history.back()
    if (step === 2) history.forward()
  })
}

async function run(engine, disableCache = false, optIn = true) {
  const rows = []
  const profile = await mkdtemp(join(tmpdir(),'toolhug076-'))
  let finish,context,child,timer
  const done = new Promise(resolve => finish=resolve)
  const server = createServer(async (req,res) => {
    if (req.headers.host !== '127.0.0.1:'+req.socket.localPort) { res.writeHead(403).end(); return }
    res.setHeader('Content-Security-Policy', "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:")
    if (req.url === '/flags' && req.method === 'POST') {
      let body = ''
      for await (const chunk of req) body += chunk
      rows.push(JSON.parse(body))
      res.end('ok')
      if (rows.length === 4) finish()
      return
    }
    try {
      if (['/developer/json-formatter/', '/about/'].includes(req.url)) {
        const html = await readFile('dist-ssg'+req.url+'index.html','utf8')
        res.setHeader('Content-Type','text/html; charset=utf-8')
        res.end(html.replace('</head>','<script>('+probe.toString()+')('+JSON.stringify(optIn)+')</script></head>'))
        return
      }
      if (/^\/assets\/[\w.-]+$/.test(req.url)) {
        const mime = {'.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.svg':'image/svg+xml'}
        res.setHeader('Content-Type',mime[extname(req.url)] || 'application/octet-stream')
        res.end(await readFile('dist-ssg'+req.url))
        return
      }
    } catch { /* unknown local asset */ }
    res.writeHead(404).end()
  })
  await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve)})
  const url = 'http://127.0.0.1:'+server.address().port+'/developer/json-formatter/'
  try{
    if(engine===chromium){
      child=spawn(engine.executablePath(),[...(disableCache ? ['--disable-back-forward-cache'] : []),'--headless','--no-first-run','--disable-background-networking','--disable-sync',
        '--disable-component-update','--disable-default-apps','--disable-extensions','--no-default-browser-check',
        '--user-data-dir='+profile,url],{stdio:'ignore'})
    }else if(engine===firefox){
      await writeFile(join(profile,'user.js'),Object.entries({
        'network.proxy.type':1,'network.proxy.http':'127.0.0.1','network.proxy.http_port':1,
        'network.proxy.ssl':'127.0.0.1','network.proxy.ssl_port':1,'network.proxy.no_proxies_on':'localhost,127.0.0.1',
        'browser.shell.checkDefaultBrowser':false,'browser.startup.page':0,'browser.startup.homepage':'about:blank',
        'datareporting.healthreport.uploadEnabled':false,'toolkit.telemetry.enabled':false,'app.update.enabled':false,
        'browser.startup.firstrunSkipsHomepage':true,'browser.aboutwelcome.enabled':false
      }).map(([k,v])=>'user_pref('+JSON.stringify(k)+','+JSON.stringify(v)+');').join('\n'))
      // Use the installed Playwright Firefox launcher; raw CLI startup did not
      // reach the loopback page in the first 076 run.
      context=await engine.launchPersistentContext(profile,{headless:true})
      await context.pages()[0].goto(url,{waitUntil:'commit'})
    }else{
      context=await engine.launchPersistentContext(profile,{headless:true})
      await context.pages()[0].goto(url,{waitUntil:'commit'})
    }
    timer=setTimeout(finish,20000)
    await done
    console.log(JSON.stringify({engine:engine.name(),disableCache,optIn,rows}))
    assert.deepEqual(rows.map(r=>r.step),[0,1,2,3])
    assert.deepEqual(rows.map(r=>r.json),[true,false,true,false])
    assert(rows[0].equal && rows[0].output && rows[0].open)
    assert.equal(rows[2].same, rows[2].persisted)
    if (disableCache) assert.equal(rows[2].persisted,false)
    const shouldRestore = optIn && rows[2].persisted
    assert.equal(rows[2].equal, shouldRestore, 'only an opted-in cached original document may restore the draft')
    assert.equal(rows[2].empty, !shouldRestore)
    assert.equal(rows[2].outputEmpty, true)
  } finally {
    clearTimeout(timer)
    child?.kill('SIGTERM')
    if(context)await context.close()
    server.close()
  }
}
for(const args of [[chromium],[chromium,true],[chromium,false,false],[firefox],[webkit]]) {
  try { await run(...args) }
  catch(error) { console.error(args[0].name(),error); process.exitCode=1 }
}
