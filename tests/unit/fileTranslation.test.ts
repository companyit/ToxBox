import { expect, test } from 'vitest'
import { decodeTranslationFile, translationChunks, translateDocument, translationPair, validateTranslationFile, validateTranslationInput,
  type NativeTranslator } from '../../src/utils/fileTranslation'

const signal = () => new AbortController().signal
const mock = (translate: NativeTranslator['translate'], extra: Partial<NativeTranslator> = {}): NativeTranslator => ({ translate, destroy() {}, ...extra })
test('严格UTF-8、文件后缀大小、BOM与换行', () => {
  expect(decodeTranslationFile(new TextEncoder().encode('\uFEFF你好\r\nworld\r!'))).toBe('你好\nworld\n!')
  expect(() => decodeTranslationFile(Uint8Array.of(0xff))).toThrow()
  expect(() => decodeTranslationFile(Uint8Array.of(0))).toThrow()
  expect(() => decodeTranslationFile(new Uint8Array(1024*1024+1))).toThrow()
  expect(() => validateTranslationFile('doc.pdf', 1)).toThrow()
  expect(() => validateTranslationFile('doc.txt', 1024*1024+1)).toThrow()
  expect(() => validateTranslationInput('a'.repeat(100001))).toThrow()
  expect(() => validateTranslationInput('  \n')).toThrow()
  expect(translationPair('en-zh')).toEqual({sourceLanguage:'en',targetLanguage:'zh'})
})
test('分段保留原文、换行、代理对与空白', () => {
  const input = '  hello\r\n\r\n'+'a'.repeat(1999)+'😀 '+'你好'.repeat(1500)+'  '
  const chunks = translationChunks(input)
  expect(chunks.map(x=>x.text).join('')).toBe(input)
  expect(chunks.filter(x=>x.translate).every(x=>x.text.length<=2000 && !/[\uD800-\uDBFF]$|^[\uDC00-\uDFFF]/.test(x.text))).toBe(true)
})
test('整份输出、保留空行与有界配额拆分', async () => {
  const seen: string[] = [], progress: number[]=[]
  const translator = mock(async text=>{seen.push(text);return text.toUpperCase()}, {inputQuota: 4, measureInputUsage: async text=>text.length})
  expect(await translateDocument(translator,'  hello world\n\ntext ',signal(),done=>progress.push(done))).toBe('  HELLO WORLD\n\nTEXT ')
  expect(seen.every(x=>x.length<=4)).toBe(true)
  expect(progress).toEqual([1,2])
})
test('空结果、输出过大、单字符额度不足、取消和过多段落拒绝', async () => {
  await expect(translateDocument(mock(async()=>''),'hello',signal(),()=>{})).rejects.toThrow()
  await expect(translateDocument(mock(async()=> 'x'.repeat(400001)),'hello',signal(),()=>{})).rejects.toThrow()
  await expect(translateDocument(mock(async x=>x,{inputQuota:0,measureInputUsage:async()=>1}),'😀',signal(),()=>{})).rejects.toThrow()
  const abort = new AbortController()
  const translator = mock(async text=>{abort.abort();return text})
  await expect(translateDocument(translator,'hello\nworld',abort.signal,()=>{})).rejects.toThrow()
  await expect(translateDocument(mock(async x=>x),'a\n'.repeat(1001),signal(),()=>{})).rejects.toThrow()
})
