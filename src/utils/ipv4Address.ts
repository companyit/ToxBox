export const IPV4_ADDRESS_SPACE = 2 ** 32
export const IPV4_INPUT_LIMIT = 64

export function parseIpv4Address(text: string): number | undefined {
  if (!/^(?:0|[1-9][0-9]{0,2})(?:\.(?:0|[1-9][0-9]{0,2})){3}$/.test(text)) return undefined
  const octets = text.split('.').map(Number)
  if (octets.some(octet => octet > 255)) return undefined
  return octets.reduce((address, octet) => address * 256 + octet, 0)
}

export function formatIpv4Address(address: number): string {
  return [256 ** 3, 256 ** 2, 256, 1].map(place => Math.floor(address / place) % 256).join('.')
}

export function parseIpv4Prefix(text: string): number | undefined {
  if (/^(?:0|[1-9][0-9]?)$/.test(text) && Number(text) <= 32) return Number(text)
}

export function ipv4BlockBounds(address: number, total: number) {
  const first = Math.floor(address / total) * total
  return { first, last: first + total - 1 }
}

export function parseIpv4Cidr(input: string) {
  const [addressText = '', prefixText = '', extra] = input.split('/')
  const address = parseIpv4Address(addressText)
  const prefix = parseIpv4Prefix(prefixText)
  if (address === undefined || prefix === undefined || extra !== undefined) return undefined
  return { prefix, ...ipv4BlockBounds(address, 2 ** (32 - prefix)) }
}
