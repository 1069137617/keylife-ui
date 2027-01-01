<!--
src/components/base/KSelect.vue
组件：选择器（KSelect）
职责：
- 单选下拉：标签、占位提示、可清空、禁用、错误与提示文案，v-model 绑定选项的 value
- 弹层复用 KMenu：定位、外部点击关闭、Esc 收起并还原焦点都由 KMenu 负责
- 选中后把焦点送回触发按钮，键盘可直接继续操作
-->
<script setup lang="ts">
import { computed, nextTick, ref, useId, useTemplateRef } from 'vue'
import KIcon from './KIcon.vue'
import KMenu from './KMenu.vue'
import KMenuItem from './KMenuItem.vue'
import type { KSelectOption } from './types'

const props = withDefaults(
  defineProps<{
    options: KSelectOption[]
    label?: string
    placeholder?: string
    disabled?: boolean
    clearable?: boolean
    invalid?: boolean
    error?: string
    hint?: string
    /** 与 label 的 for 关联；不传时自动生成 */
    id?: string
  }>(),
  {
    label: '',
    placeholder: '请选择',
    disabled: false,
    clearable: false,
    invalid: false,
    error: '',
    hint: '',
    id: '',
  },
)

const model = defineModel<string>({ default: '' })

const autoId = useId()
const fieldId = computed(() => props.id || `k-select-${autoId}`)
const anchor = useTemplateRef<HTMLDivElement>('anchor')

const open = ref(false)
const menuWidth = ref<number | undefined>(undefined)

const selected = computed(
  () => props.options.find((option) => option.value === model.value) ?? null,
)

function focusTrigger() {
  anchor.value?.querySelector<HTMLButtonElement>('.k-select__trigger')?.focus()
}

function toggle() {
  if (props.disabled) return
  if (!open.value) {
    // 弹层宽度跟随触发区，避免长选项挤压或过窄
    menuWidth.value = anchor.value ? Math.round(anchor.value.getBoundingClientRect().width) : undefined
  }
  open.value = !open.value
}

/** 选中后关闭并把焦点送回触发按钮，键盘用户不用重新 Tab 回来 */
function closeAndRestoreFocus() {
  open.value = false
  nextTick(focusTrigger)
}

function choose(option: KSelectOption) {
  if (option.disabled) return
  model.value = option.value
  closeAndRestoreFocus()
}

function clear() {
  model.value = ''
  closeAndRestoreFocus()
}

function onTriggerKeydown(event: KeyboardEvent) {
  if (!open.value && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
    event.preventDefault()
    toggle()
  }
}

defineExpose({ focus: focusTrigger })
</script>

<template>
  <div class="k-select">
    <label v-if="label" class="k-select__label" :for="fieldId">{{ label }}</label>

    <div
      ref="anchor"
      class="k-select__control"
      :class="{ 'is-open': open, 'is-disabled': disabled, 'is-invalid': invalid || Boolean(error) }"
    >
      <button
        :id="fieldId"
        type="button"
        class="k-select__trigger"
        :disabled="disabled"
        :aria-expanded="open"
        aria-haspopup="menu"
        :aria-invalid="invalid || error ? true : undefined"
        @click="toggle"
        @keydown="onTriggerKeydown"
      >
        <span class="k-select__value" :class="{ 'is-placeholder': !selected }">
          {{ selected ? selected.label : placeholder }}
        </span>
      </button>

      <button
        v-if="clearable && selected && !disabled"
        type="button"
        class="k-select__clear"
        aria-label="清空选择"
        @click="clear"
      >
        <KIcon name="close" :size="14" />
      </button>

      <KIcon name="chevron-down" :size="16" class="k-select__chevron" :class="{ 'is-open': open }" />
    </div>

    <p v-if="error" class="k-select__error" role="alert">{{ error }}</p>
    <p v-else-if="hint" class="k-select__hint">{{ hint }}</p>

    <KMenu
      :open="open"
      :anchor="anchor"
      placement="bottom-start"
      :min-width="menuWidth"
      :label="label || '选项'"
      @close="open = false"
    >
      <KMenuItem
        v-for="option in options"
        :key="option.value"
        :checked="option.value === model"
        :disabled="option.disabled"
        @select="choose(option)"
      >
        {{ option.label }}
      </KMenuItem>
    </KMenu>
  </div>
</template>

<style scoped>
.k-select {
  display: flex;
  flex-direction: column;
  gap: var(--kl-space-3);
  min-width: 0;
}

.k-select__label {
  font: var(--kl-type-13-strong);
  color: var(--kl-fg-2);
}

.k-select__control {
  display: flex;
  align-items: center;
  min-width: 0;
  height: 34px;
  border: var(--kl-hairline) solid var(--kl-line-4);
  border-radius: var(--kl-radius-md);
  background: var(--kl-bg-input);
  transition: border-color var(--kl-dur-fast) ease;
}

.k-select__control:focus-within {
  border-color: var(--kl-accent);
}

.k-select__control.is-invalid {
  border-color: var(--kl-danger);
}

.k-select__control.is-disabled {
  opacity: 0.7;
}

.k-select__trigger {
  display: flex;
  align-items: center;
  flex: 1;
  min-width: 0;
  height: 100%;
  padding: 0 var(--kl-space-2) 0 var(--kl-space-6);
  text-align: left;
  cursor: pointer;
}

.k-select__trigger:focus-visible {
  outline: none;
}

.k-select__trigger:disabled {
  cursor: not-allowed;
}

.k-select__value {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-family: var(--kl-font-sans);
  font-size: calc(13px * var(--kl-text-scale));
  line-height: 1.5;
  color: var(--kl-fg-1);
}

.k-select__value.is-placeholder {
  color: var(--kl-fg-2);
}

.k-select__clear {
  display: grid;
  place-items: center;
  flex: none;
  width: 22px;
  height: 22px;
  border-radius: var(--kl-radius-sm);
  color: var(--kl-fg-3);
  cursor: pointer;
}

@media (hover: hover) {
  .k-select__clear:hover {
    background: var(--kl-bg-hover);
    color: var(--kl-fg-1);
  }
}

.k-select__chevron {
  flex: none;
  margin: 0 var(--kl-space-4) 0 var(--kl-space-1);
  color: var(--kl-fg-3);
  pointer-events: none;
  transition: transform var(--kl-dur-fast) ease;
}

.k-select__chevron.is-open {
  transform: rotate(180deg);
}

.k-select__hint {
  margin: 0;
  font: var(--kl-type-12);
  color: var(--kl-fg-3);
}

.k-select__error {
  margin: 0;
  font: var(--kl-type-12);
  color: var(--kl-danger);
}
</style>
