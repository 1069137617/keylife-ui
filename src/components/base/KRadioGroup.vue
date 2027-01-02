<!--
src/components/base/KRadioGroup.vue
组件：单选框组（KRadioGroup）
职责：
- 数据驱动的一组互斥单选项：v-model 绑定选中值，选项可带说明文字、可单独禁用
- 原生 radio 承载键盘与读屏语义；整行标签可点，方向键在可用选项间切换
- 选中圆点用强调色标记；只消费语义令牌
-->
<script setup lang="ts">
import { computed, useId } from 'vue'
import type { KRadioOption } from './types'

const model = defineModel<string>({ default: '' })

const props = withDefaults(
  defineProps<{
    /** 选项数据 */
    options: KRadioOption[]
    /** 组标题，同时作为单选组的无障碍名称 */
    label?: string
    direction?: 'horizontal' | 'vertical'
    /** 整组禁用 */
    disabled?: boolean
    /** 原生 name；不传时按实例自动生成 */
    name?: string
  }>(),
  {
    label: '',
    direction: 'horizontal',
    disabled: false,
    name: '',
  },
)

const autoId = useId()
const labelId = `k-radio-label-${autoId}`
const groupName = computed(() => props.name || `k-radio-${autoId}`)
</script>

<template>
  <div class="k-radio-group">
    <span v-if="label" :id="labelId" class="k-radio-group__label">{{ label }}</span>
    <div
      class="k-radio-group__options"
      :class="`k-radio-group__options--${direction}`"
      role="radiogroup"
      :aria-labelledby="label ? labelId : undefined"
      :aria-label="label ? undefined : '单选项'"
    >
      <label
        v-for="option in options"
        :key="option.value"
        class="k-radio"
        :class="{ 'is-disabled': disabled || option.disabled }"
      >
        <input
          v-model="model"
          type="radio"
          class="k-radio__native"
          :name="groupName"
          :value="option.value"
          :disabled="disabled || option.disabled"
        />
        <span class="k-radio__dot" aria-hidden="true">
          <span class="k-radio__pip" />
        </span>
        <span v-if="option.label || option.description" class="k-radio__text">
          <span class="k-radio__label">{{ option.label }}</span>
          <span v-if="option.description" class="k-radio__desc">{{ option.description }}</span>
        </span>
      </label>
    </div>
  </div>
</template>

<style scoped>
.k-radio-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
}

.k-radio-group__label {
  font: var(--kl-type-13-strong);
  color: var(--kl-fg-2);
}

.k-radio-group__options {
  display: flex;
  flex-wrap: wrap;
  gap: 10px 24px;
}

.k-radio-group__options--vertical {
  flex-direction: column;
  gap: 12px;
}

.k-radio {
  position: relative;
  display: inline-flex;
  align-items: flex-start;
  gap: 8px;
  cursor: pointer;
  user-select: none;
}

.k-radio.is-disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

/* 原生输入只保留键盘与读屏能力，视觉由圆点承担 */
.k-radio__native {
  position: absolute;
  opacity: 0;
  width: 1px;
  height: 1px;
  margin: 0;
  pointer-events: none;
}

.k-radio__dot {
  flex: none;
  display: grid;
  place-items: center;
  width: 16px;
  height: 16px;
  margin-top: 3px;
  border: var(--kl-hairline) solid var(--kl-line-4);
  border-radius: 50%;
  corner-shape: round;
  background: var(--kl-bg-input);
  transition:
    border-color var(--kl-dur-fast) ease,
    background-color var(--kl-dur-fast) ease,
    transform var(--kl-press-dur) var(--kl-press-ease);
}

.k-radio:not(.is-disabled):active .k-radio__dot {
  transform: scale(var(--kl-check-press-scale));
}

.k-radio__pip {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  corner-shape: round;
  background: var(--kl-accent);
  transform: scale(0);
  transition: transform var(--kl-dur-fast) var(--kl-ease-out);
}

.k-radio__native:checked + .k-radio__dot {
  border-color: var(--kl-accent);
}

.k-radio__native:checked + .k-radio__dot .k-radio__pip {
  transform: scale(1);
}

.k-radio__native:focus-visible + .k-radio__dot {
  outline: var(--kl-focus-ring) solid var(--kl-accent);
  outline-offset: 2px;
}

.k-radio__text {
  display: flex;
  flex-direction: column;
  gap: 1px;
  min-width: 0;
}

.k-radio__label {
  font: var(--kl-type-14);
  color: var(--kl-fg-1);
}

.k-radio__desc {
  font: var(--kl-type-12);
  color: var(--kl-fg-3);
}

@media (prefers-reduced-motion: reduce) {
  .k-radio__dot,
  .k-radio__pip {
    transition: none;
  }

  .k-radio:not(.is-disabled):active .k-radio__dot {
    transform: none;
  }
}
</style>
