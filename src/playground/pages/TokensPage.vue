<script setup lang="ts">
const surfaces = [
  { token: '--kl-bg-app', label: '页面底色' },
  { token: '--kl-bg-sidebar', label: '侧栏底色' },
  { token: '--kl-bg-surface', label: '浮层 1' },
  { token: '--kl-bg-raised', label: '浮层 2' },
  { token: '--kl-bg-sunken', label: '浮层 3' },
  { token: '--kl-bg-input', label: '输入卡' },
  { token: '--kl-bg-card', label: '卡片' },
  { token: '--kl-bg-card-hover', label: '卡片 hover' },
]

const texts = [
  { token: '--kl-fg-1', label: '主文本' },
  { token: '--kl-fg-2', label: '次文本' },
  { token: '--kl-fg-3', label: '三级文本' },
  { token: '--kl-fg-4', label: '说明文本' },
  { token: '--kl-fg-link', label: '链接' },
  { token: '--kl-accent', label: '强调蓝' },
  { token: '--kl-ink', label: '深色强调' },
  { token: '--kl-ok', label: '成功' },
  { token: '--kl-warn', label: '警告' },
  { token: '--kl-danger', label: '错误' },
  { token: '--kl-done', label: '完成' },
  { token: '--kl-idle', label: '空闲' },
]

const lines = [
  { token: '--kl-line-1', label: 'border-l1' },
  { token: '--kl-line-2', label: 'border-l2' },
  { token: '--kl-line-3', label: 'border-l3' },
  { token: '--kl-line-4', label: 'border-l4' },
]

const radii = [
  { token: '--kl-radius-xs', value: '4px', use: '键帽、微控件' },
  { token: '--kl-radius-sm', value: '8px', use: '小按钮、菜单项' },
  { token: '--kl-radius-md', value: '12px', use: '标准按钮、输入框' },
  { token: '--kl-radius-lg', value: '16px', use: '代码块、菜单外框' },
  { token: '--kl-radius-xl', value: '20px', use: '卡片、面板' },
  { token: '--kl-radius-panel', value: '28px', use: '输入卡、弹窗' },
]

const typeScale = [
  { token: '--kl-type-24', label: '24 / 32 · 600', sample: '界面总览标题' },
  { token: '--kl-type-20', label: '20 / 28 · 500', sample: '页面级标题' },
  { token: '--kl-type-17', label: '17 / 26 · 500', sample: '区块标题' },
  { token: '--kl-type-16-strong', label: '16 / 24 · 500', sample: '卡片标题' },
  { token: '--kl-type-14', label: '14 / 22 · 400', sample: '界面正文' },
  { token: '--kl-type-13', label: '13 / 20 · 400', sample: '次要信息' },
  { token: '--kl-type-12', label: '12 / 18 · 400', sample: '辅助说明' },
  { token: '--kl-type-11', label: '11 / 14 · 400', sample: '微标签' },
]

const elevations = [
  { token: '--kl-elev-low', label: '低 · 菜单与浮层' },
  { token: '--kl-elev-high', label: '高 · 弹窗与面板' },
  { token: '--kl-elev-soft', label: '柔 · 输入卡' },
]
</script>

