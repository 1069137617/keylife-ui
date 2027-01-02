<!--
src/components/base/KNumberInput.vue
组件：数字输入框（KNumberInput）
职责：
- 带减少 / 增加按钮的数字输入：v-model 绑定数值，可设 min、max 与 step
- 键入过程中保留原始草稿，失焦或按回车时才结算（越界收敛、非法内容还原），避免打断输入
- 步长的小数位数决定结果精度；标签 / 提示 / 错误结构沿用字段组件
-->
<script setup lang="ts">
import { computed, ref, useId, useTemplateRef, watch } from 'vue'
import KIcon from './KIcon.vue'

const model = defineModel<number>({ default: 0 })

const props = withDefaults(
  defineProps<{
    min?: number
    max?: number
    step?: number
    label?: string
    placeholder?: string
    hint?: string
    error?: string
    invalid?: boolean
    disabled?: boolean
    /** 与 label 的 for 关联；不传时自动生成 */
    id?: string
  }>(),
  {
    step: 1,
    label: '',
    placeholder: '',
    hint: '',
    error: '',
    invalid: false,
    disabled: false,
    id: '',
  },
)

const emit = defineEmits<{
  focus: [event: FocusEvent]
  blur: [event: FocusEvent]
}>()

const autoId = useId()
const fieldId = computed(() => props.id || `k-number-${autoId}`)
const input = useTemplateRef<HTMLInputElement>('input')

/** 步长的小数位数；用来决定结算时保留几位小数，避免浮点误差露出尾巴 */
const precision = computed(() => {
  const text = String(props.step)
  if (text.includes('e-')) return Number(text.split('e-')[1] ?? 0)
  const dot = text.indexOf('.')
  return dot === -1 ? 0 : text.length - dot - 1
})

// 必须先于 draft 初始化：format 会读取 precision
const focused = ref(false)
const draft = ref(format(model.value))

function format(value: number): string {
  return Number.isFinite(value) ? String(Number(value.toFixed(precision.value))) : ''
}

function clamp(value: number): number {
  let next = value
  if (props.min !== undefined) next = Math.max(props.min, next)
  if (props.max !== undefined) next = Math.min(props.max, next)
  return Number(next.toFixed(precision.value))
}

const atMin = computed(() => props.min !== undefined && model.value <= props.min)
const atMax = computed(() => props.max !== undefined && model.value >= props.max)

// 模型变化（步进按钮、父组件重置）时同步草稿；键入只改草稿，不会触发这里
watch(model, (value) => {
  draft.value = format(value)
})

function commit() {
  const text = draft.value.trim()
  const parsed = text === '' ? null : Number(text)
  if (parsed === null || !Number.isFinite(parsed)) {
    draft.value = format(model.value)
    return
  }
  const next = clamp(parsed)
  if (next !== model.value) model.value = next
  draft.value = format(next)
}

function stepBy(direction: 1 | -1) {
  if (props.disabled) return
  if (direction === 1 && atMax.value) return
  if (direction === -1 && atMin.value) return
  // 先结算当前草稿，再基于最新值加减，避免「刚输入的数字被一步覆盖」
  commit()
  const next = clamp(model.value + direction * props.step)
  if (next !== model.value) model.value = next
  draft.value = format(model.value)
}

function onInput(event: Event) {
  draft.value = (event.target as HTMLInputElement).value
}

function onFocus(event: FocusEvent) {
  focused.value = true
  emit('focus', event)
}

function onBlur(event: FocusEvent) {
  focused.value = false
  commit()
  emit('blur', event)
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'ArrowUp') {
    event.preventDefault()
    stepBy(1)
  } else if (event.key === 'ArrowDown') {
    event.preventDefault()
    stepBy(-1)
  } else if (event.key === 'Enter') {
    commit()
  }
}

function focus() {
  input.value?.focus()
}

defineExpose({ focus })
</script>

