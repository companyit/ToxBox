import { formatIpv4Address, IPV4_INPUT_LIMIT, parseIpv4Cidr } from './ipv4Address'

function readBlock(input: string, label: string) {
  const block = parseIpv4Cidr(input)
  if (!block) {
    throw new Error(`${label} CIDR 无效，请输入点分 IPv4 地址及 /0～/32 的前缀。`)
  }
  const start = formatIpv4Address(block.first)
  return { ...block, details: { cidr: `${start}/${block.prefix}`, start, end: formatIpv4Address(block.last) } }
}

export function compareIpv4Networks(input: string) {
  if (input.length > IPV4_INPUT_LIMIT) throw new Error('输入过长，请只输入两条 IPv4 CIDR。')
  const pair = /^([^\s,，]+)(?:\s*[,，]\s*|\s+)([^\s,，]+)$/.exec(input.trim())
  if (!pair) throw new Error('请输入两条 IPv4 CIDR，以换行、空格或逗号分隔。')
  const left = readBlock(pair[1]!, '第一条')
  const right = readBlock(pair[2]!, '第二条')
  const overlap = Math.max(0, Math.min(left.last, right.last) - Math.max(left.first, right.first) + 1)
  const smaller = left.prefix >= right.prefix ? left : right
  const relation: 'disjoint' | 'equal' | 'left-contains' | 'right-contains' = overlap === 0 ? 'disjoint'
    : left.prefix === right.prefix ? 'equal'
      : left.prefix < right.prefix ? 'left-contains' : 'right-contains'
  return {
    left: left.details,
    right: right.details,
    relation,
    overlap,
    intersection: overlap ? smaller.details.cidr : null,
  }
}