<template>
  <div class="tokens">
    <section class="panel">
      <header class="panel__head">
        <h2 class="panel__title">表面颜色</h2>
        <p class="panel__desc">切换调色盘中的外观，色块会即时反映当前主题下的语义令牌取值。</p>
      </header>
      <div class="swatches">
        <div v-for="item in surfaces" :key="item.token" class="swatch">
          <span class="swatch__chip" :style="{ background: `var(${item.token})` }" />
          <span class="swatch__label">{{ item.label }}</span>
          <code class="swatch__token">{{ item.token }}</code>
        </div>
      </div>
    </section>

    <section class="panel">
      <header class="panel__head">
        <h2 class="panel__title">文本与状态色</h2>
        <p class="panel__desc">蓝色只出现在链接、焦点与状态反馈；主按钮使用深色实底。</p>
      </header>
      <div class="swatches">
        <div v-for="item in texts" :key="item.token" class="swatch">
          <span class="swatch__chip swatch__chip--tall" :style="{ background: `var(${item.token})` }" />
          <span class="swatch__label">{{ item.label }}</span>
          <code class="swatch__token">{{ item.token }}</code>
        </div>
      </div>
      <div class="lines">
        <div v-for="line in lines" :key="line.token" class="line-row">
          <code class="line-row__name">{{ line.label }}</code>
          <span class="line-row__sample" :style="{ boxShadow: `inset 0 0 0 0.5px var(${line.token})` }" />
        </div>
      </div>
    </section>

    <section class="panel">
      <header class="panel__head">
        <h2 class="panel__title">圆角阶梯</h2>
        <p class="panel__desc">基准为 4 / 8 / 12 / 16 / 20 / 28 六档，按控件角色映射；调色盘可按 100% / 50% / 0% 等比缩放，0% 为直角。</p>
      </header>
      <div class="radii">
        <div v-for="radius in radii" :key="radius.token" class="radius">
          <span class="radius__box" :style="{ borderRadius: `var(${radius.token})` }" />
          <span class="radius__value">{{ radius.value }}</span>
          <span class="radius__use">{{ radius.use }}</span>
        </div>
      </div>
    </section>

    <section class="panel">
      <header class="panel__head">
        <h2 class="panel__title">字号阶梯</h2>
        <p class="panel__desc">以下为 100% 基准阶梯；调色盘的 10–22px 字号轴会真实缩放全部界面字号、行高与正文（14px 为 100%）。</p>
      </header>
      <ul class="type">
        <li v-for="item in typeScale" :key="item.token" class="type__row">
          <span class="type__sample" :style="{ font: `var(${item.token})` }">{{ item.sample }}</span>
          <span class="type__meta">{{ item.label }}</span>
        </li>
      </ul>
    </section>

    <section class="panel">
      <header class="panel__head">
        <h2 class="panel__title">高层表面阴影</h2>
        <p class="panel__desc">描边画在阴影第一层；使用阴影的表面不再叠加边框。</p>
      </header>
      <div class="elevations">
        <div
          v-for="item in elevations"
          :key="item.token"
          class="elevation"
          :style="{ boxShadow: `var(${item.token})`, '--kl-elev-stroke-color': 'var(--kl-line-4)' }"
        >
          <span class="elevation__label">{{ item.label }}</span>
          <code class="swatch__token">{{ item.token }}</code>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.tokens {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.panel {
  display: flex;
  flex-direction: column;
  gap: 18px;
  padding: 22px;
  border-radius: var(--kl-radius-xl);
  background: var(--kl-bg-card);
  border: var(--kl-hairline) solid var(--kl-line-2);
}

.panel__head {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.panel__title {
  margin: 0;
  font: var(--kl-type-16-strong);
  font-weight: 600;
  color: var(--kl-fg-1);
}

.panel__desc {
  margin: 0;
  font: var(--kl-type-13);
  color: var(--kl-fg-2);
}

.swatches {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 14px;
}

.swatch {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.swatch__chip {
  height: 40px;
  border-radius: var(--kl-radius-md);
  border: var(--kl-hairline) solid var(--kl-line-2);
}

.swatch__chip--tall {
  height: 32px;
}

.swatch__label {
  margin-top: 4px;
  font: var(--kl-type-13-strong);
  color: var(--kl-fg-1);
}

.swatch__token {
  font-family: var(--kl-font-mono);
  font-size: calc(11px * var(--kl-text-scale));
  line-height: calc(16px * var(--kl-text-scale));
  color: var(--kl-fg-3);
  overflow-wrap: anywhere;
}

.lines {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.line-row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.line-row__name {
  width: 92px;
  font-family: var(--kl-font-mono);
  font-size: calc(11px * var(--kl-text-scale));
  color: var(--kl-fg-3);
}

.line-row__sample {
  flex: 1;
  height: 22px;
  border-radius: var(--kl-radius-sm);
  background: var(--kl-bg-surface);
}

.radii {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: 16px;
}

.radius {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.radius__box {
  width: 72px;
  height: 56px;
  margin-bottom: 6px;
  background: var(--kl-bg-hover);
  border: var(--kl-hairline) solid var(--kl-line-3);
}

.radius__value {
  font: var(--kl-type-14-strong);
  font-weight: 600;
  color: var(--kl-fg-1);
}

.radius__use {
  font: var(--kl-type-12);
  color: var(--kl-fg-3);
}

.type {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.type__row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 16px;
  padding-bottom: 10px;
  border-bottom: var(--kl-hairline) solid var(--kl-line-1);
}

.type__row:last-child {
  border-bottom: 0;
  padding-bottom: 0;
}

.type__sample {
  min-width: 0;
  color: var(--kl-fg-1);
}

.type__meta {
  flex: none;
  font: var(--kl-type-12);
  color: var(--kl-fg-3);
  font-variant-numeric: tabular-nums;
}

.elevations {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}

.elevation {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 18px;
  border-radius: var(--kl-radius-lg);
  background: var(--kl-bg-surface);
}

.elevation__label {
  font: var(--kl-type-13-strong);
  color: var(--kl-fg-1);
}

@media (max-width: 640px) {
  .elevations {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
