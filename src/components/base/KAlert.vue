<!--
src/components/base/KAlert.vue
组件：内联提示（KAlert）
职责：
- tone 四档（info / success / warn / danger），左侧图标、标题、默认插槽描述与可选的关闭按钮
- 底色与图标色只取语义令牌（--kl-accent-soft / --kl-ok-soft / --kl-warn-soft / --kl-danger-wash）
- danger 档用 role="alert"，其余不抢读屏
-->
<script setup lang="ts">
import { computed } from 'vue'
import KIcon from './KIcon.vue'
import type { IconName } from './icons'

type AlertTone = 'info' | 'success' | 'warn' | 'danger'

const props = withDefaults(
  defineProps<{
    tone?: AlertTone
    /** 标题（可选），正文用默认插槽 */
    title?: string
    /** 是否显示右上角关闭按钮，点击触发 close 事件 */
    closable?: boolean
    /** 是否显示左侧图标 */
    showIcon?: boolean
    /** 自定义图标，缺省按 tone 取 */
    icon?: IconName
  }>(),
  {
    tone: 'info',
    title: '',
    closable: false,
    showIcon: true,
    icon: undefined,
  },
)

const emit = defineEmits<{ close: [] }>()

const DEFAULT_ICONS: Record<AlertTone, IconName> = {
  info: 'info',
  success: 'circle-check',
  warn: 'triangle-exclamation-point',
  danger: 'circle-exclamation-point',
}

const iconName = computed(() => props.icon ?? DEFAULT_ICONS[props.tone])
</script>

<template>
  <div class="k-alert" :class="`k-alert--${tone}`" :role="tone === 'danger' ? 'alert' : undefined">
    <span v-if="showIcon" class="k-alert__icon" aria-hidden="true">
      <KIcon :name="iconName" :size="16" />
    </span>

    <div class="k-alert__content">
      <p v-if="title" class="k-alert__title">{{ title }}</p>
      <div v-if="$slots.default" class="k-alert__desc"><slot /></div>
    </div>

    <button
      v-if="closable"
      type="button"
      class="k-alert__close"
      aria-label="关闭"
      @click="emit('close')"
    >
      <KIcon name="close" :size="15" />
    </button>
  </div>
</template>

<style scoped>
.k-alert {
  display: flex;
  align-items: flex-start;
  gap: var(--kl-space-5);
  min-width: 0;
  padding: var(--kl-space-5) var(--kl-space-6);
  border-radius: var(--kl-radius-md);
  color: var(--kl-fg-1);
}

.k-alert--info {
  background: var(--kl-accent-soft);
}

.k-alert--success {
  background: var(--kl-ok-soft);
}

.k-alert--warn {
  background: var(--kl-warn-soft);
}

.k-alert--danger {
  background: var(--kl-danger-wash);
}

.k-alert__icon {
  display: inline-flex;
  flex: none;
  align-items: center;
  height: 20px;
}

.k-alert--info .k-alert__icon {
  color: var(--kl-accent);
}

.k-alert--success .k-alert__icon {
  color: var(--kl-ok);
}

.k-alert--warn .k-alert__icon {
  color: var(--kl-warn-text);
}

.k-alert--danger .k-alert__icon {
  color: var(--kl-danger);
}

.k-alert__content {
  display: flex;
  flex-direction: column;
  gap: var(--kl-space-1);
  flex: 1;
  min-width: 0;
}

.k-alert__title {
  margin: 0;
  font: var(--kl-type-13-strong);
  font-weight: 600;
}

.k-alert__desc {
  font: var(--kl-type-13);
  color: var(--kl-fg-2);
  overflow-wrap: anywhere;
}

.k-alert__close {
  display: grid;
  place-items: center;
  flex: none;
  width: 22px;
  height: 22px;
  margin: -2px -4px 0 0;
  border-radius: var(--kl-radius-sm);
  color: var(--kl-fg-3);
  cursor: pointer;
}

@media (hover: hover) {
  .k-alert__close:hover {
    background: var(--kl-bg-hover);
    color: var(--kl-fg-1);
  }
}
</style>
