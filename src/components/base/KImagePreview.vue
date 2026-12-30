<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, useTemplateRef, watch } from 'vue'
import KIcon from './KIcon.vue'
import KPreload from './KPreload.vue'
import type { PreviewImage } from './types'

const props = withDefaults(
  defineProps<{
    /** 缩略图地址 */
    src: string
    /** 缩略图替代文本，同时用于预览按钮与查看器的无障碍名称 */
    alt?: string
    /** 单图预览时的说明文字 */
    caption?: string
    /** 图库列表；提供后查看器可左右切换，缩略图仍显示 src */
    images?: PreviewImage[]
    /** src 不在 images 中时的初始下标 */
    initialIndex?: number
    /** 是否允许点击预览；为 false 时仅展示图片 */
    preview?: boolean
  }>(),
  {
    alt: '',
    caption: '',
    images: () => [],
    initialIndex: 0,
    preview: true,
  },
)

const isOpen = defineModel<boolean>('open', { default: false })
const emit = defineEmits<{ change: [index: number] }>()

const MIN_SCALE = 0.5
const MAX_SCALE = 4
const SCALE_STEP = 0.25

const gallery = computed<PreviewImage[]>(() => {
  if (props.images.length) return props.images
  return [{ src: props.src, alt: props.alt, caption: props.caption }]
})

const active = ref(0)
const scale = ref(1)
const rotation = ref(0)
const offsetX = ref(0)
const offsetY = ref(0)
const status = ref<'loading' | 'loaded' | 'error'>('loading')
const dragging = ref(false)
const reloadKey = ref(0)
const pendingIndex = ref<number | null>(null)

const dialog = useTemplateRef<HTMLDivElement>('dialog')

const current = computed<PreviewImage>(
  () => gallery.value[active.value] ?? gallery.value[0] ?? { src: '' },
)
const currentCaption = computed(() => current.value.caption || current.value.alt || '')
const zoomLabel = computed(() => `${Math.round(scale.value * 100)}%`)
const triggerLabel = computed(() => (props.alt ? `预览图片：${props.alt}` : '预览图片'))
const dialogLabel = computed(() =>
  currentCaption.value ? `图片预览：${currentCaption.value}` : '图片预览',
)
const imageStyle = computed(() => ({
  transform: `translate(${offsetX.value}px, ${offsetY.value}px) scale(${scale.value}) rotate(${rotation.value}deg)`,
}))

function clampIndex(index: number): number {
  const total = gallery.value.length
  if (total <= 0) return 0
  return Math.min(total - 1, Math.max(0, Math.round(index)))
}

function resolveStartIndex(): number {
  if (props.images.length) {
    const matched = props.images.findIndex((item) => item.src === props.src)
    return clampIndex(matched !== -1 ? matched : props.initialIndex)
  }
  return 0
}

function resetView() {
  scale.value = 1
  rotation.value = 0
  offsetX.value = 0
  offsetY.value = 0
}

function openViewer(index?: number) {
  if (isOpen.value) {
    if (typeof index === 'number') goTo(index)
    return
  }
  pendingIndex.value = typeof index === 'number' ? index : null
  isOpen.value = true
}

function closeViewer() {
  isOpen.value = false
}

function goTo(index: number) {
  const next = clampIndex(index)
  if (next === active.value) return
  active.value = next
}

function step(delta: number) {
  const total = gallery.value.length
  if (total <= 1) return
  goTo((active.value + delta + total) % total)
}

function zoom(delta: number) {
  const next = Math.min(MAX_SCALE, Math.max(MIN_SCALE, Math.round((scale.value + delta) * 100) / 100))
  scale.value = next
  if (next <= 1) {
    offsetX.value = 0
    offsetY.value = 0
  }
}

function rotate() {
  rotation.value = (rotation.value + 90) % 360
}

function retry() {
  status.value = 'loading'
  reloadKey.value += 1
}

function onWheel(event: WheelEvent) {
  zoom(event.deltaY < 0 ? SCALE_STEP : -SCALE_STEP)
}

let dragStartX = 0
let dragStartY = 0
let dragOriginX = 0
let dragOriginY = 0

function onPointerDown(event: PointerEvent) {
  if (scale.value <= 1 || event.button !== 0) return
  dragging.value = true
  dragStartX = event.clientX
  dragStartY = event.clientY
  dragOriginX = offsetX.value
  dragOriginY = offsetY.value
  const target = event.currentTarget as HTMLElement | null
  try {
    target?.setPointerCapture(event.pointerId)
  } catch {
    /* 指针捕获不可用时仍可拖动 */
  }
}

