<script setup lang="ts">
import KIcon from './KIcon.vue'
import type { IconName } from './icons'

withDefaults(
  defineProps<{
    icon?: IconName
    danger?: boolean
    disabled?: boolean
    checked?: boolean
    shortcut?: string
  }>(),
  {
    danger: false,
    disabled: false,
    checked: false,
    shortcut: '',
  },
)

defineEmits<{ select: [] }>()
</script>

<template>
  <button
    type="button"
    class="k-menu-item"
    :class="{ 'is-danger': danger }"
    role="menuitem"
    :aria-disabled="disabled || undefined"
    :disabled="disabled"
    @click="$emit('select')"
  >
    <span class="k-menu-item__icon">
      <slot name="icon">
        <KIcon v-if="icon" :name="icon" :size="14" />
      </slot>
    </span>
    <span class="k-menu-item__label"><slot /></span>
    <span v-if="checked" class="k-menu-item__check" aria-hidden="true">
      <KIcon name="check" :size="13" />
    </span>
    <span v-if="shortcut" class="k-menu-item__shortcut">{{ shortcut }}</span>
  </button>
</template>

<style scoped>
.k-menu-item {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  padding: 5px 8px;
  border: 0;
  border-radius: var(--kl-radius-md);
  background: transparent;
  color: var(--kl-fg-1);
  font: var(--kl-type-13);
  text-align: left;
  cursor: pointer;
  white-space: nowrap;
}

@media (hover: hover) {
  .k-menu-item:hover:not(:disabled) {
    background: var(--kl-bg-hover);
  }
}

.k-menu-item:focus-visible {
  outline: var(--kl-focus-ring) solid var(--kl-accent);
  outline-offset: -2px;
  background: var(--kl-bg-hover);
}

.k-menu-item:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.k-menu-item.is-danger {
  color: var(--kl-danger);
}

.k-menu-item__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 14px;
  height: 14px;
  color: var(--kl-fg-3);
}

.k-menu-item.is-danger .k-menu-item__icon {
  color: inherit;
}

.k-menu-item__label {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
}

.k-menu-item__check {
  display: inline-flex;
  color: var(--kl-fg-2);
}

.k-menu-item__shortcut {
  margin-left: auto;
  padding-left: 16px;
  font: var(--kl-type-12);
  color: var(--kl-fg-4);
}
</style>
