# KeyLife UI

一套面向内容与工具的 Vue 3 组件集与预览站：清爽的表面层级、克制的强调色、统一的圆角与动效规范，以及把复杂状态整理成清晰规则的控件。

全部设计令牌以 `--kl-*` 命名，组件以 `K*` 命名，设计与代码均为独立实现。

## 快速开始

```powershell
npm install          # 安装依赖
npm run dev          # 预览站 dev server → http://127.0.0.1:5173
npm run build        # vue-tsc 类型检查 + 生产构建
npm run preview      # 预览构建产物 → http://127.0.0.1:4173
npm run verify       # Playwright Core + 本机 Edge 交互验收（需先启动 dev）
```

> Windows PowerShell 若被脚本执行策略拦截，请使用 `npm.cmd run dev`。

预览站支持深链：`?page=<页面 id>`、`?theme=light|dark|system`。页面 id 见下方「站点结构」。

## 站点结构

站点按「宣传页 + 文档站」组织：侧栏是可折叠的分组导航，每个组件都有独立文档页。

| 页面 | 地址 | 内容 |
| --- | --- | --- |
| 宣传首页 `overview` | `?page=overview` | Hero、核心卖点、组件目录（25 个入口）、设计原则、CTA |
| 快速开始 `start` | `?page=start` | 安装、样式初始化、组件使用、主题与字号四步指南 |
| 设计令牌 `tokens` | `?page=tokens` | 表面/文本/状态色、发丝线、圆角、字号阶梯、阴影 |
| 基础组件（18 页） | `?page=button` 等 | Card、Button、Input、OtpInput、QrCode、Switch、Checkbox、Tag、Segment、Menu、Modal、Tooltip、Toast、Icon、StateDot、CodeBlock、Preload、ImagePreview |
| 布局组件（3 页） | `?page=appframe` 等 | AppFrame、Sidebar、SidebarItem |
| 图表组件（4 页） | `?page=linechart` 等 | LineChart、BarChart、DonutChart、Sparkline |

每个组件页统一包含：**预览**（实时可交互演示）、**使用方法**（可复制的 Vue 代码）、**API**（Props / Events / Slots 表格）、**设计要点**，以及底部上一个 / 下一个组件翻页。

### 折叠导航

- 侧栏分组支持点击标题折叠 / 展开：`SidebarGroup` 的 `collapsible`（默认 `true`）与 `defaultOpen`（默认 `true`）控制；折叠用 `grid-template-rows: 0fr/1fr` 过渡。
- 侧栏整体可收起为 56px **rail**（只留图标），`< 1024px` 自动收起，`< 768px` 变为带遮罩的模态抽屉。
- rail 模式下分组标题隐藏，条目只保留图标并通过 `title` 提示名称。

右侧**调色盘**（顶栏圆形调色盘图标按钮，与左侧主题切换按钮同为 32px 圆形纯图标、无悬停提示）只保留外观、内容字号与圆角三个分区，可实时切换浅色/深色/跟随系统、10–22px 字号与 100% / 50% / 0% 圆角：字号会真实缩放页面全部界面文字与正文（14px 为 100%，行高同步），圆角按比例缩放 `--kl-radius-*` 令牌，0% 时全部变为直角（状态圆点、开关滑块等正圆保持圆形）。「跟随系统」缩略图为左浅右深的斜向分割。页面切换时旧页面淡出、新页面淡入；调色盘面板打开 / 收起时以 320ms 列宽伸缩动画展开与收拢。

## 目录结构

```text
src/
├── styles/
│   ├── tokens.css          # 设计令牌（唯一来源）：色阶 → 语义 → 组件变量
│   ├── base.css            # reset、焦点环、滚动条、超椭圆圆角、动效降级
│   └── markdown.css        # Markdown 富文本排版
├── composables/
│   ├── useTheme.ts         # light / dark / system，localStorage + 首屏防闪烁
│   ├── useTextSize.ts      # 字号轴 10–22px，写 --kl-text-size / --kl-text-scale
│   ├── useRadius.ts        # 圆角调节 100% / 50% / 0%，写 --kl-radius-scale
│   ├── useMediaQuery.ts
│   ├── useToast.ts
│   └── useElementWidth.ts  # ResizeObserver 测量宽度，供图表响应式
├── components/
│   ├── base/               # KButton KImagePreview KInput KOtpInput KPreload KQrCode KSwitch KCheckbox KTag KSegment
│   │                       # KMenu KMenuItem KModal KTooltip KToast KIcon KStateDot KCodeBlock
│   │                       # qr.ts（原生二维码编码器）、highlight.ts（原生语法高亮）、icons.ts、icons.generated.ts（全量图标目录）、types.ts、index.ts
│   ├── charts/             # KLineChart KBarChart KDonutChart KSparkline + chart.ts
│   ├── layout/             # KAppFrame KSidebar KSidebarItem + types.ts
│   └── index.ts（各目录 barrel，供按需引入）
├── playground/
│   ├── docs/registry.ts    # 25 个组件文档的数据：描述、用法代码、Props/Events/Slots、设计要点
│   ├── docs/ComponentDoc.vue # 文档页模板
│   ├── demos/              # 每个组件一个实时演示组件
│   └── pages/              # OverviewPage（宣传页）、StartPage、TokensPage
├── index.ts                # 库入口：导出组件与 composables
├── App.vue                 # 文档站外壳 + 调色盘
└── main.ts
public/                     # 站点图标：logo-128.png、favicon.ico；gallery/ 演示照片（logo.svg 为本地源文件，已 gitignore，不入库）
scripts/verify.mjs          # 交互验收
scripts/generate-icons.mjs  # 同步 @lucide/vue 全量图标目录
```

