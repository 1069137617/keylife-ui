<p align="center">
  <img src="public/logo-128.png" width="72" height="72" alt="KeyLife UI" />
</p>

<h1 align="center">KeyLife UI</h1>

<p align="center">
  <strong>给内容、工具与数据界面用的一套 Vue 3 组件库</strong><br />
  克制的主色 · 只表达状态的强调色 · 0.5px 发丝线 · 按角色分级的圆角 · 柔和的分层阴影
</p>

<p align="center">
  <a href="https://github.com/1069137617/keylife-ui/releases/latest"><img src="https://img.shields.io/github/v/release/1069137617/keylife-ui?style=flat-square&label=release&color=4176e6" alt="GitHub release" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/github/license/1069137617/keylife-ui?style=flat-square&color=4176e6" alt="License" /></a>
  <img src="https://img.shields.io/badge/Vue-3.5%2B-42b883?style=flat-square&logo=vuedotjs&logoColor=white" alt="Vue 3.5+" />
  <img src="https://img.shields.io/badge/TypeScript-5.9-3178c6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/%E7%AC%AC%E4%B8%89%E6%96%B9%20UI%20%E4%BE%9D%E8%B5%96-0-22c55e?style=flat-square" alt="零第三方 UI 依赖" />
</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/overview-dark.png" />
    <img src="docs/assets/overview-light.png" alt="KeyLife UI 组件文档站首页" />
  </picture>
</p>

---

## 这是什么

KeyLife UI 是一套面向内容、工具与数据界面的 **Vue 3 组件库**，同时附带一个可交互的 **组件文档站**。

- **41 个组件**：基础 34（卡片、按钮、输入框、验证码、二维码、开关、复选框、单选框、滑块、数字输入框、多行输入框、日期选择器、标签、分段控制、标签页、选择器、提示条、空状态、头像、徽标、分割线、进度、富文本、Markdown 编辑器、菜单、弹窗、提示、轻提示、图标、状态点、代码块、加载占位、图片预览等）、布局 3（AppFrame、Sidebar、SidebarItem）、图表 4（LineChart、BarChart、DonutChart、Sparkline）。
- **一套 `--kl-*` 设计令牌**：色阶 → 语义别名 → 明暗主题覆盖；组件只消费语义令牌，不写颜色字面量。
- **零第三方 UI 依赖**：图表用原生 SVG 自绘，二维码编码、语法高亮、Markdown 渲染、图片查看器都在仓库内实现；图标只通过官方 `@lucide/vue` 引入（2229 个条目）。
- **主题与可访问性**：浅色 / 深色 / 跟随系统，正文字号 10–22px 与圆角 100% / 50% / 0% 可调；焦点环常驻，浮层支持 Esc 关闭与焦点还原，动效在 `prefers-reduced-motion` 下降级。

## 设计语言

| 约定 | 做法 |
| --- | --- |
| 颜色 | 主色克制，强调蓝只用于链接、焦点与状态反馈；状态色只表达状态 |
| 线条 | 中性边框统一 0.5px 发丝线（`--kl-hairline`）；高层表面的描边画在阴影第一层 |
| 圆角 | 基准 4 / 8 / 12 / 16 / 20 / 28，由 `--kl-radius-scale` 等比缩放，0% 时全部直角；正圆与胶囊保持圆形 |
| 字体 | `--kl-type-*` 阶梯全部随 `--kl-text-scale` 等比缩放（14px = 1，10–22px 可调） |
| 层次 | 柔和分层阴影 + 略深一档的表面，不用重描边也不堆装饰 |
| 状态 | hover / active / selected / focus-visible / disabled / expanded 逐层区分，悬停只在支持悬停的设备生效 |

## 界面预览

