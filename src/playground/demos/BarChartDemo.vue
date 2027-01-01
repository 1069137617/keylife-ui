<script setup lang="ts">
import { KBarChart, type ChartPoint } from '@/components/charts'

const data: ChartPoint[] = [
  { label: '设计', value: 32 },
  { label: '开发', value: 48 },
  { label: '测试', value: 26 },
  { label: '文档', value: 18 },
  { label: '复盘', value: 12 },
  { label: '发布', value: 9 },
]
</script>

<template>
  <div class="demo-stack">
    <p class="demo-note">悬停柱体查看具体数值，其余柱体会自动淡化。</p>
    <KBarChart :data="data" :height="240" tone="accent" label="各阶段任务完成数" />
  </div>
</template>