<template>
  <div class="k-number" :class="{ 'is-focused': focused }">
    <label v-if="label" class="k-number__label" :for="fieldId">{{ label }}</label>
    <div
      class="k-number__control"
      :class="{ 'is-invalid': invalid || Boolean(error), 'is-disabled': disabled }"
    >
      <button
        type="button"
        class="k-number__btn k-number__btn--down"
        aria-label="减少"
        :disabled="disabled || atMin"
        @click="stepBy(-1)"
      >
        <KIcon name="minus" :size="14" />
      </button>
      <input
        :id="fieldId"
        ref="input"
        class="k-number__input"
        type="text"
        inputmode="decimal"
        autocomplete="off"
        role="spinbutton"
        :value="draft"
        :placeholder="placeholder"
        :disabled="disabled"
        :aria-valuenow="model"
        :aria-valuemin="min"
        :aria-valuemax="max"
        :aria-label="label || '数字输入'"
        :aria-invalid="invalid || error ? true : undefined"
        @input="onInput"
        @focus="onFocus"
        @blur="onBlur"
        @keydown="onKeydown"
      />
      <button
        type="button"
        class="k-number__btn k-number__btn--up"
        aria-label="增加"
        :disabled="disabled || atMax"
        @click="stepBy(1)"
      >
        <KIcon name="plus" :size="14" />
      </button>
    </div>
    <p v-if="error" class="k-number__error" role="alert">{{ error }}</p>
    <p v-else-if="hint" class="k-number__hint">{{ hint }}</p>
  </div>
</template>

<style scoped>
.k-number {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.k-number__label {
  font: var(--kl-type-13-strong);
  color: var(--kl-fg-2);
}

.k-number__control {
  display: flex;
  align-items: center;
  height: 34px;
  border: var(--kl-hairline) solid var(--kl-line-4);
  border-radius: var(--kl-radius-md);
  background: var(--kl-bg-input);
  transition: border-color var(--kl-dur-fast) ease;
}

.k-number.is-focused .k-number__control {
  border-color: var(--kl-accent);
}

.k-number__control.is-invalid {
  border-color: var(--kl-danger);
}

.k-number__control.is-disabled {
  opacity: 0.7;
}

.k-number__btn {
  flex: none;
  display: grid;
  place-items: center;
  width: 32px;
  height: 100%;
  color: var(--kl-fg-2);
  cursor: pointer;
  transition:
    background-color var(--kl-dur-fast) ease,
    color var(--kl-dur-fast) ease,
    transform var(--kl-press-dur) var(--kl-press-ease);
}

.k-number__btn--down {
  border-radius: var(--kl-radius-md) 0 0 var(--kl-radius-md);
}

.k-number__btn--up {
  border-radius: 0 var(--kl-radius-md) var(--kl-radius-md) 0;
}

.k-number__btn:focus-visible {
  outline: var(--kl-focus-ring) solid var(--kl-accent);
  outline-offset: -2px;
}

.k-number__btn:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

@media (hover: hover) {
  .k-number__btn:hover:not(:disabled) {
    background: var(--kl-bg-hover);
    color: var(--kl-fg-1);
  }
}

.k-number__input {
  flex: 1;
  min-width: 0;
  width: 100%;
  height: 100%;
  padding: 0 4px;
  border: 0;
  outline: none;
  background: transparent;
  color: var(--kl-fg-1);
  font-family: var(--kl-font-mono);
  font-size: calc(13px * var(--kl-text-scale));
  line-height: 1.5;
  text-align: center;
  font-variant-numeric: tabular-nums;
}

.k-number__input::placeholder {
  color: var(--kl-fg-2);
  opacity: 1;
}

.k-number__input:disabled {
  color: var(--kl-fg-3);
  cursor: not-allowed;
}

.k-number__hint {
  margin: 0;
  font: var(--kl-type-12);
  color: var(--kl-fg-3);
}

.k-number__error {
  margin: 0;
  font: var(--kl-type-12);
  color: var(--kl-danger);
}

@media (prefers-reduced-motion: reduce) {
  .k-number__control,
  .k-number__btn {
    transition: none;
  }
}
</style>