function onPointerMove(event: PointerEvent) {
  if (!dragging.value) return
  offsetX.value = dragOriginX + (event.clientX - dragStartX)
  offsetY.value = dragOriginY + (event.clientY - dragStartY)
}

function onPointerUp() {
  dragging.value = false
}

let previousFocus: HTMLElement | null = null
let previousOverflow = ''
let locked = false

function trapFocus(event: KeyboardEvent) {
  const root = dialog.value
  if (!root) return
  const focusables = Array.from(
    root.querySelectorAll<HTMLElement>(
      'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
    ),
  ).filter((el) => el.offsetParent !== null || el === document.activeElement)
  if (!focusables.length) {
    event.preventDefault()
    root.focus()
    return
  }
  const first = focusables[0] as HTMLElement
  const last = focusables[focusables.length - 1] as HTMLElement
  if (event.shiftKey && (document.activeElement === first || document.activeElement === root)) {
    event.preventDefault()
    last.focus()
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault()
    first.focus()
  }
}

function onWindowKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    event.preventDefault()
    closeViewer()
    return
  }
  if (event.key === 'ArrowLeft') {
    event.preventDefault()
    step(-1)
    return
  }
  if (event.key === 'ArrowRight') {
    event.preventDefault()
    step(1)
    return
  }
  if (event.key === '+' || event.key === '=') {
    event.preventDefault()
    zoom(SCALE_STEP)
    return
  }
  if (event.key === '-') {
    event.preventDefault()
    zoom(-SCALE_STEP)
    return
  }
  if (event.key === '0') {
    event.preventDefault()
    resetView()
    return
  }
  if (event.key === 'Tab') trapFocus(event)
}

watch(
  isOpen,
  async (open) => {
    if (open) {
      if (!locked) {
        previousFocus = document.activeElement as HTMLElement | null
        previousOverflow = document.body.style.overflow
        locked = true
      }
      document.body.style.overflow = 'hidden'
      active.value = pendingIndex.value === null ? resolveStartIndex() : clampIndex(pendingIndex.value)
      pendingIndex.value = null
      resetView()
      status.value = 'loading'
      await nextTick()
      dialog.value?.focus()
      window.addEventListener('keydown', onWindowKeydown)
    } else if (locked) {
      window.removeEventListener('keydown', onWindowKeydown)
      document.body.style.overflow = previousOverflow
      locked = false
      dragging.value = false
      previousFocus?.focus?.()
      previousFocus = null
    }
  },
  { immediate: true },
)

watch(
  () => current.value.src,
  () => {
    status.value = 'loading'
    dragging.value = false
    resetView()
  },
)

watch(active, (index) => emit('change', index))

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onWindowKeydown)
  if (locked) document.body.style.overflow = previousOverflow
})

defineExpose({ open: openViewer, close: closeViewer })
</script>

