import { expect, test } from 'vitest'
import { buildJsonTree, jsonTreePointer, matchJsonFields, visibleJsonNodes } from '../../src/utils/jsonTree'
import { JsonFailure } from '../../src/utils/jsonReader'

test('精确数字、原字段顺序、特殊键、数组及根指针',()=>{
  const tree=buildJsonTree('{"2":9007199254740993,"1":1.2300,"a/~":[-0,{"":1e-400}],"__proto__":true}')
  expect(tree.filter(n=>n.parent===0).map(n=>n.field)).toEqual(['2','1','a/~','__proto__'])
  expect(tree[1]!.value).toBe('9007199254740993')
  expect(tree[2]!.value).toBe('1.2300')
  expect(tree[4]!.value).toBe('-0')
  expect(tree[6]!.value).toBe('1e-400')
  expect(jsonTreePointer(tree,0)).toBe('')
  expect(jsonTreePointer(tree,6)).toBe('/a~1~0/1/')
  expect(jsonTreePointer(tree,7)).toBe('/__proto__')
  expect(visibleJsonNodes(tree,new Set([0]))).toEqual([0,1,2,3,7])
  expect(visibleJsonNodes(tree,new Set([0,3,5]))).toEqual(tree.map(n=>n.id))
})
test('字面字段匹配区分大小写，不匹配数组索引或值',()=>{
  const tree=buildJsonTree('{"a.*":"needle","A.*":0,"list":[{"a.*":null},"a.*"]}')
  expect(matchJsonFields(tree,'a.*').map(id=>jsonTreePointer(tree,id))).toEqual(['/a.*','/list/0/a.*'])
  expect(matchJsonFields(tree,'needle')).toEqual([])
  expect(matchJsonFields(tree,'0')).toEqual([])
  expect(matchJsonFields(tree,'')).toEqual([])
})
test('基本值、空容器和严格预算拒绝',()=>{
  for(const [source,value] of [['42','42'],['null','null'],['{}','对象（0 个字段）'],['[]','数组（0 项）']]){
    expect(buildJsonTree(source!)[0]!.value).toBe(value)
    expect(buildJsonTree(source!)).toHaveLength(1)
  }
  for(const source of ['{"x":1,"x":2}','{"x":"\\u0000"}','{','['.repeat(101)+'0'+']'.repeat(101),' '.repeat(100001)]){
    expect(()=>buildJsonTree(source)).toThrow(JsonFailure)
  }
  const many=buildJsonTree('['+Array(1000).fill('0').join(',')+']')
  expect(visibleJsonNodes(many,new Set([0]))).toHaveLength(1001)
})
