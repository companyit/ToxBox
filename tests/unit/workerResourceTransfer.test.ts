import { afterEach, expect, test, vi } from 'vitest'
import JSZip from 'jszip'

const mocks = vi.hoisted(() => ({
  merge: vi.fn(), images: vi.fn(), inspectSplit: vi.fn(), split: vi.fn(),
  convertDocx: vi.fn(), inspectDocx: vi.fn(), imageDimensions: vi.fn(),
  validateConvertFiles: vi.fn(), validateConvertOptions: vi.fn(),
  inspectConvertImage: vi.fn(), checkConvertPixels: vi.fn(), fitImage: vi.fn(),
}))
vi.mock('../../src/utils/pdfMerge', () => ({ processPdfs: mocks.merge }))
vi.mock('../../src/utils/imagePdf', () => ({ processImages: mocks.images }))
vi.mock('../../src/utils/pdfSplit', () => ({ inspectSplitPdf: mocks.inspectSplit, exportPdfSelection: mocks.split }))
vi.mock('../../src/utils/docxValidation', () => ({
  inspectDocx: mocks.inspectDocx, imageDimensions: mocks.imageDimensions,
  DOCX_LIMITS: { images: 10, imageBytes: 1024 },
}))
vi.mock('mammoth', () => ({
  default: { convertToHtml: mocks.convertDocx, images: { imgElement: (fn: unknown) => fn } },
}))
vi.mock('../../src/utils/imageConvert', () => ({
  validateConvertFiles: mocks.validateConvertFiles, validateConvertOptions: mocks.validateConvertOptions,
  inspectConvertImage: mocks.inspectConvertImage, checkConvertPixels: mocks.checkConvertPixels,
  fitImage: mocks.fitImage, ImageConvertError: class extends Error { code = 'failed' },
}))

type WorkerPort = {
  onmessage?: (event: { data: unknown }) => Promise<void>
}
type Captured = { message: any; lengths: number[]; detached: number[] }

async function loadWorker(load: () => Promise<unknown>) {
  const captured: Captured[] = []
  const port: WorkerPort & { postMessage: (data: unknown, opts?: StructuredSerializeOptions) => void } = {
    postMessage(data, opts) {
      const buffers = (opts?.transfer ?? []) as ArrayBuffer[]
      const lengths = buffers.map(buffer => buffer.byteLength)
      const message = structuredClone(data, opts)
      captured.push({ message, lengths, detached: buffers.map(buffer => buffer.byteLength) })
    },
  }
  vi.stubGlobal('self', port)
  const methods = ['log', 'warn', 'error', 'info', 'debug'] as const
  const original = methods.map(name => console[name])
  try { await load() }
  finally { methods.forEach((name, index) => { console[name] = original[index]! }) }
  return {
    captured,
    async send(data: unknown) {
      expect(port.onmessage).toBeTypeOf('function')
      await port.onmessage!({ data })
      return captured.at(-1)!
    },
  }
}

afterEach(() => {
  vi.unstubAllGlobals()
  vi.resetModules()
  vi.clearAllMocks()
})

for (const [name, load, mock, properties] of [
  ['PDF 合并', () => import('../../src/workers/pdfMerge.worker'), mocks.merge, { counts: [1, 2] }],
  ['图片转PDF', () => import('../../src/workers/imagesToPdf.worker'), mocks.images, { infos: [] }],
] as const) {
  test(name + ' 检查无转移，导出移交 buffer 并保留原视图', async () => {
    const worker = await loadWorker(load)
    mock.mockResolvedValueOnce({ ...properties, bytes: undefined })
    const inspection = await worker.send({ files: [] })
    expect(inspection.lengths).toEqual([])
    expect(inspection.message).toMatchObject({ ok: true, ...properties, bytes: undefined })
    const buffer = Uint8Array.from([99, 37, 80, 68, 70, 7])
    mock.mockResolvedValueOnce({ ...properties, bytes: buffer.subarray(1, 5) })
    const exported = await worker.send({ files: [], merge: true, options: {} })
    expect(exported.lengths).toEqual([6])
    expect(exported.detached).toEqual([0])
    expect([...exported.message.bytes]).toEqual([37, 80, 68, 70])
    expect(exported.message).toMatchObject({ ok: true, ...properties })
  })
}

