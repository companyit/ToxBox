import { parseIpv4Cidr } from './ipv4Address'
import { coverIpv4Range } from './ipv4Range'

export const IPV4_CIDR_MERGE_INPUT_LIMIT = 8192
const CIDR_LIMIT = 256
type Interval = { first: number; last: number }

export function mergeIpv4Cidrs(input: string) {
  if (input.length > IPV4_CIDR_MERGE_INPUT_LIMIT) throw new Error('输入超过 8,192 个 UTF-16 码元。')
  const blocks: Interval[] = []
  for (const [index, line] of input.split(/\r\n|\r|\n/).entries()) {
    const cidr = line.trim()
    if (!cidr) continue
    if (blocks.length >= CIDR_LIMIT) throw new Error('最多合并 256 条 IPv4 CIDR。')
    const block = parseIpv4Cidr(cidr)
    if (!block) throw new Error(`第 ${index + 1} 行 CIDR 无效，请输入 IPv4 地址及 /0～/32 的前缀。`)
    blocks.push({ first: block.first, last: block.last })
  }
  if (!blocks.length) throw new Error('请至少输入一条 IPv4 CIDR。')

  blocks.sort((a, b) => a.first - b.first)
  const combined: Interval[] = []
  for (const block of blocks) {
    const previous = combined.at(-1)
    if (previous && block.first <= previous.last + 1) previous.last = Math.max(previous.last, block.last)
    else combined.push({ ...block })
  }
  return {
    inputCount: blocks.length,
    total: combined.reduce((total, { first, last }) => total + last - first + 1, 0),
    cidrs: combined.flatMap(({ first, last }) => coverIpv4Range(first, last)),
  }
}
