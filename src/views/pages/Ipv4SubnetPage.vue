<script setup lang="ts">
import { reference } from '@/data/toolReferences/ipv4Subnet'
import { ref } from 'vue'
import ToolPageLayout from '@/components/layout/ToolPageLayout.vue'
import LocalToolEditor from '@/components/tools/LocalToolEditor.vue'
import { IPV4_INPUT_LIMIT } from '@/utils/ipv4Address'
import { IPV4_CIDR_MERGE_INPUT_LIMIT, mergeIpv4Cidrs } from '@/utils/ipv4CidrMerge'
import { compareIpv4Networks } from '@/utils/ipv4NetworkRelation'
import { ipv4RangeToCidrs } from '@/utils/ipv4Range'
import { calculateIpv4Subnet } from '@/utils/ipv4Subnet'

const modes = {
  subnet: {
    name: '子网掩码换算',
    label: 'IPv4 网段、前缀或掩码',
    hint: '例如 /24、255.255.255.0、192.0.2.17/24 或 192.0.2.17 255.255.255.0。单独输入前缀或掩码可换算掩码和地址数量。',
    context: 'IPv4 子网',
    example: '192.0.2.17/24',
    action: '换算子网',
  },
  range: {
    name: '地址范围转 CIDR',
    label: '起止 IPv4 地址',
    hint: '例如 192.0.2.5 - 192.0.2.14。结果包含起点和终点，每行一个 CIDR。',
    context: 'CIDR 网段清单',
    example: '192.0.2.5 - 192.0.2.14',
    action: '转换为 CIDR',
  },
  relation: {
    name: '网段关系检查',
    label: '两条 IPv4 CIDR',
    hint: '用换行、空格或逗号分隔。带主机位的地址会先归一化为所属网段。',
    context: 'IPv4 网段关系',
    example: '192.0.2.17/24\n192.0.2.130/26',
    action: '检查网段关系',
  },
  merge: {
    name: 'CIDR 网段合并',
    label: 'IPv4 CIDR 清单',
    hint: '每行一个 CIDR，最多 256 条。结果精确保留所有输入地址，复制内容每行一个网段。',
    context: '合并后的 CIDR',
    example: '192.0.2.128/25\n192.0.2.17/25\n192.0.2.32/27',
    action: '合并网段',
  },
}
const mode = ref<keyof typeof modes>('subnet')
const relationLabels = {
  equal: '两个网段相同',
  'left-contains': '第一条网段包含第二条',
  'right-contains': '第二条网段包含第一条',
  disjoint: '两个网段互不相交',
}

function convert(input: string) {
  if (mode.value === 'merge') {
    const { cidrs, total, inputCount } = mergeIpv4Cidrs(input)
    return { output: cidrs.join('\n'), message: `${inputCount} 条输入合并为 ${cidrs.length} 个网段，覆盖 ${total} 个 IPv4 地址。` }
  }
  if (mode.value === 'range') {
    const { cidrs, total } = ipv4RangeToCidrs(input)
    return { output: cidrs.join('\n'), message: `${cidrs.length} 个 CIDR 网段，覆盖 ${total} 个 IPv4 地址。` }
  }
  if (mode.value === 'relation') {
    const { left, right, relation, overlap, intersection } = compareIpv4Networks(input)
    const message = relationLabels[relation]
    const output = [
      `关系：${message}`,
      `第一条网段：${left.cidr}`,
      `地址范围：${left.start} ～ ${left.end}`,
      `第二条网段：${right.cidr}`,
      `地址范围：${right.start} ～ ${right.end}`,
      `交集 CIDR：${intersection ?? '无'}`,
      `重叠地址数：${overlap}`,
    ].join('\n')
    return { output, message: `${message}，重叠地址数为 ${overlap}。` }
  }
  const result = calculateIpv4Subnet(input)
  const lines = [
    `CIDR 前缀：/${result.prefix}`,
    `子网掩码：${result.mask}`,
    `通配符掩码：${result.wildcard}`,
    `总地址数：${result.total}`,
    `主机数${result.prefix === 31 ? '（点对点）' : ''}：${result.hosts}`,
  ]
  if (result.network) {
    const { cidr, address, broadcast, firstHost, lastHost } = result.network
    lines.push(
      `网段 CIDR：${cidr}`,
      `网络地址：${address}`,
      `子网定向广播：${broadcast ?? (result.prefix === 0 ? '无（255.255.255.255 为有限广播）' : '无')}`,
      `主机地址范围：${firstHost === lastHost ? firstHost : `${firstHost} ～ ${lastHost}`}`,
    )
  }
  return lines.join('\n')
}
</script>

<template>
  <ToolPageLayout page-name="ipv4-subnet" :reference="reference">
    <LocalToolEditor
      workspace
      :label="modes[mode].label"
      rules="使用点分十进制 IPv4 地址。"
      :input-hint="modes[mode].hint"
      :result-context="modes[mode].context"
      :example="modes[mode].example"
      :rows="mode === 'merge' ? 6 : 3"
      :result-rows="10"
      :limit="mode === 'merge' ? IPV4_CIDR_MERGE_INPUT_LIMIT : IPV4_INPUT_LIMIT"
      :revision-key="mode"
      :action-label="modes[mode].action"
      :transform="convert"
    >
      <fieldset class="mode-field">
        <legend>换算方式</legend>
        <div class="mode-options">
          <label v-for="(option, name) in modes" :key="name">
            <input v-model="mode" type="radio" name="ipv4-subnet-mode" :value="name"> {{ option.name }}
          </label>
        </div>
      </fieldset>
    </LocalToolEditor>
  </ToolPageLayout>
</template>

<style scoped>
.mode-field { min-width: 0; margin: 0; padding: 0; border: 0; }
.mode-field legend { padding: 0; font-weight: 650; }
.mode-options { display: flex; flex-wrap: wrap; gap: 0 16px; }
.mode-options label { display: inline-flex; align-items: center; gap: 8px; min-height: 44px; cursor: pointer; }
.mode-options input { accent-color: var(--color-accent); }
.mode-options input:focus-visible { outline: 3px solid var(--color-focus); outline-offset: 3px; }
</style>
