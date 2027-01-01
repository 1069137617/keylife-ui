<script setup lang="ts">
import { computed, ref } from 'vue'
import { TONE_COLOR, formatNumber, type ChartPoint, type ChartTone } from './chart'

const props = withDefaults(
  defineProps<{
    data: ChartPoint[]
    size?: number
    thickness?: number
    label?: string
    centerLabel?: string
    valueFormatter?: (value: number) => string
  }>(),
  {
    size: 168,
    thickness: 18,
    label: '环形占比图',
    centerLabel: '总计',
    valueFormatter: undefined,
  },
)

const FALLBACK_TONES: ChartTone[] = ['accent', 'done', 'ok', 'warn', 'danger', 'neutral']
const hoverIndex = ref<number | null>(null)

const format = computed(() => props.valueFormatter ?? formatNumber)
const radius = computed(() => (props.size - props.thickness) / 2)
const circumference = computed(() => 2 * Math.PI * radius.value)
const total = computed(() => props.data.reduce((sum, item) => sum + Math.max(0, item.value), 0))

const segments = computed(() => {
  const c = circumference.value
  const gap = props.data.length > 1 ? 2 : 0
  let offset = 0
  return props.data.map((item, index) => {
    const value = Math.max(0, item.value)
    const fraction = total.value > 0 ? value / total.value : 0
    const length = fraction * c
    const segment = {
      label: item.label,
      value,
      percent: fraction * 100,
      color: TONE_COLOR[item.tone ?? FALLBACK_TONES[index % FALLBACK_TONES.length]!],
      dash: `${Math.max(length - gap, 0.01)} ${Math.max(c - length + gap, 0.01)}`,
      offset: -offset,
      index,
    }
    offset += length
    return segment
  })
})

const ariaLabel = computed(
  () =>
    `${props.label}，共 ${props.data.length} 项，${props.data
      .map((item) => `${item.label} ${Math.round((Math.max(0, item.value) / (total.value || 1)) * 100)}%`)
      .join('，')}`,
)

function percentText(value: number) {
  return `${Math.round(value)}%`
}
</script>

<template>
  <div class="k-donut-chart">
    <div class="k-donut-chart__ring" :style="{ width: `${size}px`, height: `${size}px` }">
      <svg
        v-if="total > 0"
        :width="size"
        :height="size"
        :viewBox="`0 0 ${size} ${size}`"
        role="img"
        :aria-label="ariaLabel"
      >
        <circle
          :cx="size / 2"
          :cy="size / 2"
          :r="radius"
          fill="none"
          stroke="var(--kl-line-1)"
          :stroke-width="thickness"
        />
        <circle
          v-for="segment in segments"
          :key="segment.label"
          class="k-donut-chart__segment"
          :class="{ 'is-active': hoverIndex === segment.index }"
          :cx="size / 2"
          :cy="size / 2"
          :r="radius"
          fill="none"
          :stroke="segment.color"
          :stroke-width="hoverIndex === segment.index ? thickness + 4 : thickness"
          :stroke-dasharray="segment.dash"
          :stroke-dashoffset="segment.offset"
          :transform="`rotate(-90 ${size / 2} ${size / 2})`"
          :opacity="hoverIndex !== null && hoverIndex !== segment.index ? 0.35 : 1"
          @pointerenter="hoverIndex = segment.index"
          @pointerleave="hoverIndex = null"
        />
      </svg>
      <div v-else class="k-donut-chart__empty" role="status">还没有数据</div>

      <div class="k-donut-chart__center" aria-hidden="true">
        <strong class="k-donut-chart__total">{{ format(total) }}</strong>
        <span class="k-donut-chart__caption">{{ centerLabel }}</span>
      </div>
    </div>

    <ul class="k-donut-chart__legend" :aria-label="`${label}图例`">
      <li
        v-for="segment in segments"
        :key="segment.label"
        class="k-donut-chart__legend-item"
        :class="{ 'is-active': hoverIndex === segment.index }"
        @pointerenter="hoverIndex = segment.index"
        @pointerleave="hoverIndex = null"
      >
        <span class="k-donut-chart__dot" :style="{ background: segment.color }" />
        <span class="k-donut-chart__name">{{ segment.label }}</span>
        <span class="k-donut-chart__value">{{ format(segment.value) }}</span>
        <span class="k-donut-chart__percent">{{ percentText(segment.percent) }}</span>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.k-donut-chart {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 24px;
  min-width: 0;
}

.k-donut-chart__ring {
  position: relative;
  flex: none;
  max-width: 100%;
}

.k-donut-chart__ring svg {
  display: block;
  overflow: visible;
}

.k-donut-chart__segment {
  cursor: default;
  transition:
    stroke-width var(--kl-dur-fast) ease,
    opacity var(--kl-dur-fast) ease;
}

.k-donut-chart__center {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  pointer-events: none;
}

.k-donut-chart__total {
  font: var(--kl-type-20);
  font-weight: 600;
  color: var(--kl-fg-1);
  font-variant-numeric: tabular-nums;
}

.k-donut-chart__caption {
  font: var(--kl-type-12);
  color: var(--kl-fg-3);
}

.k-donut-chart__empty {
  display: grid;
  place-items: center;
  width: 100%;
  height: 100%;
  border-radius: 50%;
  corner-shape: round;
  background: var(--kl-bg-hover);
  font: var(--kl-type-13);
  color: var(--kl-fg-3);
}

.k-donut-chart__legend {
  flex: 1;
  min-width: 180px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.k-donut-chart__legend-item {
  display: grid;
  grid-template-columns: 8px minmax(0, 1fr) auto 44px;
  align-items: center;
  gap: 8px;
  padding: 6px 8px;
  border-radius: var(--kl-radius-sm);
  font: var(--kl-type-13);
  transition: background-color var(--kl-dur-fast) ease;
}

.k-donut-chart__legend-item.is-active {
  background: var(--kl-bg-hover);
}

.k-donut-chart__dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  corner-shape: round;
}

.k-donut-chart__name {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--kl-fg-1);
}

.k-donut-chart__value {
  color: var(--kl-fg-2);
  font-variant-numeric: tabular-nums;
}

.k-donut-chart__percent {
  text-align: right;
  color: var(--kl-fg-3);
  font-variant-numeric: tabular-nums;
}

@media (prefers-reduced-motion: reduce) {
  .k-donut-chart__segment,
  .k-donut-chart__legend-item {
    transition: none;
  }
}
</style>
