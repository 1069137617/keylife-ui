<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'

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

const popping = ref(false)
let popFrame = 0
let popTimer: number | undefined

/** 勾选状态变化：方框先压扁再弹回（只做缩放，不产生任何位移） */
function pop() {
  popping.value = false
  window.cancelAnimationFrame(popFrame)
  window.clearTimeout(popTimer)
  popFrame = window.requestAnimationFrame(() => {
    popping.value = true
    popTimer = window.setTimeout(() => {
      popping.value = false
    }, 360)
  })
}

onBeforeUnmount(() => {
  window.cancelAnimationFrame(popFrame)
  window.clearTimeout(popTimer)
})
</script>

<template>
  <label class="k-check" :class="{ 'is-disabled': disabled }">
    <input v-model="model" type="checkbox" class="k-check__native" :disabled="disabled" @change="pop" />
    <span class="k-check__box" :class="{ 'is-popping': popping }" aria-hidden="true">
      <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
        <path d="M5 12.5l4.5 4.5L19 7" />
      </svg>
    </span>
    <span v-if="label || description" class="k-check__text">
      <span v-if="label" class="k-check__label">{{ label }}</span>
      <span v-if="description" class="k-check__desc">{{ description }}</span>
    </span>
  </label>
</template>

<style scoped>
.k-check {
  display: inline-flex;
  align-items: flex-start;
  gap: 8px;
  cursor: pointer;
  user-select: none;
}

.k-check.is-disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.k-check__native {
  position: absolute;
  opacity: 0;
  width: 1px;
  height: 1px;
  margin: 0;
  pointer-events: none;
}

.k-check__box {
  flex: none;
  display: grid;
  place-items: center;
  width: 16px;
  height: 16px;
  margin-top: 3px;
  border: var(--kl-hairline) solid var(--kl-line-4);
  border-radius: var(--kl-radius-xs);
  background: var(--kl-bg-input);
  color: transparent;
  transition:
    background-color var(--kl-dur-fast) ease,
    border-color var(--kl-dur-fast) ease,
    color var(--kl-dur-fast) ease,
    transform var(--kl-press-dur) var(--kl-press-ease);
}

/* 按下时只有方框本体收缩，标签文字保持不动 */
.k-check:not(.is-disabled):active .k-check__box {
  transform: scale(var(--kl-check-press-scale));
}

/* 勾选 / 取消时方框压扁后弹性放大回原尺寸 */
.k-check__box.is-popping {
  animation: k-check-pop var(--kl-dur-slow) var(--kl-press-ease);
}

@keyframes k-check-pop {
  from {
    transform: scale(0.8);
  }
  to {
    transform: scale(1);
  }
}

.k-check__native:checked + .k-check__box {
  border-color: var(--kl-ink);
  background: var(--kl-ink);
  color: var(--kl-ink-foreground);
}

.k-check__native:indeterminate + .k-check__box {
  border-color: var(--kl-ink);
  background: var(--kl-ink);
}

.k-check__native:focus-visible + .k-check__box {
  outline: var(--kl-focus-ring) solid var(--kl-accent);
  outline-offset: 2px;
}

.k-check__text {
  display: flex;
  flex-direction: column;
  gap: 1px;
  min-width: 0;
}

.k-check__label {
  font: var(--kl-type-14);
  color: var(--kl-fg-1);
}

.k-check__desc {
  font: var(--kl-type-12);
  color: var(--kl-fg-3);
}

@media (prefers-reduced-motion: reduce) {
  .k-check__box {
    transition: none;
  }
  .k-check:not(.is-disabled):active .k-check__box {
    transform: none;
  }
  .k-check__box.is-popping {
    animation: none;
  }
}
</style>
