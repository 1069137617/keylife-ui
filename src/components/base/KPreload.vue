<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    /** 形态：骨架屏 / 旋转指示 / 进度条 */
    variant?: 'skeleton' | 'spinner' | 'bar'
    /** 是否处于加载中；为 false 时渲染默认插槽内容 */
    loading?: boolean
    /** 无障碍名称，同时作为旋转指示与进度条的可见文案 */
    label?: string
    /** 骨架屏文本行数（1–10） */
    rows?: number
    /** 骨架屏是否显示头像占位 */
    avatar?: boolean
    /** 旋转指示尺寸（像素） */
    size?: number
    /** 进度条百分比 0–100；null 表示不确定进度（往返滑动） */
    progress?: number | null
    /** 覆盖层模式：在父容器（position: relative）上方居中显示指示器，内容保留在下方 */
    overlay?: boolean
  }>(),
  {
    variant: 'skeleton',
    loading: true,
    label: '正在加载',
    rows: 3,
    avatar: false,
    size: 20,
    progress: null,
    overlay: false,
  },
)

const rowCount = computed(() => Math.min(10, Math.max(1, Math.round(props.rows))))

const determinate = computed(
  () => typeof props.progress === 'number' && Number.isFinite(props.progress),
)

const percent = computed(() =>
  determinate.value
    ? Math.min(100, Math.max(0, Math.round(props.progress as number)))
    : 0,
)

const rootClass = computed(() => (props.overlay ? 'k-preload-host' : 'k-preload__content'))

/** 骨架屏行宽：最后一行收窄，倒数第二行略短，更接近真实文本段落 */
function lineWidth(index: number): string {
  if (rowCount.value > 1 && index === rowCount.value - 1) return '62%'
  if (rowCount.value > 2 && index === rowCount.value - 2) return '86%'
  return '100%'
}
</script>

<template>
  <div :class="rootClass">
    <div
      v-if="loading"
      class="k-preload"
      :class="[`k-preload--${variant}`, { 'is-overlay': overlay }]"
      role="status"
      aria-live="polite"
      :aria-label="label"
      aria-busy="true"
    >
      <template v-if="variant === 'skeleton'">
        <span class="k-preload__sr">{{ label }}</span>
        <div class="k-preload__skeleton" :class="{ 'has-avatar': avatar }" aria-hidden="true">
          <span v-if="avatar" class="k-preload__avatar" />
          <div class="k-preload__lines">
            <span
              v-for="index in rowCount"
              :key="index"
              class="k-preload__line"
              :style="{ width: lineWidth(index - 1) }"
            />
          </div>
        </div>
      </template>

      <template v-else-if="variant === 'spinner'">
        <span
          class="k-preload__spinner"
          :style="{ width: `${size}px`, height: `${size}px` }"
          aria-hidden="true"
        >
          <svg viewBox="0 0 24 24" fill="none">
            <circle class="k-preload__spinner-track" cx="12" cy="12" r="9" stroke-width="2.5" />
            <path
              class="k-preload__spinner-arc"
              d="M12 3a9 9 0 0 1 9 9"
              stroke-width="2.5"
              stroke-linecap="round"
            />
          </svg>
        </span>
        <span v-if="label" class="k-preload__label">{{ label }}</span>
      </template>

      <template v-else>
        <div v-if="label || determinate" class="k-preload__bar-meta">
          <span v-if="label" class="k-preload__label">{{ label }}</span>
          <span v-if="determinate" class="k-preload__percent">{{ percent }}%</span>
        </div>
        <div
          class="k-preload__bar"
          role="progressbar"
          :aria-label="label"
          aria-valuemin="0"
          aria-valuemax="100"
          :aria-valuenow="determinate ? percent : undefined"
        >
          <div class="k-preload__bar-track">
            <div
              class="k-preload__bar-fill"
              :class="{ 'is-indeterminate': !determinate }"
              :style="determinate ? { width: `${percent}%` } : undefined"
            />
          </div>
        </div>
      </template>
    </div>

    <slot v-if="overlay || !loading" />
  </div>
