<script setup lang="ts">
import { KSparkline } from '@/components/charts'

const items = [
  { label: '本周专注', value: '12.4 小时', tone: 'accent', data: [42, 50, 46, 58, 54, 70, 66] },
  { label: '完成任务', value: '128 项', tone: 'ok', data: [60, 72, 68, 84, 92, 108, 128] },
  { label: '连续打卡', value: '21 天', tone: 'warn', data: [9, 11, 12, 15, 16, 18, 21] },
] as const
</script>

<template>
  <div class="spark-grid">
    <article v-for="item in items" :key="item.label" class="spark-card">
      <span class="spark-card__label">{{ item.label }}</span>
      <strong class="spark-card__value">{{ item.value }}</strong>
      <KSparkline :data="[...item.data]" :tone="item.tone" :height="40" :label="`${item.label}趋势`" />
    </article>
  </div>
</template>

<style scoped>
.spark-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}

.spark-card {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 14px 16px 10px;
  border-radius: var(--kl-radius-xl);
  background: var(--kl-bg-card);
  border: var(--kl-hairline) solid var(--kl-line-2);
}

.spark-card__label {
  font: var(--kl-type-13);
  color: var(--kl-fg-2);
}

.spark-card__value {
  font: var(--kl-type-20);
  font-weight: 600;
  color: var(--kl-fg-1);
  font-variant-numeric: tabular-nums;
}

@media (max-width: 640px) {
  .spark-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
