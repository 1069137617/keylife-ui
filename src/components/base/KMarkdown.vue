<!--
src/components/base/KMarkdown.vue
组件：Markdown 编辑器（KMarkdown）
职责：
- 左栏编辑 Markdown 源文，右栏实时渲染预览；工具栏按当前选区改写语法（标题 / 强调 / 列表 / 引用 / 链接 / 代码块 / 表格 / 分隔线）
- v-model 绑定 Markdown 文本，v-model:mode 切换 编辑 / 分栏 / 预览三种视图
- 预览排版复用全局 .kl-markdown，代码块分词来自 highlight.ts；只消费语义令牌
-->
<script setup lang="ts">
import { computed, nextTick, useId, useTemplateRef } from 'vue'
import KIcon from './KIcon.vue'
import KSegment from './KSegment.vue'
import type { IconName } from './icons'
import { renderMarkdown } from './markdown'
import type { MarkdownEditorMode } from './types'

const model = defineModel<string>({ default: '' })
const mode = defineModel<MarkdownEditorMode>('mode', { default: 'split' })

const props = withDefaults(
  defineProps<{
    /** 无障碍名称，同时作为编辑区的隐藏标签 */
    label?: string
    placeholder?: string
    /** 编辑区高度，数字按 px 处理 */
    height?: number | string
    /** 是否显示工具栏 */
    toolbar?: boolean
    disabled?: boolean
    readonly?: boolean
    /** 内容为空时预览区的提示文案 */
    emptyText?: string
  }>(),
  {
    label: 'Markdown 编辑器',
    placeholder: '在这里写 Markdown…',
    height: 340,
    toolbar: true,
    disabled: false,
    readonly: false,
    emptyText: '开始输入后，这里显示渲染结果',
  },
)

const emit = defineEmits<{
  change: [value: string]
  focus: [event: FocusEvent]
  blur: [event: FocusEvent]
}>()

const inputId = useId()
const textarea = useTemplateRef<HTMLTextAreaElement>('textarea')

const modeOptions: { label: string; value: MarkdownEditorMode }[] = [
  { label: '编辑', value: 'edit' },
  { label: '分栏', value: 'split' },
  { label: '预览', value: 'preview' },
]

/** KSegment 的 v-model 类型是 string，这里转一层保持模式取值受控 */
const modeValue = computed({
  get: () => mode.value,
  set: (value: string) => {
    mode.value = value as MarkdownEditorMode
  },
})

const showEditor = computed(() => mode.value !== 'preview')
const showPreview = computed(() => mode.value !== 'edit')
const canEdit = computed(() => !props.disabled && !props.readonly && mode.value !== 'preview')
const html = computed(() => renderMarkdown(model.value))
const charCount = computed(() => model.value.replace(/\s/g, '').length)
const lineCount = computed(() => (model.value ? model.value.split('\n').length : 0))
const heightStyle = computed(() => (typeof props.height === 'number' ? `${props.height}px` : props.height))

type ToolAction =
  | 'h1'
  | 'h2'
  | 'h3'
  | 'bold'
  | 'italic'
  | 'strike'
  | 'inlineCode'
  | 'quote'
  | 'ul'
  | 'ol'
  | 'link'
  | 'codeBlock'
  | 'table'
  | 'hr'

interface ToolItem {
  action: ToolAction
  icon?: IconName
  /** 没有对应图标时显示的文字标记（如加粗的 B） */
  text?: string
  label: string
  shortcut?: string
}

const toolGroups: ToolItem[][] = [
  [
    { action: 'h1', icon: 'heading-1', label: '一级标题' },
    { action: 'h2', icon: 'heading-2', label: '二级标题' },
    { action: 'h3', icon: 'heading-3', label: '三级标题' },
  ],
  [
    { action: 'bold', text: 'B', label: '加粗', shortcut: 'Ctrl+B' },
    { action: 'italic', icon: 'italic', label: '斜体', shortcut: 'Ctrl+I' },
    { action: 'strike', icon: 'strikethrough', label: '删除线' },
    { action: 'inlineCode', icon: 'code', label: '行内代码' },
  ],
  [
    { action: 'quote', icon: 'quote', label: '引用' },
    { action: 'ul', icon: 'list', label: '无序列表' },
    { action: 'ol', icon: 'list-ordered', label: '有序列表' },
    { action: 'link', icon: 'link', label: '插入链接', shortcut: 'Ctrl+K' },
  ],
  [
    { action: 'codeBlock', icon: 'square-code', label: '代码块' },
    { action: 'table', icon: 'table', label: '表格' },
    { action: 'hr', icon: 'separator-horizontal', label: '分隔线' },
  ],
]

