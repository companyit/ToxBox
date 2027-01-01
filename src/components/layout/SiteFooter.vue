<script setup lang="ts">
import { computed } from 'vue'
import { isEnglishPage, languagePair } from '@/data/englishPages'
import { RouterLink, useRoute } from 'vue-router'
import BrandMark from '@/components/brand/BrandMark.vue'
import { site } from '@/data/site'
const route = useRoute()
const english = computed(() => isEnglishPage(route.name))
const pair = computed(() => languagePair(route.name))
</script>
<template>
  <footer class="site-footer">
    <div class="container footer-content">
      <div class="footer-identity"><span class="footer-brand"><span class="footer-mark"><BrandMark /></span><span>{{ english ? site.englishName : site.name }}<small v-if="!english">{{ site.englishName }}</small></span></span>
      <p>{{ english ? 'Free browser-based tools for everyday work.' : '为日常办公与开发，准备顺手的小工具。' }}</p></div>
      <nav v-if="english" aria-label="Footer navigation"><RouterLink :to="{ name: 'about' }">About (Chinese)</RouterLink><RouterLink :to="{ name: 'contact' }">Contact (Chinese)</RouterLink><RouterLink :to="{ name: 'privacy' }">Privacy (Chinese)</RouterLink><RouterLink :to="{ name: 'terms' }">Terms (Chinese)</RouterLink></nav>
      <nav v-else aria-label="页脚导航"><RouterLink :to="{ name: 'about' }">关于我们</RouterLink> <RouterLink :to="{ name: 'contact' }">联系我们</RouterLink> <RouterLink :to="{ name: 'privacy' }">隐私政策</RouterLink> <RouterLink :to="{ name: 'terms' }">服务条款</RouterLink> <RouterLink :to="{name:pair?.english ?? 'en-home'}" lang="en" hreflang="en">English</RouterLink></nav>
    </div>
  </footer>
</template>

<style scoped>
.footer-content { display: flex; flex-wrap: wrap; justify-content: space-between; gap: var(--space-3); padding-block: var(--space-6); color: var(--color-muted); font-size: 0.875rem; }
.footer-mark { background: var(--brand-blue); padding: 4px; border-radius: var(--radius-small); width: 32px; height: 32px; flex-shrink: 0; }
.footer-brand small { display: block; font-size: .6875rem; color: var(--color-muted); }
.footer-brand { display: flex; align-items: center; gap: 8px; line-height: 1.4; color: var(--color-text); font-weight: 700; }
nav { display: flex; flex-wrap: wrap; gap: 16px; }
nav a { display: inline-flex; align-items: center; min-height: 44px; }
.footer-identity { min-width: 0; }
.footer-content { min-height: 124px; align-items: center; padding-block: 24px; gap: 16px; }
.footer-identity p { margin-top: 8px; }
nav a { color: var(--color-muted); font-weight: 550; }
nav a:hover { color: var(--color-accent); }
@media (max-width: 480px) {
  nav { width: 100%; justify-content: space-between; gap: 4px; }
}
</style>
