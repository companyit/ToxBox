import { expect, test } from 'vitest'
import { processJson } from '../../src/utils/jsonFormatter'
import type { JsonAction, JsonIndent } from '../../src/types/jsonFormatter'

function exact(input: string, action: JsonAction = 'minify', indent: JsonIndent = 2) {
  return processJson({ input, action, indent, preserveNumbers: true })
}

test('原样保留所有数字写法和对象字段顺序', () => {
  const input = '{ "9": [9007199254740993, 1.0000000000000001, 1E+400, 1e-400, 2.500, -0], "1": " 1 " }'
  expect(exact(input)).toEqual({
    status: 'converted',
    output: '{"9":[9007199254740993,1.0000000000000001,1E+400,1e-400,2.500,-0],"1":" 1 "}',
  })
  expect(exact(' { "id": [ -0 ] } ', 'format', 4))
    .toEqual({ status: 'converted', output: '{\n    "id": [\n        -0\n    ]\n}' })
  expect(exact('1e400')).toEqual({ status: 'converted', output: '1e400' })
  expect(processJson({ input: '1e400', action: 'minify', indent: 2 })).toEqual({ status: 'error', code: 'non-finite-number' })
})

test('拒绝重复键、异常 Unicode 和无效 JSON，不改变默认模式', () => {
  const duplicate = String.raw`{"a":1,"\u0061":2}`
  expect(exact(duplicate, 'validate')).toEqual({ status: 'error', code: 'duplicate-key' })
  expect(exact(duplicate)).toEqual({ status: 'error', code: 'duplicate-key' })
  expect(processJson({ input: duplicate, action: 'minify', indent: 2 })).toEqual({ status: 'converted', output: '{"a":2}' })
  for (const input of [String.raw`"\u0000"`, String.raw`"\ud800"`]) {
    expect(exact(input)).toEqual({ status: 'error', code: 'invalid-unicode' })
  }
  expect(exact('[1,]')).toEqual({ status: 'error', code: 'invalid-json' })
  expect(exact('{"a":1}', 'validate')).toEqual({ status: 'validated' })
})

test('维持原输入、嵌套与输出预算', () => {
  const nested = (depth: number, content: string) => '['.repeat(depth) + content + ']'.repeat(depth)
  expect(exact(nested(100, '0'), 'validate')).toEqual({ status: 'validated' })
  expect(exact(nested(101, '0'), 'validate')).toEqual({ status: 'error', code: 'too-deep' })
  expect(exact(' '.repeat(100_001))).toEqual({ status: 'error', code: 'input-too-large' })
  expect(exact(nested(100, '0,'.repeat(9999) + '0'), 'format', 4)).toEqual({ status: 'error', code: 'output-too-large' })
})
