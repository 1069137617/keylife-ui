<!--
src/components/base/KDatePicker.vue
组件：日期选择器（KDatePicker）
职责：
- 按天选择日期，v-model 为 YYYY-MM-DD 字符串（空串表示未选择）；可设定 min / max 可选范围
- 触发器外观沿用选择器：标签、占位提示、清空按钮、错误与提示文案
- 日历弹层 Teleport 到 body 并按触发器定位；周一为一周起始，固定 6 行 42 格避免翻月时高度跳动
- 弹层内支持方向键在日期格间移动、Esc 收起并把焦点还给触发器；外部点击收起
-->
<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, useId, useTemplateRef, watch } from 'vue'
import KIcon from './KIcon.vue'

const model = defineModel<string>({ default: '' })

const props = withDefaults(
  defineProps<{
    label?: string
    placeholder?: string
    /** 最早可选日期（YYYY-MM-DD） */
    min?: string
    /** 最晚可选日期（YYYY-MM-DD） */
    max?: string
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
    placeholder: '请选择日期',
    min: '',
    max: '',
    disabled: false,
    clearable: true,
    invalid: false,
    error: '',
    hint: '',
    id: '',
  },
)

const autoId = useId()
const fieldId = computed(() => props.id || `k-date-${autoId}`)
const anchor = useTemplateRef<HTMLDivElement>('anchor')
const panel = useTemplateRef<HTMLDivElement>('panel')

const open = ref(false)
const style = ref<Record<string, string>>({})
const todayKey = ref(formatDate(new Date()))
const view = ref({ year: 1970, month: 0 })
const WEEKDAYS = ['一', '二', '三', '四', '五', '六', '日']

interface DayCell {
  date: string
  day: number
  inMonth: boolean
  disabled: boolean
  isToday: boolean
  isSelected: boolean
}

function formatDate(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/** 严格解析 YYYY-MM-DD；2 月 30 日这类会被 Date 进位的非法日期判为无效 */
function parseDate(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return null
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const date = new Date(year, month - 1, day)
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
    return null
  }
  return date
}

function outOfRange(date: string): boolean {
  if (props.min && date < props.min) return true
  if (props.max && date > props.max) return true
  return false
}

const title = computed(() => `${view.value.year} 年 ${view.value.month + 1} 月`)
const todayDisabled = computed(() => outOfRange(todayKey.value))

/** 生成固定 42 格的月视图：从当月 1 日所在周的周一开始，前后补齐相邻月份日期 */
const cells = computed<DayCell[]>(() => {
  const first = new Date(view.value.year, view.value.month, 1)
  const offset = (first.getDay() + 6) % 7
  const list: DayCell[] = []
  for (let index = 0; index < 42; index += 1) {
    const date = new Date(view.value.year, view.value.month, 1 - offset + index)
    const key = formatDate(date)
    list.push({
      date: key,
      day: date.getDate(),
      inMonth: date.getFullYear() === view.value.year && date.getMonth() === view.value.month,
      disabled: outOfRange(key),
      isToday: key === todayKey.value,
      isSelected: key === model.value,
    })
  }
  return list
})

function place() {
  const anchorRect = anchor.value?.getBoundingClientRect()
  const panelRect = panel.value?.getBoundingClientRect()
  if (!anchorRect || !panelRect) return
  const margin = 12
  const gap = 6
  let top = anchorRect.bottom + gap
  if (top + panelRect.height > window.innerHeight - margin) {
    top = Math.max(margin, anchorRect.top - gap - panelRect.height)
  }
  let left = anchorRect.left
  if (left + panelRect.width > window.innerWidth - margin) {
    left = window.innerWidth - margin - panelRect.width
  }
  left = Math.max(margin, left)
  style.value = { top: `${Math.round(top)}px`, left: `${Math.round(left)}px` }
}

function onPointerDown(event: PointerEvent) {
  const target = event.target as Node
  if (panel.value?.contains(target) || anchor.value?.contains(target)) return
  open.value = false
}

function onWindowKeydown(event: KeyboardEvent) {
  if (event.key !== 'Escape' || !open.value) return
  event.preventDefault()
  close(true)
}

function bind() {
  window.addEventListener('pointerdown', onPointerDown, true)
  window.addEventListener('keydown', onWindowKeydown)
  window.addEventListener('resize', place)
  window.addEventListener('scroll', place, true)
}

