<!--
src/components/base/KProgress.vue
组件：进度（KProgress）
职责：
- 横条 / 圆环两种形态，value 在 0–max 之间；indeterminate 时隐藏数值，
  横条往返滚动、圆环匀速旋转
- tone 取语义状态色；role="progressbar" + aria-valuemin/max/now，label 作为无障碍名称
-->
<script setup lang="ts">
import { computed } from 'vue'

type ProgressTone = 'accent' | 'ok' | 'warn' | 'danger'

const props = withDefaults(
  defineProps<{
    /** 当前进度值（0–max） */
    value?: number
    /** 进度上限 */
    max?: number
    /** 形态：横条 / 圆环 */
    variant?: 'bar' | 'ring'
    /** 色调 */
    tone?: ProgressTone
    /** 可见文案，同时作为无障碍名称 */
    label?: string
    /** 是否显示百分比数字 */
    showValue?: boolean
    /** 不确定进度：忽略 value */
    indeterminate?: boolean
    /** 圆环直径（px） */
    size?: number
    /** 圆环线宽 / 横条高度（px） */
    thickness?: number
  }>(),
  {
    value: 0,
    max: 100,
    variant: 'bar',
    tone: 'accent',
    label: '',
    showValue: false,
    indeterminate: false,
    size: 64,
    thickness: 6,
  },
)

const percent = computed(() => {
  if (!Number.isFinite(props.value) || !Number.isFinite(props.max) || props.max <= 0) return 0
  return Math.min(100, Math.max(0, (props.value / props.max) * 100))
})

const percentText = computed(() => `${Math.round(percent.value)}%`)

const radius = computed(() => (props.size - props.thickness) / 2)
const circumference = computed(() => 2 * Math.PI * radius.value)
const dashOffset = computed(() => circumference.value * (1 - percent.value / 100))

/** 0% 用平头线帽：圆头会在起点留下一个小圆点，看起来像进度不为零 */
const capStyle = computed(() => (props.indeterminate || percent.value > 0 ? 'round' : 'butt'))
</script>

<template>
  <div
    class="k-progress"
    :class="[`k-progress--${variant}`, `k-progress--${tone}`, { 'is-indeterminate': indeterminate }]"
    role="progressbar"
    :aria-label="label || '进度'"
    aria-valuemin="0"
    :aria-valuemax="max"
    :aria-valuenow="indeterminate ? undefined : Math.round(percent)"
  >
    <template v-if="variant === 'bar'">
      <div v-if="label || (showValue && !indeterminate)" class="k-progress__meta">
        <span v-if="label" class="k-progress__label">{{ label }}</span>
        <span v-if="showValue && !indeterminate" class="k-progress__value">{{ percentText }}</span>
      </div>
      <div class="k-progress__track" :style="{ height: `${thickness}px` }">
        <div
          class="k-progress__fill"
          :style="indeterminate ? undefined : { width: percentText }"
        />
      </div>
    </template>

    <div
      v-else
      class="k-progress__ring-wrap"
      :style="{ width: `${size}px`, height: `${size}px` }"
    >
      <svg
        class="k-progress__ring"
        :width="size"
        :height="size"
        :viewBox="`0 0 ${size} ${size}`"
        aria-hidden="true"
      >
        <circle
          class="k-progress__ring-track"
          :cx="size / 2"
          :cy="size / 2"
          :r="radius"
          fill="none"
          :stroke-width="thickness"
        />
        <circle
          class="k-progress__ring-fill"
          :cx="size / 2"
          :cy="size / 2"
          :r="radius"
          fill="none"
          :stroke-width="thickness"
          :stroke-linecap="capStyle"
          :stroke-dasharray="circumference"
          :stroke-dashoffset="indeterminate ? circumference * 0.75 : dashOffset"
          :transform="`rotate(-90 ${size / 2} ${size / 2})`"
        />
      </svg>
      <span v-if="showValue && !indeterminate" class="k-progress__ring-value">{{ percentText }}</span>
    </div>
  </div>
</template>

<style scoped>
.k-progress {
  --k-progress-color: var(--kl-accent);

  display: flex;
  flex-direction: column;
  gap: var(--kl-space-4);
  min-width: 0;
}

.k-progress--bar {
  width: 100%;
}

.k-progress--ring {
  align-items: center;
  width: auto;
}

.k-progress--ok {
  --k-progress-color: var(--kl-ok);
}

.k-progress--warn {
  --k-progress-color: var(--kl-warn);
}

.k-progress--danger {
  --k-progress-color: var(--kl-danger);
}

.k-progress__meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--kl-space-6);
}

.k-progress__label {
  font: var(--kl-type-13);
  color: var(--kl-fg-2);
}

.k-progress__value {
  font: var(--kl-type-12-strong);
  color: var(--kl-fg-2);
  font-variant-numeric: tabular-nums;
}

.k-progress__track {
  width: 100%;
  overflow: hidden;
  border-radius: var(--kl-radius-round);
  corner-shape: round;
  background: var(--kl-bg-skeleton);
}

.k-progress__fill {
  height: 100%;
  border-radius: var(--kl-radius-round);
  corner-shape: round;
  background: var(--k-progress-color);
  transition: width var(--kl-dur) var(--kl-ease);
}

.k-progress__ring-wrap {
  position: relative;
  display: grid;
  place-items: center;
}

.k-progress__ring {
  display: block;
}

.k-progress__ring-track {
  stroke: var(--kl-bg-skeleton);
}

.k-progress__ring-fill {
  stroke: var(--k-progress-color);
  transition: stroke-dashoffset var(--kl-dur) var(--kl-ease);
}

.k-progress__ring-value {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  font: var(--kl-type-13-strong);
  font-variant-numeric: tabular-nums;
}

.k-progress.is-indeterminate .k-progress__fill {
  width: 40%;
  animation: k-progress-slide 1.2s var(--kl-ease) infinite;
}

.k-progress.is-indeterminate.k-progress--ring .k-progress__ring {
  animation: k-progress-spin 1s linear infinite;
}

@keyframes k-progress-slide {
  from {
    transform: translateX(-100%);
  }
  to {
    transform: translateX(250%);
  }
}

@keyframes k-progress-spin {
  to {
    transform: rotate(360deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .k-progress__fill,
  .k-progress__ring-fill {
    transition: none;
  }

  .k-progress.is-indeterminate .k-progress__fill {
    width: 100%;
    opacity: 0.4;
    animation: none;
  }

  .k-progress.is-indeterminate.k-progress--ring .k-progress__ring {
    animation: none;
  }
}
</style>
