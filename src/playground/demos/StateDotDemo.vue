<script setup lang="ts">
import { KStateDot } from '@/components/base'

const dots = [
  { state: 'idle', label: '空闲' },
  { state: 'running', label: '进行中' },
  { state: 'done', label: '已完成' },
  { state: 'error', label: '错误' },
] as const
</script>

<template>
  <div class="demo-stack">
    <div class="demo-row">
      <span v-for="dot in dots" :key="dot.state" class="dot-cell">
        <KStateDot :state="dot.state" /> {{ dot.label }}
      </span>
    </div>
    <div class="demo-row">
      <span class="dot-cell"><KStateDot state="idle" step /> 待办</span>
      <span class="dot-cell"><KStateDot state="running" step /> 步骤进行中</span>
      <span class="dot-cell"><KStateDot state="done" step /> 步骤完成</span>
      <span class="dot-cell"><KStateDot state="error" step /> 步骤失败</span>
    </div>
  </div>
</template>

<style scoped>
.dot-cell {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: var(--kl-radius-sm);
  background: var(--kl-bg-hover);
  font: var(--kl-type-13);
  color: var(--kl-fg-2);
}
</style>
