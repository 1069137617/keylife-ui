<!--
src/components/base/KBadge.vue
组件：徽标（KBadge）
职责：
- 包在图标、头像等元素外层，在右上角显示数字、文字或红点
- 数字超过 max 显示 max+；hidden 由使用方控制（例如数量为 0 时隐藏）
-->
<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    /** 徽标内容；数字超出 max 时显示 max+ */
    value?: number | string
    /** 数字上限，默认 99 */
    max?: number
    /** 红点模式：只显示圆点，不显示文字 */
    dot?: boolean
    /** 隐藏徽标 */
    hidden?: boolean
    /** 色调 */
    tone?: 'danger' | 'accent'
  }>(),
  {
    value: '',
    max: 99,
    dot: false,
    hidden: false,
    tone: 'danger',
  },
)

const show = computed(
  () => !props.hidden && (props.dot || (props.value !== '' && props.value !== null && props.value !== undefined)),
)

const text = computed(() => {
  if (props.dot) return ''
  const value = props.value
  if (typeof value === 'number' && value > props.max) return `${props.max}+`
  return String(value)
})
</script>

<template>
  <span class="k-badge-host">
    <slot />
    <span
      v-if="show"
      class="k-badge"
      :class="[`k-badge--${props.tone}`, { 'is-dot': props.dot }]"
      :aria-hidden="props.dot ? 'true' : undefined"
    >
      {{ text }}
    </span>
  </span>
</template>

<style scoped>
.k-badge-host {
  position: relative;
  display: inline-flex;
  vertical-align: middle;
}

.k-badge {
  position: absolute;
  top: 0;
  right: 0;
  display: inline-grid;
  place-items: center;
  min-width: 16px;
  height: 16px;
  padding: 0 4px;
  border-radius: var(--kl-radius-round);
  corner-shape: round;
  background: var(--kl-danger);
  color: var(--kl-fg-inverse);
  font: var(--kl-type-11-strong);
  line-height: 14px;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  transform: translate(50%, -50%);
  pointer-events: none;
}

.k-badge--accent {
  background: var(--kl-accent);
}

.k-badge.is-dot {
  width: 8px;
  min-width: 8px;
  height: 8px;
  padding: 0;
}
</style>
