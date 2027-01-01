<script setup lang="ts">
import { computed, useId } from 'vue'
import { TONE_COLOR, formatNumber, linePath, type ChartTone } from './chart'

const props = withDefaults(
  defineProps<{
    data: number[]
    height?: number
    tone?: ChartTone
    filled?: boolean
    label?: string
  }>(),
  {
    height: 36,
    tone: 'accent',
    filled: true,
    label: '趋势',
  },
)

const VIEW_W = 120
const VIEW_H = 36
const PAD = 3

const gradientId = useId()
const color = computed(() => TONE_COLOR[props.tone])

const points = computed(() => {
  const count = props.data.length
  if (!count) return []
  const min = Math.min(...props.data)
  const max = Math.max(...props.data)
  const span = max - min
  return props.data.map((value, index) => ({
    x: PAD + (count === 1 ? (VIEW_W - PAD * 2) / 2 : ((VIEW_W - PAD * 2) * index) / (count - 1)),
    y: span === 0 ? VIEW_H / 2 : PAD + (1 - (value - min) / span) * (VIEW_H - PAD * 2),
  }))
})

const path = computed(() => linePath(points.value))
const areaPath = computed(() => {
  if (!points.value.length) return ''
  const first = points.value[0]!
  const last = points.value[points.value.length - 1]!
  return `${path.value} L ${last.x} ${VIEW_H} L ${first.x} ${VIEW_H} Z`
})

const ariaLabel = computed(() => {
  if (!props.data.length) return `${props.label}，还没有数据`
  return `${props.label}，共 ${props.data.length} 个数据点，最低 ${formatNumber(Math.min(...props.data))}，最高 ${formatNumber(Math.max(...props.data))}`
})
</script>

<template>
  <div class="k-sparkline" :style="{ height: `${height}px` }">
    <svg
      v-if="data.length"
      class="k-sparkline__svg"
      :viewBox="`0 0 ${VIEW_W} ${VIEW_H}`"
      preserveAspectRatio="none"
      role="img"
      :aria-label="ariaLabel"
    >
      <defs>
        <linearGradient :id="gradientId" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" :stop-color="color" stop-opacity="0.2" />
          <stop offset="100%" :stop-color="color" stop-opacity="0" />
        </linearGradient>
      </defs>
      <path v-if="filled" :d="areaPath" :fill="`url(#${gradientId})`" />
      <path
        :d="path"
        fill="none"
        :stroke="color"
        stroke-width="1.75"
        stroke-linecap="round"
        stroke-linejoin="round"
        vector-effect="non-scaling-stroke"
      />
    </svg>
    <span v-else class="k-sparkline__empty" role="status">还没有数据</span>
  </div>
</template>

<style scoped>
.k-sparkline {
  width: 100%;
  min-width: 0;
}

.k-sparkline__svg {
  display: block;
  width: 100%;
  height: 100%;
  overflow: visible;
}

.k-sparkline__empty {
  display: block;
  font: var(--kl-type-12);
  color: var(--kl-fg-3);
  line-height: 36px;
}
</style>
