<script setup lang="ts">
import { nextTick, onBeforeUnmount, useTemplateRef, watch } from 'vue'
import KIcon from './KIcon.vue'

const props = withDefaults(
  defineProps<{
    open: boolean
    labelledBy?: string
    title?: string
    description?: string
    width?: number
    closeOnMask?: boolean
  }>(),
  {
    labelledBy: '',
    title: '',
    description: '',
    width: 380,
    closeOnMask: true,
  },
)

const emit = defineEmits<{ close: [] }>()

const panel = useTemplateRef<HTMLElement>('panel')
let previousFocus: HTMLElement | null = null
let titleId = `k-modal-title-${Math.random().toString(36).slice(2, 9)}`

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    event.preventDefault()
    emit('close')
    return
  }
  if (event.key !== 'Tab' || !panel.value) return
  // 简单焦点陷阱：Tab 在弹窗内循环
  const focusables = Array.from(
    panel.value.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
    ),
  ).filter((el) => el.offsetParent !== null || el === document.activeElement)
  if (!focusables.length) {
    event.preventDefault()
    panel.value.focus()
    return
  }
  const first = focusables[0]!
  const last = focusables[focusables.length - 1]!
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault()
    last.focus()
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault()
    first.focus()
  }
}

function onMask() {
  if (props.closeOnMask) emit('close')
}

watch(
  () => props.open,
  async (open) => {
    if (open) {
      previousFocus = document.activeElement as HTMLElement | null
      await nextTick()
      panel.value?.focus()
      window.addEventListener('keydown', onKeydown)
    } else {
      window.removeEventListener('keydown', onKeydown)
      previousFocus?.focus?.()
      previousFocus = null
    }
  },
)

onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))
</script>

<template>
  <Teleport to="body">
    <Transition name="k-modal">
      <div v-if="open" class="k-modal" role="presentation">
        <div class="k-modal__mask" @click="onMask" />
        <div
          ref="panel"
          class="k-modal__panel"
          role="dialog"
          aria-modal="true"
          :aria-labelledby="labelledBy || (title ? titleId : undefined)"
          :aria-describedby="description ? `${titleId}-desc` : undefined"
          tabindex="-1"
          :style="{ width: `min(${width}px, 100%)` }"
        >
          <header v-if="title || $slots.header" class="k-modal__header">
            <slot name="header">
              <div class="k-modal__heading">
                <h2 :id="titleId" class="k-modal__title">{{ title }}</h2>
                <p v-if="description" :id="`${titleId}-desc`" class="k-modal__desc">
                  {{ description }}
                </p>
              </div>
              <button type="button" class="k-modal__close" aria-label="关闭" @click="emit('close')">
                <KIcon name="close" :size="16" />
              </button>
            </slot>
          </header>
          <div class="k-modal__body">
            <slot />
          </div>
          <footer v-if="$slots.footer" class="k-modal__footer">
            <slot name="footer" />
          </footer>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.k-modal {
  position: fixed;
  inset: 0;
  z-index: var(--kl-z-modal);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
}

.k-modal__mask {
  position: absolute;
  inset: 0;
  background: var(--kl-bg-mask);
}

.k-modal__panel {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  gap: 20px;
  max-height: calc(100vh - 48px);
  padding: 24px;
  overflow: auto;
  border: 0;
  border-radius: var(--kl-radius-panel);
  background: var(--kl-bg-raised);
  box-shadow: var(--kl-elev-high);
  outline: none;
}

.k-modal__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
}

.k-modal__heading {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.k-modal__title {
  margin: 0;
  font: var(--kl-type-17);
  font-weight: 600;
  color: var(--kl-fg-1);
}

.k-modal__desc {
  margin: 0;
  font: var(--kl-type-13);
  color: var(--kl-fg-2);
}

.k-modal__close {
  flex: none;
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  border-radius: var(--kl-radius-sm);
  color: var(--kl-fg-2);
  cursor: pointer;
}

@media (hover: hover) {
  .k-modal__close:hover {
    background: var(--kl-bg-hover);
    color: var(--kl-fg-1);
  }
}

.k-modal__body {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
}

.k-modal__footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

.k-modal-enter-active,
.k-modal-leave-active {
  transition: opacity var(--kl-dur) var(--kl-ease);
}

.k-modal-enter-from,
.k-modal-leave-to {
  opacity: 0;
}

@media (prefers-reduced-motion: reduce) {
  .k-modal-enter-active,
  .k-modal-leave-active {
    transition: none;
  }
}
</style>
