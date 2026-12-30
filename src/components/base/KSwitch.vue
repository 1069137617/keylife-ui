<script setup lang="ts">
const model = defineModel<boolean>({ default: false })

withDefaults(
  defineProps<{
    disabled?: boolean
    label?: string
    description?: string
  }>(),
  {
    disabled: false,
    label: '',
    description: '',
  },
)
</script>

<template>
  <label class="k-switch-row" :class="{ 'is-disabled': disabled }">
    <span v-if="label || description" class="k-switch-row__text">
      <span v-if="label" class="k-switch-row__label">{{ label }}</span>
      <span v-if="description" class="k-switch-row__desc">{{ description }}</span>
    </span>
    <button
      type="button"
      role="switch"
      class="k-switch"
      :aria-checked="model"
      :aria-label="label || undefined"
      :disabled="disabled"
      @click="model = !model"
    >
      <span class="k-switch__thumb" />
    </button>
  </label>
</template>

<style scoped>
.k-switch-row {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
}

.k-switch-row.is-disabled {
  cursor: not-allowed;
  opacity: 0.5;
}

.k-switch-row__text {
  display: flex;
  flex-direction: column;
  gap: 1px;
  min-width: 0;
}

.k-switch-row__label {
  font: var(--kl-type-14);
  color: var(--kl-fg-1);
}

.k-switch-row__desc {
  font: var(--kl-type-12);
  color: var(--kl-fg-3);
}

.k-switch {
  position: relative;
  flex: none;
  width: 36px;
  height: 20px;
  padding: 2px;
  border: 0;
  border-radius: var(--kl-radius-round);
  corner-shape: round;
  background: var(--kl-line-3);
  cursor: pointer;
  transition:
    background-color var(--kl-dur-fast) ease,
    transform var(--kl-press-dur) var(--kl-press-ease);
}

.k-switch[aria-checked='true'] {
  background: var(--kl-ink);
}

.k-switch:focus-visible {
  outline: var(--kl-focus-ring) solid var(--kl-accent);
  outline-offset: 2px;
}

.k-switch:disabled {
  cursor: not-allowed;
}

.k-switch__thumb {
  display: block;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  corner-shape: round;
  background: var(--kl-switch-thumb);
  transition: transform var(--kl-dur-fast) ease;
}

.k-switch[aria-checked='false'] .k-switch__thumb {
  background: var(--kl-switch-thumb);
}

.k-switch[aria-checked='true'] .k-switch__thumb {
  transform: translateX(16px);
  background: var(--kl-ink-foreground);
}
</style>
