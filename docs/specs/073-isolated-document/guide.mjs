import assert from 'node:assert/strict'

function guide(){
  const editor=document.querySelector('textarea')
  const panel=document.querySelector('section')
  const drawer=document.querySelector('dialog')
  let saved
  function remember(){
    saved={top:scrollY,start:editor.selectionStart,end:editor.selectionEnd,inner:editor.scrollTop}
  }
  editor.addEventListener('keydown',event=>{if(event.key==='Tab')remember()})
  document.addEventListener('pointerdown',()=>{
    if(document.activeElement===editor)remember()
  },true)
  for(const btn of document.querySelectorAll('button[data-mode]')){
    btn.addEventListener('click',()=>{
      if(!saved)remember()
      const mode=btn.dataset.mode
      if(mode==='drawer')drawer.showModal()
      else{
        panel.hidden=false
        if(mode==='expand')btn.setAttribute('aria-expanded','true')
        panel.querySelector('button').focus({preventScroll:true})
        panel.scrollIntoView({block:'start'})
      }
    })
  }
  function restore(){
    if(drawer.open)drawer.close()
    panel.hidden=document.body.dataset.mode!=='scroll'
    document.querySelector('[data-mode=expand]').setAttribute('aria-expanded','false')
    editor.focus({preventScroll:true})
    editor.setSelectionRange(saved.start,saved.end)
    editor.scrollTop=saved.inner
    scrollTo(0,saved.top)
    saved=null
  }
  for(const btn of document.querySelectorAll('.close'))btn.onclick=restore
  drawer.oncancel=e=>{e.preventDefault();restore()}
}
export const guideHTML=`<style>body{min-height:2600px}textarea{width:85%;height:95px}
body[data-mode=scroll] section{margin-top:600px}dialog{max-width:80%;max-height:70vh}</style>
<main style="padding-top:240px"><label>合成 JSON<textarea></textarea></label><br>
<button data-mode="scroll">查看指南</button>
<button data-mode="expand" aria-controls="help" aria-expanded="false">展开指南</button>
<button data-mode="drawer">抽屉</button>
<a href="/help">独立帮助</a>
<section id="help"><h2>指南</h2><button class="close">返回</button></section>
<dialog aria-label="使用指南" style="margin-right:0"><button class="close" autofocus>关闭</button></dialog>
</main><script>(${guide.toString()})()</script>`
export async function checkGuide(b,fixture,host){
  const out=[]
  for(const width of [390,1024]){
    const {p,ctx,unexpected}=await fixture(b,width)
    try{
      await p.goto(host+'/help')
      await p.goto(host+'/guide')
      const text=JSON.stringify({sample:'SYNTH',rows:Array.from({length:60},(_,i)=>i)},null,2)
      const editor=p.locator('textarea')
      await editor.fill(text)
      await p.evaluate(()=>{window.doc=crypto.randomUUID()})
      const snapshot=()=>p.evaluate(()=>{
        const e=document.querySelector('textarea')
        return [window.doc,scrollY,e.selectionStart,e.selectionEnd,e.scrollTop,location.href,history.length]
      })
      for(const [mode,tabs] of [['scroll',1],['expand',2],['drawer',3]]){
        await editor.evaluate((e,mode)=>{
          document.body.dataset.mode=mode
          document.querySelector('section').hidden=mode!=='scroll'
          e.focus()
          e.setSelectionRange(4,10)
          e.scrollTop=15
          scrollTo(0,180)
        },mode)
        const before=await snapshot()
        for(let i=0;i<tabs;i++)await p.keyboard.press('Tab')
        // Some platform defaults skip buttons. Record that case separately.
        const tab=await p.evaluate(mode=>document.activeElement.matches('button[data-mode='+mode+']'),mode)
        let optionTab=false
        if(!tab){
          // Start an independent Option+Tab run from exactly the same caret and scroll.
          await editor.evaluate((e,[,top,a,b,inner])=>{
            e.focus({preventScroll:true})
            e.setSelectionRange(a,b)
            e.scrollTop=inner
            scrollTo(0,top)
          },before)
          assert.deepEqual(await snapshot(),before)
          for(let i=0;i<tabs;i++)await p.keyboard.press('Alt+Tab')
          optionTab=await p.evaluate(mode=>document.activeElement.matches('button[data-mode='+mode+']'),mode)
          assert(optionTab,'neither Tab nor Option+Tab reached requested button')
        }
        assert.equal(await p.evaluate(()=>document.activeElement.tagName),'BUTTON')
        await p.keyboard.press('Enter')
        await p.waitForFunction(()=>document.activeElement.classList.contains('close'))
        await p.keyboard.press(mode==='drawer'?'Escape':'Enter')
        await p.waitForFunction(()=>document.activeElement.tagName==='TEXTAREA')
        assert.equal(await editor.inputValue(),text)
        assert.deepEqual(await snapshot(),before)
        assert.equal(await p.evaluate(()=>localStorage.length+sessionStorage.length),0)
        assert.equal(await p.evaluate(()=>document.cookie),'')
        out.push({width,mode,tab,optionTab,restored:true})
      }
      await p.locator('a').click()
      await p.waitForURL(host+'/help')
      assert.equal(await p.locator('textarea').count(),0)
      await p.goBack()
      await p.waitForURL(host+'/guide')
      const draftOnBack=await editor.inputValue()===text
      await p.goForward()
      await p.waitForURL(host+'/help')
      out.push({width,mode:'document',draftOnBack})
      assert.deepEqual(unexpected,[])
    }finally{await ctx.close()}
  }
  return out
}
