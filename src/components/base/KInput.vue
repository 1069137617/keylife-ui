<script setup lang="ts">
import { computed, useId, useTemplateRef } from 'vue'

const model = defineModel<string>({ default: '' })

const props = withDefaults(
  defineProps<{
    invalid?: boolean
    disabled?: boolean
    placeholder?: string
    label?: string
    hint?: string
    error?: string
    id?: string
    type?: string
    clearable?: boolean
  }>(),
  {
    invalid: false,
    disabled: false,
    placeholder: '',
    label: '',
    hint: '',
    error: '',
    id: '',
    type: 'text',
    clearable: false,
  },
)

const autoId = useId()
const baseId = computed(() => props.id || `k-input-${autoId}`)
const hintId = computed(() => `${baseId.value}-hint`)
const errorId = computed(() => `${baseId.value}-error`)
/* hint 不会自己播报，靠 aria-describedby 挂到输入框上；error 另有 role="alert" */
const describedBy = computed(() => (props.error ? errorId.value : props.hint ? hintId.value : undefined))

const input = useTemplateRef<HTMLInputElement>('input')

function focus() {
  input.value?.focus()
}

defineExpose({ focus })
</script>

<template>
  <div class="k-field">
    <label v-if="label" class="k-field__label" :for="id || undefined">{{ label }}</label>
    <div class="k-field__control">
      <input
        :id="id || undefined"
        ref="input"
        v-model="model"
        class="k-field__input"
        :type="type"
        :aria-invalid="invalid || error ? true : undefined"
        :aria-describedby="describedBy"
        :disabled="disabled"
        :placeholder="placeholder"
      />
      <button
        v-if="clearable && model && !disabled"
        type="button"
        class="k-field__clear"
        aria-label="清空输入"
        @click="model = ''"
      >
        <span aria-hidden="true">×</span>
      </button>
    </div>
    <p v-if="error" :id="errorId" class="k-field__error" role="alert">{{ error }}</p>
    <p v-else-if="hint" :id="hintId" class="k-field__hint">{{ hint }}</p>
  </div>
</template>

<style scoped>
.k-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.k-field__label {
  font: var(--kl-type-13-strong);
  color: var(--kl-fg-2);
}

.k-field__control {
  position: relative;
  display: flex;
  align-items: center;
}

.k-field__input {
  width: 100%;
  height: 34px;
  padding: 0 12px;
  border: var(--kl-hairline) solid var(--kl-line-4);
  border-radius: var(--kl-radius-md);
  outline: none;
  background: var(--kl-bg-input);
  color: var(--kl-fg-1);
  font-family: var(--kl-font-sans);
  font-size: calc(13px * var(--kl-text-scale));
  line-height: 1.5;
  transition: border-color var(--kl-dur-fast) ease;
}

.k-field__input::placeholder {
  color: var(--kl-fg-2);
  opacity: 1;
}

.k-field__input:focus-visible {
  outline: none;
  border-color: var(--kl-accent);
}

.k-field__input:disabled {
  color: var(--kl-fg-3);
  cursor: not-allowed;
  opacity: 0.7;
}

.k-field__input[aria-invalid='true'] {
  border-color: var(--kl-danger);
}

.k-field__clear {
  position: absolute;
  right: 6px;
  display: grid;
  place-items: center;
  width: 22px;
  height: 22px;
  border-radius: var(--kl-radius-sm);
  color: var(--kl-fg-3);
  font-size: calc(16px * var(--kl-text-scale));
  line-height: 1;
  cursor: pointer;
}

@media (hover: hover) {
  .k-field__clear:hover {
    background: var(--kl-bg-hover);
    color: var(--kl-fg-1);
  }
}

.k-field__hint {
  margin: 0;
  font: var(--kl-type-12);
  color: var(--kl-fg-3);
}

.k-field__error {
  margin: 0;
  font: var(--kl-type-12);
  color: var(--kl-danger);
}
</style>
