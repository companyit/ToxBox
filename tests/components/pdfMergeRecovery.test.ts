import { expect, test, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import PdfMergePage from '../../src/views/pages/PdfMergePage.vue'

test('合并 Worker 启动失败及下载链接失败保留已检查文件与可重试状态', async () => {
  const instances: FakeWorker[] = []
  class FakeWorker {
    onmessage?: (event: {data: unknown}) => void
    onerror?: () => void
    terminate = vi.fn()
    postMessage = vi.fn()
    constructor() { instances.push(this) }
  }
  const wrapper = mount(PdfMergePage, {global:{stubs:{ToolPageLayout:{template:'<div><slot /></div>'}}}})
  try {
    vi.stubGlobal('Worker',FakeWorker)
    const picker=wrapper.get('input[type=file]')
    Object.defineProperty(picker.element,'files',{value:[new File(['%PDF-a'],'a.pdf'), new File(['%PDF-b'],'b.pdf')]})
    await picker.trigger('change')
    instances.at(-1)!.onmessage!({data:{ok:true,counts:[2,1]}})
    await wrapper.vm.$nextTick()
    expect(wrapper.get('#merge-summary').text()).toContain('合计 3 页')
    const merge=wrapper.findAll('button').find(b=>b.text()==='合并 PDF')!
    vi.stubGlobal('Worker',class { constructor(){throw Error('blocked')} })
    await merge.trigger('click')
    expect(wrapper.get('[role=status]').text()).toContain('无法启动')
    expect(merge.attributes()).not.toHaveProperty('disabled')
    expect(wrapper.findAll('li')).toHaveLength(2)
    vi.stubGlobal('Worker',FakeWorker)
    vi.stubGlobal('URL',class extends URL { static createObjectURL(): never {throw Error('blocked')} })
    await merge.trigger('click')
    instances.at(-1)!.onmessage!({data:{ok:true,counts:[2,1],bytes:new Uint8Array([1])}})
    await wrapper.vm.$nextTick()
    expect(wrapper.get('[role=status]').text()).toContain('无法创建下载链接')
    expect(merge.attributes()).not.toHaveProperty('disabled')
    expect(wrapper.findAll('a[download]')).toHaveLength(0)
  } finally { wrapper.unmount();vi.unstubAllGlobals() }
})
