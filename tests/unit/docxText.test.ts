import { describe, expect, it } from 'vitest'
import { extractDocxText } from '@/utils/docxPreview'
describe('DOCX 正文提取', () => {
  it('保留段落、内联文字、表格和换行，省略图片', () => {
    expect(extractDocxText([
      { tag: 'h1', children: [{ text: '标题' }] },
      { tag: 'p', children: [{ text: '正文' }, { tag: 'strong', children: [{ text: '加粗' }] }, { tag: 'br' }, { text: '下一行' }] },
      { tag: 'img', image: 'local-image-1' },
      { tag: 'table', children: [{ tag: 'tr', children: [
        { tag: 'td', children: [{ tag: 'p', children: [{ text: '甲' }] }] },
        { tag: 'td', children: [{ tag: 'p', children: [{ text: '乙' }] }] },
      ] }] },
      { tag: 'ul', children: [{ tag: 'li', children: [{ text: '项目' }] }] },
    ])).toBe('标题\n正文加粗\n下一行\n甲\t乙\n项目')
  })
  it('纯图片没有可提取正文', () => expect(extractDocxText([{ tag: 'img', image: 'local-image-1' }])).toBe(''))
})