function toolTitle(tool: ToolItem): string {
  return tool.shortcut ? `${tool.label}（${tool.shortcut}）` : tool.label
}

function readSelection() {
  const el = textarea.value
  if (!el) return null
  return { value: model.value, start: el.selectionStart, end: el.selectionEnd }
}

/** 写入新值并把光标 / 选区放回 textarea（等待 v-model 回填后再定位） */
function commit(next: string, selectionStart: number, selectionEnd = selectionStart) {
  model.value = next
  emit('change', next)
  nextTick(() => {
    const el = textarea.value
    if (!el) return
    el.focus()
    el.setSelectionRange(selectionStart, selectionEnd)
  })
}

/** 选中内容两侧已有标记（或选区本身带标记）时取消，否则加上 */
function wrapInline(marker: string, placeholder: string) {
  if (!canEdit.value) return
  const selection = readSelection()
  if (!selection) return
  const { value, start, end } = selection
  const selected = value.slice(start, end)
  const size = marker.length

  const outerBefore = value.slice(Math.max(0, start - size), start)
  const outerAfter = value.slice(end, end + size)
  if (selected && outerBefore === marker && outerAfter === marker) {
    commit(value.slice(0, start - size) + selected + value.slice(end + size), start - size, end - size)
    return
  }
  if (selected.length > size * 2 && selected.startsWith(marker) && selected.endsWith(marker)) {
    const inner = selected.slice(size, selected.length - size)
    commit(value.slice(0, start) + inner + value.slice(end), start, start + inner.length)
    return
  }

  const body = selected || placeholder
  const next = value.slice(0, start) + marker + body + marker + value.slice(end)
  commit(next, start + size, start + size + body.length)
}

/** 选区覆盖到的整行范围；结束位置正好落在下一行行首时不包含那一行 */
function currentBlock(value: string, start: number, end: number) {
  const probe = end > start && value[end - 1] === '\n' ? end - 1 : end
  const from = value.lastIndexOf('\n', start - 1) + 1
  let to = value.indexOf('\n', probe)
  if (to === -1) to = value.length
  return { from, to, lines: value.slice(from, to).split('\n') }
}