<table>
  <tr>
    <td width="50%"><img src="docs/assets/tokens-light.png" alt="设计令牌页：语义色板、圆角、字号与阴影" /></td>
    <td width="50%"><img src="docs/assets/card-doc.png" alt="组件文档页：Card 卡片的实时预览" /></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/assets/charts-light.png" alt="图表文档页：LineChart 折线图的悬停数值提示" /></td>
    <td width="50%"><img src="docs/assets/inspector-dark.png" alt="深色主题与调色盘：主题、字号与圆角切换" /></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/assets/datepicker-doc.png" alt="组件文档页：DatePicker 日期选择器的实时预览与日历弹层" /></td>
    <td width="50%"><img src="docs/assets/radio-doc.png" alt="组件文档页：RadioGroup 单选框的实时预览" /></td>
  </tr>
</table>

## 组件

每个组件都有一个独立文档页：实时预览、可复制的使用代码、Props / Events / Slots 表格与设计要点。

| 分类 | 组件 |
| --- | --- |
| 基础（34） | `KCard` `KButton` `KInput` `KOtpInput` `KQrCode` `KSwitch` `KCheckbox` `KTag` `KSegment` `KMenu` `KMenuItem` `KModal` `KTooltip` `KToast` `KIcon` `KStateDot` `KCodeBlock` `KPreload` `KImagePreview` `KDivider` `KAlert` `KAvatar` `KBadge` `KEmpty` `KTabs` `KSelect` `KProgress` `KRichText` `KMarkdown` `KRadioGroup` `KSlider` `KNumberInput` `KTextarea` `KDatePicker` |
| 布局（3） | `KAppFrame` `KSidebar` `KSidebarItem` |
| 图表（4） | `KLineChart` `KBarChart` `KDonutChart` `KSparkline` |

## 快速开始

需要 Vue 3.5+ 与 Vite。KeyLife UI 不依赖 Tailwind 或任何第三方组件库，图标由 peer 依赖 `@lucide/vue` 提供。

```bash
npm install keylife-ui vue @lucide/vue
```

在入口引入一次样式，并在挂载前初始化主题、字号与圆角：

```ts
// main.ts
import { createApp } from 'vue'
import App from './App.vue'
import 'keylife-ui/style.css'
import { initTheme, initTextSize, initRadius } from 'keylife-ui'

initTheme()
initTextSize()
initRadius()

createApp(App).mount('#app')
```

按需引入组件：

```vue
<script setup lang="ts">
import { KButton, KCard, KSparkline, KTag } from 'keylife-ui'

const trend = [12, 18, 15, 24, 22, 30, 28, 36]
</script>

<template>
  <KCard title="本周访问量" description="较上周 +12%" hoverable>
    <template #extra>
      <KTag tone="success" size="md">+12%</KTag>
    </template>
    <strong>12,480</strong>
    <KSparkline :data="trend" :height="40" label="本周访问趋势" />
    <template #footer>
      <KButton variant="outline" size="sm">查看详情</KButton>
    </template>
  </KCard>
</template>
```

主题、字号与圆角通过 composables 控制，值会写入 `localStorage`：

```ts
import { useTheme, useTextSize, useRadius } from 'keylife-ui'

const { isDark, setTheme, toggle } = useTheme()
const { textSize, step } = useTextSize()
const { radius, setRadius } = useRadius()
```

## 主题与设计令牌

- 令牌唯一来源是 `src/styles/tokens.css`：primitive 色阶 → 语义别名 → 明暗覆盖；主题只通过 `data-kl-theme`（写在 `<html>`）切换。
- 主题偏好有三个值：`light` / `dark` / `system`，存储键 `keylife.theme`，`index.html` 带首屏防闪烁脚本。
- 字号写入 `--kl-text-scale`（`<html>`）与 `--kl-text-size`（`body`），圆角写入 `--kl-radius-scale`（`<html>`），所有 `--kl-type-*` 与 `--kl-radius-*` 随之重算。
- 完整的表面、文字、线条、状态、圆角、字号阶梯与阴影样例见文档站的「设计令牌」页。

## 组件文档站

```bash
npm run dev        # http://127.0.0.1:5173
```

