import type { InputLocation } from './inputDiagnostic'

// 测量 textarea 内的折行位置。不将草稿写入 HTML 或暴露给辅助技术。
function revealTextOffset(editor: HTMLTextAreaElement, offset: number) {
  if (editor.scrollHeight <= editor.clientHeight && editor.scrollWidth <= editor.clientWidth) return
  const doc = editor.ownerDocument
  const style = doc.defaultView?.getComputedStyle(editor)
  if (!style) return
  const mirror = doc.createElement('div')
  mirror.setAttribute('aria-hidden', 'true')
  for (const property of [
    'font-family', 'font-size', 'font-weight', 'font-style', 'font-variant', 'font-stretch',
    'line-height', 'letter-spacing', 'word-spacing', 'tab-size', 'text-indent', 'text-align',
    'white-space', 'overflow-wrap', 'word-break', 'direction', 'padding',
  ]) mirror.style.setProperty(property, style.getPropertyValue(property))
  Object.assign(mirror.style, {
    position: 'fixed', inset: '0 auto auto 0', visibility: 'hidden', pointerEvents: 'none',
    boxSizing: 'border-box', width: `${editor.clientWidth}px`,
  })
  // 末尾换行后的空行也需要可测量的字符。
  const text = doc.createTextNode(editor.value + '\u200b')
  mirror.append(text)
  doc.body.append(mirror)
  try {
    const range = doc.createRange()
    range.setStart(text, offset)
    const size = (text.data.codePointAt(offset) ?? 0) > 0xffff ? 2 : 1
    range.setEnd(text, offset + size)
    const point = range.getBoundingClientRect()
    const box = mirror.getBoundingClientRect()
    const top = point.top - box.top
    const bottom = point.bottom - box.top
    if (top < editor.scrollTop) editor.scrollTop = top
    else if (bottom > editor.scrollTop + editor.clientHeight) editor.scrollTop = bottom - editor.clientHeight
  } finally {
    mirror.remove()
  }
}

export function focusInputLocation(
  editor: HTMLTextAreaElement, location: InputLocation, isCurrent: () => boolean,
) {
  if (!editor.isConnected || !isCurrent()) return
  editor.focus({ preventScroll: true })
  if (!isCurrent()) return
  editor.setSelectionRange(location.start, location.end)
  editor.scrollIntoView?.({ block: 'nearest', inline: 'nearest' })
  revealTextOffset(editor, location.start)
}
