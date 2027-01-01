import { expect, test } from 'vitest'
import { relatedTools, relatedWorkflows } from '../../src/data/relatedTools'
import { tools } from '../../src/data/tools'
import { calculateIpv4Subnet } from '../../src/utils/ipv4Subnet'
import { previewCron } from '../../src/utils/cronPreview'
import { processUrl } from '../../src/utils/urlEncoder'

test('35个工具有三个不同且有效的工作流目标及角色', () => {
  const names = tools.filter(tool => tool.status === 'preview').map(tool => tool.routeName)
  expect(Object.keys(relatedWorkflows)).toHaveLength(35)
  for (const [source, links] of Object.entries(relatedWorkflows)) {
    expect(names).toContain(source)
    expect(new Set(links.map(([target]) => target)).size).toBe(3)
    expect(relatedTools[source as keyof typeof relatedTools]).toEqual(links.map(([target]) => target))
    for (const [target, role] of links) {
      expect(names).toContain(target)
      expect(target).not.toBe(source)
      expect(role).toMatch(/^(上游|下一步|核对|互补|独立)：.+/)
    }
  }
})

test('IPv4速查地址数及点对点边界', () => {
  for (const [prefix, total, hosts] of [[24, 256, 254], [26, 64, 62], [28, 16, 14], [30, 4, 2], [31, 2, 2], [32, 1, 1]]) {
    expect(calculateIpv4Subnet('/' + prefix)).toMatchObject({ total, hosts })
  }
  expect(calculateIpv4Subnet('192.0.2.70/26').network).toMatchObject({ address: '192.0.2.64', broadcast: '192.0.2.127' })
  expect(() => calculateIpv4Subnet('255.0.255.0')).toThrow()
})

test('URL速查编码及无效转义', () => {
  expect(processUrl({ input: ' +&=#/?你', mode: 'component', action: 'encode' })).toEqual({ status: 'ok', output: '%20%2B%26%3D%23%2F%3F%E4%BD%A0' })
  expect(processUrl({ input: '+%2F', mode: 'component', action: 'decode' })).toEqual({ status: 'ok', output: '+/' })
  expect(processUrl({ input: '%2', mode: 'component', action: 'decode' })).toMatchObject({ status: 'error' })
})

test('Cron速查严格晚于起始分钟', () => {
  const result = previewCron('*/5 * * * *', '2026-12-28 09:00')
  expect(result[0]).toContain('09:05')
  expect(() => previewCron('*/0 * * * *', '2026-12-28 09:00')).toThrow()
})
