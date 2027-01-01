<script setup lang="ts">
import { reference } from '@/data/toolReferences/urlEncoder'
import ToolPageLayout from '@/components/layout/ToolPageLayout.vue'
import UrlEncoderView from '@/views/UrlEncoderView.vue'
</script>
<template><ToolPageLayout page-name="url-encoder" :reference="reference"><UrlEncoderView /></ToolPageLayout></template>
