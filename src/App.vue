<script setup lang="ts">
import { computed, nextTick, ref, useTemplateRef } from 'vue'
import KButton from '@/components/base/KButton.vue'
import KIcon from '@/components/base/KIcon.vue'
import KSegment from '@/components/base/KSegment.vue'
import KToast from '@/components/base/KToast.vue'
import type { KSegmentOption } from '@/components/base/types'
import KAppFrame from '@/components/layout/KAppFrame.vue'
import KSidebar from '@/components/layout/KSidebar.vue'
import type { SidebarEntry, SidebarGroup } from '@/components/layout/types'
import { useTextSize, TEXT_SIZE_MAX, TEXT_SIZE_MIN } from '@/composables/useTextSize'
import { useRadius } from '@/composables/useRadius'
import { useTheme, type ThemePreference } from '@/composables/useTheme'
import ComponentDocPage from '@/playground/docs/ComponentDoc.vue'
import { DOC_BY_ID, DOC_GROUPS, DOCS, docsByGroup } from '@/playground/docs/registry'
import OverviewPage from '@/playground/pages/OverviewPage.vue'
import StartPage from '@/playground/pages/StartPage.vue'
import TokensPage from '@/playground/pages/TokensPage.vue'

const START_ENTRIES: SidebarEntry[] = [
  { id: 'overview', label: '首页', icon: 'home' },
  { id: 'start', label: '快速开始', icon: 'rocket' },
  { id: 'tokens', label: '设计令牌', icon: 'palette' },
]

// 品牌图标使用转换后的 PNG，并按部署基路径拼接（本地 / 为根，GitHub Pages 为 /keylife-ui/）
const brandLogo = `${import.meta.env.BASE_URL}logo-128.png`

const groups = computed<SidebarGroup[]>(() => [
  { label: '开始', collapsible: false, entries: START_ENTRIES },
  ...DOC_GROUPS.map((group) => ({
    label: group.label,
    collapsible: true,
    defaultOpen: true,
    entries: docsByGroup(group.id).map((doc) => ({
      id: doc.id,
      label: doc.name,
      icon: doc.icon,
    })),
  })),
])

const STATIC_PAGES: Record<string, { label: string; crumb: string }> = {
  overview: { label: '首页', crumb: 'KeyLife UI · 宣传页' },
  start: { label: '快速开始', crumb: 'KeyLife UI · 指南' },
  tokens: { label: '设计令牌', crumb: 'KeyLife UI · 设计系统' },
}

const validIds = new Set([...Object.keys(STATIC_PAGES), ...DOCS.map((doc) => doc.id)])
const queryPage = new URLSearchParams(window.location.search).get('page')
const activeId = ref(queryPage && validIds.has(queryPage) ? queryPage : 'overview')
const sidebarCollapsed = ref(false)
const rightbarOpen = ref(false)
const scroller = useTemplateRef<HTMLDivElement>('scroller')

const currentDoc = computed(() => DOC_BY_ID[activeId.value] ?? null)
const currentComponent = computed(() => {
  if (activeId.value === 'overview') return OverviewPage
  if (activeId.value === 'start') return StartPage
  if (activeId.value === 'tokens') return TokensPage
  return null
})
const currentMeta = computed(() => {
  const doc = currentDoc.value
  if (doc) {
    const group = DOC_GROUPS.find((item) => item.id === doc.group)?.label ?? '组件'
    return { label: doc.name, crumb: `KeyLife UI · 组件 / ${group}` }
  }
  return STATIC_PAGES[activeId.value] ?? STATIC_PAGES.overview!
})

const { preference, isDark, setTheme } = useTheme()
const { textSize, step, canStepDown, canStepUp, reset } = useTextSize()
const { radius, setRadius, reset: resetRadius } = useRadius()

const radiusModel = computed({
  get: () => String(radius.value),
  set: (value: string) => setRadius(Number(value)),
})

const radiusOptions: KSegmentOption[] = [
  { label: '100%', value: '100' },
  { label: '50%', value: '50' },
  { label: '0%', value: '0' },
]

