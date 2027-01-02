# RANDME · KeyLife UI 项目介绍

> 本文档是 KeyLife UI 的项目介绍文档（文件名 `RANDME.md`）。项目许可见 [LICENSE](./LICENSE)（Apache License 2.0）。

## 项目是什么

KeyLife UI 是一套面向内容与工具场景的 **Vue 3 组件库**，同时附带一个可交互的组件文档 / 宣传站。

- **设计语言**：克制的主色、只用于表达状态的强调色、0.5px 发丝线、按角色分级的圆角与柔和分层阴影。
- **独立实现**：全部设计令牌以 `--kl-*` 命名，全部组件以 `K*` 命名；不依赖、不隶属任何外部设计体系。
- **技术栈**：Vue 3 + Vite + TypeScript，零第三方 UI / 图表 / 高亮 / 图片查看器依赖。
- **当前规模**：41 个组件（基础 34 / 布局 3 / 图表 4），40 条组件文档。

## 特性一览

| 方向 | 说明 |
| --- | --- |
| 设计令牌 | 唯一来源 `src/styles/tokens.css`：色阶 → 语义别名 → 明暗主题覆盖；组件只消费语义令牌 |
| 主题 | 浅色 / 深色 / 跟随系统；首屏防闪烁，存储键 `keylife.theme` |
| 字号与圆角 | 调色盘实时调节 10–22px 正文字号与 100% / 50% / 0% 圆角，真实作用到页面组件 |
| 基础组件 | Card、Button、Input、OtpInput、QrCode、Switch、Checkbox、Tag、Segment、Menu、Modal、Tooltip、Toast、Icon、StateDot、CodeBlock、Preload、ImagePreview、Divider、Alert、Avatar、Badge、Empty、Tabs、Select、Progress、RichText、Markdown、RadioGroup、Slider、NumberInput、Textarea、DatePicker |
| 布局组件 | AppFrame、Sidebar、SidebarItem |
| 图表组件 | LineChart、BarChart、DonutChart、Sparkline，全部原生 SVG 自绘 |
| 图标 | 通过官方 `@lucide/vue` 全量收录 2212 个规范图标，另加项目语义别名，共 2229 个可搜索条目 |
| 动效 | 页面淡入淡出、侧栏与调色盘列宽伸缩、点击弹性、复选框回弹；`prefers-reduced-motion` 下全部降级 |
| 可访问性 | 焦点环常驻、浮层 Esc 关闭与焦点还原、键盘可达、读屏属性齐全 |

## 快速开始

```powershell
npm install          # 安装依赖
npm run dev          # 预览站 dev server → http://127.0.0.1:5173
npm run build        # vue-tsc 类型检查 + 生产构建
npm run preview      # 预览构建产物 → http://127.0.0.1:4173
npm run verify       # Playwright Core + 本机 Edge 交互验收（需先启动 dev）
```

> Windows PowerShell 若被脚本执行策略拦截，请使用 `npm.cmd run dev` 等 `npm.cmd` 形式。

预览站支持深链：`?page=<页面 id>`、`?theme=light|dark|system`。

## 站点结构

站点按「宣传页 + 文档站」组织：左侧是可折叠的分组导航，每个组件都有独立文档页（预览 / 使用方法 / API / 设计要点 / 翻页）。

| 页面 | 地址 | 内容 |
| --- | --- | --- |
| 宣传首页 `overview` | `?page=overview` | Hero、核心卖点、组件目录、设计原则、CTA |
| 快速开始 `start` | `?page=start` | 安装、样式初始化、组件使用、主题与字号四步指南 |
| 设计令牌 `tokens` | `?page=tokens` | 表面 / 文本 / 状态色、发丝线、圆角、字号阶梯、阴影 |
| 基础组件（34 页） | `?page=button` 等 | Card、Button、Input、OtpInput、QrCode、Switch、Checkbox、Tag、Segment、Menu、Modal、Tooltip、Toast、Icon、StateDot、CodeBlock、Preload、ImagePreview、Divider、Alert、Avatar、Badge、Empty、Tabs、Select、Progress、RichText、Markdown、RadioGroup、Slider、NumberInput、Textarea、DatePicker |
| 布局组件（3 页） | `?page=appframe` 等 | AppFrame、Sidebar、SidebarItem |
| 图表组件（4 页） | `?page=linechart` 等 | LineChart、BarChart、DonutChart、Sparkline |

右侧**调色盘**（顶栏圆形调色盘图标按钮）只保留三个分区：**外观、内容字号、圆角**，可实时切换主题、字号与圆角。

## 目录结构

```text
src/
├── styles/          # tokens.css（令牌唯一来源）、base.css、markdown.css
├── composables/     # useTheme / useTextSize / useRadius / useMediaQuery / useToast / useElementWidth
├── components/
│   ├── base/        # KCard KButton KInput KOtpInput KPreload KQrCode KSwitch KCheckbox KTag KSegment
│   │                # KMenu KMenuItem KModal KTooltip KToast KIcon KStateDot KCodeBlock KImagePreview
│   │                # KDivider KAlert KAvatar KBadge KEmpty KTabs KSelect KProgress KRichText KMarkdown KRadioGroup KSlider KNumberInput KTextarea KDatePicker
│   │                # qr.ts、highlight.ts、markdown.ts、icons.ts、icons.generated.ts、types.ts、index.ts
│   ├── layout/      # KAppFrame KSidebar KSidebarItem + types.ts
│   ├── charts/      # KLineChart KBarChart KDonutChart KSparkline + chart.ts
│   └── index.ts
├── playground/
│   ├── docs/        # registry.ts（40 条文档数据，唯一数据源）、ComponentDoc.vue
│   ├── demos/       # 每个组件一个实时演示组件
│   ├── pages/       # OverviewPage、StartPage、TokensPage
│   └── demos.css
├── App.vue          # 文档站外壳：侧栏 + 顶栏 + 内容区 + 调色盘
├── index.ts         # 库入口
└── main.ts
public/              # logo-128.png、favicon.ico；gallery/ 演示照片（logo.svg 源文件不入库）
scripts/             # verify.mjs（交互验收）、generate-icons.mjs（同步图标目录）
LICENSE              # Apache License 2.0
THIRD-PARTY-NOTICES.md  # 第三方图标与照片许可声明
RANDME.md            # 本介绍文档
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

完整约定见 [AGENTS.md](./AGENTS.md)，更多使用说明见 [README.md](./README.md)。

## 图标与第三方素材

- 图标来自 [Lucide](https://lucide.dev)（ISC License），部分图标源自 Feather（MIT License），通过官方 npm 包 `@lucide/vue` 引入。
- 演示风景照片来自 Wikimedia Commons（CC BY-SA 4.0 / CC BY 2.0 / CC0），全部为真实摄影作品。
- 作者、来源、许可与修改说明详见 [THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md)。

## 许可

本项目以 **Apache License 2.0** 发布，全文见 [LICENSE](./LICENSE)。

```text
Copyright 2026 yinuoya
```

在遵守许可证的前提下，你可以自由使用、修改、分发本项目（含商用）；分发时请保留版权声明、许可全文与必要的 NOTICE / 第三方声明。第三方图标与照片仍遵循各自的许可（见 THIRD-PARTY-NOTICES.md）。
