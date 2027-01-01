<script setup lang="ts">
import { getToolPreset, type PresetPageName } from '@/data/toolPresets'
import { reference } from '@/data/toolReferences/jsonFormatter'
import ToolPageLayout from '@/components/layout/ToolPageLayout.vue'
import JsonFormatterView from '@/views/JsonFormatterView.vue'
const props = defineProps<{ presetName?: PresetPageName }>()
const preset = getToolPreset(props.presetName)
</script>
<template><ToolPageLayout page-name="json-formatter" :preset-name="presetName" :reference="preset ? undefined : reference"><JsonFormatterView :exact-preset="Boolean(preset)" :example-text="preset?.sample" /></ToolPageLayout></template>
