import { nextTick, ref, watch } from 'vue'
import { expect, test } from 'vitest'
import { useResultContinuation } from '../../src/composables/useResultContinuation'

test('接力快照仅保留一次，普通编辑、撤销及清除均正确失效', async () => {
  const text=ref('first'),mode=ref('encode')
  const state=useResultContinuation(()=>({text:text.value,mode:mode.value}),next=>{text.value=next.text;mode.value=next.mode})
  const stop=watch([text,mode],state.edited,{flush:'sync'})
  try {
    expect(await state.continueWith({text:'second',mode:'decode'})).toBe(true)
    expect(state.canUndo.value).toBe(true)
    expect(await state.continueWith({text:'third',mode:'encode'})).toBe(true)
    expect(await state.undo()).toBe(true)
    expect([text.value,mode.value]).toEqual(['second','decode']);expect(state.canUndo.value).toBe(false)
    await state.continueWith({text:'fourth',mode:'encode'});text.value='new';expect(state.canUndo.value).toBe(false)
    const pending=state.continueWith({text:'next',mode:'decode'});state.clear();await nextTick();expect(await pending).toBe(false);expect(state.canUndo.value).toBe(false)
  } finally { stop() }
})
