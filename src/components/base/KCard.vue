<!--
src/components/base/KCard.vue
组件：卡片（KCard）
职责：
- 内容容器：封面（cover）、标题区（标题 / 描述 / extra 操作 / 关闭按钮）、正文与底部操作区
- 三档密度（sm / md / lg）、可描边、可关闭、可悬停、可嵌套（embedded）、可分段（segmented）
- 只消费语义令牌：--kl-bg-card / --kl-bg-card-hover / --kl-bg-card-tile、--kl-line-2、--kl-radius-lg
- hoverable 仅是视觉反馈（且只在支持 hover 的设备生效），不代表整卡可点击
-->
<script setup lang="ts">
import { useId } from 'vue'
import KIcon from './KIcon.vue'

const props = withDefaults(
  defineProps<{
    /** 尺寸档位：内边距 12 / 16 / 24px */
    size?: 'sm' | 'md' | 'lg'
    /** 是否显示 0.5px 发丝描边 */
    bordered?: boolean
    /** 悬停时切换底色（仅 @media (hover: hover) 生效） */
    hoverable?: boolean
    /** 嵌套卡片：改用半透明底 --kl-bg-card-tile 并去掉描边 */
    embedded?: boolean
    /** 标题区、正文、底部操作区之间加发丝分隔线 */
    segmented?: boolean
    /** 是否显示右上角关闭按钮，点击触发 close 事件 */
    closable?: boolean
    /** 标题文字；自定义标题结构改用 header 插槽 */
    title?: string
    /** 标题下方的说明文字 */
    description?: string
  }>(),
  {
    size: 'md',
    bordered: true,
    hoverable: false,
    embedded: false,
    segmented: false,
    closable: false,
    title: '',
    description: '',
  },
)

const emit = defineEmits<{ close: [] }>()

const titleId = useId()
</script>

<template>
  <div
    class="k-card"
    :class="[
      `k-card--${props.size}`,
      {
        'is-bordered': props.bordered,
        'is-hoverable': props.hoverable,
        'is-embedded': props.embedded,
        'is-segmented': props.segmented,
      },
    ]"
    :role="props.title && !$slots.header ? 'group' : undefined"
    :aria-labelledby="props.title && !$slots.header ? titleId : undefined"
  >
    <div v-if="$slots.cover" class="k-card__cover">
      <slot name="cover" />
    </div>

    <header
      v-if="props.title || props.description || props.closable || $slots.header || $slots.extra"
      class="k-card__header"
    >
      <div class="k-card__heading">
        <slot name="header">
          <h3 v-if="props.title" :id="titleId" class="k-card__title">{{ props.title }}</h3>
          <p v-if="props.description" class="k-card__desc">{{ props.description }}</p>
        </slot>
      </div>

      <div v-if="$slots.extra" class="k-card__extra">
        <slot name="extra" />
      </div>

      <button
        v-if="props.closable"
        type="button"
        class="k-card__close"
        aria-label="关闭"
        @click="emit('close')"
      >
        <KIcon name="close" :size="16" />
      </button>
    </header>

    <div v-if="$slots.default" class="k-card__body">
      <slot />
    </div>

    <footer v-if="$slots.footer" class="k-card__footer">
      <slot name="footer" />
    </footer>
  </div>
</template>

<style scoped>
.k-card {
  /* 各区域统一取该局部变量作为内边距，尺寸档位只改这一处 */
  --k-card-pad: var(--kl-space-7);

  display: flex;
  flex-direction: column;
  min-width: 0;
  overflow: hidden;
  border: var(--kl-hairline) solid var(--kl-line-2);
  border-radius: var(--kl-radius-lg);
  background: var(--kl-bg-card);
  color: var(--kl-fg-1);
  font: var(--kl-type-14);
  transition: background-color var(--kl-dur-fast) ease;
}

.k-card--sm {
  --k-card-pad: var(--kl-space-6);
}

.k-card--lg {
  --k-card-pad: var(--kl-space-9);
}

/* 不描边时保留同等宽度，切换 bordered 不产生 1px 的布局跳动 */
.k-card:not(.is-bordered) {
  border-color: transparent;
}

.k-card.is-embedded {
  border-color: transparent;
  background: var(--kl-bg-card-tile);
}

/* ------------------------------------------------------------------ 封面 */
.k-card__cover {
  line-height: 0;
}

.k-card__cover :deep(img) {
  display: block;
  width: 100%;
}

/* 封面贴边没有内边距，焦点环内缩绘制，避免被卡片圆角裁掉 */
.k-card__cover :deep(:focus-visible) {
  outline-offset: -2px;
}

/* ------------------------------------------------------------------ 标题区 */
.k-card__header {
  display: flex;
  align-items: flex-start;
  gap: var(--kl-space-7);
  padding: var(--k-card-pad);
}

.k-card__heading {
  display: flex;
  flex-direction: column;
  gap: var(--kl-space-1);
  flex: 1;
  min-width: 0;
}

.k-card__title {
  margin: 0;
  font: var(--kl-type-16-strong);
  font-weight: 600;
  overflow-wrap: anywhere;
}

.k-card__desc {
  margin: 0;
  font: var(--kl-type-13);
  color: var(--kl-fg-3);
  overflow-wrap: anywhere;
}

.k-card__extra {
  display: inline-flex;
  align-items: center;
  gap: var(--kl-space-4);
  flex: none;
}

.k-card__close {
  display: grid;
  place-items: center;
  flex: none;
  width: 28px;
  height: 28px;
  /* 28px 按钮比 24px 标题行高多出 4px，上移 2px 与标题首行视觉对齐 */
  margin: -2px -4px 0 0;
  border-radius: var(--kl-radius-sm);
  color: var(--kl-fg-2);
  cursor: pointer;
}

@media (hover: hover) {
  .k-card__close:hover {
    background: var(--kl-bg-hover);
    color: var(--kl-fg-1);
  }
}

/* ------------------------------------------------------------------ 正文与底部 */
.k-card__body {
  display: flex;
  flex-direction: column;
  gap: var(--kl-space-6);
  min-width: 0;
  padding: var(--k-card-pad);
}

.k-card__footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: var(--kl-space-4);
  padding: var(--k-card-pad);
}

/* 相邻区域共用一块留白：只保留上一个区域的下内边距，避免 2 倍间距 */
.k-card__header + .k-card__body,
.k-card__header + .k-card__footer,
.k-card__body + .k-card__footer {
  padding-top: 0;
}

/* ------------------------------------------------------------------ 分段分隔线 */
/* 分隔线通栏绘制：补回被合并的上内边距，让标题区与正文、正文与操作区各得一半间距 */
.k-card.is-segmented .k-card__header:not(:last-child) {
  padding-bottom: var(--k-card-pad);
  border-bottom: var(--kl-hairline) solid var(--kl-line-2);
}

.k-card.is-segmented .k-card__header + .k-card__body,
.k-card.is-segmented .k-card__header + .k-card__footer {
  padding-top: var(--k-card-pad);
}

.k-card.is-segmented .k-card__footer:not(:first-child) {
  padding-top: var(--k-card-pad);
  border-top: var(--kl-hairline) solid var(--kl-line-2);
}

/* ------------------------------------------------------------------ 悬停反馈 */
@media (hover: hover) {
  .k-card.is-hoverable:hover {
    background: var(--kl-bg-card-hover);
  }
}
</style>
