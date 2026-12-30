<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, reactive, ref, useTemplateRef, watch } from 'vue'
import type { KSegmentOption } from './types'

const model = defineModel<string>({ default: '' })

const props = withDefaults(
  defineProps<{
    options: KSegmentOption[]
    size?: 'md' | 'sm'
    ariaLabel?: string
  }>(),
  {
    size: 'md',
    ariaLabel: '分段选择',
  },
)

const track = useTemplateRef<HTMLDivElement>('track')
const thumb = reactive({ left: 0, width: 0 })
const ready = ref(false)
let observer: ResizeObserver | undefined
let frame = 0

/** 读取当前选中项的位置与宽度，驱动滑块左右移动 */
function measure() {
  const root = track.value
  if (!root) return
  const active = root.querySelector<HTMLElement>('.k-segment__item.is-active')
  if (!active) {
    thumb.width = 0
    return
  }
  thumb.left = active.offsetLeft
  thumb.width = active.offsetWidth
}

function scheduleMeasure() {
  window.cancelAnimationFrame(frame)
  frame = window.requestAnimationFrame(() => {
    measure()
    if (!ready.value) ready.value = true
  })
}

watch(
  () => [model.value, props.options, props.size],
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
      track.value
        .querySelectorAll<HTMLElement>('.k-segment__item')
        .forEach((item) => observer?.observe(item))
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
    class="k-segment"
    :class="`k-segment--${size}`"
    role="tablist"
    :aria-label="ariaLabel"
  >
    <span
      class="k-segment__thumb"
      :class="{ 'is-ready': ready }"
      aria-hidden="true"
      :style="{ transform: `translateX(${thumb.left}px)`, width: `${thumb.width}px` }"
    />
    <button
      v-for="option in options"
      :key="option.value"
      type="button"
      role="tab"
      class="k-segment__item"
      :class="{ 'is-active': model === option.value }"
      :aria-selected="model === option.value"
      :disabled="option.disabled"
      @click="model = option.value"
    >
      {{ option.label }}
    </button>
  </div>
</template>

<style scoped>
.k-segment {
  position: relative;
  display: inline-flex;
  gap: 2px;
  padding: 4px;
  border-radius: var(--kl-radius-lg);
  background: var(--kl-bg-hover);
}

.k-segment--sm {
  padding: 2px;
}

/* 选中指示块：在选项之间左右滑动，而不是直接切换背景 */
.k-segment__thumb {
  position: absolute;
  top: 4px;
  bottom: 4px;
  left: 0;
  z-index: 0;
  border-radius: var(--kl-radius-md);
  background: var(--kl-bg-surface);
  box-shadow: 0 0 0 var(--kl-hairline) var(--kl-line-2);
  pointer-events: none;
}

.k-segment--sm .k-segment__thumb {
  top: 2px;
  bottom: 2px;
}

.k-segment__thumb.is-ready {
  transition:
    transform var(--kl-dur) var(--kl-ease),
    width var(--kl-dur) var(--kl-ease);
}

.k-segment__item {
  position: relative;
  z-index: 1;
  height: 32px;
  padding: 0 14px;
  border: 0;
  border-radius: var(--kl-radius-md);
  background: transparent;
  color: var(--kl-fg-2);
  font: var(--kl-type-13-strong);
  font-weight: 500;
  white-space: nowrap;
  cursor: pointer;
  transition:
    color var(--kl-dur-fast) ease,
    transform var(--kl-press-dur) var(--kl-press-ease);
}

.k-segment--sm .k-segment__item {
  height: 28px;
  padding: 0 10px;
  border-radius: var(--kl-radius-md);
  font: var(--kl-type-12-strong);
}

@media (hover: hover) {
  .k-segment__item:hover:not(:disabled) {
    color: var(--kl-fg-1);
  }
}

.k-segment__item.is-active {
  color: var(--kl-fg-1);
}

.k-segment__item:focus-visible {
  outline: var(--kl-focus-ring) solid var(--kl-accent);
  outline-offset: -2px;
}

.k-segment__item:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

@media (prefers-reduced-motion: reduce) {
  .k-segment__thumb.is-ready {
    transition: none;
  }
}
</style>
