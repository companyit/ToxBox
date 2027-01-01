<script setup lang="ts">
import type { ToolReference } from '@/data/toolReferences/types'
defineProps<{ reference: ToolReference }>()
</script>

<template>
  <section id="tool-reference" class="tool-reference" tabindex="-1" aria-labelledby="tool-reference-heading">
    <h2 id="tool-reference-heading">实用速查与报错排查</h2>
    <p>{{ reference.intro }}</p>
    <table>
      <caption>常见用法速查</caption>
      <thead><tr><th scope="col">任务</th><th scope="col">示例</th><th scope="col">操作与结果</th></tr></thead>
      <tbody>
        <tr v-for="row in reference.quick" :key="row[0]">
          <th scope="row">{{ row[0] }}</th><td><code>{{ row[1] }}</code></td><td>{{ row[2] }}</td>
        </tr>
      </tbody>
    </table>
    <table>
      <caption>常见错误与解决方法</caption>
      <thead><tr><th scope="col">现象</th><th scope="col">原因</th><th scope="col">处理方法</th></tr></thead>
      <tbody>
        <tr v-for="row in reference.troubleshooting" :key="row[0]">
          <th scope="row">{{ row[0] }}</th><td>{{ row[1] }}</td><td>{{ row[2] }}</td>
        </tr>
      </tbody>
    </table>
    <h3>处理边界</h3>
    <ul><li v-for="boundary in reference.boundaries" :key="boundary">{{ boundary }}</li></ul>
  </section>
</template>

<style scoped>
.tool-reference { margin-top: 32px; padding-top: 20px; border-top: 1px solid var(--color-border); min-width: 0; overflow-wrap: anywhere; }
.tool-reference:focus-visible { outline: 3px solid var(--color-focus); outline-offset: 3px; }
h2 { font-size: 1.25rem; }
h3, caption { font-size: 1rem; font-weight: 650; }
p, li { line-height: 1.65; }
table { width: 100%; table-layout: fixed; border-collapse: collapse; margin: 16px 0 24px; font-size: .875rem; line-height: 1.55; }
caption { text-align: left; margin-bottom: 8px; }
th, td { padding: 10px; border: 1px solid var(--color-border); text-align: left; vertical-align: top; }
thead th { background: var(--color-elevated); }
th:first-child { width: 24%; }
th:nth-child(2) { width: 34%; }
code { white-space: pre-wrap; overflow-wrap: anywhere; }
ul { padding-inline-start: 1.4em; }
li + li { margin-top: 8px; }
@media (max-width: 639px) { th, td { padding: 6px; } }
@media print { .tool-reference { display: none; } }
</style>
