<script setup lang="ts">
import { computed, ref, useTemplateRef } from 'vue'
import { useElementWidth } from '@/composables/useElementWidth'
import {
  CHART_PADDING,
  TONE_COLOR,
  formatNumber,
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
    label?: string
    valueFormatter?: (value: number) => string
  }>(),
  {
    height: 240,
    tone: 'accent',
    label: '柱状图',
    valueFormatter: undefined,
  },
)

const root = useTemplateRef<HTMLDivElement>('root')
const width = useElementWidth(root, 640)
const hoverIndex = ref<number | null>(null)

const PAD = CHART_PADDING
const innerW = computed(() => Math.max(1, width.value - PAD.left - PAD.right))
const innerH = computed(() => Math.max(1, props.height - PAD.top - PAD.bottom))
const scale = computed(() => niceScale(Math.max(0, ...props.data.map((d) => d.value)), 4))
const format = computed(() => props.valueFormatter ?? formatNumber)
const baseline = computed(() => PAD.top + innerH.value)

const bars = computed(() => {
  const count = props.data.length
  if (!count) return []
  const band = innerW.value / count
  const barW = Math.min(28, Math.max(8, band * 0.56))
  return props.data.map((item, index) => {
    const value = Math.max(0, item.value)
    const h = (value / scale.value.max) * innerH.value
    return {
      ...item,
      x: PAD.left + band * index + (band - barW) / 2,
      y: baseline.value - h,
      w: barW,
      h,
      center: PAD.left + band * index + band / 2,
      bandX: PAD.left + band * index,
      bandW: band,
      color: TONE_COLOR[item.tone ?? props.tone],
    }
  })
})

const gridLines = computed(() =>
  scale.value.ticks.map((value) => ({
    value,
    y: PAD.top + innerH.value - (value / scale.value.max) * innerH.value,
  })),
)

const labelIndexes = computed(() => new Set(pickLabelIndexes(props.data.length, width.value < 420 ? 4 : 8)))
const hoverBar = computed(() => (hoverIndex.value === null ? null : (bars.value[hoverIndex.value] ?? null)))

const ariaLabel = computed(() => {
  const values = props.data.map((d) => d.value)
  const max = Math.max(0, ...values)
  return `${props.label}，共 ${props.data.length} 个分类，最高 ${format.value(max)}`
})
</script>

<template>
  <div ref="root" class="k-bar-chart">
    <svg
      v-if="data.length"
      class="k-bar-chart__svg"
      :width="width"
      :height="height"
      role="img"
      :aria-label="ariaLabel"
    >
      <!-- 网格与 Y 轴刻度 -->
      <g class="k-bar-chart__grid">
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

      <!-- 柱体 -->
      <g
        v-for="(bar, index) in bars"
        :key="`${bar.label}-${index}`"
        class="k-bar-chart__bar"
        :class="{ 'is-dimmed': hoverIndex !== null && hoverIndex !== index }"
      >
        <rect
          :x="bar.x"
          :y="bar.y"
          :width="bar.w"
          :height="Math.max(bar.h, 0)"
          rx="4"
          :fill="bar.color"
          :opacity="hoverIndex === index ? 1 : 0.86"
        />
        <rect
          class="k-bar-chart__hit"
          :x="bar.bandX"
          :y="PAD.top"
          :width="bar.bandW"
          :height="innerH"
          fill="transparent"
          @pointerenter="hoverIndex = index"
          @pointerleave="hoverIndex = null"
        />
      </g>

      <!-- X 轴标签 -->
      <g class="k-bar-chart__x">
        <template v-for="(bar, index) in bars" :key="`label-${index}`">
          <text
            v-if="labelIndexes.has(index)"
            :x="bar.center"
            :y="height - 8"
            text-anchor="middle"
            fill="var(--kl-fg-3)"
            font-size="11"
          >
            {{ bar.label }}
          </text>
        </template>
      </g>
    </svg>

    <p v-else class="k-chart-empty" role="status">还没有数据</p>

    <div
      v-if="hoverBar"
      class="k-chart-tip k-bar-chart__tip"
      role="status"
      :style="{ left: `${hoverBar.center}px`, top: `${hoverBar.y}px` }"
    >
      <span class="k-chart-tip__label">{{ hoverBar.label }}</span>
      <strong class="k-chart-tip__value">{{ format(hoverBar.value) }}</strong>
    </div>
  </div>
</template>

<style scoped>
.k-bar-chart {
  position: relative;
  width: 100%;
  min-width: 0;
}

.k-bar-chart__svg {
  display: block;
  overflow: visible;
}

.k-bar-chart__bar {
  transition: opacity var(--kl-dur-fast) ease;
}

.k-bar-chart__bar.is-dimmed {
  opacity: 0.45;
}

.k-bar-chart__hit {
  cursor: default;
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
  transform: translate(-50%, calc(-100% - 10px));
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

@media (prefers-reduced-motion: reduce) {
  .k-bar-chart__bar {
    transition: none;
  }
}
</style>
