<script setup lang="ts">
withDefaults(
  defineProps<{
    state?: 'idle' | 'running' | 'done' | 'error'
    step?: boolean
  }>(),
  {
    state: 'idle',
    step: false,
  },
)
</script>

<template>
  <span class="k-dot" :class="[`k-dot--${state}`, { 'k-dot--step': step }]" aria-hidden="true">
    <svg
      v-if="step && state === 'done'"
      viewBox="0 0 24 24"
      width="10"
      height="10"
      fill="none"
      stroke="currentColor"
      stroke-width="3.5"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="M5 12.5l4.5 4.5L19 7" />
    </svg>
  </span>
</template>

<style scoped>
.k-dot {
  flex: none;
  display: inline-grid;
  place-items: center;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  corner-shape: round;
  background: var(--kl-idle);
}

.k-dot--running {
  border: 2px solid var(--kl-line-3);
  border-top-color: var(--kl-accent);
  background: transparent;
  animation: k-dot-spin 800ms linear infinite;
}

.k-dot--done {
  background: var(--kl-ok);
}

.k-dot--error {
  background: var(--kl-danger);
}

.k-dot--step {
  width: 14px;
  height: 14px;
  background: transparent;
  border: 1.5px solid var(--kl-fg-4);
  color: var(--kl-ok);
}

.k-dot--step.k-dot--running {
  border-color: var(--kl-line-3);
  border-top-color: var(--kl-accent);
}

.k-dot--step.k-dot--done {
  border-color: var(--kl-ok);
  background: var(--kl-ok-soft);
}

.k-dot--step.k-dot--error {
  border-color: var(--kl-danger);
  background: transparent;
}

@keyframes k-dot-spin {
  to {
    transform: rotate(360deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .k-dot--running {
    animation-duration: 2400ms;
  }
}
</style>
