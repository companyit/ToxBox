import { expect, test } from 'vitest'
import { mergeIpv4Cidrs } from '../../src/utils/ipv4CidrMerge'

test('去重、归一化并仅汇总等价的地址块', () => {
  expect(mergeIpv4Cidrs('192.0.2.128/25\r\n 192.0.2.20/25 \r\n\r\n192.0.2.32/27\r\n192.0.2.128/25')).toEqual({
    inputCount: 4, total: 256, cidrs: ['192.0.2.0/24'],
  })
  expect(mergeIpv4Cidrs('192.0.2.1/32\n192.0.2.2/31\n192.0.2.5/32')).toEqual({
    inputCount: 3, total: 4, cidrs: ['192.0.2.1/32', '192.0.2.2/31', '192.0.2.5/32'],
  })
  expect(mergeIpv4Cidrs('128.0.0.0/1\n255.255.255.255/32\n0.0.0.0/1')).toEqual({
    inputCount: 3, total: 4294967296, cidrs: ['0.0.0.0/0'],
  })
})

test('限制行数和字符数，报告原始错误行号', () => {
  expect(() => mergeIpv4Cidrs('\n192.0.2.0/24\n\n192.0.2.1/33')).toThrow('第 4 行 CIDR 无效')
  expect(() => mergeIpv4Cidrs('\n \t')).toThrow('至少')
  expect(() => mergeIpv4Cidrs(' '.repeat(8193))).toThrow('8,192')
  expect(() => mergeIpv4Cidrs('192.0.2.0/24\n'.repeat(257))).toThrow('256 条')
  expect(mergeIpv4Cidrs('192.0.2.0/24\n'.repeat(256)).inputCount).toBe(256)
})