function applyHeading(level: number) {
  if (!canEdit.value) return
  const selection = readSelection()
  if (!selection) return
  const { value, start, end } = selection
  const marker = `${'#'.repeat(level)} `
  const block = currentBlock(value, start, end)
  const all = block.lines.every((line) => line.startsWith(marker))
  const nextBlock = block.lines
    .map((line) => (all ? line.slice(marker.length) : marker + line.replace(/^#{1,6}\s+/, '')))
    .join('\n')
  const next = value.slice(0, block.from) + nextBlock + value.slice(block.to)
  commit(next, block.from, block.from + nextBlock.length)
}

function toggleLinePrefix(detect: RegExp, makePrefix: (index: number) => string) {
  if (!canEdit.value) return
  const selection = readSelection()
  if (!selection) return
  const { value, start, end } = selection
  const block = currentBlock(value, start, end)
  const all = block.lines.every((line) => detect.test(line))
  const nextBlock = block.lines
    .map((line, index) => (all ? line.replace(detect, '') : makePrefix(index) + line.replace(detect, '')))
    .join('\n')
  const next = value.slice(0, block.from) + nextBlock + value.slice(block.to)
  commit(next, block.from, block.from + nextBlock.length)
}

function applyLink() {
  if (!canEdit.value) return
  const selection = readSelection()
  if (!selection) return
  const { value, start, end } = selection
  const selected = value.slice(start, end)
  if (selected) {
    const snippet = `[${selected}](https://)`
    const urlStart = start + selected.length + 3
    commit(value.slice(0, start) + snippet + value.slice(end), urlStart, urlStart + 8)
    return
  }
  const text = '链接文字'
  const snippet = `[${text}](https://)`
  commit(value.slice(0, start) + snippet + value.slice(end), start + 1, start + 1 + text.length)
}

function applyCodeBlock() {
  if (!canEdit.value) return
  const selection = readSelection()
  if (!selection) return
  const { value, start, end } = selection
  const selected = value.slice(start, end)
  const prefix = start > 0 && value[start - 1] !== '\n' ? '\n' : ''
  const suffix = end < value.length && value[end] !== '\n' ? '\n' : ''
  const body = selected || '在这里写代码'
  const snippet = `${prefix}\`\`\`\n${body}\n\`\`\`${suffix}`
  const bodyStart = start + prefix.length + 4
  commit(value.slice(0, start) + snippet + value.slice(end), bodyStart, bodyStart + body.length)
}

/** 在光标处插入独占一段的块（表格、分隔线），前后自动补空行 */
function insertBlock(snippet: string) {
  if (!canEdit.value) return
  const selection = readSelection()
  if (!selection) return
  const { value, start, end } = selection
  const prefix = start > 0 && value[start - 1] !== '\n' ? '\n\n' : ''
  const suffix = end < value.length && value[end] !== '\n' ? '\n\n' : ''
  const next = value.slice(0, start) + prefix + snippet + suffix + value.slice(end)
  commit(next, start + prefix.length + snippet.length)
}

const TABLE_SNIPPET = '| 列一 | 列二 | 列三 |\n| --- | --- | --- |\n| 内容 | 内容 | 内容 |'

function runAction(action: ToolAction) {
  switch (action) {
    case 'h1':
      applyHeading(1)
      break
    case 'h2':
      applyHeading(2)
      break
    case 'h3':
      applyHeading(3)
      break
    case 'bold':
      wrapInline('**', '加粗文字')
      break
    case 'italic':
      wrapInline('*', '斜体文字')
      break
    case 'strike':
      wrapInline('~~', '删除文字')
      break
    case 'inlineCode':
      wrapInline('`', '代码')
      break
    case 'quote':
      toggleLinePrefix(/^> ?/, () => '> ')
      break
    case 'ul':
      toggleLinePrefix(/^[-*+]\s+/, () => '- ')
      break
    case 'ol':
      toggleLinePrefix(/^\d+[.)]\s+/, (index) => `${index + 1}. `)
      break
    case 'link':
      applyLink()
      break
    case 'codeBlock':
      applyCodeBlock()
      break
    case 'table':
      insertBlock(TABLE_SNIPPET)
      break
    case 'hr':
      insertBlock('---')
      break
  }
}

function onInput(event: Event) {
  const el = event.target as HTMLTextAreaElement
  model.value = el.value
  emit('change', el.value)
}

function onKeydown(event: KeyboardEvent) {
  if (!canEdit.value || event.isComposing) return

  if ((event.ctrlKey || event.metaKey) && !event.altKey) {
    const key = event.key.toLowerCase()
    if (key === 'b') {
      event.preventDefault()
      wrapInline('**', '加粗文字')
      return
    }
    if (key === 'i') {
      event.preventDefault()
      wrapInline('*', '斜体文字')
      return
    }
    if (key === 'k') {
      event.preventDefault()
      applyLink()
      return
    }
  }

  if (event.key === 'Tab' && !event.ctrlKey && !event.metaKey && !event.altKey) {
    const selection = readSelection()
    if (!selection) return
    event.preventDefault()
    const { value, start, end } = selection
    if (event.shiftKey) {
      const lineStart = value.lastIndexOf('\n', start - 1) + 1
      if (value.startsWith('  ', lineStart)) {
        const next = value.slice(0, lineStart) + value.slice(lineStart + 2)
        commit(next, Math.max(lineStart, start - 2), Math.max(lineStart, end - 2))
      }
      return
    }
    const next = value.slice(0, start) + '  ' + value.slice(end)
    commit(next, start + 2)
    return
  }

  // 列表 / 引用里回车自动续上标记；空条目回车则退出
  if (event.key === 'Enter' && !event.shiftKey && !event.ctrlKey && !event.metaKey && !event.altKey) {
    const selection = readSelection()
    if (!selection) return
    const { value, start, end } = selection
    if (start !== end) return
    const lineStart = value.lastIndexOf('\n', start - 1) + 1
    const before = value.slice(lineStart, start)
    const match = before.match(/^([ \t]*)([-*+][ \t]+|\d{1,9}[.)][ \t]+|>[ \t]?)(.*)$/)
    if (!match) return
    const [, indent, marker, content] = match
    event.preventDefault()
    if (!content.trim()) {
      commit(value.slice(0, lineStart) + value.slice(start), lineStart)
      return
    }
    let nextMarker = marker
    if (/^\d/.test(marker)) nextMarker = `${parseInt(marker, 10) + 1}${marker.replace(/^\d+/, '')}`
    const insertion = `\n${indent}${nextMarker}`
    commit(value.slice(0, start) + insertion + value.slice(end), start + insertion.length)
  }
}

function focus() {
  textarea.value?.focus()
}

defineExpose({ focus })
</script>

<template>
  <div
    class="k-md"
    :class="{ 'is-disabled': disabled, 'is-readonly': readonly }"
    role="group"
    :aria-label="label"
  >
    <div v-if="toolbar" class="k-md__toolbar" role="toolbar" aria-label="格式工具栏">
      <template v-for="(group, groupIndex) in toolGroups" :key="groupIndex">
        <span v-if="groupIndex > 0" class="k-md__sep" aria-hidden="true" />
        <div class="k-md__group">
          <button
            v-for="tool in group"
            :key="tool.action"
            type="button"
            class="k-md__tool"
            :aria-label="tool.label"
            :title="toolTitle(tool)"
            :disabled="!canEdit"
            @mousedown.prevent
            @click="runAction(tool.action)"
          >
            <KIcon v-if="tool.icon" :name="tool.icon" :size="16" />
            <span v-else class="k-md__tool-text" aria-hidden="true">{{ tool.text }}</span>
          </button>
        </div>
      </template>

      <div class="k-md__modes">
        <KSegment v-model="modeValue" :options="modeOptions" size="sm" aria-label="视图模式" />
      </div>
    </div>

    <div class="k-md__body" :class="`k-md__body--${mode}`" :style="{ '--k-md-h': heightStyle }">
      <div v-if="showEditor" class="k-md__pane k-md__pane--editor">
        <label class="kl-visually-hidden" :for="inputId">{{ label }}</label>
        <textarea
          :id="inputId"
          ref="textarea"
          class="k-md__input"
          :value="model"
          :placeholder="placeholder"
          :disabled="disabled"
          :readonly="readonly"
          spellcheck="false"
          @input="onInput"
          @keydown="onKeydown"
          @focus="emit('focus', $event)"
          @blur="emit('blur', $event)"
        />
      </div>

      <div
        v-if="showPreview"
        class="k-md__pane k-md__pane--preview"
        role="region"
        :aria-label="`${label}预览`"
      >
        <p v-if="!model.trim()" class="k-md__empty">{{ emptyText }}</p>
        <!-- eslint-disable-next-line vue/no-v-html — renderMarkdown 已转义全部文本并过滤链接协议 -->
        <div v-else class="kl-markdown k-md__preview" v-html="html" />
      </div>
    </div>

    <div class="k-md__status">
      <span>{{ charCount }} 字</span>
      <span aria-hidden="true">·</span>
      <span>{{ lineCount }} 行</span>
      <span class="k-md__status-hint">Markdown</span>
    </div>
  </div>
</template>

<style scoped>
.k-md {
  display: flex;
  flex-direction: column;
  min-width: 0;
  overflow: hidden;
  border: var(--kl-hairline) solid var(--kl-line-2);
  border-radius: var(--kl-radius-lg);
  background: var(--kl-bg-card);
  transition: border-color var(--kl-dur-fast) ease;
}

.k-md:focus-within {
  border-color: var(--kl-accent);
}

/* ------------------------------------------------------------------ 工具栏 */
.k-md__toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 2px;
  padding: 6px 8px;
  border-bottom: var(--kl-hairline) solid var(--kl-line-2);
  background: var(--kl-bg-card);
}