- 站点结构：宣传首页 `overview`、快速开始 `start`、设计令牌 `tokens`，以及 40 个组件文档页（`?page=card`、`?page=button` 等）。
- 支持深链：`?page=<页面 id>` 与 `?theme=light|dark|system`（`theme` 只影响本次加载，不覆盖本地存储偏好）。
- 侧栏是可折叠的分组导航，`< 1024px` 自动收起到 56px 图标栏，`< 768px` 变为带遮罩的抽屉；右上角「调色盘」可实时切换主题、字号与圆角。
- 文档数据只在 `src/playground/docs/registry.ts` 维护一份：侧栏、首页组件目录与底部翻页都从它生成。

## 开发

| 命令 | 说明 |
| --- | --- |
| `npm run dev` | 启动文档站（Vite dev server） |
| `npm run build` | 类型检查 + 构建文档站 |
| `npm run build:lib` | 构建组件库产物到 `dist/`（`index.js` / `style.css` / 类型声明） |
| `npm run typecheck` | 仅类型检查（`vue-tsc --noEmit`） |
| `npm run verify` | 交互验收（Playwright Core + 本机 Edge，需先启动 dev server；当前 247 项） |
| `npm run icons:sync` | 重新读取 `@lucide/vue`，生成全量图标目录 `icons.generated.ts` |

目录速览：

```text
src/
├── styles/          # tokens.css（令牌唯一来源）、base.css、markdown.css
├── composables/     # useTheme / useTextSize / useRadius / useToast / useMediaQuery / useElementWidth
├── components/      # base（33）/ layout（3）/ charts（4）
├── playground/      # 文档站：registry.ts、ComponentDoc.vue、demos/、pages/
├── App.vue          # 文档站外壳：侧栏 + 顶栏 + 内容区 + 调色盘
└── main.ts
public/              # 站点图标与演示照片（logo-128.png、favicon.ico、gallery/）
scripts/verify.mjs   # 交互验收
docs/assets/         # README 配图
changelogs/          # 按版本的更新记录
```

更多约定见 [AGENTS.md](./AGENTS.md)，项目背景见 [RANDME.md](./RANDME.md)。

## 更新日志

按版本记录在 [`changelogs/`](./changelogs/) 目录，每个版本一个 JSON 文件（`version` / `date` / `en` / `zh-CN`）。

- [`v0.4.0`](./changelogs/v0.4.0.json)：新增 `KRichText` 富文本编辑器，定稿提示条样式并打磨第一批组件细节
- [`v0.3.0`](./changelogs/v0.3.0.json)：新增 `KMarkdown` Markdown 编辑器，以及单选框、滑块、数字输入框、多行输入框、日期选择器 5 个表单组件
- [`v0.2.1`](./changelogs/v0.2.1.json)：新增分割线、提示条、头像、徽标、空状态、标签页、选择器与进度条 8 个组件
- [`v0.2.0`](./changelogs/v0.2.0.json)：新增 `KCard` 卡片组件、组件文档站与交互验收脚本
- [`v0.1.0`](./changelogs/v0.1.0.json)：首版 25 个 Vue 3 组件与设计令牌

## 许可与致谢

本项目以 **Apache License 2.0** 发布，全文见 [LICENSE](./LICENSE)，版权人 Copyright 2026 yinuoya。

- 图标来自 [Lucide](https://lucide.dev)（ISC License），部分源自 Feather（MIT License），通过官方 `@lucide/vue` 引入。
- 文档站演示照片来自 Wikimedia Commons：`lake-helen.jpg`（Frank Schulenburg，CC BY-SA 4.0）、`yosemite-sunset.jpg`（Rennett Stowe，CC BY 2.0）、`moke-lake-milky-way.jpg`（Paul Stewart，CC0）。
- 完整第三方声明见 [THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md)。

---

<p align="center">
  <a href="https://github.com/1069137617/keylife-ui">GitHub</a> ·
  <a href="https://github.com/1069137617/keylife-ui/releases">Releases</a> ·
  <a href="./changelogs/">Changelog</a> ·
  <a href="https://www.npmjs.com/package/keylife-ui">npm</a>
</p>