<template>
  <span class="k-image-preview-host">
    <component
      :is="preview ? 'button' : 'span'"
      class="k-image-preview"
      :class="{ 'k-image-preview--static': !preview }"
      :type="preview ? 'button' : undefined"
      :aria-label="preview ? triggerLabel : undefined"
      :aria-haspopup="preview ? 'dialog' : undefined"
      @click="preview && openViewer()"
    >
      <img class="k-image-preview__thumb" :src="src" :alt="alt" draggable="false" />
      <span v-if="preview" class="k-image-preview__hint" aria-hidden="true">
        <KIcon name="zoom-in" :size="13" />
        <span>预览</span>
      </span>
    </component>

    <Teleport to="body">
    <Transition name="k-image-preview-fade">
      <div v-if="isOpen" class="k-image-preview__viewer">
        <div class="k-image-preview__mask" aria-hidden="true" @click="closeViewer" />
        <div
          ref="dialog"
          class="k-image-preview__dialog"
          role="dialog"
          aria-modal="true"
          :aria-label="dialogLabel"
          tabindex="-1"
        >
          <header class="k-image-preview__bar">
            <span class="k-image-preview__counter">{{ active + 1 }} / {{ gallery.length }}</span>
            <div class="k-image-preview__tools">
              <button
                type="button"
                class="k-image-preview__tool"
                aria-label="缩小"
                :disabled="scale <= MIN_SCALE"
                @click="zoom(-SCALE_STEP)"
              >
                <KIcon name="zoom-out" :size="18" />
              </button>
              <span class="k-image-preview__zoom" aria-live="off">{{ zoomLabel }}</span>
              <button
                type="button"
                class="k-image-preview__tool"
                aria-label="放大"
                :disabled="scale >= MAX_SCALE"
                @click="zoom(SCALE_STEP)"
              >
                <KIcon name="zoom-in" :size="18" />
              </button>
              <button type="button" class="k-image-preview__tool" aria-label="旋转" @click="rotate">
                <KIcon name="rotate" :size="18" />
              </button>
              <button
                type="button"
                class="k-image-preview__tool"
                aria-label="重置视图"
                @click="resetView"
              >
                <KIcon name="refresh" :size="18" />
              </button>
              <button
                type="button"
                class="k-image-preview__tool"
                aria-label="关闭预览"
                @click="closeViewer"
              >
                <KIcon name="close" :size="18" />
              </button>
            </div>
          </header>

          <div class="k-image-preview__stage" @click.self="closeViewer" @wheel.prevent="onWheel">
            <button
              v-if="gallery.length > 1"
              type="button"
              class="k-image-preview__nav k-image-preview__nav--prev"
              aria-label="上一张"
              @click="step(-1)"
            >
              <KIcon name="chevron-left" :size="22" />
            </button>

            <div v-if="status === 'error'" class="k-image-preview__error" role="alert">
              <KIcon name="image-off" :size="30" />
              <span>图片加载失败</span>
              <button type="button" class="k-image-preview__retry" @click="retry">重试</button>
            </div>
            <div v-else class="k-image-preview__canvas" :class="{ 'is-dragging': dragging }">
              <img
                :key="`${current.src}-${reloadKey}`"
                class="k-image-preview__img"
                :src="current.src"
                :alt="current.alt ?? ''"
                :style="imageStyle"
                draggable="false"
                @load="status = 'loaded'"
                @error="status = 'error'"
                @pointerdown="onPointerDown"
                @pointermove="onPointerMove"
                @pointerup="onPointerUp"
                @pointercancel="onPointerUp"
              />
              <div v-if="status === 'loading'" class="k-image-preview__loading">
                <KPreload variant="spinner" label="正在加载图片" />
              </div>
            </div>

            <button
              v-if="gallery.length > 1"
              type="button"
              class="k-image-preview__nav k-image-preview__nav--next"
              aria-label="下一张"
              @click="step(1)"
            >
              <KIcon name="chevron-right" :size="22" />
            </button>
          </div>

          <footer v-if="currentCaption" class="k-image-preview__caption">{{ currentCaption }}</footer>
        </div>
      </div>
    </Transition>
    </Teleport>
  </span>
</template>

<style scoped>
/* ------------------------------------------------------------------ 缩略图 */
.k-image-preview-host {
  display: inline-block;
  max-width: 100%;
  line-height: 0;
  vertical-align: top;
}

.k-image-preview {
  position: relative;
  display: block;
  width: 100%;
  height: 100%;
  max-width: 100%;
  padding: 0;
  overflow: hidden;
  border: 0;
  border-radius: var(--kl-radius-lg);
  background: var(--kl-bg-sunken);
  line-height: 0;
  vertical-align: top;
  cursor: zoom-in;
}

.k-image-preview--static {
  cursor: default;
}

.k-image-preview:focus-visible {
  outline: var(--kl-focus-ring) solid var(--kl-accent);
  outline-offset: 2px;
}

.k-image-preview__thumb {
  display: block;
  width: 100%;
  height: 100%;
  max-width: 100%;
  object-fit: cover;
  border-radius: inherit;
  transition: transform var(--kl-dur-slow) var(--kl-ease);
}

@media (hover: hover) {
  .k-image-preview:hover .k-image-preview__thumb {
    transform: scale(1.03);
  }
}

.k-image-preview__hint {
  position: absolute;
  right: 8px;
  bottom: 8px;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 8px;
  border-radius: var(--kl-radius-round);
  corner-shape: round;
  background: var(--kl-viewer-mask);
  color: var(--kl-viewer-fg);
  font: var(--kl-type-11-strong);
  opacity: 0;
  pointer-events: none;
  transition: opacity var(--kl-dur) var(--kl-ease);
}

.k-image-preview:focus-visible .k-image-preview__hint {
  opacity: 1;
}

@media (hover: hover) {
  .k-image-preview:hover .k-image-preview__hint {
    opacity: 1;
  }
}

@media (pointer: coarse) {
  .k-image-preview__hint {
    opacity: 1;
  }
}

/* ------------------------------------------------------------------ 查看器 */
.k-image-preview__viewer {
  position: fixed;
  inset: 0;
  z-index: var(--kl-z-modal);
  color: var(--kl-viewer-fg);
}

.k-image-preview__mask {
  position: absolute;
  inset: 0;
  background: var(--kl-viewer-mask);
  backdrop-filter: blur(8px);
}

.k-image-preview__dialog {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  outline: none;
}

.k-image-preview__bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 14px 20px;
}

.k-image-preview__counter {
  font: var(--kl-type-12-strong);
  color: var(--kl-viewer-fg-muted);
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.04em;
}

