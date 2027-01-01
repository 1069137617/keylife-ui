<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { ICONS, KButton, KIcon, KInput, KModal, KSegment, type IconName } from '@/components/base'
import { useToast } from '@/composables/useToast'

/** 每页可选的图标数量 */
const sizeOptions = [
  { label: '60', value: '60' },
  { label: '120', value: '120' },
  { label: '240', value: '240' },
]

/** 超过该页数时，页码之间显示省略号 */
const COMPACT_THRESHOLD = 7

/** 弹窗里可选的预览颜色，全部取自语义令牌 */
const colorPresets = [
  { key: 'default', label: '默认色（跟随文字）', swatch: 'var(--kl-fg-1)' },
  { key: 'accent', label: '强调蓝', swatch: 'var(--kl-accent)' },
  { key: 'ok', label: '成功绿', swatch: 'var(--kl-ok)' },
  { key: 'warn', label: '警告橙', swatch: 'var(--kl-warn-text)' },
  { key: 'danger', label: '危险红', swatch: 'var(--kl-danger)' },
  { key: 'done', label: '紫色', swatch: 'var(--kl-done)' },
]

const { show } = useToast()

const root = ref<HTMLElement | null>(null)
const pager = ref<HTMLElement | null>(null)
const stage = ref<HTMLElement | null>(null)
const keyword = ref('')
const pageSize = ref('60')
const page = ref(1)

/** 当前打开详情的图标；null 表示弹窗关闭 */
const selected = ref<IconName | null>(null)
/** 预览颜色：预设 key 或 custom */
const colorKey = ref('default')
const customColor = ref('#2563eb')
const hasCustom = ref(false)

const all = computed(() => Object.keys(ICONS) as IconName[])
const names = computed(() => {
  const query = keyword.value.trim().toLowerCase()
  const list = all.value
  return query ? list.filter((name) => name.includes(query)) : list
})
const size = computed(() => Number(pageSize.value))
const totalPages = computed(() => Math.max(1, Math.ceil(names.value.length / size.value)))
const visible = computed(() => {
  const start = (page.value - 1) * size.value
  return names.value.slice(start, start + size.value)
})

const previewColor = computed(() => {
  if (colorKey.value === 'custom') return customColor.value
  return colorPresets.find((item) => item.key === colorKey.value)?.swatch ?? 'var(--kl-fg-1)'
})

/** 生成页码序列，null 表示省略号 */
function buildPages(current: number, total: number): (number | null)[] {
  if (total <= COMPACT_THRESHOLD) return Array.from({ length: total }, (_, index) => index + 1)
  const wanted = new Set<number>([1, total, current - 1, current, current + 1])
  if (current <= 4) [2, 3, 4, 5].forEach((item) => wanted.add(item))
  if (current >= total - 3) [total - 4, total - 3, total - 2, total - 1].forEach((item) => wanted.add(item))
  const pages = [...wanted].filter((item) => item >= 1 && item <= total).sort((a, b) => a - b)
  const items: (number | null)[] = []
  let previous = 0
  for (const item of pages) {
    if (item - previous > 1) items.push(null)
    items.push(item)
    previous = item
  }
  return items
}

const items = computed(() => buildPages(page.value, totalPages.value))

watch([keyword, pageSize], () => {
  page.value = 1
})

watch(totalPages, (total) => {
  if (page.value > total) page.value = total
})

function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

