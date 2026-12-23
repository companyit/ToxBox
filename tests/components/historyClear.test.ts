import { afterEach, expect, test, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import Statistics from '../../src/views/TextStatisticsView.vue'
import Url from '../../src/views/UrlEncoderView.vue'

function transition(type: 'pagehide' | 'pageshow', persisted: boolean) {
  window.dispatchEvent(new PageTransitionEvent(type, { persisted }))
}

afterEach(() => vi.unstubAllGlobals())

for (const [id, view] of [['statistics', Statistics], ['url', Url]] as const) {
  test(id + ' 组合输入中离页立即清空，恢复时校正原生控件', async () => {
    const wrapper = mount(view)
    try {
      const field = wrapper.get('textarea')
      await field.setValue('synthetic')
      transition('pageshow', false)
      expect(field.element.value).toBe('synthetic')
      await field.trigger('compositionstart')
      transition('pagehide', true)
      expect(field.element.value).toBe('')
      await nextTick()
      field.element.value = 'restored'
      transition('pageshow', true)
      expect(field.element.value).toBe('')
      await field.setValue('abc')
      if (id === 'url') {
        await wrapper.get('button').trigger('click')
        expect(wrapper.get('#url-output').element).toHaveProperty('value', 'abc')
      } else {
        expect(wrapper.get('dd').text()).toBe('3')
      }
      transition('pagehide', false)
      await nextTick()
      expect(field.element.value).toBe('')
      expect(wrapper.get('[role=status]').text()).toBe('')
    } finally { wrapper.unmount() }
  })

  test(id + ' 离页前的复制失败不污染新操作', async () => {
    let rejectFirst!: (error: Error) => void
    let resolveSecond!: () => void
    const writeText = vi.fn()
      .mockImplementationOnce(() => new Promise<void>((_, reject) => { rejectFirst = reject }))
      .mockImplementationOnce(() => new Promise<void>(resolve => { resolveSecond = resolve }))
    vi.stubGlobal('isSecureContext', true)
    vi.stubGlobal('navigator', { clipboard: { writeText } })
    const wrapper = mount(view)
    try {
      async function copy(value: string) {
        await wrapper.get('textarea').setValue(value)
        if (id === 'url') await wrapper.get('button').trigger('click')
        await wrapper.findAll('button').find(b => b.text().startsWith('复制'))!.trigger('click')
      }
      await copy('first')
      transition('pagehide', true)
      await nextTick()
      transition('pageshow', true)
      await copy('second')
      expect(writeText).toHaveBeenCalledTimes(2)
      rejectFirst(new Error('denied'))
      await flushPromises()
      expect(wrapper.get('[role=status]').text()).toBe('正在复制…')
      expect(wrapper.text()).toContain('复制中…')
      resolveSecond()
      await flushPromises()
      expect(wrapper.get('[role=status]').text()).toContain('已复制')
    } finally { wrapper.unmount() }
  })
}