.k-md__group {
  display: flex;
  align-items: center;
  gap: 2px;
}

.k-md__sep {
  flex: none;
  width: var(--kl-hairline);
  height: 18px;
  margin: 0 6px;
  background: var(--kl-line-2);
}

.k-md__tool {
  display: inline-grid;
  place-items: center;
  width: 28px;
  height: 28px;
  border-radius: var(--kl-radius-sm);
  color: var(--kl-fg-2);
  cursor: pointer;
  transition:
    background-color var(--kl-dur-fast) ease,
    color var(--kl-dur-fast) ease,
    transform var(--kl-press-dur) var(--kl-press-ease);
}

@media (hover: hover) {
  .k-md__tool:hover:not(:disabled) {
    background: var(--kl-bg-hover);
    color: var(--kl-fg-1);
  }
}

.k-md__tool:focus-visible {
  outline: var(--kl-focus-ring) solid var(--kl-accent);
  outline-offset: -2px;
}

.k-md__tool:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.k-md__tool-text {
  font: var(--kl-type-13-strong);
  font-weight: 700;
  line-height: 1;
}

.k-md__modes {
  margin-left: auto;
}

/* ------------------------------------------------------------------ 编辑与预览 */
.k-md__body {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  height: var(--k-md-h);
  min-height: 0;
}