async function go(target: number) {
  const next = Math.min(Math.max(1, target), totalPages.value)
  if (next === page.value) return
  page.value = next
  await nextTick()
  // 焦点按钮被禁用（例如到达末页时的「下一页」）会丢失焦点，此时把焦点交给当前页码，保证键盘操作连续
  const active = document.activeElement
  if (!active || active === document.body) {
    pager.value?.querySelector<HTMLElement>('[aria-current="page"]')?.focus({ preventScroll: true })
  }
  root.value?.scrollIntoView({ block: 'start', behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
}

// ---------------------------------------------------------------- 图标详情

function openDetail(name: IconName) {
  selected.value = name
  colorKey.value = 'default'
}

function closeDetail() {
  selected.value = null
}

function setColor(key: string) {
  colorKey.value = key
}

function onCustomColor() {
  hasCustom.value = true
  colorKey.value = 'custom'
}

/** 把计算后的 rgb 颜色转成十六进制，便于写入可独立使用的 SVG */
function toHex(value: string) {
  const match = value.match(/rgba?\(([^)]+)\)/i)
  if (!match) return value
  const channels = match[1]!
    .split(',')
    .slice(0, 3)
    .map((part) => Math.round(Number(part.trim())))
  if (channels.some((channel) => Number.isNaN(channel))) return value
  const hex = channels
    .map((channel) => Math.max(0, Math.min(255, channel)).toString(16).padStart(2, '0'))
    .join('')
  return `#${hex}`
}

/** 复制进 SVG 的描边颜色：默认色保留 currentColor，其余解析成当前主题下的实际颜色 */
function strokeColor() {
  if (colorKey.value === 'default') return 'currentColor'
  if (colorKey.value === 'custom') return customColor.value
  const computed = stage.value ? getComputedStyle(stage.value).color : ''
  return computed ? toHex(computed) : 'currentColor'
}

/** 取预览中的 SVG，剥离组件内部属性后输出一份干净、可直接复用的代码 */
function buildSvg() {
  const source = stage.value?.querySelector('svg')
  if (!source) return ''
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
  svg.setAttribute('width', '24')
  svg.setAttribute('height', '24')
  svg.setAttribute('viewBox', source.getAttribute('viewBox') ?? '0 0 24 24')
  svg.setAttribute('fill', source.getAttribute('fill') ?? 'none')
  svg.setAttribute('stroke', strokeColor())
  svg.setAttribute('stroke-width', source.getAttribute('stroke-width') ?? '1.5')
  svg.setAttribute('stroke-linecap', source.getAttribute('stroke-linecap') ?? 'round')
  svg.setAttribute('stroke-linejoin', source.getAttribute('stroke-linejoin') ?? 'round')
  for (const child of Array.from(source.childNodes)) svg.appendChild(child.cloneNode(true))
  return svg.outerHTML
}

async function writeClipboard(text: string) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    /* 剪贴板 API 不可用时回退到 execCommand */
  }
  const area = document.createElement('textarea')
  area.value = text
  area.setAttribute('readonly', '')
  area.style.position = 'fixed'
  area.style.top = '0'
  area.style.left = '0'
  area.style.opacity = '0'
  document.body.appendChild(area)
  area.select()
  let ok = false
  try {
    ok = document.execCommand('copy')
  } catch {
    ok = false
  }
  area.remove()
  return ok
}

async function copySvg() {
  const name = selected.value
  const svg = buildSvg()
  if (!name || !svg) return
  const ok = await writeClipboard(svg)
  show(ok ? `已复制 ${name} 的 SVG` : '复制失败，请检查剪贴板权限')
}
</script>

