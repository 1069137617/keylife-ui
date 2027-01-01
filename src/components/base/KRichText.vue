<!--
src/components/base/KRichText.vue
组件：富文本（KRichText）
职责：
- contenteditable 编辑区 + 工具栏：撤销/重做、段落与 H1–H3、加粗/斜体/下划线/删除线/行内代码、
  链接（KModal 弹窗）、清除格式、无序/有序列表、引用、代码块、分隔线、对齐、缩进、插入表格、预览切换
- v-model 为 HTML 字符串；编辑区与只读预览共用 .kl-markdown 排版，粘贴只保留纯文本
- 命令走浏览器原生 document.execCommand，保持零第三方依赖；工具栏按钮 mousedown 阻止默认以保住选区
-->
<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, useId, useTemplateRef, watch } from 'vue'
import KButton from './KButton.vue'
import KIcon from './KIcon.vue'
import KInput from './KInput.vue'
import KMenu from './KMenu.vue'
import KMenuItem from './KMenuItem.vue'
import KModal from './KModal.vue'

type Block = 'p' | 'h1' | 'h2' | 'h3' | 'blockquote' | 'pre'

const BLOCKS: Block[] = ['p', 'h1', 'h2', 'h3', 'blockquote', 'pre']
const BLOCK_LABELS: Record<Block, string> = {
  p: '正文',
  h1: '标题 1',
  h2: '标题 2',
  h3: '标题 3',
  blockquote: '引用',
  pre: '代码块',
}

const TABLE_HTML =
  '<table><thead><tr><th>标题 1</th><th>标题 2</th><th>标题 3</th></tr></thead>' +
  '<tbody><tr><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td></tr>' +
  '<tr><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td></tr></tbody></table><p><br></p>'

const model = defineModel<string>({ default: '' })
/** 只读预览开关，支持 v-model:preview 由使用方控制 */
const preview = defineModel<boolean>('preview', { default: false })

const props = withDefaults(
  defineProps<{
    label?: string
    placeholder?: string
    hint?: string
    error?: string
    invalid?: boolean
    disabled?: boolean
    readonly?: boolean
    /** 编辑区最小高度（像素） */
    minHeight?: number
    /** 是否显示工具栏 */
    toolbar?: boolean
    /** 标签与编辑区的 id 关联，不传时自动生成 */
    id?: string
  }>(),
  {
    label: '',
    placeholder: '请输入内容…',
    hint: '',
    error: '',
    invalid: false,
    disabled: false,
    readonly: false,
    minHeight: 160,
    toolbar: true,
    id: '',
  },
)

const emit = defineEmits<{ focus: []; blur: [] }>()

const area = useTemplateRef<HTMLDivElement>('area')
const blockButton = useTemplateRef<HTMLButtonElement>('blockButton')

const autoId = useId()
const labelId = computed(() => `${props.id || `k-richtext-${autoId}`}-label`)

const isEmpty = ref(true)
const blockMenuOpen = ref(false)
const linkOpen = ref(false)
const linkUrl = ref('')

const state = reactive({
  bold: false,
  italic: false,
  underline: false,
  strikeThrough: false,
  insertUnorderedList: false,
  insertOrderedList: false,
  justifyLeft: false,
  justifyCenter: false,
  justifyRight: false,
  justifyFull: false,
  code: false,
  block: 'p' as Block,
})

const canEdit = computed(() => !props.disabled && !props.readonly && !preview.value)
const editable = computed(() => (canEdit.value ? 'true' : 'false'))
const blockLabel = computed(() => BLOCK_LABELS[state.block])

let savedRange: Range | null = null

function isDomEmpty(el: HTMLElement) {
  /* 折叠选区插行内代码会留下 U+200B，trim() 去不掉，不剥掉的话空编辑器会被当成有内容 */
  return (el.textContent ?? '').replace(/\u200b/g, '').trim() === '' && !el.querySelector('img, table, hr')
}

function domHtml() {
  const el = area.value
  if (!el) return ''
  return isDomEmpty(el) ? '' : el.innerHTML
}

