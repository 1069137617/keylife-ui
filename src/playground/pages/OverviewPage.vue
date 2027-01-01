<script setup lang="ts">
import { computed } from 'vue'
import { KButton, KIcon, KTag, type IconName } from '@/components/base'
import { DOC_GROUPS, docsByGroup, type DocGroupId } from '@/playground/docs/registry'

defineEmits<{ navigate: [id: string] }>()

const groupIcons: Record<DocGroupId, IconName> = {
  base: 'shapes',
  layout: 'layout',
  charts: 'chart',
}

const groupBlurbs: Record<DocGroupId, string> = {
  base: '按钮、输入、菜单、弹窗、提示与图标等原子控件',
  layout: '应用框架、侧栏与导航行，支撑整页结构',
  charts: '折线、柱状、环形与迷你趋势图，全部原生 SVG 自绘',
}

const groups = computed(() =>
  DOC_GROUPS.map((group) => ({
    ...group,
    icon: groupIcons[group.id],
    blurb: groupBlurbs[group.id],
    docs: docsByGroup(group.id),
  })),
)

const features = [
  {
    icon: 'layers' as const,
    title: '克制的主色',
    body: '主按钮使用深色实底，蓝色只用于链接、焦点和状态反馈，让界面的视觉重心保持稳定。',
  },
  {
    icon: 'grid' as const,
    title: '0.5px 发丝线',
    body: '所有中性边框与分割线统一使用 0.5px；只有虚线框与状态色边框才升到 1px，低噪音但结构清晰。',
  },
  {
    icon: 'spark' as const,
    title: '统一的圆角阶梯',
    body: '圆角只用 4 / 8 / 12 / 16 / 20 / 28 六档，按控件角色选用；正圆与胶囊始终保持标准圆形。',
  },
  {
    icon: 'panel' as const,
    title: '清晰的层次',
    body: '菜单与浮层使用半透明背景和柔和模糊；普通卡片使用实色，输入卡与浮层用柔和阴影区分层次。',
  },
  {
    icon: 'sliders' as const,
    title: '状态可辨识',
    body: 'hover / active / selected / focus / disabled / expanded 逐层加深，且任何状态都不改变圆角与布局。',
  },
  {
    icon: 'keyboard' as const,
    title: '键盘平等',
    body: '2px 蓝色焦点环始终可见；弹窗与菜单支持 Esc 关闭与焦点循环，关闭后焦点回到触发元素。',
  },
]

const stats = [
  { value: '33', label: '组件文档' },
  { value: '4', label: '图表组件' },
  { value: '2', label: '内置主题' },
  { value: '10–22', label: '正文字号范围' },
]
</script>

