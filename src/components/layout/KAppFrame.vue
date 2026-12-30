<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'

const props = withDefaults(
  defineProps<{
    initialSidebar?: number
    initialRightbar?: number
  }>(),
  {
    initialSidebar: 280,
    initialRightbar: 340,
  },
)

const sidebarCollapsed = defineModel<boolean>('sidebarCollapsed', { default: false })
const rightbarOpen = defineModel<boolean>('rightbarOpen', { default: false })

const SIDEBAR_MIN = 264
const SIDEBAR_MAX = 420
const SIDEBAR_RAIL = 56
const RIGHTBAR_MIN = 300
const CENTER_MIN = 400

const viewport = ref(typeof window === 'undefined' ? 1280 : window.innerWidth)
const sidebar = ref(props.initialSidebar)
const rightbar = ref(props.initialRightbar)
const dragging = ref<'sidebar' | 'rightbar' | null>(null)
const animating = ref(false)
/** 右栏在收起动画期间保持挂载，动画结束后再卸载 */
const rightbarMounted = ref(false)
let animTimer: number | undefined
let rightbarTimer: number | undefined
let autoCollapsed = false

const drawer = computed(() => viewport.value < 768)
const isRail = computed(() => !drawer.value && sidebarCollapsed.value)

const sidebarWidth = computed(() => {
  if (drawer.value) return 0
  if (sidebarCollapsed.value) return SIDEBAR_RAIL
  return clamp(sidebar.value, SIDEBAR_MIN, Math.min(SIDEBAR_MAX, viewport.value * 0.5))
})

/** 右栏展开后的目标宽度（不受 rightbarOpen 影响，供伸缩动画与内容定宽使用） */
const rightbarPanelWidth = computed(() => {
  const available = viewport.value - sidebarWidth.value - CENTER_MIN
  if (available < RIGHTBAR_MIN) return 0
  return Math.min(available, clamp(rightbar.value, RIGHTBAR_MIN, viewport.value * 0.7))
})

const rightbarWidth = computed(() => {
  if (!rightbarOpen.value || drawer.value) return 0
  return rightbarPanelWidth.value
})

const columns = computed(() =>
  drawer.value
    ? `0px minmax(0, 1fr) 0px`
    : `${sidebarWidth.value}px minmax(0, 1fr) ${rightbarWidth.value}px`,
)

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(min, max), Math.max(min, Math.round(value)))
}

function onPointerDown(side: 'sidebar' | 'rightbar', event: PointerEvent) {
  if (drawer.value) return
  dragging.value = side
  animating.value = false
  ;(event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId)
}

function onPointerMove(event: PointerEvent) {
  if (!dragging.value) return
  if (dragging.value === 'sidebar') {
    sidebar.value = clamp(event.clientX, SIDEBAR_MIN, SIDEBAR_MAX)
  } else {
    rightbar.value = clamp(viewport.value - event.clientX, RIGHTBAR_MIN, viewport.value * 0.7)
  }
}

function onPointerUp() {
  dragging.value = null
}

/** 统一管理列宽过渡：320ms 内保持 animating，避免多个动画互相打断 */
function startAnimation() {
  animating.value = true
  window.clearTimeout(animTimer)
  animTimer = window.setTimeout(() => {
    animating.value = false
  }, 320)
}

function setCollapsed(next: boolean) {
  if (drawer.value) {
    sidebarCollapsed.value = !next
    return
  }
  if (sidebarCollapsed.value === next) return
  startAnimation()
  sidebarCollapsed.value = next
}

function onResize() {
  viewport.value = window.innerWidth
  if (viewport.value < 1024 && !autoCollapsed) {
    autoCollapsed = true
    sidebarCollapsed.value = true
  } else if (viewport.value >= 1024 && autoCollapsed) {
    autoCollapsed = false
    sidebarCollapsed.value = false
  }
}

watch(drawer, (isDrawer) => {
  if (isDrawer) {
    sidebarCollapsed.value = false
    rightbarMounted.value = false
  }
})

// 右栏伸缩：打开时立即挂载并由列宽 0 → 目标宽度过渡；收起时延迟卸载到过渡结束
watch(rightbarOpen, (open) => {
  if (drawer.value) return
  window.clearTimeout(rightbarTimer)
  startAnimation()
  if (open) {
    rightbarMounted.value = true
  } else {
    rightbarTimer = window.setTimeout(() => {
      rightbarMounted.value = false
      animating.value = false
    }, 320)
  }
})

watch(
  rightbarWidth,
  (width) => {
    if (width > 0) rightbarMounted.value = true
  },
  { immediate: true },
)

