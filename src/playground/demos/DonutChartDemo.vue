<script setup lang="ts">
import { KDonutChart, type ChartPoint } from '@/components/charts'

const data: ChartPoint[] = [
  { label: '已完成', value: 68, tone: 'ok' },
  { label: '进行中', value: 32, tone: 'accent' },
  { label: '待开始', value: 20, tone: 'neutral' },
  { label: '已阻塞', value: 8, tone: 'warn' },
]
</script>

<template>
  <div class="demo-stack">
    <p class="demo-note">悬停扇区或图例可高亮对应分类。</p>
    <KDonutChart :data="data" :size="172" :thickness="18" center-label="项任务" label="任务状态分布" />
  </div>
</template>
