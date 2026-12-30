<script setup lang="ts">
import { computed, nextTick, ref, useTemplateRef, watch } from 'vue'
import KIcon from './KIcon.vue'

const props = withDefaults(
  defineProps<{
    /** 验证码位数，默认 6，可按需增加（1–12） */
    length?: number
    /** 是否隐藏已输入的内容（显示为圆点） */
    masked?: boolean
    /** masked 模式下是否提供显示 / 隐藏切换按钮 */
    showToggle?: boolean
    disabled?: boolean
    invalid?: boolean
    ariaLabel?: string
  }>(),
  {
    length: 6,
    masked: false,
    showToggle: true,
    disabled: false,
    invalid: false,
    ariaLabel: '验证码',
  },
)

const emit = defineEmits<{ complete: [value: string] }>()
const model = defineModel<string>({ default: '' })

const input = useTemplateRef<HTMLInputElement>('input')
const focused = ref(false)
const activeIndex = ref(0)
const revealed = ref(false)

const safeLength = computed(() => Math.min(12, Math.max(1, Math.round(props.length))))
const digits = computed(() => model.value.replace(/\D/g, '').slice(0, safeLength.value))
const hidden = computed(() => props.masked && !revealed.value)
const boxes = computed(() =>
  Array.from({ length: safeLength.value }, (_, index) => digits.value[index] ?? ''),
)

watch(
  () => props.masked,
  (masked) => {
    if (!masked) revealed.value = false
  },
)

watch(safeLength, () => {
  const trimmed = digits.value.slice(0, safeLength.value)
  if (trimmed !== model.value) model.value = trimmed
})

function syncIndex() {
  const el = input.value
  const start = el?.selectionStart ?? digits.value.length
  activeIndex.value = Math.min(
    Math.max(0, start),
    Math.max(0, safeLength.value - 1),
  )
}

function onInput(event: Event) {
  const el = event.target as HTMLInputElement
  const next = el.value.replace(/\D/g, '').slice(0, safeLength.value)
  if (el.value !== next) el.value = next
  model.value = next
  if (next.length === safeLength.value) emit('complete', next)
  syncIndex()
}

function onInputClick(event: MouseEvent) {
  const el = input.value
  if (!el) return
  const rect = el.getBoundingClientRect()
  if (!rect.width) return
  const ratio = (event.clientX - rect.left) / rect.width
  const index = Math.min(
    digits.value.length,
    Math.max(0, Math.floor(ratio * safeLength.value)),
  )
  nextTick(() => {
    el.setSelectionRange(index, index)
    syncIndex()
  })
}

function onFocus() {
  focused.value = true
  syncIndex()
}

function onBlur() {
  focused.value = false
}

function toggleReveal() {
  revealed.value = !revealed.value
  nextTick(() => input.value?.focus())
}

function focus() {
  input.value?.focus()
}

function clear() {
  model.value = ''
  nextTick(() => input.value?.focus())
}

defineExpose({ focus, clear })
</script>

<template>
  <div
    class="k-otp"
    :class="{
      'is-disabled': disabled,
      'is-invalid': invalid,
      'is-focused': focused,
    }"
  >
    <div class="k-otp__boxes" :style="{ '--k-otp-length': safeLength }">
      <div
        v-for="(char, index) in boxes"
        :key="index"
        class="k-otp__box"
        :class="{
          'is-active': focused && activeIndex === index,
          'is-filled': char !== '',
        }"
      >
        <span v-if="char" class="k-otp__char" :class="{ 'is-mask': hidden }">
          {{ hidden ? '•' : char }}
        </span>
        <span
          v-else-if="focused && activeIndex === index"
          class="k-otp__caret"
          aria-hidden="true"
        />
      </div>

      <input
        ref="input"
        class="k-otp__native"
        :value="digits"
        :type="hidden ? 'password' : 'text'"
        :maxlength="safeLength"
        inputmode="numeric"
        pattern="[0-9]*"
        autocomplete="one-time-code"
        :disabled="disabled"
        :aria-label="ariaLabel"
        :aria-invalid="invalid || undefined"
        @input="onInput"
        @click="onInputClick"
        @keyup="syncIndex"
        @select="syncIndex"
        @focus="onFocus"
        @blur="onBlur"
      />
    </div>

    <button
      v-if="masked && showToggle && !disabled"
      type="button"
      class="k-otp__toggle"
      :aria-label="revealed ? '隐藏验证码' : '显示验证码'"
      :aria-pressed="revealed"
      @click="toggleReveal"
    >
      <KIcon :name="revealed ? 'eye-off' : 'eye'" :size="17" />
    </button>
  </div>
