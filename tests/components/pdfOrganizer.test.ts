import { afterEach, beforeEach, test, expect, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import PdfOrganizerPage from '../../src/views/pages/PdfOrganizerPage.vue'
vi.mock('../../src/utils/pdfPreview', () => ({ PdfPreviewSession: class {
  cache = new Map(); failures = new Set(); load = vi.fn(async () => {}); setWanted = vi.fn(); destroy = vi.fn(); retry = vi.fn()
} }))
const workers: FakeWorker[] = []
class FakeWorker {
  onmessage?: (event: { data: unknown }) => void
  onerror?: () => void
  postMessage = vi.fn(); terminate = vi.fn()
  constructor() { workers.push(this) }
}
beforeEach(() => {
  workers.length = 0; vi.useFakeTimers(); vi.stubGlobal('Worker', FakeWorker)
  vi.stubGlobal('IntersectionObserver', class { observe() {} disconnect() {} })
  vi.stubGlobal('URL', class extends URL { static createObjectURL = vi.fn(() => 'blob:test'); static revokeObjectURL = vi.fn() })
})
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); vi.restoreAllMocks() })
const options = { global: { stubs: { ToolPageLayout: { template: '<div><slot /></div>' } } } }
async function ready() {
  const wrapper = mount(PdfOrganizerPage, options), picker = wrapper.get('input[type=file]')
  Object.defineProperty(picker.element, 'files', { value: [new File(['%PDF-'], 'private.pdf')], configurable: true })
  await picker.trigger('change')
  workers.at(-1)!.onmessage!({ data: { ok: true, kind: 'inspect', geometry: [{ view: [0, 0, 200, 300], rotation: 0 }, { view: [0, 0, 200, 300], rotation: 90 }] } })
  await flushPromises(); return wrapper
}
async function click(wrapper: Awaited<ReturnType<typeof ready>>, text: string) { await wrapper.findAll('button').find(b => b.text() === text)!.trigger('click') }
test('编辑撤销下载，取消/迟到导出隔离，离页清理', async () => {
  const wrapper = await ready()
  await click(wrapper, '导出整理后的 PDF')
  workers.at(-1)!.onmessage!({ data: { ok: true, kind: 'export', bytes: new Uint8Array([1]) } }); await flushPromises()
  expect(wrapper.find('a[download]').exists()).toBe(true)
  await wrapper.get('button[aria-label="原第 1 页顺时针旋转"]').trigger('click')
  expect(wrapper.find('a[download]').exists()).toBe(false); expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:test')
  await click(wrapper, '导出整理后的 PDF'); const worker = workers.at(-1)!, late = worker.onmessage!
  await click(wrapper, '取消处理'); late({ data: { ok: true, kind: 'export', bytes: new Uint8Array([1]) } }); await flushPromises()
  expect(worker.terminate).toHaveBeenCalled(); expect(wrapper.find('a[download]').exists()).toBe(false)
  expect(wrapper.findAll('.page-grid li')).toHaveLength(2)
  window.dispatchEvent(new Event('pagehide')); await flushPromises()
  expect(wrapper.text()).not.toContain('private.pdf'); expect(wrapper.findAll('.page-grid li')).toHaveLength(0)
  wrapper.unmount()
})
test('导出30秒超时、下载URL失败不发布旧结果，保留编辑', async () => {
  const wrapper = await ready()
  await click(wrapper, '导出整理后的 PDF'); const worker = workers.at(-1)!
  await vi.advanceTimersByTimeAsync(30000)
  expect(wrapper.text()).toContain('超过 30 秒'); expect(worker.terminate).toHaveBeenCalled()
  expect(wrapper.findAll('.page-grid li')).toHaveLength(2)
  await click(wrapper, '导出整理后的 PDF'); vi.mocked(URL.createObjectURL).mockImplementationOnce(() => { throw Error('test') })
  workers.at(-1)!.onmessage!({ data: { ok: true, kind: 'export', bytes: new Uint8Array([1]) } }); await flushPromises()
  expect(wrapper.find('a[download]').exists()).toBe(false); expect(wrapper.text()).toContain('无法创建下载链接')
  wrapper.unmount()
})
test('恢复需要确认，最后一页禁止删除', async () => {
  const wrapper = await ready()
  await wrapper.get('button[aria-label="删除原第 1 页"]').trigger('click')
  expect(wrapper.findAll('.page-grid li')).toHaveLength(1)
  expect(wrapper.get('button[aria-label="删除原第 2 页"]').attributes()).toHaveProperty('disabled')
  await click(wrapper, '恢复原始排列'); expect(wrapper.findAll('.page-grid li')).toHaveLength(1)
  await click(wrapper, '确认恢复'); expect(wrapper.findAll('.page-grid li')).toHaveLength(2)
  wrapper.unmount()
})