/** 接收层：保存光标所在范围，并刷新工具栏状态 */
function refreshState() {
  const el = area.value
  const sel = window.getSelection()
  if (!el || !sel || !sel.rangeCount) return
  const anchor = sel.anchorNode
  if (!anchor || !el.contains(anchor)) return

  state.bold = document.queryCommandState('bold')
  state.italic = document.queryCommandState('italic')
  state.underline = document.queryCommandState('underline')
  state.strikeThrough = document.queryCommandState('strikeThrough')
  state.insertUnorderedList = document.queryCommandState('insertUnorderedList')
  state.insertOrderedList = document.queryCommandState('insertOrderedList')
  state.justifyLeft = document.queryCommandState('justifyLeft')
  state.justifyCenter = document.queryCommandState('justifyCenter')
  state.justifyRight = document.queryCommandState('justifyRight')
  state.justifyFull = document.queryCommandState('justifyFull')

  const host = anchor.nodeType === Node.ELEMENT_NODE ? (anchor as HTMLElement) : anchor.parentElement
  state.code = Boolean(host?.closest('code'))

  const raw = (document.queryCommandValue('formatBlock') || '').toLowerCase().replace(/[<>]/g, '')
  state.block = (BLOCKS as string[]).includes(raw) ? (raw as Block) : 'p'
}

function onSelectionChange() {
  const el = area.value
  const sel = window.getSelection()
  if (!el || !sel || !sel.rangeCount) return
  const anchor = sel.anchorNode
  if (anchor && el.contains(anchor)) {
    savedRange = sel.getRangeAt(0).cloneRange()
    refreshState()
  }
}

/** 执行命令前把焦点与选区还给编辑区（键盘 Tab 到工具栏后用） */
function restoreSelection() {
  const el = area.value
  if (!el) return
  const sel = window.getSelection()
  if (el.contains(sel?.anchorNode ?? null)) return
  el.focus({ preventScroll: true })
  if (savedRange && sel) {
    sel.removeAllRanges()
    sel.addRange(savedRange)
  }
}

function exec(command: string, value?: string) {
  if (!canEdit.value) return
  restoreSelection()
  document.execCommand(command, false, value)
  syncFromDom()
  refreshState()
}

function syncFromDom() {
  const el = area.value
  if (!el) return
  isEmpty.value = isDomEmpty(el)
  const html = isEmpty.value ? '' : el.innerHTML
  if (model.value !== html) model.value = html
}

function onInput() {
  syncFromDom()
  refreshState()
}

/** 粘贴只取纯文本，挡掉外部的字体、颜色和结构 */
function onPaste(event: ClipboardEvent) {
  if (!canEdit.value) return
  event.preventDefault()
  const text = event.clipboardData?.getData('text/plain') ?? ''
  document.execCommand('insertText', false, text)
  syncFromDom()
  refreshState()
}

/** 拖入同样只取纯文本；光标尽量落在松手的位置，落不进去就按当前选区插入 */
function onDrop(event: DragEvent) {
  if (!canEdit.value) return
  const text = event.dataTransfer?.getData('text/plain') ?? ''
  const el = area.value
  if (!text || !el) return
  el.focus()
  const sel = window.getSelection()
  const caret = document.caretRangeFromPoint?.(event.clientX, event.clientY)
  if (caret && sel && el.contains(caret.startContainer)) {
    sel.removeAllRanges()
    sel.addRange(caret)
  }
  document.execCommand('insertText', false, text)
  syncFromDom()
  refreshState()
}

function setBlock(block: Block) {
  blockMenuOpen.value = false
  if (!canEdit.value) return
  const next: Block = state.block === block ? 'p' : block
  exec('formatBlock', next.toUpperCase())
}

function togglePreview() {
  preview.value = !preview.value
  if (!preview.value) {
    nextTick(() => {
      refreshState()
    })
  }
}