<template>
  <div class="landing">
    <section class="hero">
      <div class="hero__main">
        <KTag tone="accent">KeyLife UI · v0.2 · Vue 3 组件库</KTag>
        <h2 class="hero__title">克制而清晰的界面语言</h2>
        <p class="hero__lead">
          一套面向内容、工具与数据可视化的 Vue 3 组件集：清爽的表面层级、克制的强调色、
          统一的圆角与状态规范，让每个控件都易于理解、组合与扩展。
        </p>
        <div class="hero__actions">
          <KButton variant="primary" @click="$emit('navigate', 'start')">
            快速开始
            <template #trailing><KIcon name="arrow-right" :size="16" /></template>
          </KButton>
          <KButton variant="outline" @click="$emit('navigate', 'button')">
            <template #leading><KIcon name="shapes" :size="16" /></template>
            浏览组件
          </KButton>
        </div>
        <p class="hero__meta">
          <KIcon name="check" :size="13" /> 零第三方 UI 依赖
          <span class="hero__dot" aria-hidden="true" />
          <KIcon name="check" :size="13" /> 明暗主题
          <span class="hero__dot" aria-hidden="true" />
          <KIcon name="check" :size="13" /> 原生 SVG 图表
        </p>
      </div>
      <div class="hero__art" aria-hidden="true">
        <div class="hero__card hero__card--back" />
        <div class="hero__card hero__card--front">
          <div class="hero__card-head">
            <span class="hero__avatar" />
            <span class="hero__meta-lines">
              <span class="hero__line hero__line--strong" />
              <span class="hero__line hero__line--short" />
            </span>
          </div>
          <div class="hero__card-body">
            <span class="hero__line" />
            <span class="hero__line" />
            <span class="hero__line hero__line--mid" />
          </div>
          <div class="hero__card-foot">
            <span class="hero__chip" />
            <span class="hero__chip hero__chip--blue" />
            <span class="hero__send" />
          </div>
        </div>
      </div>
    </section>

    <section class="stats" aria-label="组件概览">
      <div v-for="stat in stats" :key="stat.label" class="stats__item">
        <span class="stats__value">{{ stat.value }}</span>
        <span class="stats__label">{{ stat.label }}</span>
      </div>
    </section>

    <section class="directory">
      <header class="section-head">
        <h3 class="section-head__title">组件目录</h3>
        <p class="section-head__sub">每个组件一个独立文档页，含实时预览、使用方法与 API</p>
      </header>
      <div class="directory__grid">
        <article v-for="group in groups" :key="group.id" class="category">
          <header class="category__head">
            <span class="category__icon"><KIcon :name="group.icon" :size="18" /></span>
            <div class="category__titles">
              <h4 class="category__title">
                {{ group.label }}
                <span class="category__count">{{ group.docs.length }}</span>
              </h4>
              <p class="category__blurb">{{ group.blurb }}</p>
            </div>
          </header>
          <ul class="category__list">
            <li v-for="doc in group.docs" :key="doc.id">
              <button type="button" class="category__link" @click="$emit('navigate', doc.id)">
                <KIcon :name="doc.icon" :size="15" />
                <span class="category__name">{{ doc.title }}</span>
                <span class="category__sub">{{ doc.subtitle }}</span>
                <KIcon name="chevron-right" :size="13" class="category__arrow" />
              </button>
            </li>
          </ul>
        </article>
      </div>
    </section>

    <section class="principles">
      <header class="section-head">
        <h3 class="section-head__title">设计原则</h3>
        <p class="section-head__sub">六条贯穿所有组件的取舍标准</p>
      </header>
      <div class="principles__grid">
        <article v-for="feature in features" :key="feature.title" class="principle">
          <span class="principle__icon"><KIcon :name="feature.icon" :size="18" /></span>
          <h4 class="principle__title">{{ feature.title }}</h4>
          <p class="principle__body">{{ feature.body }}</p>
        </article>
      </div>
    </section>

    <section class="cta">
      <div class="cta__text">
        <h3 class="cta__title">准备好开始了吗？</h3>
        <p class="cta__sub">四步完成安装与主题初始化，或者先看看整套设计令牌。</p>
      </div>
      <div class="cta__actions">
        <KButton variant="primary" @click="$emit('navigate', 'start')">快速开始</KButton>
        <KButton variant="outline" @click="$emit('navigate', 'tokens')">
          <template #leading><KIcon name="palette" :size="16" /></template>
          设计令牌
        </KButton>
      </div>
    </section>

    <footer class="landing__foot">
      <span>KeyLife UI · 原创 Vue 3 组件库 · 独立设计与实现</span>
      <span>图标：Lucide（ISC）· 部分源自 Feather（MIT）</span>
    </footer>
  </div>
</template>

<style scoped>
.landing {
  display: flex;
  flex-direction: column;
  gap: 32px;
}

.hero {
  display: grid;
  grid-template-columns: minmax(0, 1.2fr) minmax(0, 0.8fr);
  gap: 32px;
  align-items: center;
  padding: 36px 32px;
  border-radius: var(--kl-radius-panel);
  background: var(--kl-bg-card);
  border: var(--kl-hairline) solid var(--kl-line-2);
}

.hero__main {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 14px;
  min-width: 0;
}

.hero__title {
  margin: 0;
  font: var(--kl-type-24);
  color: var(--kl-fg-1);
  letter-spacing: -0.01em;
}

.hero__lead {
  margin: 0;
  max-width: 520px;
  font: var(--kl-type-14);
  line-height: 24px;
  color: var(--kl-fg-2);
}

.hero__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 6px;
}

.hero__meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  margin: 4px 0 0;
  font: var(--kl-type-12);
  color: var(--kl-fg-3);
}

.hero__meta .k-icon {
  color: var(--kl-ok);
}

.hero__dot {
  width: 2px;
  height: 2px;
  margin: 0 6px;
  border-radius: 50%;
  corner-shape: round;
  background: var(--kl-fg-4);
}

.hero__art {
  position: relative;
  height: 230px;
}

.hero__card {
  position: absolute;
  border-radius: var(--kl-radius-xl);
  background: var(--kl-bg-surface);
  border: var(--kl-hairline) solid var(--kl-line-2);
}

.hero__card--back {
  inset: 8px 6px 34px 40px;
  background: var(--kl-bg-hover);
  transform: rotate(4deg);
}

.hero__card--front {
  inset: 30px 20px 10px 8px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 16px;
  box-shadow: var(--kl-elev-low);
}

.hero__card-head {
  display: flex;
  align-items: center;
  gap: 10px;
}

.hero__avatar {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  corner-shape: round;
  background: var(--kl-ink);
}

