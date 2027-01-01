<script setup lang="ts">
import { computed, ref } from 'vue'
import { KSegment } from '@/components/base'
import { KLineChart, type ChartPoint } from '@/components/charts'

const range = ref('7d')
const options = [
  { label: '近 7 天', value: '7d' },
  { label: '近 30 天', value: '30d' },
]

const week: ChartPoint[] = [
  { label: '周一', value: 48 },
  { label: '周二', value: 62 },
  { label: '周三', value: 55 },
  { label: '周四', value: 78 },
  { label: '周五', value: 70 },
  { label: '周六', value: 92 },
  { label: '周日', value: 84 },
]

const month: ChartPoint[] = [
  { label: '9/1', value: 30 },
  { label: '9/2', value: 44 },
  { label: '9/3', value: 38 },
  { label: '9/4', value: 52 },
  { label: '9/5', value: 61 },
  { label: '9/6', value: 57 },
  { label: '9/7', value: 72 },
  { label: '9/8', value: 66 },
  { label: '9/9', value: 80 },
  { label: '9/10', value: 76 },
  { label: '9/11', value: 88 },
  { label: '9/12', value: 94 },
]

const points = computed(() => (range.value === '7d' ? week : month))
</script>

<template>
  <div class="demo-stack">
    <div class="demo-row">
      <KSegment v-model="range" :options="options" size="sm" aria-label="时间范围" />
      <span class="demo-note">悬停查看每日数值</span>
    </div>
    <KLineChart
      :data="points"
      :height="240"
      tone="accent"
      label="专注时长趋势（分钟）"
      :value-formatter="(value) => `${value} 分钟`"
    />
  </div>
</template>
