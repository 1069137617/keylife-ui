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
import KTooltip from './KTooltip.vue'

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

/* 粘贴 / 拖入只收编辑器自己能产生的标签；脚本、样式、表单控件整段丢掉 */
const RICHTEXT_TAGS = new Set([
  'P', 'BR', 'H1', 'H2', 'H3', 'B', 'STRONG', 'I', 'EM', 'U', 'S', 'STRIKE', 'CODE', 'PRE',
  'BLOCKQUOTE', 'UL', 'OL', 'LI', 'A', 'IMG', 'TABLE', 'THEAD', 'TBODY', 'TR', 'TH', 'TD', 'HR',
])
const RICHTEXT_DROP_TAGS = new Set([
  'SCRIPT', 'STYLE', 'IFRAME', 'OBJECT', 'EMBED', 'LINK', 'META', 'FORM', 'INPUT', 'BUTTON',
  'SELECT', 'TEXTAREA', 'SVG', 'MATH', 'VIDEO', 'AUDIO', 'CANVAS', 'NOSCRIPT', 'TEMPLATE', 'BASE',
])
const RICHTEXT_BLOCK_TAGS = new Set(['P', 'DIV', 'UL', 'OL', 'TABLE', 'BLOCKQUOTE', 'PRE', 'H1', 'H2', 'H3', 'HR'])

