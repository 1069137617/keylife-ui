<!--
src/components/base/KTextarea.vue
组件：多行输入框（KTextarea）
职责：
- 多行文本输入：v-model 绑定文本，可设行数、字数上限、字数统计与自动增高
- 标签 / 提示 / 错误结构与 KInput 一致；只读与禁用分开处理，只读仍可复制文字
- 自动增高直接改写 textarea 的内联高度，卸载或关闭后不留残留状态
-->
<script setup lang="ts">
import { computed, nextTick, onMounted, useId, useTemplateRef, watch } from 'vue'

const model = defineModel<string>({ default: '' })

const props = withDefaults(
  defineProps<{
    label?: string
    placeholder?: string
    hint?: string
    error?: string
    invalid?: boolean
    disabled?: boolean
    readonly?: boolean
    /** 初始可见行数 */
    rows?: number
    /** 最大字符数；不设时不限制 */
    maxlength?: number
    /** 是否在右下角显示字数统计 */
    showCount?: boolean
    /** 内容变多时自动撑高，不再出现内部滚动条 */
    autoResize?: boolean
    /** 与 label 的 for 关联；不传时自动生成 */
    id?: string
  }>(),
  {
    label: '',
    placeholder: '',
    hint: '',
    error: '',
    invalid: false,
    disabled: false,
    readonly: false,
    rows: 3,
    showCount: false,
    autoResize: false,
    id: '',
  },
)

const autoId = useId()
const fieldId = computed(() => props.id || `k-textarea-${autoId}`)
const area = useTemplateRef<HTMLTextAreaElement>('area')

function onInput(event: Event) {
  model.value = (event.target as HTMLTextAreaElement).value
  nextTick(resize)
}

/** 先收回到 auto 再按 scrollHeight 撑开，才能同时适配内容变多与变少 */
function resize() {
  const el = area.value
  if (!props.autoResize || !el) return
  el.style.height = 'auto'
  el.style.height = `${el.scrollHeight}px`
}

onMounted(resize)

watch(
  () => props.autoResize,
  () => {
    const el = area.value
    if (!el) return
    if (props.autoResize) {
      nextTick(resize)
    } else {
      el.style.height = ''
    }
  },
)

defineExpose({ focus: () => area.value?.focus() })
</script>

<template>
  <div class="k-textarea">
    <label v-if="label" class="k-textarea__label" :for="fieldId">{{ label }}</label>
    <textarea
      :id="fieldId"
      ref="area"
      class="k-textarea__input"
      :class="{ 'is-invalid': invalid || Boolean(error) }"
      :value="model"
      :rows="rows"
      :placeholder="placeholder"
      :disabled="disabled"
      :readonly="readonly"
      :maxlength="maxlength"
      :aria-invalid="invalid || error ? true : undefined"
      @input="onInput"
    />
    <div v-if="showCount || error || hint" class="k-textarea__foot">
      <p v-if="error" class="k-textarea__error" role="alert">{{ error }}</p>
      <p v-else-if="hint" class="k-textarea__hint">{{ hint }}</p>
      <span v-if="showCount" class="k-textarea__count">
        {{ model.length }}{{ maxlength ? ` / ${maxlength}` : ' 字' }}
      </span>
    </div>
  </div>
</template>

<style scoped>
.k-textarea {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.k-textarea__label {
  font: var(--kl-type-13-strong);
  color: var(--kl-fg-2);
}

.k-textarea__input {
  display: block;
  width: 100%;
  min-height: 62px;
  padding: 8px 12px;
  border: var(--kl-hairline) solid var(--kl-line-4);
  border-radius: var(--kl-radius-md);
  outline: none;
  background: var(--kl-bg-input);
  color: var(--kl-fg-1);
  font-family: var(--kl-font-sans);
  font-size: calc(13px * var(--kl-text-scale));
  line-height: 1.6;
  resize: vertical;
  transition: border-color var(--kl-dur-fast) ease;
}

.k-textarea__input::placeholder {
  color: var(--kl-fg-2);
  opacity: 1;
}

.k-textarea__input:focus-visible {
  outline: none;
  border-color: var(--kl-accent);
}

.k-textarea__input.is-invalid {
  border-color: var(--kl-danger);
}

.k-textarea__input:disabled {
  color: var(--kl-fg-3);
  cursor: not-allowed;
  opacity: 0.7;
  resize: none;
}

.k-textarea__input:read-only:not(:disabled) {
  background: var(--kl-bg-sunken);
  color: var(--kl-fg-2);
  resize: none;
}

.k-textarea__foot {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
}

.k-textarea__hint {
  margin: 0;
  font: var(--kl-type-12);
  color: var(--kl-fg-3);
}

.k-textarea__error {
  margin: 0;
  font: var(--kl-type-12);
  color: var(--kl-danger);
}

.k-textarea__count {
  flex: none;
  margin-left: auto;
  font: var(--kl-type-12);
  color: var(--kl-fg-3);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

@media (prefers-reduced-motion: reduce) {
  .k-textarea__input {
    transition: none;
  }
}
</style>
