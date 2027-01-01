<!--
src/components/base/KTabs.vue
组件：标签页（KTabs）
职责：
- 一行标签 + 底部 0.5px 发丝线与滑动选中指示条，v-model 绑定当前标签值
- 键盘支持 ← → Home End（自动跳过禁用项），禁用标签不可点击也不参与 Tab 顺序
- 只负责标签栏；内容面板由使用方按 v-model 渲染（role="tabpanel"）
-->
<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, useTemplateRef, watch } from 'vue'
import KIcon from './KIcon.vue'
import type { KTabItem } from './types'

const model = defineModel<string>({ default: '' })

const props = withDefaults(
  defineProps<{
    /** 标签数据 */
    tabs: KTabItem[]
    size?: 'md' | 'sm'
    ariaLabel?: string
  }>(),
  {
    size: 'md',
    ariaLabel: '标签页',
  },
)

const track = useTemplateRef<HTMLDivElement>('track')
const indicator = reactive({ left: 0, width: 0 })
const ready = ref(false)
let observer: ResizeObserver | undefined
let frame = 0

/** 没有选中项或选中项被禁用时，让第一个可用标签进入 Tab 顺序 */
const tabbableValue = computed(() => {
  const current = props.tabs.find((tab) => tab.value === model.value && !tab.disabled)
  if (current) return current.value
  return props.tabs.find((tab) => !tab.disabled)?.value ?? ''
})

/** 读取当前选中项的位置与宽度，驱动下划线左右滑动 */
function measure() {
  const root = track.value
  if (!root) return
  const active = root.querySelector<HTMLElement>('.k-tabs__item.is-active')
  if (!active) {
    indicator.width = 0
    return
  }
  indicator.left = active.offsetLeft
  indicator.width = active.offsetWidth
}

function scheduleMeasure() {
  window.cancelAnimationFrame(frame)
  frame = window.requestAnimationFrame(() => {
    measure()
    if (!ready.value) ready.value = true
  })
}

function focusTab(value: string) {
  const buttons = track.value?.querySelectorAll<HTMLElement>('.k-tabs__item')
  if (!buttons) return
  const index = props.tabs.findIndex((tab) => tab.value === value)
  buttons[index]?.focus()
}

/** 左右切换与首尾跳转：跳过禁用项，移动后同时选中并聚焦 */
function onKeydown(event: KeyboardEvent, index: number) {
  const total = props.tabs.length
  if (!total) return
  let next = -1
  if (event.key === 'ArrowRight') next = (index + 1) % total
  else if (event.key === 'ArrowLeft') next = (index - 1 + total) % total
  else if (event.key === 'Home') next = 0
  else if (event.key === 'End') next = total - 1
  if (next < 0) return
  event.preventDefault()

  const step = event.key === 'ArrowLeft' ? -1 : 1
  const wrapped = event.key === 'Home' || event.key === 'End'
  let candidate = next
  for (let tried = 0; tried < total; tried += 1) {
    const tab = props.tabs[candidate]
    if (tab && !tab.disabled) {
      model.value = tab.value
      nextTick(() => focusTab(tab.value))
      return
    }
    candidate = wrapped ? candidate + step : (candidate + step + total) % total
    if (wrapped && (candidate < 0 || candidate >= total)) return
  }
}

watch(
  () => [model.value, props.tabs, props.size],
  () => nextTick(scheduleMeasure),
  { deep: true },
)

onMounted(() => {
  nextTick(() => {
    measure()
    window.requestAnimationFrame(() => {
      ready.value = true
    })
    if (typeof ResizeObserver !== 'undefined' && track.value) {
      observer = new ResizeObserver(() => measure())
      observer.observe(track.value)
      track.value.querySelectorAll<HTMLElement>('.k-tabs__item').forEach((item) => observer?.observe(item))
    }
  })
})

onBeforeUnmount(() => {
  window.cancelAnimationFrame(frame)
  observer?.disconnect()
})
</script>

<template>
  <div
    ref="track"
    class="k-tabs"
    :class="`k-tabs--${size}`"
    role="tablist"
    :aria-label="ariaLabel"
  >
    <button
      v-for="(tab, index) in tabs"
      :key="tab.value"
      type="button"
      role="tab"
      class="k-tabs__item"
      :class="{ 'is-active': model === tab.value }"
      :aria-selected="model === tab.value"
      :tabindex="tab.value === tabbableValue ? 0 : -1"
      :disabled="tab.disabled"
      @click="model = tab.value"
      @keydown="onKeydown($event, index)"
    >
      <KIcon v-if="tab.icon" :name="tab.icon" :size="15" />
      {{ tab.label }}
    </button>
    <span
      class="k-tabs__indicator"
      :class="{ 'is-ready': ready }"
      aria-hidden="true"
      :style="{ transform: `translateX(${indicator.left}px)`, width: `${indicator.width}px` }"
    />
  </div>
</template>

<style scoped>
.k-tabs {
  position: relative;
  display: flex;
  align-items: center;
  gap: var(--kl-space-1);
  min-width: 0;
  overflow-x: auto;
  border-bottom: var(--kl-hairline) solid var(--kl-line-2);
  scrollbar-width: none;
}

.k-tabs::-webkit-scrollbar {
  display: none;
}

.k-tabs__item {
  display: inline-flex;
  align-items: center;
  gap: var(--kl-space-3);
  flex: none;
  height: 36px;
  padding: 0 var(--kl-space-6);
  border-radius: var(--kl-radius-sm) var(--kl-radius-sm) 0 0;
  background: transparent;
  color: var(--kl-fg-3);
  font: var(--kl-type-13-strong);
  font-weight: 500;
  white-space: nowrap;
  cursor: pointer;
  transition:
    color var(--kl-dur-fast) ease,
    background-color var(--kl-dur-fast) ease,
    transform var(--kl-press-dur) var(--kl-press-ease);
}

.k-tabs--sm .k-tabs__item {
  height: 30px;
  padding: 0 var(--kl-space-5);
  font: var(--kl-type-12-strong);
}

@media (hover: hover) {
  .k-tabs__item:hover:not(:disabled):not(.is-active) {
    color: var(--kl-fg-1);
    background: var(--kl-bg-hover);
  }
}

.k-tabs__item.is-active {
  color: var(--kl-fg-1);
}

.k-tabs__item:focus-visible {
  outline: var(--kl-focus-ring) solid var(--kl-accent);
  outline-offset: -2px;
}

.k-tabs__item:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.k-tabs__indicator {
  position: absolute;
  left: 0;
  bottom: 0;
  height: 2px;
  border-radius: var(--kl-radius-round);
  background: var(--kl-accent);
  pointer-events: none;
}

.k-tabs__indicator.is-ready {
  transition:
    transform var(--kl-dur) var(--kl-ease),
    width var(--kl-dur) var(--kl-ease);
}

@media (prefers-reduced-motion: reduce) {
  .k-tabs__indicator.is-ready {
    transition: none;
  }
}
</style>
