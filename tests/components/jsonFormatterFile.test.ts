import { afterEach, expect, test, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import Component from '../../src/views/JsonFormatterView.vue'

class Reader {
  static instances: Reader[] = []
  onmessage: ((event: {data: {ok: true; text: string} | {ok: false; code: string}}) => void) | null = null
  onerror: (() => void) | null = null
  terminate = vi.fn()
  postMessage = vi.fn()
  constructor() { Reader.instances.push(this) }
}
let wrapper: ReturnType<typeof mount> | undefined
function setup() {
  vi.stubGlobal('Worker', Reader)
  wrapper = mount(Component,{attachTo:document.body})
  const w = wrapper
  const button = (text: string) => w.findAll<HTMLButtonElement>('button').find(b=>b.text()===text)!
  const input = w.get<HTMLTextAreaElement>('#json-input')
  const output = w.get<HTMLTextAreaElement>('#json-output')
  async function choose(name='test.json', size=10) {
    const control = w.get<HTMLInputElement>('#json-file')
    Object.defineProperty(control.element,'files',{configurable:true,value:[{name,size}]})
    await control.trigger('change')
    return Reader.instances.at(-1)!
  }
  return {w,button,input,output,choose}
}
afterEach(()=>{
  wrapper?.unmount()
  wrapper=undefined
  Reader.instances=[]
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  vi.useRealTimers()
})

test('导入失败及取消保留输入，迟到读取不能覆盖编辑，成功仅替换文本',async()=>{
  const {w,button,input,output,choose}=setup()
  await input.setValue('{"old":1}')
  await button('格式化').trigger('click')
  await choose('bad.txt')
  expect(output.element.value).toBe('')
  expect(input.element.value).toBe('{"old":1}')
  expect(w.get('#json-file-status').text()).toContain('.json')
  const canceled=await choose()
  expect(button('格式化').element.disabled).toBe(true)
  await button('取消读取').trigger('click')
  expect(canceled.terminate).toHaveBeenCalled()
  canceled.onmessage!({data:{ok:true,text:'stale'}})
  expect(input.element.value).toBe('{"old":1}')
  const edited=await choose()
  await input.setValue('{"edited":2}')
  edited.onmessage!({data:{ok:true,text:'stale'}})
  expect(edited.terminate).toHaveBeenCalled()
  expect(input.element.value).toBe('{"edited":2}')
  const success=await choose('test.JSON')
  success.onmessage!({data:{ok:true,text:'{\r\n"id":9007199254740993\r}'}})
  await nextTick()
  expect(input.element.value).toBe('{\n"id":9007199254740993\n}')
  expect(output.element.value).toBe('')
  await button('校验语法').trigger('click')
  expect(output.element.value).toBe('')
  expect(button('下载 JSON').element.disabled).toBe(true)
})

test('读取失败、超时、组合输入、选中保留草稿后离页均终止旧读取',async()=>{
  vi.useFakeTimers()
  const {w,input,choose}=setup()
  await input.setValue('{}')
  const failed=await choose()
  failed.onmessage!({data:{ok:false,code:'encoding'}})
  await nextTick()
  expect(w.get('#json-file-status').text()).toContain('UTF-8')
  expect(input.element.value).toBe('{}')
  const timed=await choose()
  await vi.advanceTimersByTimeAsync(10000)
  expect(timed.terminate).toHaveBeenCalled()
  expect(w.get('#json-file-status').text()).toContain('10 秒')
  const composing=await choose()
  await input.trigger('compositionstart')
  expect(composing.terminate).toHaveBeenCalled()
  expect(w.get<HTMLButtonElement>('.file-actions button').element.disabled).toBe(true)
  await input.trigger('compositionend')
  await w.get<HTMLInputElement>('input[type=checkbox]').setValue(true)
  const departing=await choose()
  window.dispatchEvent(new PageTransitionEvent('pagehide',{persisted:true}))
  window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}))
  departing.onmessage!({data:{ok:true,text:'stale'}})
  await nextTick()
  expect(departing.terminate).toHaveBeenCalled()
  expect(input.element.value).toBe('{}')
})

test('下载使用固定文件名和结果 Blob，重复复用并在编辑/离页时回收，异常可重试',async()=>{
  const {button,input,output,w}=setup()
  const create=vi.fn().mockReturnValue('blob:local-result')
  const revoke=vi.fn()
  vi.stubGlobal('URL', Object.assign(class extends URL {},{createObjectURL:create,revokeObjectURL:revoke}))
  const links:string[]=[]
  vi.spyOn(HTMLAnchorElement.prototype,'click').mockImplementation(function(this:HTMLAnchorElement){links.push(this.download)})
  await input.setValue('{"word":"你好"}')
  await button('压缩').trigger('click')
  await button('下载 JSON').trigger('click')
  await button('下载 JSON').trigger('click')
  expect(links).toEqual(['converted.json','converted.json'])
  expect(create).toHaveBeenCalledTimes(1)
  expect(create.mock.calls[0]![0]).toBeInstanceOf(Blob)
  expect(create.mock.calls[0]![0].type).toBe('application/json;charset=utf-8')
  await input.setValue('{"new":2}')
  expect(revoke).toHaveBeenCalledWith('blob:local-result')
  expect(button('下载 JSON').element.disabled).toBe(true)
  await button('压缩').trigger('click')
  create.mockImplementationOnce(()=>{throw Error('private')})
  await button('下载 JSON').trigger('click')
  expect(w.get('#json-status').text()).toContain('无法启动下载')
  expect(output.element.value).toBe('{"new":2}')
  await button('下载 JSON').trigger('click')
  window.dispatchEvent(new PageTransitionEvent('pagehide',{persisted:true}))
  await nextTick()
  expect(revoke).toHaveBeenCalledTimes(2)
  expect(button('下载 JSON').element.disabled).toBe(true)
})
