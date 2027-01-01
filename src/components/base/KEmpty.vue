<!--
src/components/base/KEmpty.vue
组件：空状态（KEmpty）
职责：
- 图标 + 标题 + 说明 + 默认插槽操作区；只写「现在没有什么」和「可以做什么」
- icon 插槽可替换图标；图标只在装饰层，读屏只读标题与说明
-->
<script setup lang="ts">
import KIcon from './KIcon.vue'
import type { IconName } from './icons'

withDefaults(
  defineProps<{
    /** 标题，默认“暂无内容” */
    title?: string
    /** 补充说明（可选） */
    description?: string
    /** 图标，默认 inbox */
    icon?: IconName
  }>(),
  {
    title: '暂无内容',
    description: '',
    icon: 'inbox',
  },
)
</script>

<template>
  <div class="k-empty">
    <span class="k-empty__icon" aria-hidden="true">
      <slot name="icon">
        <KIcon :name="icon" :size="24" />
      </slot>
    </span>
    <p class="k-empty__title">{{ title }}</p>
    <p v-if="description" class="k-empty__desc">{{ description }}</p>
    <div v-if="$slots.default" class="k-empty__action">
      <slot />
    </div>
  </div>
</template>

<style scoped>
.k-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--kl-space-4);
  padding: var(--kl-space-11) var(--kl-space-7);
  text-align: center;
}

.k-empty__icon {
  display: grid;
  place-items: center;
  width: 48px;
  height: 48px;
  border-radius: var(--kl-radius-xl);
  background: var(--kl-bg-hover);
  color: var(--kl-fg-3);
}

.k-empty__title {
  margin: 0;
  font: var(--kl-type-14-strong);
  font-weight: 600;
  color: var(--kl-fg-1);
}

.k-empty__desc {
  margin: 0;
  max-width: 320px;
  font: var(--kl-type-13);
  color: var(--kl-fg-3);
}

.k-empty__action {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: var(--kl-space-4);
  margin-top: var(--kl-space-3);
}
</style>
