import { JSON_DEPTH_LIMIT, JSON_INPUT_LIMIT } from './jsonFormatter'
import { encodeJsonValue, JsonFailure, JsonReader, type JsonValue } from './jsonReader'

export const JSON_TREE_PAGE = 100
export interface JsonTreeNode {
  id: number
  parent: number | null
  depth: number
  segment: string
  field: string | null
  label: string
  value: string
  children: number[]
}

export function buildJsonTree(source: string): JsonTreeNode[] {
  if (source.length > JSON_INPUT_LIMIT) throw new JsonFailure('nodes')
  const root = new JsonReader(source, JSON_INPUT_LIMIT, JSON_DEPTH_LIMIT).read()
  const nodes: JsonTreeNode[] = []
  function visit(value: JsonValue, parent: number | null, depth: number, segment: string, field: string | null) {
    const object = value instanceof Map
    const array = Array.isArray(value)
    const node: JsonTreeNode = {
      id: nodes.length, parent, depth, segment, field,
      label: parent === null ? '根节点' : field !== null ? JSON.stringify(field) : '[' + segment + ']',
      value: object ? '对象（' + value.size + ' 个字段）' : array ? '数组（' + value.length + ' 项）' : encodeJsonValue(value),
      children: [],
    }
    nodes.push(node)
    if (object) {
      for (const [key, child] of value) node.children.push(visit(child, node.id, depth + 1, key, key))
    } else if (array) {
      for (const [index, child] of value.entries()) node.children.push(visit(child, node.id, depth + 1, String(index), null))
    }
    return node.id
  }
  visit(root, null, 0, '', null)
  return nodes
}

export function visibleJsonNodes(nodes: readonly JsonTreeNode[], expanded: ReadonlySet<number>): number[] {
  const visible: number[] = []
  if (!nodes.length) return visible
  function visit(id: number) {
    visible.push(id)
    if (expanded.has(id)) for (const child of nodes[id]!.children) visit(child)
  }
  visit(0)
  return visible
}

export function matchJsonFields(nodes: readonly JsonTreeNode[], query: string): number[] {
  if (!query) return []
  const ids: number[] = []
  for (const node of nodes) {
    if (node.field !== null && node.field.includes(query)) ids.push(node.id)
  }
  return ids
}

export function jsonTreePointer(nodes: readonly JsonTreeNode[], id: number): string {
  const segments: string[] = []
  let node = nodes[id]!
  while (node.parent !== null) {
    segments.push(node.segment.replace(/~/g, '~0').replace(/\//g, '~1'))
    node = nodes[node.parent]!
  }
  return segments.reverse().map(segment => '/' + segment).join('')
}
