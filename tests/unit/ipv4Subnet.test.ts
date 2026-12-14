import { expect, test } from 'vitest'
import { calculateIpv4Subnet } from '../../src/utils/ipv4Subnet'

test('全部 33 个前缀可与标准点分掩码往返', () => {
  for (let prefix = 0; prefix <= 32; prefix++) {
    const binary = '1'.repeat(prefix) + '0'.repeat(32 - prefix)
    const mask = binary.match(/.{8}/g)!.map(octet => parseInt(octet, 2)).join('.')
    const result = calculateIpv4Subnet('/' + prefix)
    expect(result.mask).toBe(mask)
    expect(result.total).toBe(2 ** (32 - prefix))
    expect(calculateIpv4Subnet(mask)).toEqual(result)
    expect(calculateIpv4Subnet(String(prefix))).toEqual(result)
  }
})

test('按同一规则从 CIDR 或 IPv4 加掩码计算跨字节网段', () => {
  const result = calculateIpv4Subnet('172.16.130.7/20')
  expect(calculateIpv4Subnet('172.16.130.7 255.255.240.0')).toEqual(result)
  expect(result).toEqual({
    prefix: 20, mask: '255.255.240.0', wildcard: '0.0.15.255', total: 4096, hosts: 4094,
    network: {
      cidr: '172.16.128.0/20', address: '172.16.128.0', broadcast: '172.16.143.255',
      firstHost: '172.16.128.1', lastHost: '172.16.143.254',
    },
  })
})

test('默认路由、点对点和单地址覆盖 32 位边界', () => {
  expect(calculateIpv4Subnet('255.255.255.255/0')).toMatchObject({
    total: 4294967296, hosts: 4294967294,
    network: { cidr: '0.0.0.0/0', broadcast: null, firstHost: '0.0.0.1', lastHost: '255.255.255.254' },
  })
  expect(calculateIpv4Subnet('255.255.255.255/31')).toMatchObject({
    total: 2, hosts: 2,
    network: { cidr: '255.255.255.254/31', broadcast: null, firstHost: '255.255.255.254', lastHost: '255.255.255.255' },
  })
  expect(calculateIpv4Subnet('192.0.2.17/32')).toMatchObject({
    total: 1, hosts: 1,
    network: { cidr: '192.0.2.17/32', broadcast: null, firstHost: '192.0.2.17', lastHost: '192.0.2.17' },
  })
})

test('拒绝无效输入并使用固定错误提示', () => {
  for (const input of ['', '/33', '/-1', '/01', '0x18', '192.0.2.17/0x18', '192.0.02.17/24', '192.0.2.256/24', '2001:db8::/64', '192.0.2.17/24/25', '192.0.2.17\n24', ' '.repeat(65)]) {
    expect(() => calculateIpv4Subnet(input)).toThrow()
  }
  expect(() => calculateIpv4Subnet('255.0.255.0')).toThrow('连续')
  expect(() => calculateIpv4Subnet('255.255.255.256')).toThrow('点分十进制')
})