/** 行内代码：先看选区是否已经在 <code> 里，是则拆掉，否则把选中的文本包一层 */
function toggleInlineCode() {
  const el = area.value
  if (!el || !canEdit.value) return
  restoreSelection()
  const sel = window.getSelection()
  if (!sel || !sel.rangeCount) return
  const range = sel.getRangeAt(0)
  if (!el.contains(range.commonAncestorContainer)) return

  const container =
    range.commonAncestorContainer.nodeType === Node.ELEMENT_NODE
      ? (range.commonAncestorContainer as HTMLElement)
      : range.commonAncestorContainer.parentElement
  const code = container?.closest('code') as HTMLElement | null

  if (code && el.contains(code)) {
    code.replaceWith(document.createTextNode(code.textContent ?? ''))
  } else {
    const node = document.createElement('code')
    if (range.collapsed) {
      node.textContent = '\u200b'
    } else {
      node.appendChild(range.cloneContents())
    }
    range.deleteContents()
    range.insertNode(node)
    const next = document.createRange()
    next.selectNodeContents(node)
    sel.removeAllRanges()
    sel.addRange(next)
  }
  syncFromDom()
  refreshState()
}

function openLink() {
  if (!canEdit.value) return
  restoreSelection()
  const el = area.value
  const sel = window.getSelection()
  const anchorNode = sel?.anchorNode ?? null
  const host =
    anchorNode && anchorNode.nodeType === Node.ELEMENT_NODE
      ? (anchorNode as HTMLElement)
      : anchorNode?.parentElement ?? null
  const existing = host && el?.contains(host) ? (host.closest('a') as HTMLAnchorElement | null) : null
  linkUrl.value = existing?.getAttribute('href') ?? ''
  linkOpen.value = true
}

function applyLink() {
  const url = linkUrl.value.trim()
  linkOpen.value = false
  if (!url) return
  nextTick(() => {
    restoreSelection()
    document.execCommand('createLink', false, url)
    syncFromDom()
    refreshState()
  })
}

function clearFormat() {
  if (!canEdit.value) return
  restoreSelection()
  document.execCommand('removeFormat')
  document.execCommand('unlink')
  document.execCommand('formatBlock', false, 'P')
  syncFromDom()
  refreshState()
}

function insertTable() {
  exec('insertHTML', TABLE_HTML)
}

function focus() {
  area.value?.focus()
}

function blur() {
  area.value?.blur()
}

function clear() {
  model.value = ''
  if (area.value) area.value.innerHTML = ''
  savedRange = null
  isEmpty.value = true
}

function getHTML() {
  return domHtml()
}

function getText() {
  return area.value?.textContent ?? ''
}

defineExpose({ focus, blur, clear, getHTML, getText, togglePreview })

function renderFromModel(value: string) {
  const el = area.value
  if (!el) return
  if (domHtml() === value) return
  el.innerHTML = value
  isEmpty.value = isDomEmpty(el)
}

/* watch 不能用 immediate：`flush: 'post'` 下首次回调仍在 setup 里同步执行，那时编辑区还没挂载，
   初始 HTML 会被吞掉且之后不再补写。首次渲染放在 onMounted。 */
watch(model, renderFromModel, { flush: 'post' })

onMounted(() => {
  renderFromModel(model.value)
  document.addEventListener('selectionchange', onSelectionChange)
  if (area.value) isEmpty.value = isDomEmpty(area.value)
})

onBeforeUnmount(() => {
  document.removeEventListener('selectionchange', onSelectionChange)
})
</script>