function safeUrl(raw: string | null, kind: 'link' | 'image'): string | null {
  const value = (raw ?? '').trim()
  if (!value) return null
  if (/^(\/|\.\/|\.\.\/|#|\?)/.test(value)) return value
  let protocol = ''
  try {
    protocol = new URL(value, window.location.href).protocol
  } catch {
    return null
  }
  if (kind === 'link') return ['http:', 'https:', 'mailto:'].includes(protocol) ? value : null
  if (protocol === 'http:' || protocol === 'https:') return value
  if (protocol === 'data:' && /^data:image\//i.test(value)) return value
  return null
}

function hasBlockChild(el: HTMLElement) {
  return Array.from(el.children).some((child) => RICHTEXT_BLOCK_TAGS.has(child.tagName.toUpperCase()))
}

function appendCleanNode(parent: HTMLElement, node: Node) {
  if (node.nodeType === Node.TEXT_NODE) {
    parent.appendChild(document.createTextNode(node.textContent ?? ''))
    return
  }
  if (node.nodeType !== Node.ELEMENT_NODE) return
  const el = node as HTMLElement
  const tag = el.tagName.toUpperCase()
  if (RICHTEXT_DROP_TAGS.has(tag)) return

  if (tag === 'A') {
    const href = safeUrl(el.getAttribute('href'), 'link')
    const holder = document.createElement('span')
    for (const child of Array.from(el.childNodes)) appendCleanNode(holder, child)
    if (!href) {
      while (holder.firstChild) parent.appendChild(holder.firstChild)
      return
    }
    const link = document.createElement('a')
    link.setAttribute('href', href)
    while (holder.firstChild) link.appendChild(holder.firstChild)
    parent.appendChild(link)
    return
  }

  if (tag === 'IMG') {
    const src = safeUrl(el.getAttribute('src'), 'image')
    if (!src) return
    const image = document.createElement('img')
    image.setAttribute('src', src)
    const alt = el.getAttribute('alt')
    if (alt) image.setAttribute('alt', alt)
    parent.appendChild(image)
    return
  }

  if (RICHTEXT_TAGS.has(tag) || (tag === 'DIV' && !hasBlockChild(el))) {
    const clean = document.createElement(tag === 'DIV' ? 'p' : tag.toLowerCase())
    for (const child of Array.from(el.childNodes)) appendCleanNode(clean, child)
    parent.appendChild(clean)
    return
  }

  /* 其余标签（span、font 之类）剥壳，只留里面的内容 */
  for (const child of Array.from(el.childNodes)) appendCleanNode(parent, child)
}

function sanitizeRichHtml(html: string): string {
  const doc = new DOMParser().parseFromString(html, 'text/html')
  const out = document.createElement('div')
  for (const child of Array.from(doc.body.childNodes)) appendCleanNode(out, child)
  return out.innerHTML
}

function escapeAttr(value: string) {
  return value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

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
    /** 字数上限，0 表示不限 */
    maxLength?: number
    /** 是否显示字数统计，设置 maxLength 时自动显示 */
    showCount?: boolean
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
    maxLength: 0,
    showCount: false,
    id: '',
  },
)

const emit = defineEmits<{ focus: []; blur: [] }>()

const area = useTemplateRef<HTMLDivElement>('area')
const blockButton = useTemplateRef<HTMLButtonElement>('blockButton')
const tableButton = useTemplateRef<HTMLButtonElement>('tableButton')

const autoId = useId()
const baseId = computed(() => props.id || `k-richtext-${autoId}`)
const labelId = computed(() => `${baseId.value}-label`)
const hintId = computed(() => `${baseId.value}-hint`)
const errorId = computed(() => `${baseId.value}-error`)
/* hint 不会自己播报，靠 aria-describedby 挂到编辑区；error 另有 role="alert" */
const describedBy = computed(() => (props.error ? errorId.value : props.hint ? hintId.value : undefined))

const isEmpty = ref(true)
const textLength = ref(0)
const blockMenuOpen = ref(false)
const tableMenuOpen = ref(false)
const linkOpen = ref(false)
const linkUrl = ref('')
const imageOpen = ref(false)
const imageUrl = ref('')
const imageAlt = ref('')
const imageError = ref('')
const showCounter = computed(() => props.maxLength > 0 || props.showCount)

/* 超过 maxLength 时回退到这里；存原始 DOM，带零宽字符也照原样恢复 */
let lastValidHtml = ''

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
  inTable: false,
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
  /* 行内代码的空节点靠 U+200B 占位，序列化时剥掉，别让它进 v-model */
  return isDomEmpty(el) ? '' : el.innerHTML.replace(/\u200b/g, '')
}

function textLengthOf(el: HTMLElement) {
  return (el.textContent ?? '').replace(/\u200b/g, '').length
}

function placeCaretAtEnd(el: HTMLElement) {
  const range = document.createRange()
  range.selectNodeContents(el)
  range.collapse(false)
  const sel = window.getSelection()
  if (!sel) return
  sel.removeAllRanges()
  sel.addRange(range)
  savedRange = range.cloneRange()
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
  state.inTable = Boolean(host?.closest('td, th'))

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
  if (props.maxLength > 0 && textLengthOf(el) > props.maxLength) {
    el.innerHTML = lastValidHtml
    placeCaretAtEnd(el)
    isEmpty.value = isDomEmpty(el)
    textLength.value = textLengthOf(el)
    refreshState()
    return
  }
  isEmpty.value = isDomEmpty(el)
  textLength.value = textLengthOf(el)
  lastValidHtml = el.innerHTML
  const html = domHtml()
  if (model.value !== html) model.value = html
}

function onInput() {
  syncFromDom()
  refreshState()
}

/** 粘贴：有 HTML 就按白名单净化后插入，否则按纯文本插入 */
function onPaste(event: ClipboardEvent) {
  if (!canEdit.value) return
  event.preventDefault()
  const html = event.clipboardData?.getData('text/html') ?? ''
  const text = event.clipboardData?.getData('text/plain') ?? ''
  const clean = html ? sanitizeRichHtml(html) : ''
  if (clean) document.execCommand('insertHTML', false, clean)
  else document.execCommand('insertText', false, text)
  syncFromDom()
  refreshState()
}

function caretRangeAtPoint(x: number, y: number): Range | null {
  const doc = document as Document & {
    caretRangeFromPoint?: (x: number, y: number) => Range | null
    caretPositionFromPoint?: (x: number, y: number) => { offsetNode: Node; offset: number } | null
  }
  const range = doc.caretRangeFromPoint?.(x, y)
  if (range) return range
  /* Firefox 没有 caretRangeFromPoint，退到 caretPositionFromPoint 自己拼一个折叠的 Range */
  const pos = doc.caretPositionFromPoint?.(x, y)
  if (!pos) return null
  const fallback = document.createRange()
  fallback.setStart(pos.offsetNode, pos.offset)
  fallback.collapse(true)
  return fallback
}

/** 拖入：光标尽量落在松手的位置，内容同样走白名单净化 */
function onDrop(event: DragEvent) {
  if (!canEdit.value) return
  const el = area.value
  if (!el) return
  const html = event.dataTransfer?.getData('text/html') ?? ''
  const text = event.dataTransfer?.getData('text/plain') ?? ''
  const clean = html ? sanitizeRichHtml(html) : ''
  if (!clean && !text) return
  el.focus()
  const sel = window.getSelection()
  const caret = caretRangeAtPoint(event.clientX, event.clientY)
  if (caret && sel && el.contains(caret.startContainer)) {
    sel.removeAllRanges()
    sel.addRange(caret)
  }
  if (clean) document.execCommand('insertHTML', false, clean)
  else document.execCommand('insertText', false, text)
  syncFromDom()
  refreshState()
}

function blockOf(node: Node, root: HTMLElement): HTMLElement {
  let cur: HTMLElement | null = node.nodeType === Node.ELEMENT_NODE ? (node as HTMLElement) : node.parentElement
  let block: HTMLElement | null = null
  while (cur && cur !== root) {
    if (/^(P|DIV|H[1-6]|BLOCKQUOTE|PRE|LI|TD|TH)$/.test(cur.tagName)) block = cur
    cur = cur.parentElement
  }
  return block ?? root
}

/** 删掉块开头 count 个字符（跨文本节点也认） */
function removeLeadingText(root: HTMLElement, count: number) {
  let remaining = count
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  let node: Node | null
  while (remaining > 0 && (node = walker.nextNode())) {
    const text = node as Text
    const take = Math.min(remaining, text.data.length)
    text.deleteData(0, take)
    remaining -= take
  }
}

function placeCaretAtStart(el: HTMLElement) {
  const range = document.createRange()
  const blank = !el.textContent?.replace(/\u200b/g, '') && !el.querySelector('br, img, table, hr')
  if (blank) {
    /* 空块里得有个占位字符，否则浏览器会把光标挪到块外，接着敲的字就跑到块前面去了；
       U+200B 在 domHtml / 字数统计里都会剥掉，不进 v-model */
    el.textContent = ''
    const placeholder = document.createTextNode('\u200b')
    el.appendChild(placeholder)
    range.setStart(placeholder, 1)
  } else if (el.firstChild && el.firstChild.nodeType === Node.TEXT_NODE) {
    range.setStart(el.firstChild, 0)
  } else {
    range.setStart(el, 0)
  }
  range.collapse(true)
  const sel = window.getSelection()
  if (!sel) return
  sel.removeAllRanges()
  sel.addRange(range)
  savedRange = range.cloneRange()
}

/** 输入 #、>、-、1.、``` 再敲空格，把当前段落换成对应样式 */
function applyMarkdownRule(): boolean {
  const el = area.value
  const sel = window.getSelection()
  if (!el || !sel || !sel.rangeCount) return false
  const range = sel.getRangeAt(0)
  if (!range.collapsed || !el.contains(range.startContainer)) return false

  const block = blockOf(range.startContainer, el)
  /* 空编辑区里直接敲字时，文本挂在编辑区根上，没有 P / DIV 包裹，这种情况也要认 */
  if (block !== el && block.tagName !== 'P' && block.tagName !== 'DIV') return false

  const before = document.createRange()
  before.setStart(block, 0)
  before.setEnd(range.startContainer, range.startOffset)
  const marker = before.toString()
  const matched = /^(#{1,3}|>|[-*]|1\.|```)$/.exec(marker)
  if (!matched) return false

  /* 先套样式再删标记：先删的话空块上没有落脚点，formatBlock 会直接失效 */
  const token = matched[1]
  if (token === '#') exec('formatBlock', 'H1')
  else if (token === '##') exec('formatBlock', 'H2')
  else if (token === '###') exec('formatBlock', 'H3')
  else if (token === '>') exec('formatBlock', 'BLOCKQUOTE')
  else if (token === '```') exec('formatBlock', 'PRE')
  else exec(token === '1.' ? 'insertOrderedList' : 'insertUnorderedList')

  const current = window.getSelection()
  const anchor = current?.anchorNode
  const host = anchor ? (anchor.nodeType === Node.ELEMENT_NODE ? (anchor as HTMLElement) : anchor.parentElement) : null
  const line = host?.closest('h1, h2, h3, blockquote, pre, li, p, div') as HTMLElement | null
  if (!line || !el.contains(line)) return true

  removeLeadingText(line, marker.length)
  placeCaretAtStart(line)
  syncFromDom()
  refreshState()
  return true
}

function onKeydown(event: KeyboardEvent) {
  if (!canEdit.value) return
  if (event.key !== ' ' || event.ctrlKey || event.metaKey || event.altKey) return
  if (applyMarkdownRule()) event.preventDefault()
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

function openImage() {
  if (!canEdit.value) return
  restoreSelection()
  imageUrl.value = ''
  imageAlt.value = ''
  imageError.value = ''
  imageOpen.value = true
}

function applyImage() {
  const url = imageUrl.value.trim()
  if (!url) {
    imageError.value = '请输入图片地址'
    return
  }
  const src = safeUrl(url, 'image')
  if (!src) {
    imageError.value = '只支持 http(s) 或 data:image 开头的图片地址'
    return
  }
  imageOpen.value = false
  imageError.value = ''
  const alt = imageAlt.value.trim()
  const html = `<img src="${escapeAttr(src)}" alt="${escapeAttr(alt)}">`
  nextTick(() => {
    restoreSelection()
    document.execCommand('insertHTML', false, html)
    syncFromDom()
    refreshState()
  })
}

function currentCell(): HTMLTableCellElement | null {
  const el = area.value
  if (!el) return null
  const sel = window.getSelection()
  let node: Node | null = sel && sel.rangeCount ? sel.anchorNode : null
  if (!node || !el.contains(node)) node = savedRange?.startContainer ?? null
  if (!node || !el.contains(node)) return null
  const host = node.nodeType === Node.ELEMENT_NODE ? (node as HTMLElement) : node.parentElement
  const cell = host?.closest('td, th') as HTMLTableCellElement | null
  return cell && el.contains(cell) ? cell : null
}

function focusCell(cell: HTMLTableCellElement | null) {
  const el = area.value
  if (!el || !cell) return
  el.focus()
  const range = document.createRange()
  range.selectNodeContents(cell)
  range.collapse(true)
  const sel = window.getSelection()
  if (!sel) return
  sel.removeAllRanges()
  sel.addRange(range)
  savedRange = range.cloneRange()
}

function finishTableEdit(cell: HTMLTableCellElement | null) {
  focusCell(cell)
  syncFromDom()
  refreshState()
}

/* 表格操作只按行、列下标改 DOM，不处理 colspan / rowspan 合并单元格 */
function insertTableRow(where: 'above' | 'below') {
  tableMenuOpen.value = false
  const cell = currentCell()
  const table = cell?.closest('table') as HTMLTableElement | null
  const row = cell?.parentElement as HTMLTableRowElement | null
  if (!cell || !table || !row || !row.parentElement) return

  const section = row.parentElement
  let parent: HTMLElement = section
  let ref: Node | null = where === 'above' ? row : row.nextSibling
  /* 表头行的「下方」要落进 tbody，不然会变成第二行表头 */
  if (where === 'below' && section.tagName === 'THEAD' && !ref) {
    const tbody = table.tBodies[0] ?? table.createTBody()
    parent = tbody
    ref = tbody.firstChild
  }

  const newRow = document.createElement('tr')
  const tag = parent.tagName === 'THEAD' ? 'th' : 'td'
  for (let i = 0; i < row.cells.length; i++) {
    const newCell = document.createElement(tag)
    newCell.appendChild(document.createElement('br'))
    newRow.appendChild(newCell)
  }
  parent.insertBefore(newRow, ref)
  finishTableEdit(newRow.cells[0] as HTMLTableCellElement)
}

function insertTableColumn(where: 'left' | 'right') {
  tableMenuOpen.value = false
  const cell = currentCell()
  const table = cell?.closest('table') as HTMLTableElement | null
  if (!cell || !table) return
  const index = cell.cellIndex
  const at = where === 'left' ? index : index + 1

  for (const row of Array.from(table.rows)) {
    const sample = row.cells[at] ?? row.cells[row.cells.length - 1]
    const newCell = document.createElement(sample?.tagName === 'TH' ? 'th' : 'td')
    newCell.appendChild(document.createElement('br'))
    row.insertBefore(newCell, row.cells[at] ?? null)
  }
  const firstRow = table.rows[0]
  const target = firstRow?.cells[Math.min(at, firstRow.cells.length - 1)] ?? null
  finishTableEdit(target as HTMLTableCellElement | null)
}

function deleteTableRow() {
  tableMenuOpen.value = false
  const cell = currentCell()
  const table = cell?.closest('table') as HTMLTableElement | null
  const row = cell?.parentElement as HTMLTableRowElement | null
  if (!cell || !table || !row) return
  if (table.rows.length <= 1) {
    table.remove()
    finishTableEdit(null)
    return
  }
  const index = Math.min(cell.cellIndex, row.cells.length - 1)
  const neighbor = (row.nextElementSibling ?? row.previousElementSibling) as HTMLTableRowElement | null
  row.remove()
  const target = neighbor?.cells[Math.min(index, neighbor.cells.length - 1)] ?? table.rows[0]?.cells[0] ?? null
  finishTableEdit(target as HTMLTableCellElement | null)
}

function deleteTableColumn() {
  tableMenuOpen.value = false
  const cell = currentCell()
  const table = cell?.closest('table') as HTMLTableElement | null
  if (!cell || !table) return
  const index = cell.cellIndex
  const widest = Math.max(...Array.from(table.rows).map((row) => row.cells.length))
  if (widest <= 1) {
    table.remove()
    finishTableEdit(null)
    return
  }
  for (const row of Array.from(table.rows)) row.cells[index]?.remove()
  const firstRow = table.rows[0]
  const target = firstRow?.cells[Math.min(index, firstRow.cells.length - 1)] ?? null
  finishTableEdit(target as HTMLTableCellElement | null)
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
  lastValidHtml = ''
  isEmpty.value = true
  textLength.value = 0
}

function getHTML() {
  return domHtml()
}

function getText() {
  return (area.value?.textContent ?? '').replace(/\u200b/g, '')
}

defineExpose({ focus, blur, clear, getHTML, getText, togglePreview })

function renderFromModel(value: string) {
  const el = area.value
  if (!el) return
  if (domHtml() === value) return
  el.innerHTML = value
  isEmpty.value = isDomEmpty(el)
  textLength.value = textLengthOf(el)
  lastValidHtml = el.innerHTML
}

/* watch 不能用 immediate：`flush: 'post'` 下首次回调仍在 setup 里同步执行，那时编辑区还没挂载，
   初始 HTML 会被吞掉且之后不再补写。首次渲染放在 onMounted。 */
watch(model, renderFromModel, { flush: 'post' })

/* 光标离开表格时收起表格菜单，否则按钮没了菜单还悬着 */
watch(
  () => state.inTable,
  (inTable) => {
    if (!inTable) tableMenuOpen.value = false
  },
)

onMounted(() => {
  renderFromModel(model.value)
  document.addEventListener('selectionchange', onSelectionChange)
  if (area.value) {
    isEmpty.value = isDomEmpty(area.value)
    textLength.value = textLengthOf(area.value)
  }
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
        <KTooltip text="撤销">
          <button type="button" class="k-richtext__btn" :disabled="!canEdit" aria-label="撤销" @mousedown.prevent @click="exec('undo')">
            <KIcon name="undo-2" :size="15" />
          </button>
        </KTooltip>
        <KTooltip text="重做">
          <button type="button" class="k-richtext__btn" :disabled="!canEdit" aria-label="重做" @mousedown.prevent @click="exec('redo')">
            <KIcon name="redo-2" :size="15" />
          </button>
        </KTooltip>

        <span class="k-richtext__sep" aria-hidden="true" />

        <KTooltip text="段落样式">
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
        </KTooltip>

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

        <KTooltip text="加粗" shortcut="Ctrl+B">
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
        </KTooltip>
        <KTooltip text="斜体" shortcut="Ctrl+I">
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
        </KTooltip>
        <KTooltip text="下划线" shortcut="Ctrl+U">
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
        </KTooltip>
        <KTooltip text="删除线">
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
        </KTooltip>
        <KTooltip text="行内代码">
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
        </KTooltip>
        <KTooltip text="清除格式">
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
        </KTooltip>

        <span class="k-richtext__sep" aria-hidden="true" />

        <KTooltip text="无序列表">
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
        </KTooltip>
        <KTooltip text="有序列表">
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
        </KTooltip>
        <KTooltip text="引用">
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
        </KTooltip>
        <KTooltip text="代码块">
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
        </KTooltip>
        <KTooltip text="分隔线">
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
        </KTooltip>

        <span class="k-richtext__sep" aria-hidden="true" />

        <KTooltip text="左对齐">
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
        </KTooltip>
        <KTooltip text="居中对齐">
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
        </KTooltip>
        <KTooltip text="右对齐">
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
        </KTooltip>
        <KTooltip text="两端对齐">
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
        </KTooltip>

        <span class="k-richtext__sep" aria-hidden="true" />

        <KTooltip text="减少缩进">
          <button type="button" class="k-richtext__btn" :disabled="!canEdit" aria-label="减少缩进" @mousedown.prevent @click="exec('outdent')">
            <KIcon name="list-indent-decrease" :size="15" />
          </button>
        </KTooltip>
        <KTooltip text="增加缩进">
          <button type="button" class="k-richtext__btn" :disabled="!canEdit" aria-label="增加缩进" @mousedown.prevent @click="exec('indent')">
            <KIcon name="list-indent-increase" :size="15" />
          </button>
        </KTooltip>

        <span class="k-richtext__sep" aria-hidden="true" />

        <KTooltip text="插入表格">
          <button type="button" class="k-richtext__btn" :disabled="!canEdit" aria-label="插入表格" @mousedown.prevent @click="insertTable">
            <KIcon name="table" :size="15" />
          </button>
        </KTooltip>
        <KTooltip v-if="state.inTable" text="表格操作">
          <button
            ref="tableButton"
            type="button"
            class="k-richtext__btn"
            :disabled="!canEdit"
            :aria-expanded="tableMenuOpen"
            aria-haspopup="menu"
            aria-label="表格操作"
            @mousedown.prevent
            @click="tableMenuOpen = !tableMenuOpen"
          >
            <KIcon name="table-properties" :size="15" />
          </button>
        </KTooltip>

        <KMenu
          :open="tableMenuOpen"
          :anchor="tableButton"
          placement="bottom-start"
          :min-width="150"
          label="表格操作"
          @close="tableMenuOpen = false"
        >
          <KMenuItem @select="insertTableRow('above')">上方插入行</KMenuItem>
          <KMenuItem @select="insertTableRow('below')">下方插入行</KMenuItem>
          <KMenuItem @select="insertTableColumn('left')">左侧插入列</KMenuItem>
          <KMenuItem @select="insertTableColumn('right')">右侧插入列</KMenuItem>
          <KMenuItem @select="deleteTableRow">删除行</KMenuItem>
          <KMenuItem @select="deleteTableColumn">删除列</KMenuItem>
        </KMenu>

        <KTooltip text="插入图片">
          <button type="button" class="k-richtext__btn" :disabled="!canEdit" aria-label="插入图片" @mousedown.prevent @click="openImage">
            <KIcon name="image" :size="15" />
          </button>
        </KTooltip>
        <KTooltip text="插入链接">
          <button type="button" class="k-richtext__btn" :disabled="!canEdit" aria-label="插入链接" @mousedown.prevent @click="openLink">
            <KIcon name="link" :size="15" />
          </button>
        </KTooltip>
        <KTooltip text="取消链接">
          <button type="button" class="k-richtext__btn" :disabled="!canEdit" aria-label="取消链接" @mousedown.prevent @click="exec('unlink')">
            <KIcon name="link-broken" :size="15" />
          </button>
        </KTooltip>

        <span class="k-richtext__spacer" aria-hidden="true" />

        <KTooltip :text="preview ? '返回编辑' : '预览'">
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
        </KTooltip>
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
          :aria-disabled="disabled || undefined"
          :aria-describedby="describedBy"
          @input="onInput"
          @keydown="onKeydown"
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

    <p v-if="showCounter" class="k-richtext__count" :class="{ 'is-full': maxLength > 0 && textLength >= maxLength }">
      {{ textLength }}<template v-if="maxLength > 0"> / {{ maxLength }}</template>
    </p>

    <p v-if="error" :id="errorId" class="k-richtext__error" role="alert">{{ error }}</p>
    <p v-else-if="hint" :id="hintId" class="k-richtext__hint">{{ hint }}</p>

    <KModal
      :open="linkOpen"
      title="插入链接"
      description="输入链接地址，选中文字会变成可点击的链接。"
      :width="420"
      :close-on-mask="true"
      @close="linkOpen = false"
    >
      <KInput v-model="linkUrl" label="链接地址" placeholder="https://example.com" clearable @keydown.enter="applyLink" />
      <template #footer>
        <KButton variant="ghost" @click="linkOpen = false">取消</KButton>
        <KButton variant="primary" @click="applyLink">确定</KButton>
      </template>
    </KModal>

    <KModal
      :open="imageOpen"
      title="插入图片"
      description="输入图片地址，图片会插入到光标位置。"
      :width="420"
      :close-on-mask="true"
      @close="imageOpen = false"
    >
      <div class="k-richtext__image-form">
        <KInput
          v-model="imageUrl"
          label="图片地址"
          placeholder="https://example.com/photo.jpg"
          :error="imageError"
          clearable
          @keydown.enter="applyImage"
        />
        <KInput
          v-model="imageAlt"
          label="替代文字"
          placeholder="描述图片内容"
          hint="读屏软件会读出这段文字，图片加载失败时也会显示"
          @keydown.enter="applyImage"
        />
      </div>
      <template #footer>
        <KButton variant="ghost" @click="imageOpen = false">取消</KButton>
        <KButton variant="primary" @click="applyImage">确定</KButton>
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

.k-richtext__count {
  margin: 0;
  font: var(--kl-type-12);
  color: var(--kl-fg-3);
  text-align: right;
  font-variant-numeric: tabular-nums;
}

.k-richtext__count.is-full {
  color: var(--kl-warn-text);
}

.k-richtext__image-form {
  display: flex;
  flex-direction: column;
  gap: var(--kl-space-4);
}

.k-richtext__error {
  margin: 0;
  font: var(--kl-type-12);
  color: var(--kl-danger);
}
</style>
