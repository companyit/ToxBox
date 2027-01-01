<script setup lang="ts">
import { computed, inject } from 'vue'
import { routeLocationKey } from 'vue-router'
import type { PageName } from '@/data/pages'
import { permitsAdSlot } from '@/utils/adSlot'
import { adSlotEnvironmentKey } from './adSlotEnvironment'

const props = defineProps<{ pageName: PageName }>()
const route = inject(routeLocationKey, null)
const environment = inject(adSlotEnvironmentKey, { mode: 'preview' })
const permitted = computed(() => permitsAdSlot(props.pageName, route?.name, route?.fullPath, environment))
</script>

<template>
  <aside v-if="permitted" class="ad-slot" data-ad-slot="inline" aria-label="广告">
    <span class="ad-slot-label">广告</span>
    <div class="ad-slot-content"><slot /></div>
  </aside>
</template>

<style scoped>
.ad-slot {
  box-sizing: border-box;
  display: grid;
  grid-template-rows: auto minmax(0, 1fr);
  block-size: 100px;
  min-block-size: 100px;
  min-inline-size: 0;
  max-inline-size: 100%;
  margin-block: 32px;
  padding: 8px;
  overflow: hidden;
  border: 1px solid var(--color-border);
  border-radius: var(--ui-panel-radius);
  background: var(--color-field);
}
.ad-slot-label { color: var(--color-muted); font-size: var(--type-small); line-height: 1.3; }
.ad-slot-content { min-block-size: 0; min-inline-size: 0; overflow: hidden; }
@media (min-width: 768px) {
  .ad-slot { block-size: 120px; min-block-size: 120px; }
}
@media print { .ad-slot { display: none; } }
</style>
