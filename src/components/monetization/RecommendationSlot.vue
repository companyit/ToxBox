<script setup lang="ts">
import { computed, inject } from 'vue'
import { routeLocationKey } from 'vue-router'
import { adSlotEnvironmentKey } from './adSlotEnvironment'
import { approvedRecommendation } from '@/utils/recommendation'
const route = inject(routeLocationKey, null)
const environment = inject(adSlotEnvironmentKey, { mode:'preview' })
const offer = computed(() => approvedRecommendation(route?.name, route?.fullPath, environment))
</script>

<template>
  <section v-if="offer" class="recommendation-slot" data-recommendation-slot="about" aria-labelledby="recommendation-heading">
    <h2 id="recommendation-heading">推荐 · 含联盟链接</h2>
    <p class="recommendation-disclosure">如果你通过下方链接购买或订阅，本站可能获得佣金。请根据实际需求自行选择。</p>
    <h3>{{ offer.title }}</h3>
    <p>{{ offer.summary }}</p>
    <a :href="offer.href" target="_blank" rel="sponsored noopener noreferrer" referrerpolicy="no-referrer">查看 {{ offer.title }}（新窗口）</a>
  </section>
</template>

<style scoped>
.recommendation-slot { margin-block:24px; padding:clamp(12px,2vw,20px); border:1px solid var(--color-border); border-radius:var(--ui-panel-radius); background:var(--color-surface); overflow-wrap:anywhere; }
.recommendation-slot h2 { margin-top:0; }
.recommendation-disclosure { color:var(--color-muted); font-size:var(--type-label); }
.recommendation-slot a { display:inline-flex; align-items:center; min-height:44px; }
</style>
