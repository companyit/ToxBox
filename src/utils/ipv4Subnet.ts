import { formatIpv4Address, IPV4_ADDRESS_SPACE, IPV4_INPUT_LIMIT, ipv4BlockBounds, parseIpv4Address, parseIpv4Prefix } from './ipv4Address'

type Ipv4Subnet = {
  prefix: number
  mask: string
  wildcard: string
  total: number
  hosts: number
  network?: {
    cidr: string
    address: string
    broadcast: string | null
    firstHost: string
    lastHost: string
  }
}

function readPrefix(text: string): number {
  if (text.includes('.')) {
    const mask = parseIpv4Address(text)
    if (mask === undefined) throw new Error('请输入有效的点分十进制子网掩码。')
    const blockSize = IPV4_ADDRESS_SPACE - mask
    const hostBits = Math.log2(blockSize)
    if (!Number.isInteger(hostBits) || 2 ** hostBits !== blockSize) {
      throw new Error('子网掩码必须由连续的 1 位和随后的 0 位组成。')
    }
    return 32 - hostBits
  }
  const prefix = parseIpv4Prefix(text)
  if (prefix === undefined) throw new Error('CIDR 前缀必须是 0～32 的十进制整数。')
  return prefix
}

export function calculateIpv4Subnet(input: string): Ipv4Subnet {
  if (input.length > IPV4_INPUT_LIMIT) throw new Error('输入过长，请只输入一条 IPv4 网段或掩码。')
  const text = input.trim()
  if (!text) throw new Error('请输入 CIDR 前缀、子网掩码或 IPv4 网段。')
  const pair = /^([^/\s]+)(?:[ \t]*\/[ \t]*|[ \t]+)([^/\s]+)$/.exec(text)
  let address: number | undefined
  if (pair) {
    address = parseIpv4Address(pair[1]!)
    if (address === undefined) throw new Error('请输入有效的 IPv4 地址，每段为 0～255，且无多余前导零。')
  }
  if (!pair && !/^\/?[^/\s]+$/.test(text)) {
    throw new Error('请使用 IPv4/前缀或 IPv4 加空格和掩码，例如 192.0.2.17/24。')
  }
  const prefix = readPrefix(pair ? pair[2]! : text.replace(/^\//, ''))
  const total = 2 ** (32 - prefix)
  const result = {
    prefix,
    mask: formatIpv4Address(IPV4_ADDRESS_SPACE - total),
    wildcard: formatIpv4Address(total - 1),
    total,
    hosts: prefix < 31 ? total - 2 : total,
  }
  if (address === undefined) return result

  const { first, last } = ipv4BlockBounds(address, total)
  return {
    ...result,
    network: {
      cidr: `${formatIpv4Address(first)}/${prefix}`,
      address: formatIpv4Address(first),
      broadcast: prefix > 0 && prefix < 31 ? formatIpv4Address(last) : null,
      firstHost: formatIpv4Address(prefix < 31 ? first + 1 : first),
      lastHost: formatIpv4Address(prefix < 31 ? last - 1 : last),
    },
  }
}