test('范围变化取消在途导出，旧回包无法创建下载', async () => {
  const wrapper = await ready()
  const range = wrapper.get('#organizer-range')
  const form = wrapper.get('.range-select')
  await range.setValue('1')
  await form.trigger('submit')
  await click(wrapper, '导出所选页')
  const worker = workers.at(-1)!
  const reply = { data: { ok: true, kind: 'export', bytes: new Uint8Array([1]) } }

  await range.setValue('1,3')
  await form.trigger('submit')
  expect(worker.terminate).not.toHaveBeenCalled()
  await range.setValue('2')
  await form.trigger('submit')
  expect(worker.terminate).toHaveBeenCalledOnce()
  worker.onmessage!(reply)
  await flushPromises()
  expect(wrapper.find('a[download]').exists()).toBe(false)
  await click(wrapper, '导出所选页')
  expect(workers.at(-1)!.postMessage).toHaveBeenCalledWith(expect.objectContaining({
    plan: [{ sourceIndex: 1, rotationDelta: 0 }],
  }))
  window.dispatchEvent(new Event('pagehide'))
  await flushPromises()
  expect(wrapper.find('#organizer-range').exists()).toBe(false)
  wrapper.unmount()
})

test('原位拖放保留撤销记录，撤销取消在途导出并拒绝迟到结果', async () => {
  const wrapper = await ready()
  await wrapper.get('button[aria-label="原第 1 页顺时针旋转"]').trigger('click')
  const card = wrapper.get('[data-page="0"]')
  await card.trigger('dragstart')
  await card.trigger('drop')
  await click(wrapper, '导出整理后的 PDF')
  const worker = workers.at(-1)!
  const late = worker.onmessage!
  await click(wrapper, '撤销上一步')
  late({ data: { ok: true, kind: 'export', bytes: new Uint8Array([1]) } })
  await flushPromises()
  expect(worker.terminate).toHaveBeenCalled()
  expect(wrapper.find('a[download]').exists()).toBe(false)
  expect(card.text()).toContain('旋转增量 0°')
  await click(wrapper, '导出整理后的 PDF')
  expect(workers.at(-1)!.postMessage).toHaveBeenCalledWith(expect.objectContaining({
    plan: [{ sourceIndex: 0, rotationDelta: 0 }, { sourceIndex: 1, rotationDelta: 0 }],
  }))
  wrapper.unmount()
})

test('重新加载预览保留撤销记录，确认恢复、换文件和离页清除记录', async () => {
  const wrapper = await ready()
  const undo = wrapper.findAll('button').find(button => button.text() === '撤销上一步')!
  const rotate = () => wrapper.get('button[aria-label="原第 1 页顺时针旋转"]').trigger('click')
  await rotate()
  await click(wrapper, '重新加载预览')
  await flushPromises()
  expect(undo.attributes()).not.toHaveProperty('disabled')
  await click(wrapper, '恢复原始排列')
  await click(wrapper, '保留当前编辑')
  expect(undo.attributes()).not.toHaveProperty('disabled')
  await click(wrapper, '恢复原始排列')
  await click(wrapper, '确认恢复')
  expect(undo.attributes()).toHaveProperty('disabled')

  await rotate()
  const picker = wrapper.get('input[type=file]')
  Object.defineProperty(picker.element, 'files', { value: [new File(['%PDF-'], 'replacement.pdf')], configurable: true })
  await picker.trigger('change')
  expect(undo.attributes()).toHaveProperty('disabled')
  workers.at(-1)!.onmessage!({ data: { ok: true, kind: 'inspect', geometry: [{ view: [0, 0, 200, 300], rotation: 0 }] } })
  await flushPromises()
  await rotate()
  window.dispatchEvent(new Event('pagehide'))
  await flushPromises()
  expect(undo.attributes()).toHaveProperty('disabled')
  expect(wrapper.findAll('.page-grid li')).toHaveLength(0)
  wrapper.unmount()
})
