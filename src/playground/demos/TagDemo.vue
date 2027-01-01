<script setup lang="ts">
import { KTag } from '@/components/base'

const tags = [
  { label: '默认', tone: 'neutral' },
  { label: '进行中', tone: 'accent' },
  { label: '已完成', tone: 'success' },
  { label: '待确认', tone: 'warn' },
  { label: '失败', tone: 'danger' },
  { label: '已归档', tone: 'done' },
] as const
</script>

<template>
  <div class="demo-stack">
    <div class="demo-row">
      <KTag v-for="tag in tags" :key="tag.label" :tone="tag.tone">{{ tag.label }}</KTag>
    </div>
    <div class="demo-row">
      <KTag v-for="tag in tags" :key="`md-${tag.label}`" :tone="tag.tone" size="md">{{ tag.label }}</KTag>
    </div>
  </div>
</template>