const themeOptions: { value: ThemePreference; label: string; icon: 'sun' | 'moon' | 'monitor' }[] = [
  { value: 'light', label: '浅色', icon: 'sun' },
  { value: 'dark', label: '深色', icon: 'moon' },
  { value: 'system', label: '跟随系统', icon: 'monitor' },
]

function selectPage(id: string) {
  if (!validIds.has(id)) return
  activeId.value = id
  nextTick(() => {
    if (scroller.value) scroller.value.scrollTop = 0
  })
}

</script>

<template>
  <KAppFrame
    v-model:sidebar-collapsed="sidebarCollapsed"
    v-model:rightbar-open="rightbarOpen"
    :initial-sidebar="280"
    :initial-rightbar="320"
  >
    <template #sidebar="{ rail, toggle }">
      <KSidebar
        :groups="groups"
        :active-id="activeId"
        :rail="rail"
        :logo="brandLogo"
        @select="selectPage"
        @settings="rightbarOpen = !rightbarOpen"
        @toggle="toggle(!sidebarCollapsed)"
      />
    </template>

    <template #default="{ toggleSidebar }">
      <div class="pg">
        <header class="pg__header">
          <div class="pg__header-left">
            <KButton
              variant="ghost"
              size="sm"
              class="pg__hamburger"
              aria-label="切换侧栏"
              @click="toggleSidebar"
            >
              <KIcon name="menu" :size="16" />
            </KButton>
            <div class="pg__titles">
              <h1 class="pg__title">{{ currentMeta.label }}</h1>
              <span class="pg__crumb">{{ currentMeta.crumb }}</span>
            </div>
          </div>
          <div class="pg__header-right">
            <KButton
              variant="ghost"
              size="sm"
              class="pg__icon-btn"
              :aria-label="isDark ? '切换到浅色主题' : '切换到深色主题'"
              @click="setTheme(isDark ? 'light' : 'dark')"
            >
              <KIcon :name="isDark ? 'sun' : 'moon'" :size="16" />
            </KButton>
            <KButton
              variant="ghost"
              size="sm"
              class="pg__icon-btn"
              aria-label="调色盘"
              :aria-pressed="rightbarOpen"
              @click="rightbarOpen = !rightbarOpen"
            >
              <KIcon name="palette" :size="16" />
            </KButton>
          </div>
        </header>

        <div ref="scroller" class="pg__scroll">
          <div class="pg__content">
            <Transition name="pg-fade" mode="out-in">
              <ComponentDocPage
                v-if="currentDoc"
                :key="`doc-${activeId}`"
                :doc="currentDoc"
                @navigate="selectPage"
              />
              <component
                :is="currentComponent"
                :key="`page-${activeId}`"
                v-else
                @navigate="selectPage"
              />
            </Transition>
          </div>
        </div>
      </div>
    </template>

    <template #rightbar>
      <aside class="inspector" aria-label="调色盘">
        <div class="inspector__head">
          <div>
            <h2 class="inspector__title">调色盘</h2>
            <p class="inspector__sub">实时预览主题与排版</p>
          </div>
          <KButton variant="ghost" size="sm" aria-label="关闭调色盘" @click="rightbarOpen = false">
            <KIcon name="close" :size="16" />
          </KButton>
        </div>

        <section class="inspector__section">
          <h3 class="inspector__label">外观</h3>
          <div class="appearance" role="radiogroup" aria-label="外观主题">
            <button
              v-for="option in themeOptions"
              :key="option.value"
              type="button"
              role="radio"
              class="appearance__card"
              :aria-checked="preference === option.value"
              :aria-pressed="preference === option.value"
              @click="setTheme(option.value)"
            >
              <span class="appearance__preview" :class="`appearance__preview--${option.value}`" aria-hidden="true">
                <span class="appearance__bar" />
                <span class="appearance__bar appearance__bar--short" />
              </span>
              <span class="appearance__label">{{ option.label }}</span>
            </button>
          </div>
        </section>

        <section class="inspector__section">
          <h3 class="inspector__label">内容字号</h3>
          <div class="size-row">
            <KButton
              variant="outline"
              size="sm"
              :disabled="!canStepDown"
              aria-label="减小字号"
              @click="step(-1)"
            >
              <KIcon name="minus" :size="14" />
            </KButton>
            <span class="size-row__value">{{ textSize }}px</span>
            <KButton
              variant="outline"
              size="sm"
              :disabled="!canStepUp"
              aria-label="增大字号"
              @click="step(1)"
            >
              <KIcon name="plus" :size="14" />
            </KButton>
          </div>
          <input
            class="size-slider"
            type="range"
            :min="TEXT_SIZE_MIN"
            :max="TEXT_SIZE_MAX"
            :value="textSize"
            aria-label="内容字号"
            @input="step(Number(($event.target as HTMLInputElement).value) - textSize)"
          />
          <div class="size-row__meta">
            <span>{{ TEXT_SIZE_MIN }}px</span>
            <button type="button" class="size-row__reset" @click="reset">恢复默认 14px</button>
            <span>{{ TEXT_SIZE_MAX }}px</span>
          </div>
          <p class="inspector__note">
            字号会真实缩放页面全部文字：界面字号阶梯、行高与正文按 10–22px 同步变化。
          </p>
        </section>

        <section class="inspector__section">
          <h3 class="inspector__label">圆角</h3>
          <KSegment v-model="radiusModel" :options="radiusOptions" aria-label="圆角调节" />
          <div class="size-row__meta">
            <span>0% 直角</span>
            <button type="button" class="size-row__reset" @click="resetRadius">
              恢复默认 100%
            </button>
            <span>100% 默认</span>
          </div>
          <p class="inspector__note">
            按比例缩放全部 --kl-radius-* 令牌：50% 减半，0% 为直角；状态圆点、开关滑块等正圆保持圆形。
          </p>
        </section>

      </aside>
    </template>
  </KAppFrame>

  <KToast />
