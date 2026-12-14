import { formatIpv4Address, IPV4_INPUT_LIMIT, parseIpv4Address } from './ipv4Address'

export function ipv4RangeToCidrs(input: string): { cidrs: string[]; total: number } {
  if (input.length > IPV4_INPUT_LIMIT) throw new Error('输入过长，请只输入一组起止 IPv4 地址。')
  const pair = /^([^\s–—~～-]+)(?:[ \t]*[-–—~～][ \t]*|[ \t]+)([^\s–—~～-]+)$/.exec(input.trim())
  if (!pair) throw new Error('请输入起止 IPv4 地址，以空格、短横线或波浪线分隔。')
  const first = parseIpv4Address(pair[1]!)
  const last = parseIpv4Address(pair[2]!)
  if (first === undefined) throw new Error('起始 IPv4 地址无效，每段须为 0～255，且无多余前导零。')
  if (last === undefined) throw new Error('结束 IPv4 地址无效，每段须为 0～255，且无多余前导零。')
  if (first > last) throw new Error('起始 IPv4 地址不能大于结束 IPv4 地址。')

  return { cidrs: coverIpv4Range(first, last), total: last - first + 1 }
}

export function coverIpv4Range(first: number, last: number): string[] {
  const cidrs: string[] = []
  let address = first
  while (address <= last) {
    const remaining = last - address + 1
    let size = 1
    // A CIDR block must start at a multiple of its size.
    while (size * 2 <= remaining && address % (size * 2) === 0) size *= 2
    cidrs.push(`${formatIpv4Address(address)}/${32 - Math.log2(size)}`)
    address += size
  }
  return cidrs
}