.hero__meta-lines {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.hero__line {
  display: block;
  width: 100%;
  height: 6px;
  border-radius: 3px;
  background: var(--kl-bg-hover);
}

.hero__line--strong {
  width: 46%;
  background: var(--kl-fg-3);
}

.hero__line--short {
  width: 28%;
}

.hero__line--mid {
  width: 62%;
}

.hero__card-body {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 8px;
}

.hero__card-foot {
  display: flex;
  align-items: center;
  gap: 8px;
}

.hero__chip {
  width: 56px;
  height: 22px;
  border-radius: 11px;
  corner-shape: round;
  background: var(--kl-bg-hover);
}

.hero__chip--blue {
  width: 34px;
  background: var(--kl-accent-weak);
}

.hero__send {
  margin-left: auto;
  width: 26px;
  height: 26px;
  border-radius: 50%;
  corner-shape: round;
  background: var(--kl-accent);
}

.stats {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
}

.stats__item {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 16px 18px;
  border-radius: var(--kl-radius-lg);
  background: var(--kl-bg-card);
  border: var(--kl-hairline) solid var(--kl-line-2);
}

.stats__value {
  font: var(--kl-type-24);
  color: var(--kl-fg-1);
  font-variant-numeric: tabular-nums;
}

.stats__label {
  font: var(--kl-type-12);
  color: var(--kl-fg-3);
}

.section-head {
  display: flex;
  flex-direction: column;
  gap: 2px;
  margin-bottom: 14px;
}

.section-head__title {
  margin: 0;
  font: var(--kl-type-16-strong);
  font-weight: 600;
}

.section-head__sub {
  margin: 0;
  font: var(--kl-type-13);
  color: var(--kl-fg-3);
}

.directory__grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
  align-items: start;
}

.category {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 18px;
  border-radius: var(--kl-radius-xl);
  background: var(--kl-bg-card);
  border: var(--kl-hairline) solid var(--kl-line-2);
  min-width: 0;
}

.category__head {
  display: flex;
  align-items: flex-start;
  gap: 10px;
}

.category__icon {
  flex: none;
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  border-radius: var(--kl-radius-md);
  background: var(--kl-bg-hover);
  color: var(--kl-fg-1);
}

.category__titles {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.category__title {
  display: flex;
  align-items: center;
  gap: 6px;
  margin: 0;
  font: var(--kl-type-14-strong);
  font-weight: 600;
  color: var(--kl-fg-1);
}

.category__count {
  display: inline-grid;
  place-items: center;
  min-width: 20px;
  height: 18px;
  padding: 0 6px;
  border-radius: 9px;
  corner-shape: round;
  background: var(--kl-bg-hover);
  font: var(--kl-type-11-strong);
  color: var(--kl-fg-3);
}

.category__blurb {
  margin: 0;
  font: var(--kl-type-12);
  line-height: 18px;
  color: var(--kl-fg-3);
}

.category__list {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.category__link {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  height: 34px;
  padding: 0 8px;
  border: 0;
  border-radius: var(--kl-radius-sm);
  background: transparent;
  color: var(--kl-fg-1);
  font: var(--kl-type-13);
  text-align: left;
  cursor: pointer;
}

.category__link :deep(.k-icon) {
  color: var(--kl-fg-3);
}

@media (hover: hover) {
  .category__link:hover {
    background: var(--kl-bg-hover);
  }
}

.category__link:focus-visible {
  outline: var(--kl-focus-ring) solid var(--kl-accent);
  outline-offset: -2px;
}

.category__name {
  flex: none;
  font: var(--kl-type-13-strong);
  font-weight: 500;
}

.category__sub {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font: var(--kl-type-12);
  color: var(--kl-fg-3);
}

.category__arrow {
  margin-left: auto;
  color: var(--kl-fg-4) !important;
}

.principles__grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}

.principle {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 18px;
  border-radius: var(--kl-radius-xl);
  background: var(--kl-bg-card);
  border: var(--kl-hairline) solid var(--kl-line-2);
}

.principle__icon {
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  border-radius: var(--kl-radius-md);
  background: var(--kl-bg-hover);
  color: var(--kl-fg-1);
}

.principle__title {
  margin: 0;
  font: var(--kl-type-14-strong);
  font-weight: 600;
  color: var(--kl-fg-1);
}

.principle__body {
  margin: 0;
  font: var(--kl-type-13);
  line-height: 20px;
  color: var(--kl-fg-2);
}

.cta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 24px 28px;
  border-radius: var(--kl-radius-xl);
  background: var(--kl-bg-card);
  border: var(--kl-hairline) solid var(--kl-line-2);
}

.cta__text {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.cta__title {
  margin: 0;
  font: var(--kl-type-16-strong);
  font-weight: 600;
  color: var(--kl-fg-1);
}

.cta__sub {
  margin: 0;
  font: var(--kl-type-13);
  color: var(--kl-fg-2);
}

.cta__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.landing__foot {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 8px;
  padding-top: 4px;
  font: var(--kl-type-12);
  color: var(--kl-fg-3);
}

@media (max-width: 980px) {
  .hero {
    grid-template-columns: minmax(0, 1fr);
    padding: 26px;
  }
  .hero__art {
    display: none;
  }
  .directory__grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .principles__grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 640px) {
  .stats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .directory__grid,
  .principles__grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