test('PDF 拆分检查及两个独立导出 buffer 均正确移交', async () => {
  const worker = await loadWorker(() => import('../../src/workers/pdfSplit.worker'))
  mocks.inspectSplit.mockResolvedValueOnce(2)
  const inspection = await worker.send({ kind: 'inspect', file: new File([], 'sample.pdf') })
  expect(inspection.message).toEqual({ ok: true, kind: 'inspect', pageCount: 2 })
  expect(inspection.lengths).toEqual([])
  mocks.split.mockResolvedValueOnce([
    { name: 'a.pdf', page: 1, bytes: Uint8Array.from([1, 2]) },
    { name: 'b.pdf', page: 2, bytes: Uint8Array.from([3, 4, 5]) },
  ])
  const output = await worker.send({ kind: 'export', file: new File([], 'sample.pdf'), expression: '1,2', mode: 'pages' })
  expect(output.lengths).toEqual([2, 3])
  expect(output.detached).toEqual([0, 0])
  expect(output.message.outputs.map((x: { bytes: Uint8Array }) => [...x.bytes])).toEqual([[1, 2], [3, 4, 5]])
  expect(output.message.outputs.map((x: { name: string }) => x.name)).toEqual(['a.pdf', 'b.pdf'])
})

test('DOCX 图片 ArrayBuffer 移交，HTML 引用与图片内容一致', async () => {
  const worker = await loadWorker(() => import('../../src/workers/docx.worker'))
  mocks.convertDocx.mockImplementationOnce(async (_input, options) => {
    const first = await options.convertImage({ contentType: 'image/png', readAsArrayBuffer: async () => Uint8Array.from([1, 2]).buffer })
    const second = await options.convertImage({ contentType: 'image/jpeg', readAsArrayBuffer: async () => Uint8Array.from([3, 4, 5]).buffer })
    return { value: '<img src="' + first.src + '"><img src="' + second.src + '">', messages: [] }
  })
  const result = await worker.send(new File([], 'sample.docx'))
  expect(result.lengths).toEqual([2, 3])
  expect(result.detached).toEqual([0, 0])
  expect(result.message.html).toBe('<img src="local-image-0"><img src="local-image-1">')
  expect(result.message.images.map((x: { bytes: ArrayBuffer }) => [...new Uint8Array(x.bytes)])).toEqual([[1, 2], [3, 4, 5]])
})

function installImageCapabilities(fail = false) {
  const close = vi.fn(), canvases: Array<{ width: number; height: number }> = []
  const decode = vi.fn(async (_blob: Blob) => ({ width: 2, height: 1, close }))
  vi.stubGlobal('createImageBitmap', decode)
  vi.stubGlobal('OffscreenCanvas', class {
    constructor(public width: number, public height: number) { canvases.push(this) }
    getContext() { return { drawImage: vi.fn() } }
    async convertToBlob() {
      if (fail) throw Error('synthetic encoder failure')
      return new Blob([Uint8Array.from([137, 80, 78, 71])], { type: 'image/png' })
    }
  })
  mocks.inspectConvertImage.mockReturnValue({ width: 2, height: 1, type: 'image/png' })
  mocks.fitImage.mockReturnValue({ width: 2, height: 1 })
  return { decode, close, canvases }
}

test('图片 MIME 视图、ZIP移交、位图和画布清理', async () => {
  const worker = await loadWorker(() => import('../../src/workers/imageConvert.worker'))
  const { decode, close, canvases } = installImageCapabilities()
  const source = Uint8Array.from([1, 2, 3])
  const file = new File([source], 'sample.png', { type: 'application/octet-stream' })
  const result = await worker.send({ files: [file, file], options: { format: 'png', quality: 80, maxSide: 100 } })
  expect(result.message.ok).toBe(true)
  expect(result.lengths).toEqual([result.message.archive.byteLength])
  expect(result.detached).toEqual([0])
  expect(close).toHaveBeenCalledTimes(2)
  expect(canvases.map(c => [c.width, c.height])).toEqual([[0, 0], [0, 0]])
  const view = decode.mock.calls[0]![0] as Blob
  expect(view.type).toBe('image/png')
  expect([...new Uint8Array(await view.arrayBuffer())]).toEqual([...source])
  const zip = await JSZip.loadAsync(result.message.archive)
  expect(Object.keys(zip.files)).toEqual(['image-01.png', 'image-02.png'])
  expect([...await zip.file('image-01.png')!.async('uint8array')]).toEqual([137, 80, 78, 71])
  expect(result.message.results.map((x: { blob: Blob }) => x.blob.size)).toEqual([4, 4])
  expect(worker.captured.slice(0, 2).map(x => x.message.progress)).toEqual([1, 2])
})

test('图片编码失败仍释放画布与位图且不返回 archive', async () => {
  const worker = await loadWorker(() => import('../../src/workers/imageConvert.worker'))
  const { close, canvases } = installImageCapabilities(true)
  const output = await worker.send({ files: [new File(['x'], 'sample.png')], options: { format: 'png', quality: 80, maxSide: 100 } })
  expect(output.message).toEqual({ ok: false, code: 'failed' })
  expect(output.lengths).toEqual([])
  expect(close).toHaveBeenCalledOnce()
  expect(canvases.map(c => [c.width, c.height])).toEqual([[0, 0]])
})
