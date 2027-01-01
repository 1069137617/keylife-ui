<script setup lang="ts">
import { KButton, KCodeBlock, KIcon, KTag } from '@/components/base'

defineEmits<{ navigate: [id: string] }>()

const installCode = `npm install keylife-ui`

const mainCode = `import { createApp } from 'vue'
import App from './App.vue'
import { initTheme } from 'keylife-ui'
import { initTextSize } from 'keylife-ui'
import 'keylife-ui/styles/tokens.css'
import 'keylife-ui/styles/base.css'
import 'keylife-ui/styles/markdown.css'

initTheme()
initTextSize()
createApp(App).mount('#app')`

const useCode = `<script setup lang="ts">
import { ref } from 'vue'
import { KButton, KInput } from 'keylife-ui'

const name = ref('')
<\/script>

<template>
  <KInput v-model="name" label="项目名称" placeholder="例如：KeyLife 设计" clearable />
  <KButton variant="primary" :disabled="!name">创建</KButton>
</template>`

const themeCode = `<script setup lang="ts">
import { useTheme, useTextSize } from 'keylife-ui'

const { isDark, setTheme } = useTheme()
const { textSize, step } = useTextSize()
<\/script>

<template>
  <KButton @click="setTheme(isDark ? 'light' : 'dark')">切换主题</KButton>
  <KButton @click="step(1)">字号 {{ textSize }}px</KButton>
</template>`

const steps = [
  {
    title: '安装',
    body: '只需 Vue 3.5+ 与 Vite。KeyLife UI 不依赖 Tailwind 或任何第三方组件库。',
    code: installCode,
    filename: '终端',
  },
  {
    title: '引入样式与初始化',
    body: '令牌只定义一次：先引入 tokens.css、base.css（以及可选的 markdown.css），再在挂载前初始化主题与字号。',
    code: mainCode,
    filename: 'main.ts',
  },
  {
    title: '使用组件',
    body: '所有组件从统一入口按需引入，样式随组件 scoped 注入；颜色全部来自语义令牌。',
    code: useCode,
    filename: 'App.vue',
  },
  {
    title: '主题与字号',
    body: 'useTheme 支持 light / dark / system 并持久化到 localStorage；useTextSize 在 10–22px 间调节正文字号。',
    code: themeCode,
    filename: 'Settings.vue',
  },
]
</script>

<template>
  <div class="start">
    <header class="start__hero">
      <KTag tone="accent">指南 · Quick Start</KTag>
      <h2 class="start__title">快速开始</h2>
      <p class="start__lead">
        KeyLife UI 是一套用 Vue 3 编写的界面组件集：克制清晰的视觉层级、0.5px 发丝线、统一的圆角与动效规范，
        以及完全由语义令牌驱动的明暗主题。
      </p>
      <div class="start__actions">
        <KButton variant="primary" @click="$emit('navigate', 'button')">
          从 Button 开始
          <template #trailing><KIcon name="arrow-right" :size="16" /></template>
        </KButton>
        <KButton variant="outline" @click="$emit('navigate', 'tokens')">
          <template #leading><KIcon name="palette" :size="16" /></template>
          查看设计令牌
        </KButton>
      </div>
    </header>

    <ol class="steps">
      <li v-for="(step, index) in steps" :key="step.title" class="step">
        <div class="step__head">
          <span class="step__index">{{ index + 1 }}</span>
          <div class="step__titles">
            <h3 class="step__title">{{ step.title }}</h3>
            <p class="step__body">{{ step.body }}</p>
          </div>
        </div>
        <KCodeBlock :code="step.code" language="text" :filename="step.filename" />
      </li>
    </ol>

    <section class="start__notes">
      <h3 class="start__notes-title">约定</h3>
      <ul class="start__list">
        <li><KIcon name="check" :size="14" /><span>组件只消费语义令牌（<code>--kl-bg-*</code>、<code>--kl-fg-*</code>、<code>--kl-line-*</code>），不写颜色字面量。</span></li>
        <li><KIcon name="check" :size="14" /><span>明暗覆盖只写在 <code>tokens.css</code> 的 <code>:root[data-kl-theme='dark']</code>，功能组件里不写主题选择器。</span></li>
        <li><KIcon name="check" :size="14" /><span>圆角只用 4 / 8 / 12 / 16 / 20 / 28；正圆与胶囊显式 <code>corner-shape: round</code>。</span></li>
        <li><KIcon name="check" :size="14" /><span>图标来自 Lucide（ISC），全量收录上游图标，通过 <code>KIcon</code> 按名称使用。</span></li>
      </ul>
    </section>
  </div>
</template>

<style scoped>
.start {
  display: flex;
  flex-direction: column;
  gap: 28px;
}

.start__hero {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 12px;
  padding: 32px;
  border-radius: var(--kl-radius-panel);
  background: var(--kl-bg-card);
  border: var(--kl-hairline) solid var(--kl-line-2);
}

.start__title {
  margin: 0;
  font: var(--kl-type-24);
  color: var(--kl-fg-1);
}

.start__lead {
  margin: 0;
  max-width: 640px;
  font: var(--kl-type-14);
  line-height: 24px;
  color: var(--kl-fg-2);
}

.start__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 6px;
}

.steps {
  display: flex;
  flex-direction: column;
  gap: 20px;
  counter-reset: step;
}

.step {
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
}

.step__head {
  display: flex;
  align-items: flex-start;
  gap: 12px;
}

.step__index {
  flex: none;
  display: grid;
  place-items: center;
  width: 26px;
  height: 26px;
  border-radius: 50%;
  corner-shape: round;
  background: var(--kl-ink);
  color: var(--kl-ink-foreground);
  font: var(--kl-type-12-strong);
  font-weight: 600;
}

.step__titles {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.step__title {
  margin: 0;
  font: var(--kl-type-16-strong);
  font-weight: 600;
  color: var(--kl-fg-1);
}

.step__body {
  margin: 0;
  font: var(--kl-type-13);
  line-height: 20px;
  color: var(--kl-fg-2);
}

.start__notes {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 22px;
  border-radius: var(--kl-radius-xl);
  background: var(--kl-bg-card);
  border: var(--kl-hairline) solid var(--kl-line-2);
}

.start__notes-title {
  margin: 0;
  font: var(--kl-type-16-strong);
  font-weight: 600;
  color: var(--kl-fg-1);
}

.start__list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.start__list li {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  font: var(--kl-type-13);
  line-height: 20px;
  color: var(--kl-fg-2);
}

.start__list :deep(.k-icon) {
  margin-top: 3px;
  color: var(--kl-ok);
}

.start__list code {
  padding: 0 4px;
  border: var(--kl-hairline) solid var(--kl-line-1);
  border-radius: var(--kl-radius-xs);
  background: var(--kl-inline-code-bg);
  font-family: var(--kl-font-mono);
  font-size: calc(12px * var(--kl-text-scale));
  color: var(--kl-fg-1);
}

@media (max-width: 640px) {
  .start__hero {
    padding: 22px;
  }
}
</style>
