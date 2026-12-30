<script setup lang="ts">
withDefaults(
  defineProps<{
    active?: boolean
    disabled?: boolean
    rail?: boolean
    iconOnly?: boolean
  }>(),
  {
    active: false,
    disabled: false,
    rail: false,
    iconOnly: false,
  },
)

defineEmits<{ select: [] }>()
</script>

<template>
  <button
    type="button"
    class="k-side-item"
    :class="{ 'is-active': active, 'is-rail': rail }"
    :disabled="disabled"
    :aria-current="active ? 'page' : undefined"
    :title="rail ? undefined : undefined"
    @click="$emit('select')"
  >
    <span class="k-side-item__icon"><slot name="icon" /></span>
    <span v-if="!rail && !iconOnly" class="k-side-item__label"><slot /></span>
    <span v-if="!rail && !iconOnly && $slots.trailing" class="k-side-item__trailing">
      <slot name="trailing" />
    </span>
  </button>
</template>

<style scoped>
.k-side-item {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  height: 32px;
  padding: 0 8px;
  border: 0;
  border-radius: var(--kl-radius-md);
  background: transparent;
  color: var(--kl-fg-1);
  font: var(--kl-type-14);
  text-align: left;
  cursor: pointer;
  user-select: none;
}

.k-side-item.is-rail {
  justify-content: center;
  padding: 0;
}

@media (hover: hover) {
  .k-side-item:hover:not(:disabled) {
    background: var(--kl-bg-hover);
  }
}

.k-side-item.is-active {
  background: var(--kl-bg-hover);
}

.k-side-item:focus-visible {
  outline: var(--kl-focus-ring) solid var(--kl-accent);
  outline-offset: -2px;
}

.k-side-item:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.k-side-item__icon {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 20px;
  color: var(--kl-fg-3);
}

.k-side-item.is-active .k-side-item__icon {
  color: var(--kl-fg-1);
}

.k-side-item__label {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.k-side-item__trailing {
  flex: none;
  color: var(--kl-fg-4);
  font: var(--kl-type-12);
}
</style>
