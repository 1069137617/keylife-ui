<script setup lang="ts">
import { ref } from 'vue'
import { KSegment, type KSegmentOption } from '@/components/base'

const size = ref('md')
const density = ref('cozy')

const sizeOptions: KSegmentOption[] = [
  { label: '紧凑', value: 'sm' },
  { label: '标准', value: 'md' },
  { label: '宽松', value: 'lg' },
]

const densityOptions: KSegmentOption[] = [
  { label: '舒适', value: 'cozy' },
  { label: '紧凑', value: 'compact' },
  { label: '宽松', value: 'relaxed' },
]
</script>

<template>
  <div class="demo-stack">
    <div class="demo-row">
      <KSegment v-model="size" :options="sizeOptions" aria-label="控件尺寸" />
      <KSegment v-model="density" :options="densityOptions" size="sm" aria-label="列表密度" />
    </div>
    <p class="demo-note">当前选择：{{ size }} · {{ density }}</p>
  </div>
</template>
