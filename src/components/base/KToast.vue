<script setup lang="ts">
import { useToast } from '@/composables/useToast'

const { toasts, dismiss } = useToast()
</script>

<template>
  <Teleport to="body">
    <div class="k-toast-region" aria-live="polite" aria-atomic="false">
      <TransitionGroup name="k-toast">
        <div v-for="toast in toasts" :key="toast.id" class="k-toast" role="status">
          <span class="k-toast__message">{{ toast.message }}</span>
          <button
            v-if="toast.actionLabel"
            type="button"
            class="k-toast__action"
            @click="
              () => {
                toast.onAction?.()
                dismiss(toast.id)
              }
            "
          >
            {{ toast.actionLabel }}
          </button>
        </div>
      </TransitionGroup>
    </div>
  </Teleport>
</template>

<style scoped>
.k-toast-region {
  position: fixed;
  top: 40px;
  left: 50%;
  z-index: var(--kl-z-toast);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  transform: translateX(-50%);
  pointer-events: none;
}

.k-toast {
  display: flex;
  align-items: center;
  gap: 16px;
  max-width: min(640px, calc(100vw - 48px));
  padding: 12px 16px;
  border-radius: var(--kl-radius-lg);
  background: var(--kl-toast-bg);
  color: var(--kl-toast-fg);
  font: var(--kl-type-14);
  box-shadow: var(--kl-elev-toast);
  pointer-events: auto;
}

.k-toast__message {
  min-width: 0;
}

.k-toast__action {
  flex: none;
  color: var(--kl-toast-action);
  font: var(--kl-type-14-strong);
  cursor: pointer;
}

.k-toast__action:focus-visible {
  outline: var(--kl-focus-ring) solid var(--kl-accent);
  outline-offset: 2px;
  border-radius: var(--kl-radius-xs);
}

.k-toast-enter-active {
  transition:
    opacity 160ms ease-out,
    transform 160ms ease-out;
}

.k-toast-leave-active {
  transition:
    opacity 1000ms ease,
    transform 1000ms ease;
}

.k-toast-enter-from {
  opacity: 0;
  transform: translateY(-6px);
}

.k-toast-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}

@media (prefers-reduced-motion: reduce) {
  .k-toast-enter-active,
  .k-toast-leave-active {
    transition: none;
  }
}
</style>
