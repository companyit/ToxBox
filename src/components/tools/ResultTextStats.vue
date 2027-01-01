<script setup lang="ts">
import { computed } from 'vue'
import { analyzeText } from '@/utils/textStatistics'
const props = defineProps<{ text: string }>()
const result = computed(() => analyzeText(props.text))
</script>
<template>
  <div class="result-statistics">
    <dl v-if="result.status === 'ok'" aria-label="结果附加统计">
      <div><dt>去空白字符数</dt><dd>{{ result.statistics.nonWhitespaceCharacterCount }}</dd></div>
      <div><dt>词段数（按空白分隔）</dt><dd>{{ result.statistics.segmentCount }}</dd></div>
      <div><dt>非空行数</dt><dd>{{ result.statistics.nonEmptyLineCount }}</dd></div>
    </dl>
    <p v-else>结果超过文本统计的 100,000 码元上限，可继续复制完整结果。</p>
  </div>
</template>
<style scoped>
.result-statistics { min-width:0; }
dl { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,9rem),1fr)); gap:8px; margin:0; }
dl div { min-width:0; padding:10px; border:1px solid var(--color-border); border-radius:var(--ui-control-radius); background:var(--color-field); }
dt { color:var(--color-muted); font-size:var(--type-label); overflow-wrap:anywhere; }
dd { margin:4px 0 0; font-weight:650; font-variant-numeric:tabular-nums; overflow-wrap:anywhere; }
p { margin:0; color:var(--color-muted); overflow-wrap:anywhere; }
</style>