function unbind() {
  window.removeEventListener('pointerdown', onPointerDown, true)
  window.removeEventListener('keydown', onWindowKeydown)
  window.removeEventListener('resize', place)
  window.removeEventListener('scroll', place, true)
}

function focusTrigger() {
  anchor.value?.querySelector<HTMLButtonElement>('.k-datepicker__trigger')?.focus()
}

function close(restoreFocus = false) {
  if (!open.value) return
  open.value = false
  if (restoreFocus) nextTick(focusTrigger)
}

function toggle() {
  if (props.disabled) return
  if (open.value) {
    close(true)
    return
  }
  todayKey.value = formatDate(new Date())
  const base = parseDate(model.value) ?? new Date()
  view.value = { year: base.getFullYear(), month: base.getMonth() }
  open.value = true
}

function onTriggerKeydown(event: KeyboardEvent) {
  if (!open.value && event.key === 'ArrowDown') {
    event.preventDefault()
    toggle()
  }
}

function shiftMonth(delta: number) {
  const next = new Date(view.value.year, view.value.month + delta, 1)
  view.value = { year: next.getFullYear(), month: next.getMonth() }
}

function choose(date: string) {
  if (outOfRange(date)) return
  model.value = date
  close(true)
}

function clear() {
  model.value = ''
  close(true)
}

/** 弹层内方向键移动焦点：按全部格子的下标位移，跳过禁用格由目标自身判断 */
function onPanelKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    // 窗口级监听已负责关闭，这里不再重复处理，只阻止默认行为
    return
  }
  const deltas: Record<string, number> = {
    ArrowLeft: -1,
    ArrowRight: 1,
    ArrowUp: -7,
    ArrowDown: 7,
  }
  const delta = deltas[event.key]
  if (!delta || !panel.value) return
  const days = Array.from(panel.value.querySelectorAll<HTMLButtonElement>('.k-datepicker__day'))
  const index = days.indexOf(document.activeElement as HTMLButtonElement)
  if (index === -1) return
  const target = days[index + delta]
  if (!target) return
  event.preventDefault()
  if (!target.disabled) target.focus()
}

watch(open, async (value) => {
  if (!value) {
    unbind()
    return
  }
  await nextTick()
  place()
  bind()
  await nextTick()
  const root = panel.value
  if (!root) return
  const target =
    root.querySelector<HTMLButtonElement>('.k-datepicker__day.is-selected:not(:disabled)') ??
    root.querySelector<HTMLButtonElement>('.k-datepicker__day.is-today:not(:disabled)') ??
    root.querySelector<HTMLButtonElement>('.k-datepicker__day:not(.is-outside):not(:disabled)') ??
    root.querySelector<HTMLButtonElement>('.k-datepicker__day:not(:disabled)')
  target?.focus()
})

onBeforeUnmount(unbind)

defineExpose({ focus: focusTrigger })
</script>

