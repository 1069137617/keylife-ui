<script setup lang="ts">
import { computed, ref, useId, useTemplateRef } from 'vue'
import { useElementWidth } from '@/composables/useElementWidth'
import {
  CHART_PADDING,
  TONE_COLOR,
  formatNumber,
  linePath,
  niceScale,
  pickLabelIndexes,
  type ChartPoint,
  type ChartTone,
} from './chart'

const props = withDefaults(
  defineProps<{
    data: ChartPoint[]
    height?: number
    tone?: ChartTone
    showArea?: boolean
    showDots?: boolean
    label?: string
    valueFormatter?: (value: number) => string
  }>(),
  {
    height: 240,
    tone: 'accent',
    showArea: true,
    showDots: true,
    label: '趋势图',
    valueFormatter: undefined,
  },
)

const root = useTemplateRef<HTMLDivElement>('root')
const width = useElementWidth(root, 640)
const gradientId = useId()
const hoverIndex = ref<number | null>(null)

const PAD = CHART_PADDING
const innerW = computed(() => Math.max(1, width.value - PAD.left - PAD.right))
const innerH = computed(() => Math.max(1, props.height - PAD.top - PAD.bottom))

const scale = computed(() => niceScale(Math.max(0, ...props.data.map((d) => d.value)), 4))
const format = computed(() => props.valueFormatter ?? formatNumber)
const color = computed(() => TONE_COLOR[props.tone])

const points = computed(() => {
  const count = props.data.length
  return props.data.map((item, index) => {
    const ratio = count <= 1 ? 0.5 : index / (count - 1)
    const x = PAD.left + innerW.value * ratio
    const y = PAD.top + innerH.value - (Math.max(0, item.value) / scale.value.max) * innerH.value
    return { ...item, x, y }
  })
})

const baseline = computed(() => PAD.top + innerH.value)
const path = computed(() => linePath(points.value))
const areaPath = computed(() => {
  if (!points.value.length) return ''
  const first = points.value[0]!
  const last = points.value[points.value.length - 1]!
  return `${path.value} L ${last.x} ${baseline.value} L ${first.x} ${baseline.value} Z`
})

const gridLines = computed(() =>
  scale.value.ticks.map((value) => ({
    value,
    y: PAD.top + innerH.value - (value / scale.value.max) * innerH.value,
  })),
)

const labelIndexes = computed(() => new Set(pickLabelIndexes(props.data.length, width.value < 420 ? 4 : 7)))
const dotIndexes = computed(() => new Set(pickLabelIndexes(props.data.length, props.data.length <= 14 ? 14 : 8)))

const hoverPoint = computed(() =>
  hoverIndex.value === null ? null : (points.value[hoverIndex.value] ?? null),
)

const ariaLabel = computed(() => {
  const values = props.data.map((d) => d.value)
  const max = Math.max(0, ...values)
  const min = values.length ? Math.min(...values) : 0
  return `${props.label}，共 ${props.data.length} 个数据点，最低 ${format.value(min)}，最高 ${format.value(max)}`
})

function onPointerMove(event: PointerEvent) {
  if (!points.value.length) return
  const rect = (event.currentTarget as SVGElement).getBoundingClientRect()
  const x = event.clientX - rect.left
  let nearest = 0
  let best = Number.POSITIVE_INFINITY
  points.value.forEach((point, index) => {
    const distance = Math.abs(point.x - x)
    if (distance < best) {
      best = distance
      nearest = index
    }
  })
  hoverIndex.value = nearest
}
</script>