<template>
  <div ref="root" class="demo-stack">
    <div class="icon-toolbar">
      <KInput v-model="keyword" placeholder="搜索图标名，如 chart、arrow" clearable style="max-width: 280px" />
      <span class="icon-count" data-testid="icon-count">
        {{ keyword.trim() ? `匹配 ${names.length} / 共 ${all.length} 个图标` : `共 ${all.length} 个图标` }}
      </span>
      <div class="icon-size">
        <span class="icon-size__label">每页</span>
        <KSegment v-model="pageSize" :options="sizeOptions" size="sm" aria-label="每页显示数量" />
      </div>
    </div>

    <div class="icon-grid">
      <button
        v-for="name in visible"
        :key="name"
        type="button"
        class="icon-cell"
        :aria-label="`查看 ${name} 图标详情`"
        @click="openDetail(name)"
      >
        <KIcon :name="name" :size="20" />
        <span class="icon-cell__name">{{ name }}</span>
      </button>
      <p v-if="!names.length" class="demo-note">没有匹配的图标</p>
    </div>

    <nav v-if="totalPages > 1" ref="pager" class="icon-pager" aria-label="图标分页" data-testid="icon-pager">
      <span class="icon-pager__info" data-testid="icon-page">第 {{ page }} / {{ totalPages }} 页</span>
      <div class="icon-pager__controls">
        <KButton variant="outline" size="sm" :disabled="page === 1" aria-label="上一页" @click="go(page - 1)">
          <template #leading><KIcon name="chevron-left" :size="14" /></template>
          上一页
        </KButton>
        <div class="icon-pager__pages">
          <template v-for="(item, index) in items" :key="item ?? `gap-${index}`">
            <span v-if="item === null" class="icon-pager__gap" aria-hidden="true">…</span>
            <KButton
              v-else
              :variant="item === page ? 'primary' : 'ghost'"
              size="sm"
              class="icon-pager__num"
              :aria-label="`第 ${item} 页`"
              :aria-current="item === page ? 'page' : undefined"
              @click="go(item)"
            >
              {{ item }}
            </KButton>
          </template>
        </div>
        <KButton
          variant="outline"
          size="sm"
          :disabled="page === totalPages"
          aria-label="下一页"
          @click="go(page + 1)"
        >
          下一页
          <template #trailing><KIcon name="chevron-right" :size="14" /></template>
        </KButton>
      </div>
    </nav>

    <KModal
      :open="selected !== null"
      :title="selected ?? ''"
      description="Lucide 规范图标 · 24 × 24 视图"
      :width="420"
      @close="closeDetail"
    >
      <div class="icon-detail">
        <div
          ref="stage"
          class="icon-detail__stage"
          :style="{ color: previewColor }"
          data-testid="icon-detail-stage"
        >
          <KIcon v-if="selected" :name="selected" :size="112" :stroke-width="1.5" />
        </div>

        <div class="icon-detail__colors">
          <span id="icon-color-label" class="icon-detail__label">颜色</span>
          <div class="icon-detail__swatches" role="group" aria-labelledby="icon-color-label">
            <button
              v-for="preset in colorPresets"
              :key="preset.key"
              type="button"
              class="icon-swatch"
              :class="{ 'is-active': colorKey === preset.key }"
              :style="{ '--swatch-color': preset.swatch }"
              :aria-label="preset.label"
              :aria-pressed="colorKey === preset.key"
              :title="preset.label"
              @click="setColor(preset.key)"
            />
            <label
              class="icon-swatch icon-swatch--custom"
              :class="{ 'is-active': colorKey === 'custom', 'is-filled': hasCustom }"
              :style="{ '--swatch-color': customColor }"
              title="自定义颜色"
            >
              <input
                v-model="customColor"
                class="icon-swatch__input"
                type="color"
                aria-label="自定义颜色"
                @input="onCustomColor"
              />
              <KIcon v-if="!hasCustom" name="plus" :size="14" />
            </label>
          </div>
        </div>

        <p class="icon-detail__hint">
          切换颜色即可实时预览；「复制 SVG」会写入当前预览颜色，默认色保留 currentColor，
          跟随所在文字的颜色。
        </p>
      </div>

      <template #footer>
        <KButton variant="ghost" @click="closeDetail">关闭</KButton>
        <KButton variant="primary" data-testid="icon-copy-svg" @click="copySvg">
          <template #leading><KIcon name="copy" :size="15" /></template>
          复制 SVG
        </KButton>
      </template>
    </KModal>
  </div>
</template>

<style scoped>
.icon-toolbar {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}