</template>

<style scoped>
.pg {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
}

.pg__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  min-height: 64px;
  padding: 10px 24px 10px 20px;
  border-bottom: var(--kl-hairline) solid var(--kl-line-3);
}

.pg__header-left {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.pg__hamburger {
  flex: none;
}

.pg__titles {
  display: flex;
  flex-direction: column;
  gap: 1px;
  min-width: 0;
}

.pg__title {
  margin: 0;
  font: var(--kl-type-17);
  font-weight: 600;
  color: var(--kl-fg-1);
}

.pg__crumb {
  font: var(--kl-type-12);
  color: var(--kl-fg-3);
}

.pg__header-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

/* 顶栏两个图标按钮：圆形、纯图标、无悬停提示 */
.pg__header-right .pg__icon-btn {
  width: 32px;
  height: 32px;
  padding: 0;
  border-radius: 50%;
  corner-shape: round;
}

.pg__header-right .pg__icon-btn[aria-pressed='true'] {
  background: var(--kl-bg-active);
}

.pg__scroll {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior-y: none;
}

.pg__content {
  width: 100%;
  max-width: 1080px;
  margin: 0 auto;
  padding: 28px 28px 56px;
}

/* 页面切换：旧页面淡出后新页面淡入 */
.pg-fade-enter-active,
.pg-fade-leave-active {
  transition: opacity var(--kl-dur) var(--kl-ease);
}

.pg-fade-enter-from,
.pg-fade-leave-to {
  opacity: 0;
}

@media (max-width: 640px) {
  .pg__header {
    padding: 10px 14px;
  }
  .pg__content {
    padding: 20px 16px 40px;
  }
}

.inspector {
  /* 调色盘面板自身保持固定字号，避免调节页面字号时工具面板破版 */
  --kl-type-24: 600 24px / 32px var(--kl-font-sans);
  --kl-type-20: 500 20px / 28px var(--kl-font-sans);
  --kl-type-17: 500 17px / 26px var(--kl-font-sans);
  --kl-type-16: 400 16px / 24px var(--kl-font-sans);
  --kl-type-16-strong: 500 16px / 24px var(--kl-font-sans);
  --kl-type-14: 400 14px / 22px var(--kl-font-sans);
  --kl-type-14-strong: 500 14px / 22px var(--kl-font-sans);
  --kl-type-13: 400 13px / 20px var(--kl-font-sans);
  --kl-type-13-strong: 500 13px / 20px var(--kl-font-sans);
  --kl-type-12: 400 12px / 18px var(--kl-font-sans);
  --kl-type-12-strong: 500 12px / 18px var(--kl-font-sans);
  --kl-type-11: 400 11px / 14px var(--kl-font-sans);
  --kl-type-11-strong: 500 11px / 14px var(--kl-font-sans);
  position: absolute;
  inset: 0 0 0 auto;
  display: flex;
  flex-direction: column;
  gap: 20px;
  width: 100%;
  height: 100%;
  padding: 18px 18px 24px;
  overflow-y: auto;
  background: var(--kl-bg-raised);
  border-left: var(--kl-hairline) solid var(--kl-line-3);
}

.inspector__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.inspector__title {
  margin: 0;
  font: var(--kl-type-16-strong);
  font-weight: 600;
}

.inspector__sub {
  margin: 2px 0 0;
  font: var(--kl-type-12);
  color: var(--kl-fg-3);
}

.inspector__section {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.inspector__label {
  margin: 0;
  font: var(--kl-type-12-strong);
  color: var(--kl-fg-3);
  letter-spacing: 0.02em;
}

.appearance {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}

.appearance__card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 10px 6px;
  border: 1px solid transparent;
  border-radius: var(--kl-radius-lg);
  background: var(--kl-bg-card);
  color: var(--kl-fg-2);
  cursor: pointer;
}

.appearance__card[aria-checked='true'] {
  background: var(--kl-appearance-fill);
  border-color: var(--kl-appearance-line);
  color: var(--kl-fg-1);
}

.appearance__card:focus-visible {
  outline: var(--kl-focus-ring) solid var(--kl-accent);
  outline-offset: 2px;
}

.appearance__preview {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 4px;
  width: 100%;
  height: 38px;
  padding: 0 8px;
  border-radius: var(--kl-radius-sm);
  border: var(--kl-hairline) solid var(--kl-line-2);
}

.appearance__preview--light {
  background: var(--kl-appearance-thumb-light);
}

.appearance__preview--dark {
  background: var(--kl-appearance-thumb-dark);
}

.appearance__preview--system {
  /* 斜向对半：左下为浅色、右上为深色 */
  background: linear-gradient(
    105deg,
    var(--kl-appearance-thumb-light) 0 50%,
    var(--kl-appearance-thumb-dark) 50% 100%
  );
  /* 渐变按边框盒定位，避免边界处透出被平铺的深色尾部形成黑边 */
  background-origin: border-box;
}

.appearance__bar {
  width: 70%;
  height: 4px;
  border-radius: 2px;
  background: var(--kl-appearance-thumb-bar);
}

.appearance__bar--short {
  width: 45%;
}

.appearance__label {
  font: var(--kl-type-12-strong);
}

.size-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.size-row__value {
  font: var(--kl-type-16-strong);
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

.size-row__meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font: var(--kl-type-12);
  color: var(--kl-fg-4);
}

.size-row__reset {
  color: var(--kl-fg-link);
  font: var(--kl-type-12);
  cursor: pointer;
}

.size-row__reset:hover {
  text-decoration: underline dotted;
  text-underline-offset: 3px;
}

.size-slider {
  width: 100%;
  accent-color: var(--kl-accent);
  cursor: pointer;
}

.inspector__note {
  margin: 0;
  font: var(--kl-type-12);
  line-height: 18px;
  color: var(--kl-fg-3);
}

@media (prefers-reduced-motion: reduce) {
  .pg-fade-enter-active,
  .pg-fade-leave-active {
    transition: none;
  }
}
</style>
