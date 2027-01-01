// Local-only lifecycle fixture with two intercepted loopback origins.
// Captures flags and step numbers only. No application files or service endpoints.
import {chromium,firefox,webkit} from '@playwright/test'
import {createServer} from 'node:http'
import {spawn} from 'node:child_process'
import {mkdtemp,writeFile} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import assert from 'node:assert/strict'

function topPage(other){
  const id=crypto.randomUUID()
  let active=null
  const drop=()=>{
    const node=active
    active=null
    node?.remove()
  }
  addEventListener('pagehide',drop)
  addEventListener('pageshow',async e=>{
    if(!e.isTrusted)return
    const step=Number(sessionStorage.step||0)
    const clean=!active&&!document.querySelector('iframe')
    const same=sessionStorage[location.pathname]===id
    sessionStorage[location.pathname]=id
    if(step===0)sessionStorage.consent='yes'
    if(location.pathname==='/sensitive')sessionStorage.consent='no'
    const permitted=location.pathname==='/ordinary'&&sessionStorage.consent==='yes'
    if(permitted){
      active=document.createElement('iframe')
      active.sandbox='allow-scripts allow-same-origin'
      active.referrerPolicy='no-referrer'
      active.src=other+'/frame'
      const ready=new Promise(resolve=>{
        addEventListener('message',function check(ev){
          if(ev.origin===other&&ev.source===active?.contentWindow&&ev.data==='ready'){
            removeEventListener('message',check)
            resolve()
          }
        })
      })
      document.body.append(active)
      await ready
    }
    const flags={step,same,stored:e.persisted,clean,frame:!!active,sensitive:location.pathname==='/sensitive'}
    sessionStorage.step=step+1
    await fetch('/flags',{method:'POST',body:JSON.stringify(flags)})
    if(step===0)location.assign('/sensitive')
    if(step===1)history.back()
    if(step===2)history.forward()
  })
}
async function run(engine){
  const rows=[]
  const profile=await mkdtemp(join(tmpdir(),'toolbox073-'))
  let finish,context,child,timer
  const done=new Promise(resolve=>finish=resolve)
  const endpoint=(fn)=>createServer((req,res)=>{
    if(req.headers.host!=='127.0.0.1:'+req.socket.localPort){res.writeHead(403);res.end();return}
    res.setHeader('referrer-policy','no-referrer')
    res.setHeader('content-type','text/html; charset=utf-8')
    fn(req,res)
  })
  const start=async s=>{
    await new Promise(resolve=>s.listen(0,'127.0.0.1',resolve))
    return 'http://127.0.0.1:'+s.address().port
  }
  const embed=endpoint((req,res)=>{
    if(req.url!=='/frame'||req.headers.referer){res.writeHead(403);res.end();return}
    res.setHeader('content-security-policy',"default-src 'none'; script-src 'unsafe-inline'; frame-ancestors "+base)
    res.end('<script>parent.postMessage("ready","'+base+'")</script>')
  })
  const other=await start(embed)
  const top=endpoint((req,res)=>{
    if(req.url==='/flags'&&req.method==='POST'){
      let text=''
      req.on('data',chunk=>text+=chunk)
      req.on('end',()=>{
        rows.push(JSON.parse(text))
        res.end('ok')
        if(rows.length===4)finish()
      })
      return
    }
    if(!['/ordinary','/sensitive'].includes(req.url)){res.writeHead(404);res.end();return}
    res.setHeader('content-security-policy',"default-src 'none'; script-src 'unsafe-inline'; connect-src 'self'; frame-src "+other)
    res.end('<body><script>('+topPage.toString()+')("'+other+'")</script>')
  })
  const base=await start(top)
  const url=base+'/ordinary'
  try{
    if(engine===chromium){
      child=spawn(engine.executablePath(),['--headless','--no-first-run','--disable-background-networking','--disable-sync',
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
      child=spawn(engine.executablePath(),['-headless','-no-remote','-profile',profile,url],{stdio:'ignore'})
    }else{
      context=await engine.launchPersistentContext(profile,{headless:true})
      await context.pages()[0].goto(url,{waitUntil:'commit'})
    }
    timer=setTimeout(finish,20000)
    await done
    console.log(JSON.stringify({engine:engine.name(),rows}))
    assert.equal(rows.length,4)
    rows.forEach((r,i)=>{
      assert.equal(r.step,i)
      assert.equal(r.clean,true)
      assert.equal(r.sensitive,i%2===1)
      assert.equal(r.frame,i===0)
    })
  }finally{
    clearTimeout(timer)
    child?.kill('SIGTERM')
    if(context)await context.close()
    embed.close()
    top.close()
  }
}
for(const engine of [chromium,firefox,webkit]){
  try{await run(engine)}catch(err){console.error(engine.name(),err);process.exitCode=1}
}
