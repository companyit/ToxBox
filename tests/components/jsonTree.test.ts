import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { expect, test, vi } from 'vitest'
import Formatter from '../../src/views/JsonFormatterView.vue'

test('显式查看原文、精确数字、查找跨折叠祖先、复制失败及返回输入失效',async()=>{
  const w=mount(Formatter,{attachTo:document.body})
  try {
    const input=w.get<HTMLTextAreaElement>('#json-input')
    await input.setValue('{"a/~":{"needle":9007199254740993},"needle":1.2300}')
    const button=(name:string)=>w.findAll('button').find(b=>b.text()===name)!
    await button('查看树形结构').trigger('click')
    expect(w.get('#json-tree').element).toBe(document.activeElement)
    expect(w.findAll('[data-tree-node]')).toHaveLength(3)
    const search=w.get('#json-tree-search')
    await search.setValue('needle')
    expect(w.get('#json-tree-search-status').text()).toContain('找到 2')
    await button('下一处').trigger('click')
    await nextTick()
    expect(w.get('[aria-current="true"]').text()).toContain('9007199254740993')
    expect(w.get('.path-value').text()).toBe('/a~1~0/needle')
    expect(document.activeElement).toBe(w.get('[aria-current="true"]').element)
    vi.stubGlobal('isSecureContext',false)
    await button('复制路径').trigger('click')
    expect(document.activeElement).toBe(w.get('.path-value').element)
    expect(w.get('.path-panel').text()).toContain('无法自动复制')
    await button('下一处').trigger('click')
    expect(w.get('.path-value').text()).toBe('/needle')
    expect(w.get('[aria-current="true"]').text()).toContain('1.2300')
    expect(button('下一处').element.disabled).toBe(true)
    await search.trigger('compositionstart')
    expect(button('定位首处').element.disabled).toBe(true)
    await search.trigger('compositionend')
    await search.setValue('missing')
    expect(w.get('#json-tree-search-status').text()).toContain('没有匹配')
    await input.setValue('{}')
    expect(w.find('#json-tree').exists()).toBe(false)
  } finally {w.unmount();vi.unstubAllGlobals()}
})
test('开启树不改变结果，严格重复键错误，关闭回焦，离页释放树',async()=>{
  const w=mount(Formatter,{attachTo:document.body})
  try {
    const input=w.get<HTMLTextAreaElement>('#json-input'),output=w.get<HTMLTextAreaElement>('#json-output')
    const button=(name:string)=>w.findAll('button').find(b=>b.text()===name)!
    await input.setValue('{"x":1,"x":2}')
    await button('压缩').trigger('click')
    expect(output.element.value).toBe('{"x":2}')
    await button('查看树形结构').trigger('click')
    expect(w.get('.tree-error').text()).toContain('重复字段')
    expect(output.element.value).toBe('{"x":2}')
    await button('关闭树形结构').trigger('click')
    expect(document.activeElement).toBe(button('查看树形结构').element)
    await input.setValue('{"x":2}')
    await w.get('input[type=checkbox]').setValue(true)
    await button('查看树形结构').trigger('click')
    window.dispatchEvent(new PageTransitionEvent('pagehide',{persisted:true}))
    window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}))
    await nextTick()
    expect(input.element.value).toBe('{"x":2}')
    expect(w.find('#json-tree').exists()).toBe(false)
  } finally {w.unmount()}
})

test('路径选择变化和树卸载使迟到复制反馈失效',async()=>{
  const original=Object.getOwnPropertyDescriptor(navigator,'clipboard')
  const pending: (()=>void)[]=[]
  const copied: string[]=[]
  vi.stubGlobal('isSecureContext',true)
  Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:(value:string)=>{
    copied.push(value)
    return new Promise<void>(resolve=>pending.push(resolve))
  }}})
  const w=mount(Formatter,{attachTo:document.body})
  try {
    const button=(name:string)=>w.findAll('button').find(b=>b.text()===name)!
    await w.get('#json-input').setValue('{"a":1,"b":2}')
    await button('查看树形结构').trigger('click')
    await w.get('[data-tree-node="1"]').trigger('click')
    await button('复制路径').trigger('click')
    await w.get('[data-tree-node="2"]').trigger('click')
    expect(button('复制路径').element.disabled).toBe(false)
    pending[0]!()
    await nextTick()
    expect(w.get('.path-panel').text()).not.toContain('已复制')
    await button('复制路径').trigger('click')
    expect(copied).toEqual(['/a','/b'])
    await button('关闭树形结构').trigger('click')
    pending[1]!()
    await nextTick()
    expect(w.find('#json-tree').exists()).toBe(false)
    expect(document.activeElement).toBe(button('查看树形结构').element)
  } finally {
    w.unmount()
    vi.unstubAllGlobals()
    if(original) Object.defineProperty(navigator,'clipboard',original)
    else Reflect.deleteProperty(navigator,'clipboard')
  }
})
