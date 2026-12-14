import { expect, test } from 'vitest'
import { ipv4RangeToCidrs } from '../../src/utils/ipv4Range'

test('非对齐范围分解为最少网段，包含两端地址', () => {
  const expected = {
    cidrs: ['192.0.2.5/32', '192.0.2.6/31', '192.0.2.8/30', '192.0.2.12/31', '192.0.2.14/32'],
    total: 10,
  }
  for (const separator of [' - ', ' ', '~', ' ～ ', '–', '\t']) {
    expect(ipv4RangeToCidrs('192.0.2.5' + separator + '192.0.2.14')).toEqual(expected)
  }
  expect(ipv4RangeToCidrs('192.0.2.254 - 192.0.3.3')).toEqual({
    cidrs: ['192.0.2.254/31', '192.0.3.0/30'], total: 6,
  })
})

test('单地址、整块和最宽边界不溢出', () => {
  expect(ipv4RangeToCidrs('255.255.255.255-255.255.255.255')).toEqual({ cidrs: ['255.255.255.255/32'], total: 1 })
  expect(ipv4RangeToCidrs('192.0.2.0-192.0.2.255')).toEqual({ cidrs: ['192.0.2.0/24'], total: 256 })
  expect(ipv4RangeToCidrs('0.0.0.0-255.255.255.255')).toEqual({ cidrs: ['0.0.0.0/0'], total: 4294967296 })
  const nearlyAll = ipv4RangeToCidrs('0.0.0.1-255.255.255.254')
  expect(nearlyAll.total).toBe(4294967294)
  expect(nearlyAll.cidrs).toHaveLength(62)
  expect(nearlyAll.cidrs[0]).toBe('0.0.0.1/32')
  expect(nearlyAll.cidrs.at(-1)).toBe('255.255.255.254/32')
})

test('拒绝倒序、多条、非法地址和超长输入', () => {
  expect(() => ipv4RangeToCidrs('192.0.2.14 - 192.0.2.5')).toThrow('不能大于')
  expect(() => ipv4RangeToCidrs('192.00.2.5 - 192.0.2.14')).toThrow('起始 IPv4 地址无效')
  expect(() => ipv4RangeToCidrs('192.0.2.5 - 192.0.2.256')).toThrow('结束 IPv4 地址无效')
  for (const input of ['', '192.0.2.5', '192.0.2.5--192.0.2.14', '192.0.2.5\n192.0.2.14', '192.0.2.5 - 192.0.2.14 192.0.2.15', ' '.repeat(65)]) {
    expect(() => ipv4RangeToCidrs(input)).toThrow()
  }
})
