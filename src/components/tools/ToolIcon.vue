<script lang="ts">
import type { ToolPageName } from '@/data/pages'


// One immutable drawing per tool, shared by the directory and its workspace.
const icons = {
  'image-convert': ['teal','M13 20H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v5M2 16l6-6 5 5M15 8h.1M16 17h6m-3-3 3 3-3 3'],
  'pdf-merge': ['coral','M8 4h8l5 5v12H8zM16 4v5h5M4 17H2V2h10M11 15h7m-3.5-3.5v7'],
  'pdf-split': ['violet','M4 3l16 18M4 21 20 3M9 7a3 3 0 1 1-6 0 3 3 0 1 1 6 0M9 17a3 3 0 1 1-6 0 3 3 0 1 1 6 0'],
  'images-to-pdf': ['blue','M5 2h10l5 5v15H5zM14 2v6h6M8 18l4-5 5 5M9 10h.1'],
  'image-crop': ['teal','M6 2v16h16M2 6h16v16M11 13 21 3m-6 0h6v6'],
  'pdf-organizer': ['coral','M3 3h7v8H3zM14 3h7v8h-7zM3 15h7v6H3zM14 18h7m-3-3 3 3-3 3'],
  'text-statistics': ['blue','M4 20V9h4v11zM10 20V4h4v16zM16 20v-7h4v7z'],
  'text-cleanup': ['violet','M4 5h9M4 10h7M4 15h4m6-3 5-5 3 3-5 5m-3-3 3 3-3 6H6l8-9M18 2v3m-2-1.5h4'],
  'text-diff': ['teal','M3 6h11m-3-3 3 3-3 3M21 18H10l3-3m-3 3 3 3M3 13h4M17 11h4'],
  'file-diff': ['violet','M3 3h7v15H3zM14 6h7v15h-7zM5 8h3M16 12h3m-1.5-1.5v3'],
  'record-diff': ['blue','M3 4h18v16H3zM3 10h18M9 4v16m3-5 2 2 4-4'],
  'file-translation': ['blue','M3 5h10M8 3v2M5 5c0 5 3 8 7 10M11 5c0 5-3 8-7 10M13 20l4-9 4 9m-6-3h4'],
  'image-ocr': ['teal','M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6M7 15l3-7 3 7m-5-2h4M15 8h3M16.5 8v7'],
  'pdf-compress': ['coral','M5 3h10l4 4v14H5zM15 3v5h4M8 12h8M8 16h8M12 10v8'],
  'excel-csv': ['teal','M4 3h11l5 5v13H4zM15 3v5h5M7 11h10M7 15h10M7 18h10M12 11v7'],
  'csv-viewer': ['teal','M3 4h18v16H3zM3 9h18M3 14h18M10 4v16M15 4v16'],
  'csv-json': ['teal','M11 4H2v16h9M2 9h9M2 14h9M7 4v16M17 5c-4 0 0 7-4 7 4 0 0 7 4 7M20 5c4 0 0 7 3 7-3 0 1 7-3 7'],
  'markdown-table': ['blue','M2 5h20v14H2zM5 15V9l3 4 3-4v6M17 9v6l-2-2m2 2 2-2'],
  'date-calculator': ['coral','M3 5h18v16H3zM7 3v4m10-4v4M3 10h18M9 15h6m-3-3v6'],
  'text-workbench': ['violet','M3 5h5m4 0h9M3 12h12m4 0h2M3 19h2m4 0h12M8 3h4v4H8zM15 10h4v4h-4zM5 17h4v4H5z'],
  'word-to-pdf': ['blue','M5 2h10l5 5v15H5zM14 2v6h6M8 11l2 6 2-4 2 4 2-6'],
  'json-formatter': ['blue','M9 3C3 3 9 12 3 12c6 0 0 9 6 9M15 3c6 0 0 9 6 9-6 0 0 9-6 9'],
  timestamp: ['violet','M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2'],
  base64: ['teal','M8 6l-6 6 6 6M16 6l6 6-6 6M14 4l-4 16'],
  'url-encoder': ['blue','M10 14l4-4M8 11l-3 3a4 4 0 0 0 6 6l3-3M10 7l3-3a4 4 0 0 1 6 6l-3 3'],
  totp: ['teal','M12 3l8 3v6c0 5-8 9-8 9S4 17 4 12V6zM8 12l3 3 5-6'],
  uuid: ['violet','M10 3 6 21M18 3l-4 18M4 8h17M3 16h17'],
  'json-yaml': ['coral','M3 7h17l-4-4m4 4-4 4M21 17H4l4-4m-4 4 4 4'],
  'json-diff': ['violet','M5 3v13l5 5M19 21V8l-5-5M2 6l3-3 3 3m8 12 3 3 3-3'],
  'json-redact': ['teal','M4 10h16v11H4zM7 10V7a5 5 0 0 1 10 0v3M12 14v3'],
  'url-query': ['blue','M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0M15 15l6 6M7 8h6m-6 4h3'],
  'regex-tester': ['coral','M5 17h.1M14 3v14M8 6l12 8M8 14l12-8'],
  'cron-preview': ['teal','M21 12a9 9 0 1 1-3-7l3 3M21 3v5h-5M12 7v5l-3 3'],
  ndjson: ['blue','M4 5h2m4 0h10M4 12h2m4 0h10M4 19h2m4 0h10'],
  'ipv4-subnet': ['violet','M9 3h6v6H9zM3 16h6v5H3zM15 16h6v5h-6zM12 9v4M6 16v-3h12v3'],
} as const satisfies Record<ToolPageName, readonly [string, string]>
</script>
<script setup lang="ts">
defineProps<{ name: ToolPageName }>()
</script>
<template>
  <span class="tool-icon" :class="icons[name][0]" aria-hidden="true">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" focusable="false"><path :d="icons[name][1]"/></svg>
  </span>
</template>
<style scoped>
.tool-icon { display: inline-grid; place-items: center; flex: none; width: 42px; height: 42px; border-radius: 12px; color: var(--color-accent); background: color-mix(in srgb, currentColor 10%, var(--color-surface)); }
.teal { color: var(--color-secondary); }
.coral { color: var(--color-coral); }
.violet { color: var(--color-violet); }
svg { width: 56%; height: 56%; }
</style>