onMounted(() => {
  onResize()
  window.addEventListener('resize', onResize)
  window.addEventListener('pointermove', onPointerMove)
  window.addEventListener('pointerup', onPointerUp)
})

onBeforeUnmount(() => {
  window.clearTimeout(animTimer)
  window.clearTimeout(rightbarTimer)
  window.removeEventListener('resize', onResize)
  window.removeEventListener('pointermove', onPointerMove)
  window.removeEventListener('pointerup', onPointerUp)
})

defineExpose({ setCollapsed, sidebarWidth, rightbarWidth })
</script>

<template>
  <div
    class="k-frame"
    :data-dragging="dragging ? '' : undefined"
    :data-animating="animating ? '' : undefined"
    :style="{ gridTemplateColumns: columns }"
  >
    <aside v-if="!drawer" class="k-frame__sidebar" aria-label="侧栏">
      <slot name="sidebar" :rail="isRail" :collapsed="sidebarCollapsed" :toggle="setCollapsed" />
    </aside>

    <template v-else>
      <Transition name="k-drawer">
        <aside v-if="!sidebarCollapsed" class="k-frame__drawer" aria-label="侧栏">
          <slot name="sidebar" :rail="false" :collapsed="false" :toggle="setCollapsed" />
        </aside>
      </Transition>
      <div
        v-if="!sidebarCollapsed"
        class="k-frame__mask"
        aria-hidden="true"
        @click="sidebarCollapsed = true"
      />
    </template>

    <main class="k-frame__center">
      <slot :toggle-sidebar="() => setCollapsed(!sidebarCollapsed)" />
    </main>

    <aside v-if="rightbarMounted && !drawer" class="k-frame__rightbar" aria-label="右栏">
      <div class="k-frame__rightbar-inner" :style="{ width: `${rightbarPanelWidth}px` }">
        <slot name="rightbar" />
      </div>
    </aside>

    <div
      v-if="!drawer && !sidebarCollapsed"
      class="k-frame__handle"
      :style="{ left: `${sidebarWidth}px` }"
      role="separator"
      aria-orientation="vertical"
      aria-label="调整侧栏宽度"
      @pointerdown="onPointerDown('sidebar', $event)"
    />
    <div
      v-if="rightbarMounted && rightbarWidth > 0 && !animating"
      class="k-frame__handle"
      :style="{ left: `calc(100% - ${rightbarWidth}px)` }"
      role="separator"
      aria-orientation="vertical"
      aria-label="调整右栏宽度"
      @pointerdown="onPointerDown('rightbar', $event)"
    />
  </div>
</template>

<style scoped>
.k-frame {
  position: relative;
  display: grid;
  grid-template-rows: minmax(0, 1fr);
  height: 100%;
  overflow: hidden;
  background: var(--kl-bg-app);
}

.k-frame[data-animating] {
  transition: grid-template-columns var(--kl-dur-slow) var(--kl-ease);
}

.k-frame[data-dragging] {
  transition: none;
  user-select: none;
}

.k-frame__sidebar {
  grid-column: 1;
  grid-row: 1;
  min-width: 0;
  overflow: hidden;
  background: var(--kl-bg-sidebar);
  border-right: var(--kl-hairline) solid var(--kl-line-3);
}

.k-frame__center {
  grid-column: 2;
  grid-row: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
  overflow: hidden;
  background: var(--kl-bg-app);
}

.k-frame__rightbar {
  grid-column: 3;
  grid-row: 1;
  position: relative;
  min-width: 0;
  overflow: hidden;
}

/* 内容保持展开后的固定宽度，列宽收缩时只裁剪、不挤压重排 */
.k-frame__rightbar-inner {
  position: relative;
  height: 100%;
}

.k-frame__handle {
  position: absolute;
  top: 0;
  bottom: 0;
  z-index: var(--kl-z-handle);
  width: 8px;
  margin-left: -4px;
  cursor: col-resize;
  touch-action: none;
}

.k-frame__drawer {
  position: absolute;
  inset: 0 auto 0 0;
  z-index: var(--kl-z-drawer);
  width: 280px;
  background: var(--kl-bg-sidebar);
  box-shadow: var(--kl-elev-high);
}

.k-frame__mask {
  position: absolute;
  inset: 0;
  z-index: var(--kl-z-menu);
  background: var(--kl-bg-mask);
}

.k-drawer-enter-active,
.k-drawer-leave-active {
  transition: transform var(--kl-dur-slow) var(--kl-ease);
}

.k-drawer-enter-from,
.k-drawer-leave-to {
  transform: translateX(-100%);
}

@media (prefers-reduced-motion: reduce) {
  .k-frame[data-animating] {
    transition: none;
  }
  .k-drawer-enter-active,
  .k-drawer-leave-active {
    transition: none;
  }
}
</style>
