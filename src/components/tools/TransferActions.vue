<script setup lang="ts">
import { computed, inject, ref } from 'vue'
import { routerKey } from 'vue-router'
import { isEnglishPage } from '@/data/englishPages'
import type { TransferRouteName } from '@/utils/toolTransfer'
import { getPage } from '@/data/pages'
import { clearToolTransfer, stageToolTransfer, transferTargets, type TransferData } from '@/utils/toolTransfer'
const props = defineProps<{ source: TransferRouteName; data: TransferData }>()
const english = computed(() => isEnglishPage(props.source))
const router = inject(routerKey, null)
const busy = ref(false), status = ref('')
const targets = computed(() => (transferTargets[props.source] ?? []).filter(name => name !== props.source && (name === 'pdf-merge' ? props.data.kind === 'files' : props.data.kind !== 'files')))
const labels: Partial<Record<TransferRouteName, string>> = {'pdf-organizer':'继续整理','pdf-compress':'继续压缩','pdf-split':'继续拆分','pdf-merge':'合并这些文件'}
async function transfer(target: TransferRouteName) {
  if (!router || busy.value || router.currentRoute.value.name !== props.source) return
  let id: number | undefined
  busy.value = true; status.value = ''
  try {
    id = stageToolTransfer(props.source, target, props.data)
    const result = await router.push({ name: target })
    if (result) { clearToolTransfer(id); status.value = english.value ? 'Navigation failed. Your result is still available.' : '切换失败，当前结果仍可使用。' }
  } catch (error) {
    if (id !== undefined) clearToolTransfer(id)
    status.value = english.value ? 'Unable to continue. Check the result size and try again.' : error instanceof Error ? error.message : '无法继续处理，请重试。'
  } finally { busy.value = false }
}
</script>
<template>
  <section v-if="router && targets.length" class="file-continuation" :aria-label="english ? 'Continue with another tool' : '跨工具继续处理'">
    <h2>{{ english ? 'Continue processing' : '继续处理' }}</h2>
    <p>{{ english ? 'Pass this result to the selected tool. Review it before running the next step.' : '点击后将当前结果传入目标工具，请在目标页核对后操作。' }}</p>
    <div class="actions">
      <button v-for="target in targets" :key="target" type="button" :disabled="busy" @click="transfer(target)">{{ english ? 'Continue with ' + getPage(target).heading : labels[target] ?? '继续用' + getPage(target).heading }}</button>
    </div>
    <p class="continuation-status" aria-live="polite">{{ status }}</p>
  </section>
</template>
