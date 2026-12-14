import { expect, test } from 'vitest'
import { compareIpv4Networks } from '../../src/utils/ipv4NetworkRelation'

test('主机位归零后判断相同和双向包含', () => {
  expect(compareIpv4Networks('192.0.2.17/24,192.0.2.99/24')).toMatchObject({
    relation: 'equal', intersection: '192.0.2.0/24', overlap: 256,
  })
  const wide = '192.0.2.17/24'
  const narrow = '192.0.2.130/26'
  expect(compareIpv4Networks(wide + '\n' + narrow)).toEqual({
    left: { cidr: '192.0.2.0/24', start: '192.0.2.0', end: '192.0.2.255' },
    right: { cidr: '192.0.2.128/26', start: '192.0.2.128', end: '192.0.2.191' },
    relation: 'left-contains',
    intersection: '192.0.2.128/26',
    overlap: 64,
  })
  expect(compareIpv4Networks(narrow + ' ' + wide)).toMatchObject({
    relation: 'right-contains', intersection: '192.0.2.128/26', overlap: 64,
  })
})

test('相邻块无交集，覆盖全网与单地址边界', () => {
  expect(compareIpv4Networks('127.255.255.255/1，128.0.0.0/1')).toMatchObject({
    relation: 'disjoint', intersection: null, overlap: 0,
  })
  expect(compareIpv4Networks('255.255.255.255/0 255.255.255.255/32')).toMatchObject({
    relation: 'left-contains', intersection: '255.255.255.255/32', overlap: 1,
  })
  expect(compareIpv4Networks('0.0.0.0/0 255.255.255.255/0')).toMatchObject({
    relation: 'equal', intersection: '0.0.0.0/0', overlap: 4294967296,
  })
})

test('严格检查两条 CIDR，指出出错侧别', () => {
  expect(() => compareIpv4Networks('192.0.02.1/24 192.0.2.1/32')).toThrow('第一条')
  for (const token of ['192.0.2.1/33', '192.0.2.1/024', '192.0.2.1/255.255.255.0', '192.0.2.1/24/', '2001:db8::/32']) {
    expect(() => compareIpv4Networks('192.0.2.1/32 ' + token)).toThrow('第二条')
  }
  expect(() => compareIpv4Networks('192.0.2.1/32 192.0.2.2/32 192.0.2.3/32')).toThrow('两条')
  expect(() => compareIpv4Networks(' '.repeat(65))).toThrow('过长')
})
