<!--
src/components/base/KDivider.vue
组件：分割线（KDivider）
职责：
- 水平 / 垂直两个方向；水平方向可带文案，文案位置 start / center / end
- 线条只用 0.5px 发丝线（--kl-hairline + --kl-line-2），不写死颜色
-->
<script setup lang="ts">
withDefaults(
  defineProps<{
    /** 方向 */
    orientation?: 'horizontal' | 'vertical'
    /** 文案位置，仅水平方向且带文案时生效 */
    align?: 'start' | 'center' | 'end'
  }>(),
  {
    orientation: 'horizontal',
    align: 'center',
  },
)
</script>

<template>
  <div
    class="k-divider"
    :class="[
      `k-divider--${orientation}`,
      `k-divider--align-${align}`,
      { 'has-text': orientation === 'horizontal' && $slots.default },
    ]"
    role="separator"
    :aria-orientation="orientation"
  >
    <template v-if="orientation === 'horizontal' && $slots.default">
      <span class="k-divider__line" aria-hidden="true" />
      <span class="k-divider__text"><slot /></span>
      <span class="k-divider__line" aria-hidden="true" />
    </template>
    <span v-else class="k-divider__line" aria-hidden="true" />
  </div>
</template>

<style scoped>
.k-divider {
  display: flex;
  align-items: center;
  gap: var(--kl-space-6);
  min-width: 0;
  color: var(--kl-fg-3);
  font: var(--kl-type-12);
}

.k-divider__line {
  flex: 1 1 0;
  height: var(--kl-hairline);
  background: var(--kl-line-2);
}

.k-divider__text {
  flex: none;
  white-space: nowrap;
}

/* 文案靠左 / 靠右时，把短的那一侧定宽，长侧继续占满 */
.k-divider--align-start.has-text .k-divider__line:first-child,
.k-divider--align-end.has-text .k-divider__line:last-child {
  flex: none;
  width: var(--kl-space-10);
}

/* 竖线直接画在根元素上：子元素在列方向拿不到高度，用背景更稳 */
.k-divider--vertical {
  flex: none;
  align-self: stretch;
  width: var(--kl-hairline);
  min-height: 1em;
  background: var(--kl-line-2);
}

.k-divider--vertical .k-divider__line {
  display: none;
}
</style>