<template>
  <div class="k-richtext">
    <span v-if="label" :id="labelId" class="k-richtext__label">{{ label }}</span>

    <div
      class="k-richtext__frame"
      :class="{ 'is-invalid': invalid || Boolean(error), 'is-disabled': disabled }"
    >
      <div v-if="toolbar" class="k-richtext__toolbar" role="group" aria-label="文字格式">
        <button type="button" class="k-richtext__btn" :disabled="!canEdit" aria-label="撤销" @mousedown.prevent @click="exec('undo')">
          <KIcon name="undo-2" :size="15" />
        </button>
        <button type="button" class="k-richtext__btn" :disabled="!canEdit" aria-label="重做" @mousedown.prevent @click="exec('redo')">
          <KIcon name="redo-2" :size="15" />
        </button>

        <span class="k-richtext__sep" aria-hidden="true" />

        <button
          ref="blockButton"
          type="button"
          class="k-richtext__btn k-richtext__btn--wide"
          :disabled="!canEdit"
          :aria-expanded="blockMenuOpen"
          aria-haspopup="menu"
          :aria-label="`段落样式：${blockLabel}`"
          @mousedown.prevent
          @click="blockMenuOpen = !blockMenuOpen"
        >
          <span class="k-richtext__glyph k-richtext__glyph--text" aria-hidden="true">{{ blockLabel }}</span>
          <KIcon name="chevron-down" :size="12" />
        </button>

        <KMenu
          :open="blockMenuOpen"
          :anchor="blockButton"
          placement="bottom-start"
          :min-width="140"
          label="段落样式"
          @close="blockMenuOpen = false"
        >
          <KMenuItem
            v-for="block in BLOCKS"
            :key="block"
            :checked="state.block === block"
            @select="setBlock(block)"
          >
            {{ BLOCK_LABELS[block] }}
          </KMenuItem>
        </KMenu>

        <span class="k-richtext__sep" aria-hidden="true" />

        <button
          type="button"
          class="k-richtext__btn"
          :disabled="!canEdit"
          :aria-pressed="state.bold"
          :class="{ 'is-active': state.bold }"
          aria-label="加粗"
          @mousedown.prevent
          @click="exec('bold')"
        >
          <span class="k-richtext__glyph" aria-hidden="true">B</span>
        </button>
        <button
          type="button"
          class="k-richtext__btn"
          :disabled="!canEdit"
          :aria-pressed="state.italic"
          :class="{ 'is-active': state.italic }"
          aria-label="斜体"
          @mousedown.prevent
          @click="exec('italic')"
        >
          <KIcon name="italic" :size="15" />
        </button>
        <button
          type="button"
          class="k-richtext__btn"
          :disabled="!canEdit"
          :aria-pressed="state.underline"
          :class="{ 'is-active': state.underline }"
          aria-label="下划线"
          @mousedown.prevent
          @click="exec('underline')"
        >
          <KIcon name="underline" :size="15" />
        </button>
        <button
          type="button"
          class="k-richtext__btn"
          :disabled="!canEdit"
          :aria-pressed="state.strikeThrough"
          :class="{ 'is-active': state.strikeThrough }"
          aria-label="删除线"
          @mousedown.prevent
          @click="exec('strikeThrough')"
        >
          <KIcon name="strikethrough" :size="15" />
        </button>
        <button
          type="button"
          class="k-richtext__btn"
          :disabled="!canEdit"
          :aria-pressed="state.code"
          :class="{ 'is-active': state.code }"
          aria-label="行内代码"
          @mousedown.prevent
          @click="toggleInlineCode"
        >
          <KIcon name="code" :size="15" />
        </button>
        <button
          type="button"
          class="k-richtext__btn"
          :disabled="!canEdit"
          aria-label="清除格式"
          @mousedown.prevent
          @click="clearFormat"
        >
          <KIcon name="remove-formatting" :size="15" />
        </button>

        <span class="k-richtext__sep" aria-hidden="true" />

        <button
          type="button"
          class="k-richtext__btn"
          :disabled="!canEdit"
          :aria-pressed="state.insertUnorderedList"
          :class="{ 'is-active': state.insertUnorderedList }"
          aria-label="无序列表"
          @mousedown.prevent
          @click="exec('insertUnorderedList')"
        >
          <KIcon name="list" :size="15" />
        </button>
        <button
          type="button"
          class="k-richtext__btn"
          :disabled="!canEdit"
          :aria-pressed="state.insertOrderedList"
          :class="{ 'is-active': state.insertOrderedList }"
          aria-label="有序列表"
          @mousedown.prevent
          @click="exec('insertOrderedList')"
        >
          <KIcon name="list-ordered" :size="15" />
        </button>
        <button
          type="button"
          class="k-richtext__btn"
          :disabled="!canEdit"
          :aria-pressed="state.block === 'blockquote'"
          :class="{ 'is-active': state.block === 'blockquote' }"
          aria-label="引用"
          @mousedown.prevent
          @click="setBlock('blockquote')"
        >
          <KIcon name="quote" :size="15" />
        </button>
        <button
          type="button"
          class="k-richtext__btn"
          :disabled="!canEdit"
          :aria-pressed="state.block === 'pre'"
          :class="{ 'is-active': state.block === 'pre' }"
          aria-label="代码块"
          @mousedown.prevent
          @click="setBlock('pre')"
        >
          <KIcon name="square-code" :size="15" />
        </button>
        <button
          type="button"
          class="k-richtext__btn"
          :disabled="!canEdit"
          aria-label="分隔线"
          @mousedown.prevent
          @click="exec('insertHorizontalRule')"
        >
          <KIcon name="separator-horizontal" :size="15" />
        </button>

        <span class="k-richtext__sep" aria-hidden="true" />

        <button
          type="button"
          class="k-richtext__btn"
          :disabled="!canEdit"
          :aria-pressed="state.justifyLeft"
          :class="{ 'is-active': state.justifyLeft }"
          aria-label="左对齐"
          @mousedown.prevent
          @click="exec('justifyLeft')"
        >
          <KIcon name="text-align-start" :size="15" />
        </button>
        <button
          type="button"
          class="k-richtext__btn"
          :disabled="!canEdit"
          :aria-pressed="state.justifyCenter"
          :class="{ 'is-active': state.justifyCenter }"
          aria-label="居中对齐"
          @mousedown.prevent
          @click="exec('justifyCenter')"
        >
          <KIcon name="text-align-center" :size="15" />
        </button>
        <button
          type="button"
          class="k-richtext__btn"
          :disabled="!canEdit"
          :aria-pressed="state.justifyRight"
          :class="{ 'is-active': state.justifyRight }"
          aria-label="右对齐"
          @mousedown.prevent
          @click="exec('justifyRight')"
        >
          <KIcon name="text-align-end" :size="15" />
        </button>
        <button
          type="button"
          class="k-richtext__btn"
          :disabled="!canEdit"
          :aria-pressed="state.justifyFull"
          :class="{ 'is-active': state.justifyFull }"
          aria-label="两端对齐"
          @mousedown.prevent
          @click="exec('justifyFull')"
        >
          <KIcon name="text-align-justify" :size="15" />
        </button>

        <span class="k-richtext__sep" aria-hidden="true" />

        <button type="button" class="k-richtext__btn" :disabled="!canEdit" aria-label="减少缩进" @mousedown.prevent @click="exec('outdent')">
          <KIcon name="list-indent-decrease" :size="15" />
        </button>
        <button type="button" class="k-richtext__btn" :disabled="!canEdit" aria-label="增加缩进" @mousedown.prevent @click="exec('indent')">
          <KIcon name="list-indent-increase" :size="15" />
        </button>

        <span class="k-richtext__sep" aria-hidden="true" />

        <button type="button" class="k-richtext__btn" :disabled="!canEdit" aria-label="插入表格" @mousedown.prevent @click="insertTable">
          <KIcon name="table" :size="15" />
        </button>
        <button type="button" class="k-richtext__btn" :disabled="!canEdit" aria-label="插入链接" @mousedown.prevent @click="openLink">
          <KIcon name="link" :size="15" />
        </button>
        <button type="button" class="k-richtext__btn" :disabled="!canEdit" aria-label="取消链接" @mousedown.prevent @click="exec('unlink')">
          <KIcon name="link-broken" :size="15" />
        </button>

        <span class="k-richtext__spacer" aria-hidden="true" />

        <button
          type="button"
          class="k-richtext__btn k-richtext__btn--wide"
          :class="{ 'is-active': preview }"
          :aria-label="preview ? '返回编辑' : '预览'"
          @click="togglePreview"
        >
          <KIcon :name="preview ? 'square-pen' : 'eye'" :size="15" />
          <span class="k-richtext__glyph k-richtext__glyph--text" aria-hidden="true">{{ preview ? '编辑' : '预览' }}</span>
        </button>
      </div>

      <div class="k-richtext__body" :style="{ minHeight: `${minHeight}px` }">
        <div
          v-show="!preview"
          ref="area"
          class="k-richtext__area kl-markdown"
          :contenteditable="editable"
          role="textbox"
          aria-multiline="true"
          :aria-labelledby="label ? labelId : undefined"
          :aria-label="label ? undefined : placeholder || '富文本内容'"
          :aria-invalid="invalid || error ? true : undefined"
          :aria-readonly="readonly || undefined"
          @input="onInput"
          @paste="onPaste"
          @dragover.prevent
          @drop.prevent="onDrop"
          @focus="emit('focus')"
          @blur="emit('blur')"
        />
        <p v-if="!preview && isEmpty" class="k-richtext__placeholder" aria-hidden="true">{{ placeholder }}</p>
        <div v-show="preview" class="k-richtext__preview kl-markdown" v-html="model" />
      </div>
    </div>

    <p v-if="error" class="k-richtext__error" role="alert">{{ error }}</p>
    <p v-else-if="hint" class="k-richtext__hint">{{ hint }}</p>

    <KModal
      :open="linkOpen"
      title="插入链接"
      description="输入链接地址，选中文字会变成可点击的链接。"
      :width="420"
      :close-on-mask="true"
      @close="linkOpen = false"
    >
      <KInput v-model="linkUrl" label="链接地址" placeholder="https://example.com" clearable />
      <template #footer>
        <KButton variant="ghost" @click="linkOpen = false">取消</KButton>
        <KButton variant="primary" @click="applyLink">确定</KButton>
      </template>
    </KModal>
  </div>