<template>
  <div ref="root" class="k-line-chart">
    <svg
      v-if="data.length"
      class="k-line-chart__svg"
      :width="width"
      :height="height"
      role="img"
      :aria-label="ariaLabel"
      @pointermove="onPointerMove"
      @pointerleave="hoverIndex = null"
    >
      <defs>
        <linearGradient :id="gradientId" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" :stop-color="color" stop-opacity="0.22" />
          <stop offset="100%" :stop-color="color" stop-opacity="0" />
        </linearGradient>
      </defs>

      <!-- 网格与 Y 轴刻度 -->
      <g class="k-line-chart__grid">
        <template v-for="line in gridLines" :key="line.value">
          <line
            :x1="PAD.left"
            :x2="width - PAD.right"
            :y1="line.y"
            :y2="line.y"
            stroke="var(--kl-line-2)"
            stroke-width="0.5"
          />
          <text
            :x="PAD.left - 8"
            :y="line.y + 4"
            text-anchor="end"
            fill="var(--kl-fg-3)"
            font-size="11"
          >
            {{ format(line.value) }}
          </text>
        </template>
      </g>

      <!-- X 轴标签 -->
      <g class="k-line-chart__x">
        <template v-for="(point, index) in points" :key="`${point.label}-${index}`">
          <text
            v-if="labelIndexes.has(index)"
            :x="point.x"
            :y="height - 8"
            :text-anchor="index === 0 ? 'start' : index === points.length - 1 ? 'end' : 'middle'"
            fill="var(--kl-fg-3)"
            font-size="11"
          >
            {{ point.label }}
          </text>
        </template>
      </g>

      <!-- 面积与折线 -->
      <path v-if="showArea" :d="areaPath" :fill="`url(#${gradientId})`" />
      <path
        :d="path"
        fill="none"
        :stroke="color"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      />

      <!-- 数据点 -->
      <template v-if="showDots">
        <circle
          v-for="(point, index) in points"
          v-show="dotIndexes.has(index)"
          :key="`dot-${index}`"
          :cx="point.x"
          :cy="point.y"
          r="3"
          fill="var(--kl-bg-app)"
          :stroke="color"
          stroke-width="1.5"
        />
      </template>

      <!-- 悬停指示 -->
      <template v-if="hoverPoint">
        <line
          :x1="hoverPoint.x"
          :x2="hoverPoint.x"
          :y1="PAD.top"
          :y2="baseline"
          stroke="var(--kl-line-3)"
          stroke-width="1"
          stroke-dasharray="3 3"
        />
        <circle
          :cx="hoverPoint.x"
          :cy="hoverPoint.y"
          r="5"
          fill="var(--kl-bg-app)"
          :stroke="color"
          stroke-width="2.5"
        />
      </template>
    </svg>

    <p v-else class="k-chart-empty" role="status">还没有数据</p>

    <div
      v-if="hoverPoint"
      class="k-chart-tip k-line-chart__tip"
      role="status"
      :style="{ left: `${hoverPoint.x}px`, top: `${hoverPoint.y}px` }"
    >
      <span class="k-chart-tip__label">{{ hoverPoint.label }}</span>
      <strong class="k-chart-tip__value">{{ format(hoverPoint.value) }}</strong>
    </div>
  </div>
</template>

<style scoped>
.k-line-chart {
  position: relative;
  width: 100%;
  min-width: 0;
}

.k-line-chart__svg {
  display: block;
  overflow: visible;
  touch-action: pan-y;
}

.k-chart-tip {
  position: absolute;
  z-index: 2;
  display: flex;
  flex-direction: column;
  gap: 1px;
  padding: 6px 10px;
  border-radius: var(--kl-radius-sm);
  background: var(--kl-tooltip-bg);
  color: var(--kl-tooltip-fg);
  box-shadow: var(--kl-elev-low);
  pointer-events: none;
  white-space: nowrap;
  transform: translate(-50%, calc(-100% - 12px));
}

.k-chart-tip__label {
  font: var(--kl-type-11);
  opacity: 0.72;
}

.k-chart-tip__value {
  font: var(--kl-type-13-strong);
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

.k-chart-empty {
  display: grid;
  place-items: center;
  margin: 0;
  height: 120px;
  font: var(--kl-type-13);
  color: var(--kl-fg-3);
}
</style>