## 设计约定

- **令牌分层**：组件只消费语义令牌（`--kl-bg-*`、`--kl-fg-*`、`--kl-line-*` 等），不直接引用色阶、不写颜色字面量。
- **主题**：明暗覆盖只存在于 `tokens.css` 的 `:root[data-kl-theme='dark']`，组件内不写主题选择器。
- **圆角**：基准为 4 / 8 / 12 / 16 / 20 / 28，由 `--kl-radius-scale`（100% / 50% / 0%）等比缩放，0% 为直角；正圆与胶囊显式 `corner-shape: round`，支持 `corner-shape` 的浏览器才启用超椭圆圆角。
- **字号**：`--kl-type-*` 阶梯全部基于 `--kl-text-scale`（14px = 1，10–22px 可调），`useTextSize()` 同时写 `--kl-text-scale`（`<html>`）与 `--kl-text-size`（`body`，驱动 `--kl-type-body`）；调色盘面板自身保持固定字号以免工具面板破版。
- **动效**：页面切换使用 `<Transition name="pg-fade" mode="out-in">`，旧页面淡出后新页面淡入（`--kl-dur`）；调色盘右栏由 `KAppFrame` 的 `grid-template-columns` 320ms 过渡驱动伸缩，收起动画期间保持挂载、内容定宽只裁剪不重排，拖拽列宽时禁用过渡；可点击组件（按钮、分段项、菜单项、侧栏项、开关、缩略图、复制/关闭等按钮）按下时以 `--kl-press-scale`（0.96）轻微缩小，松开沿 `--kl-press-ease` 过冲曲线回弹；`KSegment` 选中指示块在选项间左右滑动（`--kl-dur`）；`KCheckbox` 单独处理：按下时只收缩方框本体（`--kl-check-press-scale` 0.86），勾选 / 取消时方框先压到 0.8 倍再沿过冲曲线弹回原尺寸，整行文字不缩放、不产生位移；`prefers-reduced-motion` 下全部关闭。
- **发丝线**：中性边框 0.5px（`--kl-hairline`）；高层表面 `border: 0`，描边画在 `--kl-elev-*` 阴影第一层。
- **状态**：hover / active / selected / focus-visible / disabled / expanded 逐层区分；hover 效果放在 `@media (hover: hover)`；`prefers-reduced-motion` 下动效立即到位。
- **快捷键**：`KMenuItem` / `KTooltip` 的 `shortcut` 统一用 `Ctrl+C`、`Ctrl+R`、`Ctrl+K`、`Delete` 等文本写法，不使用 `⌘` / `⌥` / `⇧` / `⌫` 等 macOS 专用符号。
- **可访问性**：弹窗/菜单支持 Esc 关闭、焦点陷阱或方向键导航，关闭后焦点回到触发元素；输入框 placeholder 使用 `--kl-fg-2` 且 `opacity: 1`，并配常驻 `<label>`。
- **响应式**：`< 1024px` 侧栏自动收起到 56px rail；`< 768px` 变模态抽屉；拖拽列宽时关闭过渡。
- **图表**：全部用原生 SVG 自绘，不依赖第三方图表库；折线/柱状图带网格、刻度与悬停提示，环形图支持扇区与图例联动，迷你趋势图用于指标卡；颜色只取语义状态令牌，明暗主题自动跟随，`prefers-reduced-motion` 下关闭过渡。
- **验证码输入**：`KOtpInput` 默认 6 个框，`length` 可在 1–12 间增加；`masked` 控制输入后隐藏为圆点，`showToggle` 提供显示/隐藏眼睛按钮；支持整段粘贴、`complete` 回调与 `focus()/clear()`。
- **二维码**：`KQrCode` 用纯原生 TypeScript 编码（`qr.ts`：字节模式、版本 1–10、Reed-Solomon 纠错、8 种掩码择优），输出 SVG；支持 `level` 四档纠错、`size`、`margin` 静区与 `label`，暴露 `svgString()/download()` 导出独立 SVG；始终保持深码浅底（`--kl-qr-fg` / `--kl-qr-bg`），不随主题反转。
- **代码高亮**：`KCodeBlock` 用原生高亮引擎（`highlight.ts`）着色，不依赖 highlight.js / Shiki；`language` 可传语言 id 或别名（`vue / ts / js / html / css / json / bash / powershell / python / sql / yaml / markdown / text`），默认 `'auto'` 按内容特征自动识别；注释、字符串、数字、关键字、标签、属性、函数、类型分别使用 `--kl-code-*` 语义令牌，明暗主题自动切换，根元素带 `data-language` / `data-language-detected`。
- **预加载**：`KPreload` 提供 `variant="skeleton | spinner | bar"` 三种形态：骨架屏（`rows` 1–10、`avatar` 头像占位、高光扫过）、旋转指示（`size`）、进度条（`progress` 0–100 或 `null` 不确定进度）；`loading` 为 false 时渲染默认插槽，`overlay` 在 `position: relative` 的父容器上方显示带 `--kl-bg-mask-soft` 遮罩的覆盖层；`prefers-reduced-motion` 下关闭全部动画。
- **图片预览**：`KImagePreview` 点击缩略图打开全屏查看器（Teleport 到 body，z-index 取 `--kl-z-modal`）；支持按钮与滚轮缩放（50%–400%）、放大后拖拽平移、旋转 90°、重置视图、图库左右切换与 1 / N 计数；键盘支持 Esc / ←→ / +/- / 0 与 Tab 焦点陷阱，打开时锁定 body 滚动并在关闭后还原焦点；遮罩与控件使用 `--kl-viewer-*` 令牌，明暗主题一致；暴露 `open(index?)` / `close()`，支持 `v-model:open` 与 `change` 事件；`preview=false` 仅展示图片。演示图片全部为 Wikimedia Commons 的真实风景照片（`public/gallery/lake-helen.jpg`、`yosemite-sunset.jpg`、`moke-lake-milky-way.jpg`），**照片类素材必须用真实摄影作品，不得自绘 SVG 或插画替代**；署名与许可见 [THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md)。
- **文档站**：组件从 `@/components/base`、`@/components/layout`、`@/components/charts` 按需引入；`registry.ts` 是唯一数据源，新增组件只需补一条文档数据、一个演示组件和一个侧栏入口。