</template>

<style scoped>
.k-richtext {
  display: flex;
  flex-direction: column;
  gap: var(--kl-space-3);
  min-width: 0;
}

.k-richtext__label {
  font: var(--kl-type-13-strong);
  color: var(--kl-fg-2);
}

.k-richtext__frame {
  display: flex;
  flex-direction: column;
  min-width: 0;
  overflow: hidden;
  border: var(--kl-hairline) solid var(--kl-line-4);
  border-radius: var(--kl-radius-md);
  background: var(--kl-bg-input);
  transition: border-color var(--kl-dur-fast) ease;
}

.k-richtext__frame:has(.k-richtext__area:focus) {
  border-color: var(--kl-accent);
}

.k-richtext__frame.is-invalid {
  border-color: var(--kl-danger);
}

.k-richtext__frame.is-disabled {
  opacity: 0.7;
}

.k-richtext__toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--kl-space-1);
  padding: var(--kl-space-3) var(--kl-space-4);
  border-bottom: var(--kl-hairline) solid var(--kl-line-2);
  background: var(--kl-bg-card);
}

.k-richtext__btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--kl-space-2);
  flex: none;
  width: 28px;
  height: 28px;
  border-radius: var(--kl-radius-sm);
  color: var(--kl-fg-2);
  cursor: pointer;
}

