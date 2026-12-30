<script setup lang="ts">
withDefaults(
  defineProps<{
    tone?: 'neutral' | 'accent' | 'success' | 'warn' | 'danger' | 'done'
    size?: 'sm' | 'md'
  }>(),
  {
    tone: 'neutral',
    size: 'sm',
  },
)
</script>

<template>
  <span class="k-tag" :class="[`k-tag--${tone}`, `k-tag--${size}`]">
    <slot />
  </span>
</template>

<style scoped>
.k-tag {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 18px;
  padding: 0 7px;
  border-radius: var(--kl-radius-round);
  corner-shape: round;
  font: var(--kl-type-11-strong);
  line-height: 14px;
  white-space: nowrap;
}

.k-tag--md {
  height: 22px;
  padding: 0 9px;
  font: var(--kl-type-12-strong);
}

.k-tag--neutral {
  background: var(--kl-tag-bg);
  color: var(--kl-fg-2);
}

.k-tag--accent {
  background: var(--kl-accent-weak);
  color: var(--kl-fg-link);
}

.k-tag--success {
  background: var(--kl-ok-soft);
  color: var(--kl-ok);
}

.k-tag--warn {
  background: var(--kl-warn-soft);
  color: var(--kl-warn-text);
}

.k-tag--danger {
  background: var(--kl-danger-wash);
  color: var(--kl-danger);
}

.k-tag--done {
  background: color-mix(in srgb, var(--kl-done) 14%, transparent);
  color: var(--kl-done);
}
</style>
