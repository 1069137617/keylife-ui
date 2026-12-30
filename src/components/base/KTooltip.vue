<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, useTemplateRef } from 'vue'

const props = withDefaults(
  defineProps<{
    text: string
    placement?: 'top' | 'bottom' | 'left' | 'right'
    shortcut?: string
    delay?: number
  }>(),
  {
    placement: 'top',
    shortcut: '',
    delay: 150,
  },
)

const open = ref(false)
const trigger = useTemplateRef<HTMLElement>('trigger')
const tip = useTemplateRef<HTMLElement>('tip')
const style = ref<Record<string, string>>({})
let timer: number | undefined

function show() {
  window.clearTimeout(timer)
  timer = window.setTimeout(async () => {
    open.value = true
    await nextTick()
    place()
  }, props.delay)
}

function hide() {
  window.clearTimeout(timer)
  open.value = false
}

function place() {
  const anchor = trigger.value?.getBoundingClientRect()
  const rect = tip.value?.getBoundingClientRect()
  if (!anchor || !rect) return
  const margin = 12
  const gap = 8
  let top = 0
  let left = 0

  switch (props.placement) {
    case 'bottom':
      top = anchor.bottom + gap
      left = anchor.left + anchor.width / 2 - rect.width / 2
      break
    case 'left':
      top = anchor.top + anchor.height / 2 - rect.height / 2
      left = anchor.left - gap - rect.width
      break
    case 'right':
      top = anchor.top + anchor.height / 2 - rect.height / 2
      left = anchor.right + gap
      break
    default:
      top = anchor.top - gap - rect.height
      left = anchor.left + anchor.width / 2 - rect.width / 2
  }

  left = Math.min(window.innerWidth - margin - rect.width, Math.max(margin, left))
  top = Math.min(window.innerHeight - margin - rect.height, Math.max(margin, top))
  style.value = { top: `${Math.round(top)}px`, left: `${Math.round(left)}px` }
}

onBeforeUnmount(() => window.clearTimeout(timer))
</script>

<template>
  <span
    ref="trigger"
    class="k-tip-trigger"
    @mouseenter="show"
    @mouseleave="hide"
    @focusin="show"
    @focusout="hide"
  >
    <slot />
    <Teleport to="body">
      <Transition name="k-tip">
        <span
          v-if="open"
          ref="tip"
          class="k-tip"
          role="tooltip"
          :style="style"
        >
          {{ text }}
          <kbd v-if="shortcut" class="k-tip__key">{{ shortcut }}</kbd>
        </span>
      </Transition>
    </Teleport>
  </span>
</template>

<style scoped>
.k-tip-trigger {
  display: inline-flex;
}

.k-tip {
  position: fixed;
  z-index: var(--kl-z-tooltip);
  display: inline-flex;
  align-items: center;
  gap: 6px;
  max-width: min(50vw, calc(100vw - 24px));
  padding: 3px 7px;
  border-radius: var(--kl-radius-sm);
  background: var(--kl-tooltip-bg);
  color: var(--kl-tooltip-fg);
  font: var(--kl-type-13);
  white-space: pre-line;
  pointer-events: none;
}

.k-tip__key {
  padding: 0 4px;
  border-radius: var(--kl-radius-xs);
  background: color-mix(in srgb, var(--kl-tooltip-bg), white 18%);
  font: var(--kl-type-11-strong);
}

.k-tip-enter-active,
.k-tip-leave-active {
  transition: opacity 150ms ease-in-out;
}

.k-tip-enter-from,
.k-tip-leave-to {
  opacity: 0;
}

@media (prefers-reduced-motion: reduce) {
  .k-tip-enter-active,
  .k-tip-leave-active {
    transition: none;
  }
}
</style>