.k-richtext__btn--wide {
  width: auto;
  padding: 0 var(--kl-space-4);
}

@media (hover: hover) {
  .k-richtext__btn:hover:not(:disabled) {
    background: var(--kl-bg-hover);
    color: var(--kl-fg-1);
  }
}

.k-richtext__btn.is-active {
  background: var(--kl-bg-active);
  color: var(--kl-fg-1);
}

.k-richtext__btn:focus-visible {
  outline: var(--kl-focus-ring) solid var(--kl-accent);
  outline-offset: -2px;
}

.k-richtext__btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.k-richtext__glyph {
  font-family: var(--kl-font-sans);
  font-size: calc(13px * var(--kl-text-scale));
  font-weight: 700;
  line-height: 1;
}

.k-richtext__glyph--text {
  font-weight: 500;
  font-size: calc(12px * var(--kl-text-scale));
}

.k-richtext__sep {
  width: var(--kl-hairline);
  height: 16px;
  margin: 0 var(--kl-space-2);
  background: var(--kl-line-2);
}

.k-richtext__spacer {
  flex: 1;
}

.k-richtext__body {
  position: relative;
  display: flex;
  flex-direction: column;
}

.k-richtext__area,
.k-richtext__preview {
  flex: 1;
  min-width: 0;
  padding: var(--kl-space-6);
  overflow-wrap: anywhere;
}

.k-richtext__area {
  outline: none;
}

.k-richtext__placeholder {
  position: absolute;
  top: var(--kl-space-6);
  left: var(--kl-space-6);
  right: var(--kl-space-6);
  margin: 0;
  font: var(--kl-type-body);
  color: var(--kl-fg-3);
  pointer-events: none;
  user-select: none;
}

.k-richtext__hint {
  margin: 0;
  font: var(--kl-type-12);
  color: var(--kl-fg-3);
}

.k-richtext__error {
  margin: 0;
  font: var(--kl-type-12);
  color: var(--kl-danger);
}
</style>
