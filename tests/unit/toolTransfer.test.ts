import { afterEach, describe, expect, it, vi } from 'vitest'
import { clearToolTransfer, consumeToolTransfer, stageToolTransfer, checkTransferNavigation, TRANSFER_TTL, transferTargets } from '@/utils/toolTransfer'
import { isSensitiveRoute } from '@/utils/sensitivePages'
import { toolScenes } from '@/data/toolScenes'
import { tools } from '@/data/tools'
const text = { kind: 'text', text: 'id,name\n001,A', hasHeader:true } as const
afterEach(() => { clearToolTransfer(); vi.useRealTimers() })
describe('one-shot memory handoff', () => {
  it('consumes only once after the intended navigation', () => {
    stageToolTransfer('csv-viewer','csv-json',text)
    checkTransferNavigation('csv-viewer','csv-json',true)
    expect(consumeToolTransfer('csv-json')).toEqual(text)
    expect(consumeToolTransfer('csv-json')).toBeUndefined()
  })
  it('expires and clears on mismatch, redirect and explicit release', () => {
    vi.useFakeTimers()
    stageToolTransfer('csv-viewer','csv-json',text)
    vi.advanceTimersByTime(TRANSFER_TTL)
    expect(consumeToolTransfer('csv-json')).toBeUndefined()
    stageToolTransfer('csv-viewer','csv-json',text)
    checkTransferNavigation('csv-viewer','csv-json',false)
    expect(consumeToolTransfer('csv-json')).toBeUndefined()
    stageToolTransfer('csv-viewer','csv-json',text)
    expect(consumeToolTransfer('excel-csv')).toBeUndefined()
    expect(consumeToolTransfer('csv-json')).toBeUndefined()
    const id=stageToolTransfer('csv-viewer','csv-json',text)
    clearToolTransfer(id)
    expect(consumeToolTransfer('csv-json')).toBeUndefined()
  })
  it('rejects disallowed and oversized transfers, preserves PDF identity', () => {
    expect(()=>stageToolTransfer('csv-viewer','pdf-split',text)).toThrow()
    expect(()=>stageToolTransfer('csv-viewer','csv-json',{kind:'text',text:'x'.repeat(100001)})).toThrow()
    expect(()=>stageToolTransfer('image-ocr','text-workbench',{kind:'text',text:'x\n'.repeat(1000)})).toThrow('1,000 行')
    const file=new File(['%PDF'],'sample.pdf')
    stageToolTransfer('pdf-compress','pdf-split',{kind:'file',file})
    expect(consumeToolTransfer('pdf-split')).toEqual({kind:'file',file})
    expect(()=>stageToolTransfer('pdf-split','pdf-merge',{kind:'files',files:[file]})).toThrow()
  })
  it('keeps all supported edges within the isolated document group', () => {
    for (const [source,targets] of Object.entries(transferTargets)) {
      expect(isSensitiveRoute(source)).toBe(true)
      for (const target of targets) expect(isSensitiveRoute(target)).toBe(true)
    }
  })
  it('covers each tool exactly once in the scene directory', () => {
    expect(toolScenes.flatMap(scene=>scene.routes).sort()).toEqual(tools.filter(t=>t.status==='preview').map(t=>t.routeName).sort())
  })
})