## 图标与第三方许可

图标来自 [Lucide](https://lucide.dev)，通过官方 npm 包 [`@lucide/vue`](https://www.npmjs.com/package/@lucide/vue) 引入，**不是**从 icon-icons.com 等聚合站下载。`ICONS` 全量收录上游 2212 个规范图标（官方 kebab-case 名称），另保留 17 个不重名的项目语义别名，图标文档页共可搜索 2229 个条目；图标页按名称顺序分页展示，默认每页 60 个，可切换 120 / 240 个。点击任意图标会打开详情弹窗：可放大预览、切换预设颜色或用取色器自定义颜色，并一键复制 SVG（默认色保留 `currentColor`，其余颜色以当前主题下的十六进制值写入）：

- Lucide：ISC License，可商用、可修改，分发时保留版权与许可声明。
- 部分源自 Feather 的图标：MIT License（Copyright © 2013-present Cole Bemis）。
- 升级 `@lucide/vue` 后运行 `npm.cmd run icons:sync`（`scripts/generate-icons.mjs`）重新生成 `src/components/base/icons.generated.ts`；该文件为自动生成，请勿手动编辑。
- 演示风景照片（均来自 Wikimedia Commons，已缩放并重新压缩）：`lake-helen.jpg`（Frank Schulenburg，CC BY-SA 4.0）、`yosemite-sunset.jpg`（Rennett Stowe，CC BY 2.0）、`moke-lake-milky-way.jpg`（Paul Stewart，CC0）；来源链接、署名与许可详见 [THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md)。

完整声明见 [THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md)。

## 发布

- **GitHub**：<https://github.com/1069137617/keylife-ui>（完整项目源码：组件库 + 预览宣传站；LOGO 源文件 `public/logo.svg` 不入库）
- **npm**：<https://www.npmjs.com/package/keylife-ui>（keylife-ui@0.2.0）
- 组件库构建：`npm.cmd run build:lib`（`vite.lib.config.ts` + `tsconfig.lib.json`，入口 `src/library.ts`，产物 `dist/index.js` / `dist/style.css` / 类型声明）；`prepublishOnly` 会在发布前自动构建。
- 发布仓库由 D:\code\keylife-ui 维护（完整项目源码；`public/logo.svg` 源文件与 `dist/`、`node_modules/`、`.preview/` 等构建与依赖目录已在 `.gitignore` 忽略；LOGO 只提交转换后的 `public/logo-128.png` 与 `public/favicon.ico`）。

## 更新日志

按版本记录在 [`changelogs/`](./changelogs/) 目录，每个版本一个 JSON 文件（字段为 `version` / `date` / `en` / `zh-CN`）。

- [`v0.2.0`](./changelogs/v0.2.0.json)：新增 `KCard` 卡片组件、组件文档站、交互验收脚本
- [`v0.1.0`](./changelogs/v0.1.0.json)：首版 25 个 Vue 3 组件与设计令牌

## 许可

本项目以 **Apache License 2.0** 发布，全文见 [LICENSE](./LICENSE)，版权人 Copyright 2026 yinuoya；项目介绍另见 [RANDME.md](./RANDME.md)。第三方图标与照片遵循各自许可（见 [THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md)）。

## 验收

`npm run verify` 覆盖：宣传首页与 25 个组件目录入口、站点图标已替换为新 LOGO（favicon.ico / logo-128.png / logo.svg 且不再引用 favicon.svg）、侧栏品牌行显示新 LOGO、侧栏已去除新建会话、首页 CTA 进入快速开始、页面切换淡入淡出过渡、调色盘开关与调色盘图标、顶栏两个圆形纯图标按钮与悬停无提示、调色盘只保留外观 / 内容字号 / 圆角三个分区（不再含「当前状态」与「提示」）、「跟随系统」缩略图保持 105° 斜向分割且渐变按边框盒定位（无黑边）、调色盘打开 / 收起伸缩动画与收起后卸载、明暗切换、字号步进与真实缩放（标题字号按 15/14 变化、缩放系数写入 html、恢复默认）、圆角调节（默认 16px、50% 减半为 8px、0% 为直角 0px、恢复 100%）、分组折叠/展开、侧栏收起/展开 rail、Button 独立文档页（预览/代码/API/设计要点/复制反馈/翻页/回顶）、按钮点击弹性（按下轻微缩小、松开回弹归位、reduced-motion 下无缩放）、OtpInput 验证码页（默认 6 框、complete 回调、隐藏为圆点、眼睛显示、4 位切换与截断）、QrCode 二维码页（SVG 渲染、版本元信息、默认尺寸、纠错等级切换、内容变化重新编码、尺寸切换、导出 SVG 反馈、深色主题下仍为深码浅底）、CodeBlock 代码块（默认自动识别 Vue、多色高亮 token、至少 4 种实际颜色、切换示例自动识别 TypeScript、手动指定语言覆盖识别、恢复自动识别）、Preload 预加载（骨架屏 3 行带头像、旋转指示 SVG 弧线、进度条初始 35% 与推进到 55%、不确定进度条无 aria-valuenow、加载中不渲染插槽、完成后展示插槽、覆盖层显示与关闭后保留内容、深色主题渲染）、ImagePreview 图片预览（缩略图 5 个、图库全部使用真实照片、preview=false 非按钮、点击打开查看器、图片加载完成、锁定 body 滚动、单图计数 1 / 1、Esc 关闭并还原焦点、图库定位、下一张切换、方向键翻页、放大到 125%、拖拽平移、旋转 90°、重置视图、点击舞台空白关闭、open(2) 程序化打开、关闭按钮、深色主题深色遮罩）、菜单焦点与 Esc 还原、弹窗焦点与 Esc 还原、Toast、开关、分段控件（滑块对齐选中项、切换时左右移动、可选中）、复选框（按下只收缩方框本体、勾选时方框弹性回弹、回弹归位且无位移、取消勾选同样回弹、reduced-motion 下无缩放动画）、Icon 图标页（全量 2229 个条目、默认每页 60 个并显示第 1 / 38 页、上一页在首页禁用、翻到下一页内容不重叠、跳转末页只剩 9 个并含语义别名、翻回上一页、搜索 command 只剩 1 个并隐藏分页、清空搜索回到第一页、空状态、切换每页 120 个为 19 页并可切回 60 个；点击图标打开详情弹窗、112px 放大预览、切换到强调蓝实时改色、一键复制 SVG 且描边为当前颜色并剥离内部属性、复制后 Toast 提示、自定义颜色 #ff00aa 生效、Esc 关闭并还原焦点到触发图标）、四类图表文档页交互、旧深链回退首页、900px 收起到 rail、700px 变抽屉、遮罩关闭、控制台零错误。
