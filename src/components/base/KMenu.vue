<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, useTemplateRef, watch } from 'vue'

const props = withDefaults(
  defineProps<{
    open: boolean
    anchor: HTMLElement | null
    minWidth?: number
    label?: string
    placement?: 'bottom-start' | 'bottom-end' | 'top-start' | 'top-end'
  }>(),
  {
    minWidth: 160,
    label: '菜单',
    placement: 'bottom-start',
  },
)

const emit = defineEmits<{ close: [] }>()

const panel = useTemplateRef<HTMLElement>('panel')
const style = ref<Record<string, string>>({})

function place() {
  const anchor = props.anchor?.getBoundingClientRect()
  const rect = panel.value?.getBoundingClientRect()
  if (!anchor || !rect) return

  const margin = 12
  const gap = 4
  const wantTop = props.placement.startsWith('top')
  const wantEnd = props.placement.endsWith('end')

  let top = wantTop ? anchor.top - gap - rect.height : anchor.bottom + gap
  if (!wantTop && top + rect.height > window.innerHeight - margin) {
    top = Math.max(margin, anchor.top - gap - rect.height)
  }
  if (wantTop && top < margin) {
    top = Math.min(window.innerHeight - margin - rect.height, anchor.bottom + gap)
  }

  let left = wantEnd ? anchor.right - rect.width : anchor.left
  if (left + rect.width > window.innerWidth - margin) {
    left = window.innerWidth - margin - rect.width
  }
  left = Math.max(margin, left)

  style.value = {
    top: `${Math.round(top)}px`,
    left: `${Math.round(left)}px`,
    minWidth: `${props.minWidth}px`,
  }
}

function onPointerDown(event: PointerEvent) {
  const target = event.target as Node
  if (panel.value?.contains(target) || props.anchor?.contains(target)) return
  emit('close')
}

function focusables(): HTMLElement[] {
  if (!panel.value) return []
  return Array.from(
    panel.value.querySelectorAll<HTMLElement>(
      '[role="menuitem"]:not([disabled]), [role="menuitemradio"]:not([disabled]), button:not([disabled])',
    ),
  )
}

function focusAnchor() {
  const anchor = props.anchor
  if (!anchor) return
  const target = anchor.matches('button, [href], input, [tabindex]')
    ? anchor
    : anchor.querySelector<HTMLElement>('button, [href], input, [tabindex]')
  ;(target ?? anchor).focus?.()
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    event.preventDefault()
    emit('close')
    focusAnchor()
    return
  }
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    const items = focusables()
    if (!items.length) return
    event.preventDefault()
    const index = items.indexOf(document.activeElement as HTMLElement)
    const next =
      event.key === 'ArrowDown'
        ? (index + 1 + items.length) % items.length
        : (index - 1 + items.length) % items.length
    items[next]?.focus()
  }
}

function bind() {
  window.addEventListener('pointerdown', onPointerDown, true)
  window.addEventListener('keydown', onKeydown)
  window.addEventListener('resize', place)
  window.addEventListener('scroll', place, true)
}

function unbind() {
  window.removeEventListener('pointerdown', onPointerDown, true)
  window.removeEventListener('keydown', onKeydown)
  window.removeEventListener('resize', place)
  window.removeEventListener('scroll', place, true)
}

watch(
  () => props.open,
  async (open) => {
    if (open) {
      await nextTick()
      place()
      bind()
      await nextTick()
      focusables()[0]?.focus()
    } else {
      unbind()
    }
  },
)

onBeforeUnmount(unbind)
</script>

<template>
  <Teleport to="body">
    <Transition name="k-menu">
      <div
        v-if="open"
        ref="panel"
        class="k-menu"
        role="menu"
        :aria-label="label"
        :style="style"
      >
        <slot />
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.k-menu {
  position: fixed;
  z-index: var(--kl-z-menu);
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 4px;
  border: 0;
  border-radius: var(--kl-radius-lg);
  background: var(--kl-menu-fill);
  backdrop-filter: var(--kl-menu-blur);
  -webkit-backdrop-filter: var(--kl-menu-blur);
  box-shadow: var(--kl-elev-low);
}

.k-menu-enter-active {
  transition: opacity 120ms ease-out;
}

.k-menu-leave-active {
  transition: opacity 100ms ease-in;
}

.k-menu-enter-from,
.k-menu-leave-to {
  opacity: 0;
}

@media (prefers-reduced-motion: reduce) {
  .k-menu-enter-active,
  .k-menu-leave-active {
    transition: none;
  }
}
</style>