<template>
  <div class="k-datepicker">
    <label v-if="label" class="k-datepicker__label" :for="fieldId">{{ label }}</label>

    <div
      ref="anchor"
      class="k-datepicker__control"
      :class="{
        'is-open': open,
        'is-invalid': invalid || Boolean(error),
        'is-disabled': disabled,
      }"
    >
      <button
        :id="fieldId"
        type="button"
        class="k-datepicker__trigger"
        :disabled="disabled"
        :aria-expanded="open"
        aria-haspopup="dialog"
        :aria-invalid="invalid || error ? true : undefined"
        @click="toggle"
        @keydown="onTriggerKeydown"
      >
        <span class="k-datepicker__value" :class="{ 'is-placeholder': !model }">
          {{ model || placeholder }}
        </span>
      </button>

      <button
        v-if="clearable && model && !disabled"
        type="button"
        class="k-datepicker__clear"
        aria-label="清空日期"
        @click="clear"
      >
        <KIcon name="close" :size="14" />
      </button>

      <KIcon name="calendar" :size="16" class="k-datepicker__icon" aria-hidden="true" />
    </div>

    <p v-if="error" class="k-datepicker__error" role="alert">{{ error }}</p>
    <p v-else-if="hint" class="k-datepicker__hint">{{ hint }}</p>

    <Teleport to="body">
      <Transition name="k-datepicker-pop">
        <div
          v-if="open"
          ref="panel"
          class="k-datepicker__panel"
          role="dialog"
          :aria-label="label || '选择日期'"
          :style="style"
          @keydown="onPanelKeydown"
        >
          <header class="k-datepicker__head">
            <button type="button" class="k-datepicker__nav" aria-label="上个月" @click="shiftMonth(-1)">
              <KIcon name="chevron-left" :size="16" />
            </button>
            <span class="k-datepicker__title" aria-live="polite">{{ title }}</span>
            <button type="button" class="k-datepicker__nav" aria-label="下个月" @click="shiftMonth(1)">
              <KIcon name="chevron-right" :size="16" />
            </button>
          </header>

          <div class="k-datepicker__week" aria-hidden="true">
            <span v-for="weekday in WEEKDAYS" :key="weekday">{{ weekday }}</span>
          </div>

          <div class="k-datepicker__grid">
            <button
              v-for="cell in cells"
              :key="cell.date"
              type="button"
              class="k-datepicker__day"
              :class="{
                'is-outside': !cell.inMonth,
                'is-today': cell.isToday,
                'is-selected': cell.isSelected,
              }"
              :data-date="cell.date"
              :disabled="cell.disabled"
              :aria-pressed="cell.isSelected"
              :aria-current="cell.isToday ? 'date' : undefined"
              :aria-label="cell.date"
              @click="choose(cell.date)"
            >
              {{ cell.day }}
            </button>
          </div>

          <footer class="k-datepicker__foot">
            <span class="k-datepicker__summary">已选：{{ model || '未选择' }}</span>
            <button
              type="button"
              class="k-datepicker__today"
              :disabled="todayDisabled"
              @click="choose(todayKey)"
            >
              今天
            </button>
          </footer>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<style scoped>
.k-datepicker {
  display: flex;
  flex-direction: column;
  gap: var(--kl-space-3);
  min-width: 0;
}

.k-datepicker__label {
  font: var(--kl-type-13-strong);
  color: var(--kl-fg-2);
}

.k-datepicker__control {
  display: flex;
  align-items: center;
  min-width: 0;
  height: 34px;
  border: var(--kl-hairline) solid var(--kl-line-4);
  border-radius: var(--kl-radius-md);
  background: var(--kl-bg-input);
  transition: border-color var(--kl-dur-fast) ease;
}

.k-datepicker__control:focus-within {
  border-color: var(--kl-accent);
}

.k-datepicker__control.is-invalid {
  border-color: var(--kl-danger);
}

.k-datepicker__control.is-disabled {
  opacity: 0.7;
}

.k-datepicker__trigger {
  flex: 1;
  min-width: 0;
  height: 100%;
  padding: 0 var(--kl-space-2) 0 var(--kl-space-6);
  text-align: left;
  cursor: pointer;
}

.k-datepicker__trigger:focus-visible {
  outline: none;
}

.k-datepicker__trigger:disabled {
  cursor: not-allowed;
}

.k-datepicker__value {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-family: var(--kl-font-sans);
  font-size: calc(13px * var(--kl-text-scale));
  line-height: 1.5;
  color: var(--kl-fg-1);
  font-variant-numeric: tabular-nums;
}

.k-datepicker__value.is-placeholder {
  color: var(--kl-fg-2);
}

.k-datepicker__clear {
  flex: none;
  display: grid;
  place-items: center;
  width: 22px;
  height: 22px;
  border-radius: var(--kl-radius-sm);
  color: var(--kl-fg-3);
  cursor: pointer;
}

@media (hover: hover) {
  .k-datepicker__clear:hover {
    background: var(--kl-bg-hover);
    color: var(--kl-fg-1);
  }
}

.k-datepicker__clear:focus-visible {
  outline: var(--kl-focus-ring) solid var(--kl-accent);
  outline-offset: 2px;
}

.k-datepicker__icon {
  flex: none;
  margin: 0 var(--kl-space-4) 0 var(--kl-space-1);
  color: var(--kl-fg-3);
  pointer-events: none;
}

.k-datepicker__hint {
  margin: 0;
  font: var(--kl-type-12);
  color: var(--kl-fg-3);
}

