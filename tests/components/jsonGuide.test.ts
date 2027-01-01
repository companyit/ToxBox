import { mount } from '@vue/test-utils'
import { nextTick, ref } from 'vue'
import { expect, test, vi } from 'vitest'
import Page from '../../src/views/pages/JsonFormatterPage.vue'
import { interactionReadyKey } from '../../src/interactionReady'
import * as formatter from '../../src/utils/jsonFormatter'

for (const [name, text, end] of [
  ['空输入', '', 0],
  ['插入点', '{"a":2}', 3],
  ['逆向选区', '{"a":"合成数据"}', 8],
  ['大型输入', JSON.stringify({data:'x'.repeat(99000)}), 98000],
] as const) {
  test('指南保持输入、输出和操作位置 · '+name, async () => {
    const process = vi.spyOn(formatter,'processJson')
    const scroll = vi.spyOn(window,'scrollTo').mockImplementation(()=>{})
    const w = mount(Page,{attachTo:document.body,global:{
      provide:{[interactionReadyKey]:ref(true)},
      stubs:{RouterLink:true},
    }})
    try {
      const editor = w.get<HTMLTextAreaElement>('#json-input')
      const output = w.get<HTMLTextAreaElement>('#json-output')
      const trigger = w.get<HTMLButtonElement>('button[aria-controls="tool-guide"]')
      const guide = w.get<HTMLElement>('#tool-guide')
      guide.element.scrollIntoView = vi.fn()
      await editor.setValue(text)
      if (text) await w.get('.action-primary').trigger('click')
      const result = output.element.value
      expect(result).toBe(text ? JSON.stringify(JSON.parse(text),null,2) : '')
      const start = Math.min(end,3)
      editor.element.focus()
      editor.element.setSelectionRange(start,end,'backward')
      editor.element.scrollTop = 16
      await editor.trigger('keydown',{key:'Tab'})
      trigger.element.focus()
      editor.element.setSelectionRange(0,0)
      for (let i=0;i<2;i++) {
        await trigger.trigger('click')
        await nextTick()
        expect(trigger.attributes('aria-expanded')).toBe('true')
        expect(document.activeElement).toBe(guide.element)
        expect(guide.element.hidden).toBe(false)
        await guide.get('button').trigger('click')
        await nextTick()
        expect(trigger.attributes('aria-expanded')).toBe('false')
        expect(document.activeElement).toBe(trigger.element)
        expect(guide.element.hidden).toBe(true)
        expect(scroll).toHaveBeenLastCalledWith(0,window.scrollY)
        expect(editor.element).toMatchObject({value:text,selectionStart:start,selectionEnd:end,scrollTop:16})
        if (start!==end) expect(editor.element.selectionDirection).toBe('backward')
        expect(output.element.value).toBe(result)
      }
      trigger.element.click()
      trigger.element.click()
      await nextTick()
      expect(guide.element.hidden).toBe(true)
      expect(guide.element.scrollIntoView).toHaveBeenCalledTimes(2)
      expect(process).toHaveBeenCalledTimes(text ? 1 : 0)
    } finally {
      w.unmount()
      vi.restoreAllMocks()
    }
  })
}


test.each([
  { keep: false, persisted: true, composing: false },
  { keep: true, persisted: false, composing: false },
  { keep: true, persisted: true, composing: true },
  { keep: true, persisted: true, composing: false },
])('离页草稿选择 $keep / 缓存 $persisted / 组合 $composing', async ({keep, persisted, composing}) => {
  const w = mount(Page, {global:{provide:{[interactionReadyKey]:ref(true)},stubs:{RouterLink:true}}})
  try {
    const input = w.get<HTMLTextAreaElement>('#json-input')
    const output = w.get<HTMLTextAreaElement>('#json-output')
    const option = w.get<HTMLInputElement>('input[type=checkbox]')
    const mode = w.get<HTMLInputElement>('#json-mode-exact')
    const indent = w.get<HTMLSelectElement>('#json-indent')
    const text = '{"id":9007199254740993}'
    expect(option.element.checked).toBe(false)
    await option.setValue(keep)
    await input.setValue(text)
    await mode.setValue(true)
    await indent.setValue('4')
    await w.get('.action-primary').trigger('click')
    expect(output.element.value).toContain('9007199254740993')
    if (composing) await input.trigger('compositionstart')
    window.dispatchEvent(new PageTransitionEvent('pagehide',{persisted}))
    window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted}))
    await nextTick()
    const restored = keep && persisted && !composing
    expect(input.element.value).toBe(restored ? text : '')
    expect(output.element.value).toBe('')
    expect(mode.element.checked).toBe(restored)
    expect(indent.element.value).toBe(restored ? '4' : '2')
    expect(option.element.checked).toBe(restored)
    if (restored) {
      expect(w.get('#json-status').text()).toContain('已恢复原文')
      await w.get('.action-primary').trigger('click')
      expect(output.element.value).toContain('9007199254740993')
      await w.get('button.action-quiet:last-child').trigger('click')
      expect(input.element.value).toBe('')
      expect(option.element.checked).toBe(false)
    }
  } finally { w.unmount() }
})
