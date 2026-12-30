# RANDME · KeyLife UI 项目介绍

> 本文档是 KeyLife UI 的项目介绍文档（文件名 `RANDME.md`）。项目许可见 [LICENSE](./LICENSE)（Apache License 2.0）。

## 项目是什么

KeyLife UI 是一套面向内容与工具场景的 **Vue 3 组件库**。

- **设计语言**：克制的主色、只用于表达状态的强调色、0.5px 发丝线、按角色分级的圆角与柔和分层阴影。
- **独立实现**：全部设计令牌以 `--kl-*` 命名，全部组件以 `K*` 命名；不依赖、不隶属任何外部设计体系。
- **技术栈**：Vue 3 + Vite + TypeScript，零第三方 UI / 图表 / 高亮 / 图片查看器依赖。
- **当前规模**：25 个组件（基础 18 / 布局 3 / 图表 4）。

## 特性一览

| 方向 | 说明 |
| --- | --- |
| 设计令牌 | 唯一来源 `src/styles/tokens.css`：色阶 → 语义别名 → 明暗主题覆盖；组件只消费语义令牌 |
| 主题 | 浅色 / 深色 / 跟随系统；首屏防闪烁，存储键 `keylife.theme` |
| 字号与圆角 | `useTextSize` 支持 10–22px 正文字号，`useRadius` 支持 100% / 50% / 0% 圆角，真实作用到组件 |
| 基础组件 | Button、Input、OtpInput、QrCode、Switch、Checkbox、Tag、Segment、Menu、Modal、Tooltip、Toast、Icon、StateDot、CodeBlock、Preload、ImagePreview |
| 布局组件 | AppFrame、Sidebar、SidebarItem |
| 图表组件 | LineChart、BarChart、DonutChart、Sparkline，全部原生 SVG 自绘 |
| 图标 | 通过官方 `@lucide/vue` 全量收录 2212 个规范图标，另加项目语义别名，共 2229 个条目 |
| 动效 | 点击弹性、复选框回弹、分段滑块与浮层过渡；`prefers-reduced-motion` 下全部降级 |
| 可访问性 | 焦点环常驻、浮层 Esc 关闭与焦点还原、键盘可达、读屏属性齐全 |

## 安装与使用

```bash
npm install keylife-ui vue @lucide/vue
```

```ts
// 入口引入一次样式
import 'keylife-ui/style.css'

// 按需引入组件与 composables
import { KButton, KIcon, initTheme, initTextSize, initRadius } from 'keylife-ui'

initTheme()
initTextSize()
initRadius()
```

```vue
<script setup lang="ts">
import { KButton, KIcon } from 'keylife-ui'
</script>

<template>
  <KButton variant="primary">
    <KIcon name="spark" :size="16" />
    开始使用
  </KButton>
</template>
```

## 目录结构

```text
src/
├── styles/          # tokens.css（令牌唯一来源）、base.css、markdown.css
├── composables/     # useTheme / useTextSize / useRadius / useMediaQuery / useToast / useElementWidth
├── components/
│   ├── base/        # KButton KInput KOtpInput KPreload KQrCode KSwitch KCheckbox KTag KSegment
│   │                # KMenu KMenuItem KModal KTooltip KToast KIcon KStateDot KCodeBlock KImagePreview
│   │                # qr.ts（原生二维码编码器）、highlight.ts（原生语法高亮）、icons.ts、icons.generated.ts
│   ├── layout/      # KAppFrame KSidebar KSidebarItem + types.ts
│   └── charts/      # KLineChart KBarChart KDonutChart KSparkline + chart.ts
├── index.ts         # 库入口
└── library.ts       # 发布入口（引入全局样式后导出全部内容）
scripts/generate-icons.mjs  # 同步 @lucide/vue 全量图标目录
vite.lib.config.ts          # 组件库构建配置
tsconfig.lib.json           # 类型声明生成配置
LICENSE                     # Apache License 2.0
THIRD-PARTY-NOTICES.md      # 第三方图标许可声明
RANDME.md                   # 本介绍文档
```

## 构建

```bash
npm install
npm run build:lib   # 输出 dist/index.js、dist/style.css 与类型声明
npm run icons:sync  # 升级 @lucide/vue 后重新生成图标目录
```

## 设计约定（摘要）

- **令牌分层**：组件只消费语义令牌（`--kl-bg-*`、`--kl-fg-*`、`--kl-line-*`、`--kl-accent` 等），不写颜色字面量、不直接引用色阶。
- **主题**：明暗覆盖只写在 `tokens.css` 的 `:root[data-kl-theme='dark']`，组件内不写主题选择器。
- **圆角**：基准 4 / 8 / 12 / 16 / 20 / 28，由 `--kl-radius-scale` 缩放；正圆与胶囊显式 `corner-shape: round`。
- **字号**：`--kl-type-*` 阶梯基于 `--kl-text-scale`（14px = 1，10–22px 可调）。
- **发丝线**：中性边框 0.5px（`--kl-hairline`）；高层表面描边画在 `--kl-elev-*` 阴影第一层。
- **动效**：hover 放在 `@media (hover: hover)`；`prefers-reduced-motion` 下动效立即到位。
- **可访问性**：`:focus-visible` 焦点环常驻；浮层支持 Esc 关闭与焦点还原。
- **快捷键**：统一写 `Ctrl+C`、`Ctrl+R`、`Ctrl+K`、`Delete` 等文本，不使用 macOS 专用符号。

## 第三方素材

- 图标来自 [Lucide](https://lucide.dev)（ISC License），部分图标源自 Feather（MIT License），通过官方 npm 包 `@lucide/vue` 引入。
- 作者、来源、许可与修改说明详见 [THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md)。

## 许可

本项目以 **Apache License 2.0** 发布，全文见 [LICENSE](./LICENSE)。

```text
Copyright 2026 yinuoya
```

在遵守许可证的前提下，你可以自由使用、修改、分发本项目（含商用）；分发时请保留版权声明与许可全文。第三方图标仍遵循各自的许可（见 THIRD-PARTY-NOTICES.md）。