.k-datepicker__error {
  margin: 0;
  font: var(--kl-type-12);
  color: var(--kl-danger);
}

/* ------------------------------------------------------------------ 弹层 */
.k-datepicker__panel {
  position: fixed;
  z-index: var(--kl-z-menu);
  width: 296px;
  padding: 14px;
  border: 0;
  border-radius: var(--kl-radius-lg);
  background: var(--kl-menu-fill);
  backdrop-filter: var(--kl-menu-blur);
  -webkit-backdrop-filter: var(--kl-menu-blur);
  box-shadow: var(--kl-elev-low);
  color: var(--kl-fg-1);
}

.k-datepicker__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 8px;
}

.k-datepicker__title {
  font: var(--kl-type-14-strong);
  color: var(--kl-fg-1);
  font-variant-numeric: tabular-nums;
}

.k-datepicker__nav {
  display: grid;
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
  .k-datepicker__nav:hover {
    background: var(--kl-bg-hover);
    color: var(--kl-fg-1);
  }
}

.k-datepicker__nav:focus-visible {
  outline: var(--kl-focus-ring) solid var(--kl-accent);
  outline-offset: 0;
}

.k-datepicker__week {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  margin-bottom: 2px;
}

.k-datepicker__week span {
  padding: 4px 0;
  text-align: center;
  font: var(--kl-type-12);
  color: var(--kl-fg-3);
}

.k-datepicker__grid {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  row-gap: 2px;
}

.k-datepicker__day {
  display: grid;
  place-items: center;
  height: 34px;
  border-radius: var(--kl-radius-sm);
  color: var(--kl-fg-1);
  font: var(--kl-type-13);
  font-variant-numeric: tabular-nums;
  cursor: pointer;
  transition:
    background-color var(--kl-dur-fast) ease,
    color var(--kl-dur-fast) ease,
    transform var(--kl-press-dur) var(--kl-press-ease);
}

@media (hover: hover) {
  .k-datepicker__day:hover:not(:disabled):not(.is-selected) {
    background: var(--kl-bg-hover);
  }
}

.k-datepicker__day.is-outside {
  color: var(--kl-fg-4);
}

.k-datepicker__day.is-today {
  color: var(--kl-accent);
  font-weight: 700;
}

.k-datepicker__day.is-selected {
  background: var(--kl-ink);
  color: var(--kl-ink-foreground);
  font-weight: 700;
}

.k-datepicker__day:disabled {
  color: var(--kl-fg-4);
  opacity: 0.45;
  cursor: not-allowed;
}

.k-datepicker__day:focus-visible {
  outline: var(--kl-focus-ring) solid var(--kl-accent);
  outline-offset: -2px;
}

.k-datepicker__foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-top: 8px;
  padding-top: 8px;
  border-top: var(--kl-hairline) solid var(--kl-line-2);
}

.k-datepicker__summary {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font: var(--kl-type-12);
  color: var(--kl-fg-3);
  font-variant-numeric: tabular-nums;
}

.k-datepicker__today {
  flex: none;
  height: 26px;
  padding: 0 10px;
  border-radius: var(--kl-radius-sm);
  color: var(--kl-accent);
  font: var(--kl-type-12-strong);
  cursor: pointer;
  transition:
    background-color var(--kl-dur-fast) ease,
    transform var(--kl-press-dur) var(--kl-press-ease);
}

@media (hover: hover) {
  .k-datepicker__today:hover:not(:disabled) {
    background: var(--kl-accent-weak);
  }
}

.k-datepicker__today:focus-visible {
  outline: var(--kl-focus-ring) solid var(--kl-accent);
  outline-offset: 0;
}

.k-datepicker__today:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.k-datepicker-pop-enter-active {
  transition: opacity 120ms ease-out;
}

.k-datepicker-pop-leave-active {
  transition: opacity 100ms ease-in;
}

.k-datepicker-pop-enter-from,
.k-datepicker-pop-leave-to {
  opacity: 0;
}

@media (prefers-reduced-motion: reduce) {
  .k-datepicker__control,
  .k-datepicker__nav,
  .k-datepicker__day,
  .k-datepicker__today,
  .k-datepicker-pop-enter-active,
  .k-datepicker-pop-leave-active {
    transition: none;
  }
}
</style>