</template>

<style scoped>
.k-otp {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  width: 100%;
}

.k-otp__boxes {
  position: relative;
  display: flex;
  flex: 1;
  gap: 8px;
  min-width: 0;
  max-width: calc(var(--k-otp-length) * 56px);
}

.k-otp__box {
  position: relative;
  flex: 1 1 0;
  display: grid;
  place-items: center;
  min-width: 0;
  max-width: 52px;
  height: 56px;
  border-radius: var(--kl-radius-md);
  background: var(--kl-bg-input);
  box-shadow: inset 0 0 0 var(--kl-hairline) var(--kl-line-4);
  color: var(--kl-fg-1);
  transition: box-shadow var(--kl-dur-fast) ease;
}

@media (hover: hover) {
  .k-otp:not(.is-disabled) .k-otp__boxes:hover .k-otp__box:not(.is-active) {
    box-shadow: inset 0 0 0 var(--kl-hairline) var(--kl-line-selected);
  }
}

.k-otp__box.is-active {
  box-shadow:
    inset 0 0 0 1px var(--kl-accent),
    0 0 0 3px var(--kl-accent-soft);
}

.k-otp.is-invalid .k-otp__box {
  box-shadow: inset 0 0 0 var(--kl-hairline) var(--kl-danger);
}

.k-otp.is-invalid .k-otp__box.is-active {
  box-shadow:
    inset 0 0 0 1px var(--kl-danger),
    0 0 0 3px var(--kl-danger-wash);
}

.k-otp__char {
  font: 600 calc(20px * var(--kl-text-scale)) / calc(28px * var(--kl-text-scale))
    var(--kl-font-sans);
  font-variant-numeric: tabular-nums;
  line-height: calc(28px * var(--kl-text-scale));
}

.k-otp__char.is-mask {
  font-size: calc(22px * var(--kl-text-scale));
  letter-spacing: 0;
}

.k-otp__caret {
  width: 2px;
  height: 22px;
  border-radius: 1px;
  background: var(--kl-accent);
  animation: k-otp-blink 1.1s steps(1, end) infinite;
}

@keyframes k-otp-blink {
  50% {
    opacity: 0;
  }
}

.k-otp__native {
  position: absolute;
  inset: 0;
  z-index: 1;
  width: 100%;
  height: 100%;
  margin: 0;
  padding: 0;
  border: 0;
  outline: none;
  background: transparent;
  color: transparent;
  caret-color: transparent;
  opacity: 0;
  cursor: text;
  font-size: 16px;
}

.k-otp.is-disabled .k-otp__native {
  cursor: not-allowed;
}

.k-otp__toggle {
  flex: none;
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  border: 0;
  border-radius: var(--kl-radius-sm);
  background: transparent;
  color: var(--kl-fg-2);
  cursor: pointer;
  transition:
    background-color var(--kl-dur-fast) ease,
    color var(--kl-dur-fast) ease,
    transform var(--kl-press-dur) var(--kl-press-ease);
}

@media (hover: hover) {
  .k-otp__toggle:hover {
    background: var(--kl-bg-hover);
    color: var(--kl-fg-1);
  }
}

.k-otp__toggle:focus-visible {
  outline: var(--kl-focus-ring) solid var(--kl-accent);
  outline-offset: 2px;
}

.k-otp.is-disabled {
  opacity: 0.5;
}

@media (max-width: 480px) {
  .k-otp__boxes {
    gap: 6px;
  }
  .k-otp__box {
    height: 48px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .k-otp__box,
  .k-otp__toggle {
    transition: none;
  }
  .k-otp__caret {
    animation: none;
  }
}
</style>