.k-image-preview__tools {
  display: flex;
  align-items: center;
  gap: 6px;
}

.k-image-preview__zoom {
  min-width: 46px;
  font: var(--kl-type-12-strong);
  color: var(--kl-viewer-fg-muted);
  text-align: center;
  font-variant-numeric: tabular-nums;
}

.k-image-preview__tool,
.k-image-preview__nav {
  display: inline-grid;
  flex: none;
  place-items: center;
  width: 36px;
  height: 36px;
  padding: 0;
  border: 0;
  border-radius: var(--kl-radius-round);
  corner-shape: round;
  background: var(--kl-viewer-control-bg);
  color: var(--kl-viewer-fg);
  cursor: pointer;
  transition:
    background-color var(--kl-dur-fast) ease,
    transform var(--kl-press-dur) var(--kl-press-ease);
}

.k-image-preview__tool:disabled {
  opacity: 0.36;
  cursor: not-allowed;
}

@media (hover: hover) {
  .k-image-preview__tool:hover:not(:disabled),
  .k-image-preview__nav:hover {
    background: var(--kl-viewer-control-hover);
  }
}

.k-image-preview__tool:focus-visible,
.k-image-preview__nav:focus-visible,
.k-image-preview__retry:focus-visible {
  outline: var(--kl-focus-ring) solid var(--kl-viewer-focus);
  outline-offset: 2px;
}

.k-image-preview__stage {
  position: relative;
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: center;
  min-height: 0;
  padding: 8px 72px 12px;
  overflow: hidden;
}

.k-image-preview__nav {
  position: absolute;
  top: 50%;
  z-index: 2;
  width: 44px;
  height: 44px;
  transform: translateY(-50%);
}

.k-image-preview__nav--prev {
  left: 18px;
}

.k-image-preview__nav--next {
  right: 18px;
}

.k-image-preview__canvas {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 0;
}

.k-image-preview__img {
  display: block;
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
  border-radius: var(--kl-radius-sm);
  user-select: none;
  transition: transform var(--kl-dur) var(--kl-ease);
  transform-origin: center center;
  touch-action: none;
}

.k-image-preview__canvas.is-dragging .k-image-preview__img {
  transition: none;
  cursor: grabbing;
}

.k-image-preview__loading {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  pointer-events: none;
}

.k-image-preview__loading :deep(.k-preload__label) {
  color: var(--kl-viewer-fg-muted);
}

.k-image-preview__loading :deep(.k-preload__spinner-track) {
  stroke: var(--kl-viewer-divider);
}

.k-image-preview__loading :deep(.k-preload__spinner-arc) {
  stroke: var(--kl-viewer-fg);
}

.k-image-preview__error {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  color: var(--kl-viewer-fg-muted);
  font: var(--kl-type-13);
}

.k-image-preview__retry {
  height: 32px;
  padding: 0 16px;
  border: 0;
  border-radius: var(--kl-radius-round);
  corner-shape: round;
  background: var(--kl-viewer-control-bg);
  color: var(--kl-viewer-fg);
  font: var(--kl-type-12-strong);
  cursor: pointer;
  transition:
    background-color var(--kl-dur-fast) ease,
    transform var(--kl-press-dur) var(--kl-press-ease);
}

@media (hover: hover) {
  .k-image-preview__retry:hover {
    background: var(--kl-viewer-control-hover);
  }
}

.k-image-preview__caption {
  padding: 10px 24px 20px;
  font: var(--kl-type-13);
  color: var(--kl-viewer-fg-muted);
  text-align: center;
}

.k-image-preview-fade-enter-active,
.k-image-preview-fade-leave-active {
  transition: opacity var(--kl-dur) var(--kl-ease);
}

.k-image-preview-fade-enter-from,
.k-image-preview-fade-leave-to {
  opacity: 0;
}

@media (max-width: 640px) {
  .k-image-preview__stage {
    padding: 8px 12px;
  }
  .k-image-preview__nav {
    width: 38px;
    height: 38px;
  }
  .k-image-preview__nav--prev {
    left: 6px;
  }
  .k-image-preview__nav--next {
    right: 6px;
  }
  .k-image-preview__zoom {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .k-image-preview__thumb,
  .k-image-preview__hint,
  .k-image-preview__img,
  .k-image-preview__tool,
  .k-image-preview__nav,
  .k-image-preview__retry {
    transition: none;
  }
  .k-image-preview-fade-enter-active,
  .k-image-preview-fade-leave-active {
    transition: none;
  }
  @media (hover: hover) {
    .k-image-preview:hover .k-image-preview__thumb {
      transform: none;
    }
  }
}
</style>