.k-md__body--split {
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
}

.k-md__pane {
  min-width: 0;
  min-height: 0;
  height: 100%;
  overflow: auto;
}

.k-md__pane--editor {
  display: flex;
  background: var(--kl-bg-input);
}

.k-md__body--split .k-md__pane--editor {
  border-right: var(--kl-hairline) solid var(--kl-line-2);
}

.k-md__input {
  flex: 1;
  width: 100%;
  height: 100%;
  min-height: 0;
  padding: 14px 16px;
  border: 0;
  outline: none;
  resize: none;
  background: transparent;
  color: var(--kl-fg-1);
  font-family: var(--kl-font-mono);
  font-size: calc(13px * var(--kl-text-scale));
  line-height: 1.75;
  tab-size: 2;
  caret-color: var(--kl-accent);
}

.k-md__input::placeholder {
  color: var(--kl-fg-2);
  opacity: 1;
}

.k-md__pane--preview {
  padding: 14px 18px;
}

.k-md__empty {
  margin: 0;
  font: var(--kl-type-13);
  color: var(--kl-fg-3);
}

.k-md__preview :deep(img) {
  max-width: 100%;
  border-radius: var(--kl-radius-md);
}

/* 代码块着色：renderMarkdown 输出的 token 类名不带 scoped 标记，需用 :deep 命中 */
.k-md__preview :deep(.k-md-tok--keyword) {
  color: var(--kl-code-keyword);
}

.k-md__preview :deep(.k-md-tok--string) {
  color: var(--kl-code-string);
}

.k-md__preview :deep(.k-md-tok--number),
.k-md__preview :deep(.k-md-tok--boolean) {
  color: var(--kl-code-number);
}

.k-md__preview :deep(.k-md-tok--comment) {
  color: var(--kl-code-comment);
  font-style: italic;
}

.k-md__preview :deep(.k-md-tok--tag) {
  color: var(--kl-code-tag);
}

.k-md__preview :deep(.k-md-tok--attr) {
  color: var(--kl-code-attr);
}

.k-md__preview :deep(.k-md-tok--property) {
  color: var(--kl-code-property);
}

.k-md__preview :deep(.k-md-tok--function) {
  color: var(--kl-code-function);
}

.k-md__preview :deep(.k-md-tok--type) {
  color: var(--kl-code-type);
}

.k-md__preview :deep(.k-md-tok--variable) {
  color: var(--kl-code-variable);
}

.k-md__preview :deep(.k-md-tok--operator) {
  color: var(--kl-code-operator);
}

.k-md__preview :deep(.k-md-tok--punctuation) {
  color: var(--kl-code-punctuation);
}

.k-md__preview :deep(.k-md-tok--regex) {
  color: var(--kl-code-regex);
}

.k-md__preview :deep(.k-md-tok--meta) {
  color: var(--kl-code-meta);
}

/* ------------------------------------------------------------------ 状态栏 */
.k-md__status {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-top: var(--kl-hairline) solid var(--kl-line-2);
  font: var(--kl-type-12);
  color: var(--kl-fg-3);
}

.k-md__status-hint {
  margin-left: auto;
}

.k-md.is-disabled {
  opacity: 0.7;
}

@media (max-width: 720px) {
  .k-md__body--split {
    grid-template-columns: minmax(0, 1fr);
    height: auto;
  }

  .k-md__body--split .k-md__pane {
    height: auto;
  }

  .k-md__body--split .k-md__pane--editor {
    border-right: 0;
    border-bottom: var(--kl-hairline) solid var(--kl-line-2);
  }

  .k-md__body--split .k-md__input {
    height: 200px;
  }

  .k-md__body--split .k-md__pane--preview {
    min-height: 200px;
    max-height: 420px;
  }
}
</style>
