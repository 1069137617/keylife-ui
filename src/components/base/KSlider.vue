<!--
src/components/base/KSlider.vue
组件：滑块（KSlider）
职责：
- 在 min–max 区间内取值，v-model 绑定数值；可设步长、单位后缀与禁用
- 轨道与拇指用原生 range 重绘，键盘（方向键 / Home / End）与触摸行为由原生输入提供
- 只消费语义令牌；已填充长度通过内联变量 --k-slider-percent 传给轨道渐变
-->
<script setup lang="ts">
import { computed } from 'vue'

const model = defineModel<number>({ default: 0 })

const props = withDefaults(
  defineProps<{
    min?: number
    max?: number
    step?: number
    /** 显示在滑块上方的标题，同时作为无障碍名称 */
    label?: string
    /** 是否在右上角显示当前值 */
    showValue?: boolean
    /** 数值后缀，例如 % 或 「 次」 */
    suffix?: string
    disabled?: boolean
  }>(),
  {
    min: 0,
    max: 100,
    step: 1,
    label: '',
    showValue: true,
    suffix: '',
    disabled: false,
  },
)

/** 已填充段占整条轨道的百分比；越界值在显示时先夹取 */
const percent = computed(() => {
  const span = props.max - props.min
  if (span <= 0) return 0
  const raw = Number.isFinite(model.value) ? model.value : props.min
  const clamped = Math.min(props.max, Math.max(props.min, raw))
  return ((clamped - props.min) / span) * 100
})

function onInput(event: Event) {
  model.value = Number((event.target as HTMLInputElement).value)
}
</script>

<template>
  <div class="k-slider" :class="{ 'is-disabled': disabled }">
    <div v-if="label || showValue" class="k-slider__head">
      <span v-if="label" class="k-slider__label">{{ label }}</span>
      <span v-if="showValue" class="k-slider__value">{{ model }}{{ suffix }}</span>
    </div>
    <input
      class="k-slider__input"
      type="range"
      :min="min"
      :max="max"
      :step="step"
      :value="model"
      :disabled="disabled"
      :aria-label="label || '滑块'"
      :aria-valuetext="`${model}${suffix}`"
      :style="{ '--k-slider-percent': `${percent}%` }"
      @input="onInput"
    />
  </div>
</template>

<style scoped>
.k-slider {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.k-slider__head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
}

.k-slider__label {
  font: var(--kl-type-13-strong);
  color: var(--kl-fg-2);
}

.k-slider__value {
  font-family: var(--kl-font-mono);
  font-size: calc(12px * var(--kl-text-scale));
  line-height: 1.4;
  color: var(--kl-fg-1);
  font-variant-numeric: tabular-nums;
}

.k-slider__input {
  -webkit-appearance: none;
  appearance: none;
  width: 100%;
  height: 20px;
  margin: 0;
  background: transparent;
  cursor: pointer;
}

.k-slider__input:focus-visible {
  outline: var(--kl-focus-ring) solid var(--kl-accent);
  outline-offset: 2px;
  border-radius: var(--kl-radius-sm);
}

.k-slider__input:disabled {
  cursor: not-allowed;
  opacity: 0.45;
}

.k-slider.is-disabled .k-slider__head {
  opacity: 0.55;
}

/* 轨道用渐变画出已填充段，百分比来自组件内联变量 */
.k-slider__input::-webkit-slider-runnable-track {
  height: 4px;
  border-radius: var(--kl-radius-xs);
  background: linear-gradient(
    to right,
    var(--kl-accent) 0%,
    var(--kl-accent) var(--k-slider-percent),
    var(--kl-line-2) var(--k-slider-percent),
    var(--kl-line-2) 100%
  );
}

.k-slider__input::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 16px;
  height: 16px;
  margin-top: -6px;
  border: 0;
  border-radius: 50%;
  corner-shape: round;
  background: var(--kl-bg-surface);
  box-shadow:
    0 0 0 1px var(--kl-line-4),
    var(--kl-elev-low);
  transition:
    box-shadow var(--kl-dur-fast) ease,
    transform var(--kl-press-dur) var(--kl-press-ease);
}

@media (hover: hover) {
  .k-slider:not(.is-disabled) .k-slider__input:hover::-webkit-slider-thumb {
    box-shadow:
      0 0 0 1px var(--kl-accent),
      var(--kl-elev-low);
  }
}

.k-slider:not(.is-disabled) .k-slider__input:active::-webkit-slider-thumb {
  transform: scale(1.08);
}

.k-slider__input:focus-visible::-webkit-slider-thumb {
  box-shadow:
    0 0 0 2px var(--kl-accent),
    var(--kl-elev-low);
}

@media (prefers-reduced-motion: reduce) {
  .k-slider__input::-webkit-slider-thumb {
    transition: none;
  }

  .k-slider:not(.is-disabled) .k-slider__input:active::-webkit-slider-thumb {
    transform: none;
  }
}
</style>