</template>

<style scoped>
.k-preload__content {
  display: contents;
}

.k-preload-host {
  position: relative;
}

.k-preload {
  box-sizing: border-box;
}

.k-preload--skeleton {
  display: block;
}

.k-preload--spinner {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.k-preload--bar {
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;
  min-width: 120px;
}

.k-preload.is-overlay {
  position: absolute;
  inset: 0;
  z-index: var(--kl-z-overlay);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 16px;
  border-radius: inherit;
  background: var(--kl-bg-mask-soft);
}

.k-preload--bar.is-overlay {
  flex-direction: column;
  justify-content: center;
}

.k-preload--skeleton.is-overlay {
  display: block;
}

/* ------------------------------------------------------------------ 骨架屏 */
.k-preload__sr {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
  border: 0;
}

.k-preload__skeleton {
  display: flex;
  align-items: flex-start;
  gap: 12px;
}

.k-preload__avatar {
  position: relative;
  flex: none;
  width: 40px;
  height: 40px;
  overflow: hidden;
  border-radius: var(--kl-radius-round);
  corner-shape: round;
  background: var(--kl-bg-skeleton);
}

.k-preload__lines {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
  padding-top: 4px;
}

.k-preload__line {
  position: relative;
  display: block;
  height: 12px;
  overflow: hidden;
  border-radius: var(--kl-radius-xs);
  background: var(--kl-bg-skeleton);
}

.k-preload__line::after,
.k-preload__avatar::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(90deg, transparent, var(--kl-bg-hover), transparent);
  transform: translateX(-100%);
  animation: kl-preload-sheen 1.4s var(--kl-ease) infinite;
}

/* ------------------------------------------------------------------ 旋转指示 */
.k-preload__spinner {
  display: inline-flex;
  flex: none;
  animation: kl-preload-spin 800ms linear infinite;
}

.k-preload__spinner svg {
  display: block;
  width: 100%;
  height: 100%;
}

.k-preload__spinner-track {
  stroke: var(--kl-line-3);
}

.k-preload__spinner-arc {
  stroke: var(--kl-accent);
}

.k-preload__label {
  font: var(--kl-type-13);
  color: var(--kl-fg-2);
}

/* ------------------------------------------------------------------ 进度条 */
.k-preload__bar-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.k-preload__percent {
  font: var(--kl-type-12-strong);
  color: var(--kl-fg-2);
  font-variant-numeric: tabular-nums;
}

.k-preload__bar-track {
  height: 6px;
  overflow: hidden;
  border-radius: var(--kl-radius-round);
  corner-shape: round;
  background: var(--kl-bg-skeleton);
}

.k-preload__bar-fill {
  height: 100%;
  border-radius: var(--kl-radius-round);
  corner-shape: round;
  background: var(--kl-accent);
  transition: width var(--kl-dur) var(--kl-ease);
}

.k-preload__bar-fill.is-indeterminate {
  width: 40%;
  animation: kl-preload-slide 1.2s var(--kl-ease) infinite;
}

@keyframes kl-preload-sheen {
  to {
    transform: translateX(100%);
  }
}

@keyframes kl-preload-spin {
  to {
    transform: rotate(360deg);
  }
}

@keyframes kl-preload-slide {
  from {
    transform: translateX(-100%);
  }
  to {
    transform: translateX(250%);
  }
}

@media (prefers-reduced-motion: reduce) {
  .k-preload__line::after,
  .k-preload__avatar::after {
    display: none;
    animation: none;
  }

  .k-preload__spinner {
    animation: none;
  }

  .k-preload__bar-fill {
    transition: none;
  }

  .k-preload__bar-fill.is-indeterminate {
    width: 100%;
    opacity: 0.4;
    animation: none;
  }
}
</style>
