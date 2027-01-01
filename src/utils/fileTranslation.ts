export const TRANSLATION_FILE_LIMIT = 1024 * 1024
export const TRANSLATION_INPUT_LIMIT = 100_000
export const TRANSLATION_OUTPUT_LIMIT = 400_000
export const TRANSLATION_CHUNK_LIMIT = 2000
export const TRANSLATION_TIMEOUT = 180_000
export class TranslationError extends Error {}
export type TranslationDirection = 'en-zh' | 'zh-en'
export type TranslationAvailability = 'unavailable' | 'downloadable' | 'downloading' | 'available'
export interface TranslationPair { sourceLanguage: 'en' | 'zh'; targetLanguage: 'en' | 'zh' }
export interface NativeTranslator {
  translate(text: string, options: { signal: AbortSignal }): Promise<string>
  destroy(): void
  inputQuota?: number
  measureInputUsage?(text: string, options: { signal: AbortSignal }): Promise<number>
}
export interface NativeTranslatorFactory {
  availability(pair: TranslationPair): Promise<TranslationAvailability>
  create(options: TranslationPair & { signal: AbortSignal; monitor(monitor: EventTarget): void }): Promise<NativeTranslator>
}
export function nativeTranslator(): NativeTranslatorFactory | undefined {
  if (!globalThis.isSecureContext) return
  const api = (globalThis as typeof globalThis & { Translator?: NativeTranslatorFactory }).Translator
  if (typeof api?.availability === 'function' && typeof api.create === 'function') return api
}
export function translationPair(direction: TranslationDirection): TranslationPair {
  return direction === 'en-zh' ? { sourceLanguage: 'en', targetLanguage: 'zh' } : { sourceLanguage: 'zh', targetLanguage: 'en' }
}
export function validateTranslationFile(name: string, size: number) {
  if (!/\.(txt|md|markdown|csv|json)$/i.test(name)) throw new TranslationError('请选择 TXT、Markdown、CSV 或 JSON 文本文件。')
  if (!Number.isSafeInteger(size) || size < 0 || size > TRANSLATION_FILE_LIMIT) throw new TranslationError('文件不能超过 1 MiB。')
}
export function validateTranslationInput(text: string) {
  if (text.length > TRANSLATION_INPUT_LIMIT) throw new TranslationError('原文不能超过 100,000 个 UTF-16 码元。')
  if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(text)) throw new TranslationError('原文包含不支持的控制字符，请使用纯文本。')
  if (!text.trim()) throw new TranslationError('请输入需要翻译的内容。')
}
export function decodeTranslationFile(bytes: Uint8Array) {
  if (bytes.byteLength > TRANSLATION_FILE_LIMIT) throw new TranslationError('文件不能超过 1 MiB。')
  let text: string
  try { text = new TextDecoder('utf-8', { fatal: true }).decode(bytes) }
  catch { throw new TranslationError('文件不是有效的 UTF-8 文本，请另存为 UTF-8 后重试。') }
  // A textarea normalizes line endings to LF; normalize before both display and processing.
  text = text.replace(/\r\n?/g, '\n')
  validateTranslationInput(text)
  return text
}
type Chunk = { text: string; translate: boolean }
function safeBoundary(text: string, index: number) {
  if (index > 0 && /[\uD800-\uDBFF]/.test(text[index - 1]!) && /[\uDC00-\uDFFF]/.test(text[index] ?? '')) return index - 1
  return index
}
function splitLine(line: string, limit: number): Chunk[] {
  const chunks: Chunk[] = []
  let remaining = line
  while (remaining.length) {
    const whitespace = /^\s+/.exec(remaining)?.[0]
    if (whitespace) { chunks.push({ text: whitespace, translate: false }); remaining = remaining.slice(whitespace.length); continue }
    let end = safeBoundary(remaining, Math.min(limit, remaining.length))
    if (end < remaining.length) {
      const prefix = remaining.slice(0, end)
      const lastSpace = prefix.search(/\s+\S*$/)
      if (lastSpace > end / 2) end = lastSpace
    }
    const part = remaining.slice(0, end)
    const content = part.trimEnd()
    chunks.push({ text: content, translate: true })
    if (content.length < part.length) chunks.push({ text: part.slice(content.length), translate: false })
    remaining = remaining.slice(end)
  }
  return chunks
}
export function translationChunks(text: string): Chunk[] {
  validateTranslationInput(text)
  return text.split(/(\r\n|\r|\n)/).flatMap(line => /^\s*$/.test(line) ? (line ? [{ text: line, translate: false }] : []) : splitLine(line, TRANSLATION_CHUNK_LIMIT))
}
export async function translateDocument(translator: NativeTranslator, source: string, signal: AbortSignal, progress: (done: number, total: number) => void) {
  const chunks = translationChunks(source), total = chunks.filter(c => c.translate).length
  if (total > 1000) throw new TranslationError('可翻译段落过多，请将文件分为较短的文档。')
  let calls = 0, length = 0, done = 0
  const output: string[] = []
  function append(text: string) {
    length += text.length
    if (length > TRANSLATION_OUTPUT_LIMIT) throw new TranslationError('译文超过 400,000 个 UTF-16 码元，请缩短原文。')
    output.push(text)
  }
  async function translateChunk(text: string) {
    signal.throwIfAborted()
    if (++calls > 1000) throw new TranslationError('翻译分段超过限制，请缩短原文。')
    if (translator.measureInputUsage && typeof translator.inputQuota === 'number') {
      const usage = await translator.measureInputUsage(text, { signal })
      signal.throwIfAborted()
      if (usage > translator.inputQuota) {
        const middle = safeBoundary(text, Math.floor(text.length / 2))
        if (middle < 1) throw new TranslationError('当前浏览器的翻译输入额度不足。')
        for (const part of splitLine(text, Math.max(2, middle))) {
          if (part.translate && part.text === text) throw new TranslationError('当前浏览器的翻译输入额度不足。')
          if (part.translate) await translateChunk(part.text)
          else append(part.text)
        }
        return
      }
    }
    const result = await translator.translate(text, { signal })
    signal.throwIfAborted()
    if (typeof result !== 'string' || !result.trim()) throw new TranslationError('浏览器未返回完整译文，请重试。')
    append(result)
  }
  for (const chunk of chunks) {
    signal.throwIfAborted()
    if (chunk.translate) { await translateChunk(chunk.text); progress(++done, total) }
    else append(chunk.text)
  }
  return output.join('')
}
