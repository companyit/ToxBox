<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { englishPages } from '@/data/englishPages'
</script>
<template>
  <div class="page-content english-home">
    <header class="page-heading">
      <h1 tabindex="-1">{{ englishPages['en-home'].heading }}</h1>
      <p>Format JSON, convert CSV and keep important identifiers intact. Free, no sign-up, no data upload.</p>
    </header>
    <section aria-labelledby="english-tools">
      <h2 id="english-tools">Choose a tool</h2>
      <div class="english-cards">
        <RouterLink :to="{name:'en-json-formatter'}"><h3>JSON Formatter &amp; Validator</h3><p>Pretty-print, minify and check JSON while preserving large integer literals and decimal digits.</p><span>Open JSON formatter →</span></RouterLink>
        <RouterLink :to="{name:'en-csv-json'}"><h3>CSV ↔ JSON Converter</h3><p>Keep leading zeros, convert table records and flatten nested JSON into columns.</p><span>Open CSV converter →</span></RouterLink>
      </div>
    </section>
    <section class="english-privacy"><h2>Your input stays in your browser</h2><p>These tools process content locally. Copy or download your results before leaving. Website resources still load from the site; no account is needed.</p></section>
  </div>
</template>
<style scoped>
.english-home { display:grid; gap:24px; min-width:0; }
.english-cards { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,20rem),1fr)); gap:16px; margin-top:12px; }
.english-cards a { padding:20px; background:var(--color-surface); border:1px solid var(--color-border); border-radius:var(--ui-panel-radius); color:var(--color-text); text-decoration:none; overflow-wrap:anywhere; }
.english-cards a:hover { border-color:var(--color-accent); }
.english-cards span { display:inline-block; color:var(--color-accent); margin-top:12px; font-weight:650; }
.english-privacy { padding:20px; border:1px solid var(--color-border); border-radius:var(--ui-panel-radius); }
</style>
