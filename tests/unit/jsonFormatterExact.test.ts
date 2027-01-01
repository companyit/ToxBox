import { expect, test } from 'vitest'
import { processJson } from '../../src/utils/jsonFormatter'
import type { JsonAction, JsonIndent } from '../../src/types/jsonFormatter'
import { json } from '../helpers/product003Fixtures'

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

test('J1～J12 保持两模式输出和限制，只有实际序列化的负零带提示标记', () => {
  const run = (input: string, preserveNumbers: boolean, action: JsonAction = 'minify') =>
    processJson({ input, preserveNumbers, action, indent: 2 })
  const nativeJ2 = '{"1":"a","2":"b","fraction":1.2345678901234567,"tail":1.23,"exp":1200,"negativeZero":0,"tiny":0,"escaped":"A"}'
  const exactJ2 = json.J2.replace('\\u0041', 'A')
  expect(run(json.J1, false)).toEqual({ status: 'error', code: 'unsafe-integer' })
  expect(run(json.J1, true)).toEqual({ status: 'converted', output: '{"id":"001","big":9007199254740993,"arr":[1.2300,1.20e+03,-0,false,null,""],"z":{"k":1}}' })
  expect(run(json.J2, false)).toEqual({ status: 'converted', output: nativeJ2, negativeZeroNormalized: true })
  expect(run(json.J2, true)).toEqual({ status: 'converted', output: exactJ2 })
  expect(run(json.J3, false)).toEqual({ status: 'converted', output: '{"a":2}' })
  expect(run(json.J3, true)).toEqual({ status: 'error', code: 'duplicate-key' })
  for (const key of ['J4', 'J8'] as const) {
    expect(run(json[key], false, 'validate')).toEqual({ status: 'validated' })
    expect(run(json[key], true)).toEqual({ status: 'error', code: 'invalid-unicode' })
  }
  for (const mode of [false, true]) {
    for (const key of ['J5', 'J7', 'J10'] as const) expect(run(json[key], mode)).toEqual({ status: 'error', code: 'invalid-json' })
    expect(run(json.J9, mode)).toEqual({ status: 'converted', output: json.J9 })
    expect(run(json.J11, mode)).toEqual({ status: 'converted', output: json.J11 })
    expect(run(json.J12, mode)).toEqual({ status: 'error', code: 'input-too-large' })
  }
  expect(run(json.J6, false, 'validate')).toEqual({ status: 'validated' })
  expect(run(json.J6, false)).toEqual({ status: 'error', code: 'non-finite-number' })
  expect(run(json.J6, true)).toEqual({ status: 'converted', output: json.J6 })
  for (const input of ['-0', '-1e-400']) {
    expect(run(input, false, 'validate')).toEqual({ status: 'validated' })
    expect(run(input, false, 'format')).toEqual({ status: 'converted', output: '0', negativeZeroNormalized: true })
  }
  expect(run('"-0"', false)).toEqual({ status: 'converted', output: '"-0"' })
  expect(run('{"n":-0,"n":1}', false)).toEqual({ status: 'converted', output: '{"n":1}' })
  expect(run('[-0,1e400]', false)).toEqual({ status: 'error', code: 'non-finite-number' })
})

test('原生诊断兼容重复键和合法转义，失败位置与精确模式语义独立', () => {
  const input = '{"a":1,"a":"\\u0000",\r\n"bad":}'
  const run = (source: string, preserveNumbers = false) => processJson({ input: source, action: 'validate', indent: 2, diagnostics: true, preserveNumbers })
  expect(run(input)).toEqual({ status: 'error', code: 'invalid-json', detection: { offset: input.lastIndexOf('}') } })
  expect(run(input, true)).toMatchObject({ status: 'error', code: 'duplicate-key' })
  expect(run('{"a":1,"a":"\\ud800"}')).toEqual({ status: 'validated' })
  const nearLimit = '["' + 'a'.repeat(99_990) + '",]'
  expect(run(nearLimit)).toEqual({ status: 'error', code: 'invalid-json', detection: { offset: nearLimit.length - 1 } })
})
