<script setup lang="ts">
withDefaults(
  defineProps<{
    variant?: 'primary' | 'ghost' | 'outline' | 'toolbar' | 'danger'
    size?: 'md' | 'sm'
    disabled?: boolean
    loading?: boolean
    type?: 'button' | 'submit' | 'reset'
    block?: boolean
  }>(),
  {
    variant: 'ghost',
    size: 'md',
    disabled: false,
    loading: false,
    type: 'button',
    block: false,
  },
)
</script>

<template>
  <button
    :type="type"
    class="k-btn"
    :class="[`k-btn--${variant}`, `k-btn--${size}`, { 'k-btn--block': block }]"
    :disabled="disabled || loading"
    :aria-busy="loading || undefined"
  >
    <span v-if="loading" class="k-btn__spinner" aria-hidden="true" />
    <slot name="leading" />
    <slot />
    <slot name="trailing" />
  </button>
</template>

<style scoped>
.k-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  height: 36px;
  padding: 0 14px;
  border: 0;
  border-radius: var(--kl-radius-md);
  background: transparent;
  color: var(--kl-fg-1);
  font: var(--kl-type-14-strong);
  font-weight: 400;
  white-space: nowrap;
  cursor: pointer;
  user-select: none;
  transition:
    background-color var(--kl-dur-fast) ease,
    color var(--kl-dur-fast) ease,
    opacity var(--kl-dur-fast) ease,
    transform var(--kl-press-dur) var(--kl-press-ease);
}

.k-btn:focus-visible {
  outline: var(--kl-focus-ring) solid var(--kl-accent);
  outline-offset: 2px;
}

.k-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.k-btn--block {
  display: flex;
  width: 100%;
}

.k-btn--sm {
  height: 28px;
  padding: 0 10px;
  border-radius: var(--kl-radius-sm);
  font: var(--kl-type-12-strong);
}

.k-btn--primary {
  background: var(--kl-ink);
  color: var(--kl-ink-foreground);
}

@media (hover: hover) {
  .k-btn--primary:hover:not(:disabled) {
    background: var(--kl-ink-hover);
  }
}

.k-btn--ghost {
  color: var(--kl-fg-1);
}

@media (hover: hover) {
  .k-btn--ghost:hover:not(:disabled) {
    background: var(--kl-bg-hover);
  }
}

.k-btn--ghost:active:not(:disabled) {
  background: var(--kl-bg-active);
}

.k-btn--outline {
  box-shadow: inset 0 0 0 var(--kl-hairline) var(--kl-line-3);
}

@media (hover: hover) {
  .k-btn--outline:hover:not(:disabled) {
    background: var(--kl-bg-hover);
  }
}

.k-btn--outline:active:not(:disabled) {
  background: var(--kl-bg-active);
}

.k-btn--toolbar {
  background: var(--kl-bg-hover-solid);
  color: var(--kl-fg-1);
}

@media (hover: hover) {
  .k-btn--toolbar:hover:not(:disabled) {
    background: var(--kl-bg-hover-strong);
  }
}

.k-btn--danger {
  color: var(--kl-danger);
}

@media (hover: hover) {
  .k-btn--danger:hover:not(:disabled) {
    background: var(--kl-bg-danger-hover);
  }
}

.k-btn__spinner {
  width: 14px;
  height: 14px;
  border: 2px solid currentColor;
  border-right-color: transparent;
  border-radius: 50%;
  corner-shape: round;
  animation: k-btn-spin 800ms linear infinite;
}

@keyframes k-btn-spin {
  to {
    transform: rotate(360deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .k-btn__spinner {
    animation-duration: 2400ms;
  }
}
</style>