.icon-count {
  font: var(--kl-type-12);
  color: var(--kl-fg-3);
  font-variant-numeric: tabular-nums;
}

.icon-size {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-left: auto;
}

.icon-size__label {
  font: var(--kl-type-12);
  color: var(--kl-fg-3);
}

.icon-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(96px, 1fr));
  gap: 8px;
}

.icon-cell {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 14px 6px 10px;
  border-radius: var(--kl-radius-md);
  background: var(--kl-bg-hover);
  color: var(--kl-fg-1);
  cursor: pointer;
  transition:
    background-color var(--kl-dur-fast) ease,
    color var(--kl-dur-fast) ease,
    transform var(--kl-press-dur) var(--kl-press-ease);
}

@media (hover: hover) {
  .icon-cell:hover {
    background: var(--kl-bg-hover-strong);
  }
}

.icon-cell:focus-visible {
  outline-offset: -2px;
}

.icon-cell__name {
  font: var(--kl-type-11);
  color: var(--kl-fg-3);
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.icon-pager {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  padding-top: 4px;
}

.icon-pager__info {
  font: var(--kl-type-12);
  color: var(--kl-fg-3);
  font-variant-numeric: tabular-nums;
}

.icon-pager__controls {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.icon-pager__pages {
  display: flex;
  align-items: center;
  gap: 2px;
}

.icon-pager__num.k-btn {
  min-width: 28px;
  padding: 0 8px;
  font-variant-numeric: tabular-nums;
}

.icon-pager__gap {
  display: inline-flex;
  justify-content: center;
  min-width: 20px;
  font: var(--kl-type-12);
  color: var(--kl-fg-3);
}

/* ---------------------------------------------------------------- 详情弹窗 */

.icon-detail {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.icon-detail__stage {
  display: grid;
  place-items: center;
  height: 176px;
  border-radius: var(--kl-radius-xl);
  background: var(--kl-bg-sunken);
  box-shadow: inset 0 0 0 var(--kl-hairline) var(--kl-line-2);
  color: var(--kl-fg-1);
  transition: color var(--kl-dur) var(--kl-ease);
}

.icon-detail__colors {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}

.icon-detail__label {
  font: var(--kl-type-13-strong);
  color: var(--kl-fg-2);
}

.icon-detail__swatches {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}

.icon-swatch {
  flex: none;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  corner-shape: round;
  background: var(--swatch-color);
  box-shadow: inset 0 0 0 var(--kl-hairline) var(--kl-line-3);
  cursor: pointer;
  transition:
    box-shadow var(--kl-dur-fast) ease,
    transform var(--kl-press-dur) var(--kl-press-ease);
}

.icon-swatch:focus-visible {
  outline-offset: 2px;
}

.icon-swatch.is-active {
  box-shadow:
    0 0 0 2px var(--kl-bg-raised),
    0 0 0 4px var(--kl-accent);
}

.icon-swatch--custom {
  position: relative;
  display: grid;
  place-items: center;
  overflow: hidden;
  background: transparent;
  color: var(--kl-fg-3);
}

.icon-swatch--custom.is-filled {
  background: var(--swatch-color);
}

.icon-swatch--custom:active {
  transform: scale(var(--kl-press-scale));
}

.icon-swatch--custom:focus-within {
  outline: var(--kl-focus-ring) solid var(--kl-accent);
  outline-offset: 2px;
}

.icon-swatch__input {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  padding: 0;
  border: 0;
  opacity: 0;
  cursor: pointer;
}

.icon-detail__hint {
  font: var(--kl-type-12);
  line-height: 1.6;
  color: var(--kl-fg-3);
}

@media (prefers-reduced-motion: reduce) {
  .icon-detail__stage {
    transition: none;
  }

  .icon-swatch {
    transition: none;
  }

  .icon-swatch--custom:active {
    transform: none;
  }
}

@media (max-width: 640px) {
  .icon-size {
    margin-left: 0;
  }
}
</style>
