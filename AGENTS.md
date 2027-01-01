# AGENTS.md — KeyLife UI 项目指南

本文件面向在本仓库工作的 AI 编码代理与新协作者。开始修改前请先读完「硬性约束」与「新增组件流程」。

## 1. 项目定位

- **KeyLife UI**：Vue 3 + Vite + TypeScript 的原创组件库，同时带一个组件文档 / 宣传站。
- **视觉语言**：KeyLife UI 原创体系——克制的主色、强调色只表状态、0.5px 发丝线、按角色分级的圆角、柔和分层阴影。
- **独立实现**：所有令牌以 `--kl-*` 命名，组件以 `K*` 命名，设计令牌、组件与文档代码均在仓库内独立维护；不引用外部设计体系或风格指南的名义，不使用其专有命名。
- 当前规模：`src/components/` 下 25 个组件（base 18 / layout 3 / charts 4），`playground/docs/registry.ts` 中 24 条文档数据（`KMenuItem` 合并在 Menu 文档中说明）。
- **协作约定：有问题先问用户。** 遇到需求不明确、设计取舍有分歧、可能影响既有约定或需要用户拍板的问题，先停下来向用户提问确认，不要自行假设或替用户做决定；得到答复后再继续执行，并把结论落实到代码与文档。

## 2. 硬性约束（不要违反）

1. **不引入 Tailwind、第三方 UI 组件库、图表库、代码高亮库或 lightbox 库**（如 highlight.js / Shiki / PhotoSwipe）；图表用原生 SVG 自绘，语法高亮用原生 `highlight.ts`，图片查看器为原生 `KImagePreview`。图标只允许通过官方 `@lucide/vue` 引入，全部规范图标由 `src/components/base/icons.generated.ts` 全量登记，再由 `src/components/base/icons.ts` 的 `ICONS` 统一导出并叠加语义别名。升级依赖后运行 `npm.cmd run icons:sync` 同步，不要手改生成文件。
2. **颜色只写语义令牌**：组件里不写十六进制 / rgb 字面量，不直接消费 primitive 色阶（`--kl-mist-*`、`--kl-blue-*` 等只存在于 `tokens.css`）；用 `--kl-bg-*`、`--kl-fg-*`、`--kl-line-*`、`--kl-accent`、`--kl-ok/warn/danger/done/idle` 等。
3. **主题选择器只属于 `tokens.css`**：明暗覆盖只写在 `:root[data-kl-theme='dark']`；功能组件里禁止出现 `[data-kl-theme]` / `data-kl-theme-source` 选择器。
4. **圆角只用 4 / 8 / 12 / 16 / 20 / 28**（`--kl-radius-xs/sm/md/lg/xl/panel`，基准值，经 `--kl-radius-scale` 缩放：100% 默认 / 50% 减半 / 0% 直角）；正圆与胶囊必须显式 `corner-shape: round`（见 `base.css` 的 `.kl-circle` / `.kl-pill`）。组件内不要写死圆角 px（正圆 50% 的圆点、滑块、进度环除外），否则圆角调节不会生效。
5. **中性边框 0.5px**：用 `var(--kl-hairline)`；高层表面（菜单、弹窗、输入卡）`border: 0`，描边画在 `--kl-elev-*` 阴影第一层。
6. **hover 效果放在 `@media (hover: hover)` 内**；所有 transition / animation 必须在 `@media (prefers-reduced-motion: reduce)` 下降级或立即到位。
7. **不恢复已移除的旧功能**：旧版聊天预览页及其配套组件已删除（`KCodeBlock` 作为基础组件保留）；侧栏不提供「新建会话」入口与 `create` 事件。不要重新引入。
8. **不写 `!important`**、不用 `border: 1px` 画中性分割线、不在组件内定义独立滚动条。
9. 文案使用简体中文；代码注释可中文；文件名与组件名一致（`KOtpInput.vue` → `KOtpInput`）。
10. **照片类素材必须是真实摄影作品，不能自己画**：演示中的风景照、人物、实物等照片必须使用真实照片，不得用自绘 SVG / 插画冒充（用户明确要求）；只选用自由许可作品（CC0 / CC BY / CC BY-SA），放在 `public/gallery/`，并在 `THIRD-PARTY-NOTICES.md` 记录作者、来源链接、许可与修改说明（缩放、压缩等）。当前三张演示照片：`lake-helen.jpg`（Frank Schulenburg，CC BY-SA 4.0）、`yosemite-sunset.jpg`（Rennett Stowe，CC BY 2.0）、`moke-lake-milky-way.jpg`（Paul Stewart，CC0）。
11. **快捷键提示统一用文本写法**：`KMenuItem` / `KTooltip` 的 `shortcut` 一律写 `Ctrl+C`、`Ctrl+R`、`Ctrl+K`、`Delete` 等跨平台文本，不使用 macOS 专用符号（`⌘`、`⌥`、`⇧`、`⌃`、`⌫` 等）。`command` 图标已随 Lucide 全量导入保留在 `ICONS` 中，但只作为图标库成员，不用于快捷键提示或菜单演示按钮。示例与文档中的快捷键文案同步遵守。
12. **文案只描述 KeyLife UI 自身**：源码注释、README、AGENTS、文档站文案与演示数据中不得出现任何外部设计体系、风格指南、参考来源或工具名称；也不得残留旧版聊天 / 会话产品的命名（如「会话名称」「用户气泡」「发送」）。统一使用组件库自身的术语，例如「正文」「项目」「应用」。
13. **站点 LOGO 唯一来源是 `public/logo.svg`**（1000×1000，白底黑色「K」+ 蓝色 `#0066FF` 三角）：`public/logo-128.png`（128×128）与 `public/favicon.ico`（64×64 单帧）由它渲染导出，不要手改或另画。`index.html` 引用 `/favicon.ico`（64）、`/logo-128.png`（128）与 `/logo.svg`（矢量），旧 `public/favicon.svg` 已删除；站点侧栏与 Sidebar 演示通过 `KSidebar` 的 `logo="/logo.svg"` 显示该 LOGO。升级或替换 LOGO 时重新导出这三个文件并同步本约定。**`public/logo.svg` 源文件列入 `.gitignore`，不提交、不上传**——仓库只包含转换后的 `logo-128.png` 与 `favicon.ico`；若误提交必须从 Git 历史中彻底移除。

## 3. 常用命令

Windows PowerShell 直接执行 `npm` 可能被执行策略拦截，请用 `npm.cmd`。

```powershell
npm.cmd install          # 安装依赖（esbuild 的 install-scripts 警告会让退出码为 1，确认 node_modules 已生成即可）
npm.cmd run dev          # 文档站 dev server → http://127.0.0.1:5173（支持 ?page= & ?theme= 深链）
npm.cmd run build        # vue-tsc --noEmit && vite build
npm.cmd run preview      # 预览 dist → http://127.0.0.1:4173
npm.cmd run typecheck    # 仅类型检查
npm.cmd run verify       # Playwright Core + 本机 Edge 交互验收（需先启动 dev server）
npm.cmd run icons:sync   # 重新读取 @lucide/vue，生成全量图标目录 icons.generated.ts
```

- `verify` 当前为 **145 项**检查，全部通过才算完成；截图输出到 `.preview/`（已 gitignore）。
- 验收脚本 `scripts/verify.mjs` 使用本机 Edge（可用 `KL_EDGE_PATH` 覆盖，`KL_BASE_URL` 覆盖地址），视口 1440×1000。
- 开发服务器若已停止，重新执行 `npm.cmd run dev` 即可。

## 4. 目录结构

```text
src/
├── styles/
│   ├── tokens.css          # 设计令牌唯一来源：primitive 色阶 → 语义别名 → 暗色覆盖
│   ├── base.css            # reset、焦点环、滚动条、超椭圆圆角、动效降级、工具类
│   └── markdown.css        # .kl-markdown 富文本排版
├── composables/
│   ├── useTheme.ts         # light / dark / system，localStorage key: keylife.theme
│   ├── useTextSize.ts      # 字号轴 10–22px，写 --kl-text-size（body）与 --kl-text-scale（html），key: keylife.textSize
│   ├── useRadius.ts        # 圆角调节 100% / 50% / 0%，写 --kl-radius-scale（html），key: keylife.radius
│   ├── useMediaQuery.ts
│   ├── useToast.ts         # 全局 Toast 队列（最多同时 3 条）
│   └── useElementWidth.ts  # ResizeObserver，图表响应式宽度
├── components/
│   ├── base/               # KButton KImagePreview KInput KOtpInput KPreload KQrCode KSwitch KCheckbox KTag KSegment
│   │                       # KMenu KMenuItem KModal KTooltip KToast KIcon KStateDot KCodeBlock
│   │                       # qr.ts（原生二维码编码器）、highlight.ts（原生语法高亮）、icons.ts（Lucide 导出 + 语义别名）
│   │                       # icons.generated.ts（全量图标目录，自动生成）、types.ts（KSegmentOption 等）、index.ts（barrel）
│   ├── layout/             # KAppFrame KSidebar KSidebarItem、types.ts、index.ts
│   ├── charts/             # KLineChart KBarChart KDonutChart KSparkline、chart.ts、index.ts
│   └── index.ts            # 库入口：再导出 base / layout / charts 与 composables
├── playground/
│   ├── docs/registry.ts    # 24 条组件文档数据（唯一数据源）
│   ├── docs/ComponentDoc.vue # 文档页模板：预览 / 使用方法 / API / 设计要点 / 翻页
│   ├── demos/*.vue         # 每个组件一个实时演示组件
│   ├── demos.css           # 演示区通用布局类（.demo-row / .demo-stack / .demo-grid / .demo-frame）
│   └── pages/              # OverviewPage（宣传页）、StartPage（快速开始）、TokensPage（设计令牌）
├── App.vue                 # 文档站外壳：侧栏导航 + 顶栏 + 内容区 + 调色盘（右栏）
├── index.ts                # 库入口
└── main.ts                 # 引入样式、初始化主题/字号/圆角、挂载
scripts/verify.mjs          # 交互验收
scripts/generate-icons.mjs  # 同步 @lucide/vue 全量图标目录
THIRD-PARTY-NOTICES.md      # Lucide ISC + Feather MIT 声明
```

## 5. 路由与文档站

- 路由是轻量查询参数，无 vue-router：`?page=<id>`、`?theme=light|dark|system`（`theme` 只影响本次加载，不覆盖本地存储偏好）。
- 静态页 id：`overview`（宣传首页）、`start`（快速开始）、`tokens`（设计令牌）。
- 组件页 id 即 `registry.ts` 中每条 `doc.id`：`button` `input` `otp` `qrcode` `switch` `checkbox` `tag` `segment` `menu` `modal` `tooltip` `toast` `icon` `statedot` `codeblock` `preload` `imagepreview` `appframe` `sidebar` `sidebaritem` `linechart` `barchart` `donutchart` `sparkline`。
- 无效或已移除的 id（如旧的 `chat`、`controls`、`forms`、`charts`）回退到 `overview`。
- Icon 图标页（`IconDemo.vue`）按每页 60 个分页渲染，可切换 120 / 240 个；搜索即时过滤并回到第一页，结果不足一页时隐藏分页；翻页后滚动回图标区顶部，末页禁用「下一页」并把焦点交给当前页码。点击任意图标用 `KModal` 打开详情弹窗：放大预览、预设（默认 / 强调 / 成功 / 警告 / 危险 / 紫色，全部取语义令牌）或原生取色器自定义颜色实时改色，底部「复制 SVG」按当前颜色重建一份干净的 24×24 SVG（默认色写 `currentColor`，其余写入当前主题下解析出的十六进制；剥离组件内部属性），复制成功后用 `useToast` 提示；剪贴板 API 不可用时回退到 `execCommand('copy')`。弹窗关闭（关闭按钮、遮罩或 Esc）后焦点回到触发图标。
- `App.vue` 中 `selectPage(id)` 负责校验 id 并在 `nextTick` 后把 `.pg__scroll` 滚回顶部。
- 侧栏分组由 `START_ENTRIES` + `DOC_GROUPS` 自动生成；组件分组 `collapsible: true, defaultOpen: true`。折叠状态由 `KSidebar` 内部 `collapsedGroups`（`reactive(new Set())`）维护。
- 首页组件目录、侧栏条目都来自 registry，**不要手写重复的导航列表**。
- 文档页 `ComponentDoc.vue` 需要 props：`doc`；`emit('navigate', id)` 用于面包屑、翻页。

## 6. 设计令牌与主题速查

- 表面：`--kl-bg-app`、`--kl-bg-sidebar`、`--kl-bg-surface`、`--kl-bg-raised`、`--kl-bg-sunken`、`--kl-bg-input`、`--kl-bg-card`、`--kl-bg-card-hover`、`--kl-bg-hover`、`--kl-bg-active`、`--kl-bg-hover-solid`、`--kl-bg-hover-strong`、`--kl-bg-selector`、`--kl-bg-mask`、`--kl-bg-skeleton`。
- 文字：`--kl-fg-1`（主）、`--kl-fg-2`（次）、`--kl-fg-3`（三级）、`--kl-fg-4`（说明）、`--kl-fg-inverse`、`--kl-fg-link`。placeholder 统一 `--kl-fg-2` + `opacity: 1`，并配常驻 `<label>`。
- 线条：`--kl-line-1..4`、`--kl-line-selected`。强调：`--kl-accent`（强调蓝）、`--kl-accent-weak`、`--kl-accent-soft`、`--kl-ink`（深色主色）、`--kl-ink-hover`、`--kl-ink-foreground`。
- 状态：`--kl-ok`、`--kl-ok-soft`、`--kl-warn`、`--kl-warn-text`、`--kl-danger`、`--kl-danger-wash`、`--kl-done`、`--kl-idle`。
- 二维码：`--kl-qr-fg`（深墨模块）、`--kl-qr-bg`（白色底），明暗主题取值相同，保证扫码识别率；不要用 `--kl-fg-1` 之类随主题反转的文字色渲染二维码。
- 代码高亮：`--kl-code-keyword`、`--kl-code-string`、`--kl-code-number`、`--kl-code-comment`、`--kl-code-tag`、`--kl-code-attr`、`--kl-code-property`、`--kl-code-function`、`--kl-code-type`、`--kl-code-variable`、`--kl-code-operator`、`--kl-code-punctuation`、`--kl-code-regex`、`--kl-code-meta`；只在 `tokens.css` 定义，组件按 token 类型类名 `.k-code__tok--<type>` 消费。
- 图片预览：`--kl-viewer-mask`、`--kl-viewer-fg`、`--kl-viewer-fg-muted`、`--kl-viewer-control-bg`、`--kl-viewer-control-hover`、`--kl-viewer-divider`、`--kl-viewer-focus`；明暗主题取值相同，查看器始终为深色遮罩与白色控件。
- 排版：`--kl-type-24/20/17/16/16-strong/14/14-strong/13/13-strong/12/12-strong/11/11-strong`，全部随 `--kl-text-scale` 等比缩放字号与行高（默认 1；10–22px 字号轴映射为 0.7143–1.5714，14px = 1）；正文轴 `--kl-type-body`、`--kl-type-body-tight`，随 `--kl-text-size`（默认 14px，10–22 可调）变化。字体 `--kl-font-sans` / `--kl-font-mono`（代码字体栈不得以裸 `monospace` 结尾）。组件内不要写死字号 px，用 `--kl-type-*` 或 `calc(Npx * var(--kl-text-scale))`。
- 圆角：`--kl-radius-xs/sm/md/lg/xl/panel/round` 均由 `--kl-radius-scale` 缩放（100% = 1，50% = 0.5，0% = 0 → 全部直角；`--kl-radius-round` 在 0% 时也为 0，正圆元素用固定 50% 保持圆形）。调色盘右栏在 `.inspector` 上重定义全部 `--kl-type-*` 为固定值，自身不随字号调节缩放。
- 阴影：`--kl-elev-low`（菜单/浮层）、`--kl-elev-high`（弹窗/面板）、`--kl-elev-soft`（输入卡）、`--kl-elev-toast`；使用前按需重绑 `--kl-elev-stroke-color`。
- 动效：`--kl-dur-fast` 0.1s、`--kl-dur` 0.2s、`--kl-dur-slow` 0.3s、`--kl-ease`、`--kl-ease-out`；点击弹性 `--kl-press-scale` 0.96、`--kl-check-press-scale` 0.86（复选框方框专用）、`--kl-press-dur` 0.2s、`--kl-press-ease: cubic-bezier(0.34, 1.56, 0.64, 1)`；层级 `--kl-z-menu` 70、`--kl-z-drawer` 71、`--kl-z-tooltip` 100、`--kl-z-modal` 1000、`--kl-z-toast` 1100。
- 主题切换：`useTheme()` 返回 `preference / isDark / setTheme / toggle`；`initTheme()` 在 `main.ts` 调用，`index.html` 有首屏防闪烁同步脚本（存储键 `keylife.theme`，DOM 属性 `data-kl-theme` / `data-kl-theme-source`）。
- 字号：`useTextSize()` 返回 `textSize / setSize / step / reset / canStepDown / canStepUp`；`initTextSize()` 把 `--kl-text-scale`（textSize / 14，保留 4 位小数）写到 `<html>` 的 inline style（驱动 `:root` 上的 `--kl-type-*` 重算），并把 `--kl-text-size` 写到 `body`。
- 圆角：`useRadius()` 返回 `radius / setRadius / reset`；`initRadius()` 把 `--kl-radius-scale`（0 / 0.5 / 1）写到 `<html>`。可选档位 `RADIUS_LEVELS = [100, 50, 0]`、默认 `RADIUS_DEFAULT = 100`。
- 调色盘：右上角与主题切换并排的是 **圆形纯图标按钮**（32×32、`border-radius: 50%`、`corner-shape: round`，调色盘 `palette` 图标，无文字、无 Tooltip/原生 title 悬停提示；主题切换按钮同为圆形纯图标且无提示），`aria-label="调色盘"`；右栏标题为「调色盘」（内部类名 `.inspector`），只保留三个分区：外观、内容字号（步进 + 滑杆 + 恢复默认）、圆角（KSegment 100% / 50% / 0% + 恢复默认）——不显示状态清单（「当前状态」）与说明性「提示」区块。外观是三张缩略图卡片（`role="radio"`，`aria-checked`）：浅色 / 深色 / 跟随系统；缩略图配色来自固定令牌 `--kl-appearance-thumb-light`（白）、`--kl-appearance-thumb-dark`（mist-900）、`--kl-appearance-thumb-bar`，不随当前主题反转。**「跟随系统」用 `linear-gradient(105deg, …)` 做左浅右深的斜向对半（用户要求保留斜向），并必须带 `background-origin: border-box`**——渐变默认按 padding-box 定位却在 border-box 裁剪，重复的深色尾部会从左侧半透明边框透出形成「黑边」；不要改回 90° / `to right` 的垂直分割来规避。
- 动效：页面切换在 `App.vue` 用 `<Transition name="pg-fade" mode="out-in">` 包裹页面（`opacity` 过渡 `--kl-dur`，`prefers-reduced-motion` 下 `transition: none`）；调色盘右栏展开/收起由 `KAppFrame` 的 `grid-template-columns` 320ms 过渡驱动（`rightbarMounted` 让收起动画期间保持挂载、`k-frame__rightbar-inner` 固定宽度使内容只裁剪不重排，`data-animating` 时隐藏拖拽把手）；点击弹性在 `base.css` 统一处理：`:where(button, [role='button'|'tab'|'menuitem'|'menuitemradio'|'switch'|'checkbox'|'radio']):not(:disabled):active` 应用 `transform: scale(var(--kl-press-scale))`，基础 `transition` 为 `transform var(--kl-press-dur) var(--kl-press-ease)`，已有自己 `transition` 的组件（KButton、KSegment、KSwitch、KOtpInput、KImagePreview 工具/翻页/重试按钮）必须把 `transform` 加进过渡列表；reduced-motion 下 `transform: none`。新增可点击组件时沿用该全局规则即可获得按压弹性。新增页面/面板动效时同样必须支持 reduced-motion。
- `KCheckbox` 不走整行标签的全局按压缩放：`base.css` 的弹性和基础过渡选择器不再包含 `label.k-check`。它单独作用于 `.k-check__box`——按下时 `.k-check:not(.is-disabled):active .k-check__box` 缩放到 `--kl-check-press-scale`（0.86），`@change` 触发 `pop()` 给方框加 `is-popping` 播放 `k-check-pop`（`0.8 → 1`，`--kl-dur-slow` + `--kl-press-ease` 过冲回弹），整行文字不缩放、不左右移动；切换后约 360ms 移除类名，卸载时清理 rAF 与定时器；reduced-motion 下无过渡、无缩放、无动画。不要把 `label.k-check` 再加回全局规则。

## 7. 组件约定

- 一律 `<script setup lang="ts">` + `<style scoped>`；类名 `k-block__element` / `k-block--modifier`。
- 双向绑定用 `defineModel<T>()`；事件用 `defineEmits`（如 `complete`、`select`、`close`、`update:modelValue`）；需要暴露方法时用 `defineExpose`（如 `KInput.focus`、`KOtpInput.focus/clear`）。
- 可访问性：`:focus-visible` 2px 强调蓝焦点环（裁切容器用 `outline-offset: -2px`）；浮层（Menu / Modal）支持 Esc 关闭、焦点管理、关闭后焦点回触发元素；状态用原生属性（`aria-expanded`、`aria-checked`、`aria-selected`、`aria-invalid`、`aria-current`）。
- 触屏：不依赖 hover，操作入口常驻或可通过菜单访问；`@media (pointer: coarse)` 下输入控件字号 ≥ 16px（`base.css` 已处理）。
- 已有能力摘要：
  - `KAppFrame`：三栏网格；`v-model:sidebar-collapsed`、`v-model:rightbar-open`；侧栏 264–420（默认 280），rail 56px，`< 1024px` 自动收起，`< 768px` 抽屉；右栏最小 300、中栏保护 400；侧栏收起与右栏展开/收起均有 320ms 列宽过渡（`data-animating`），右栏收起动画结束后才卸载（`rightbarMounted`），内容由 `k-frame__rightbar-inner` 定宽裁剪；拖拽列宽时禁用过渡；插槽 `sidebar`（作用域 `rail / collapsed / toggle`）、默认（作用域 `toggleSidebar`）、`rightbar`。
  - `KSidebar`：`groups: SidebarGroup[]`（`{ label, entries, collapsible?, defaultOpen? }`）、`activeId`、`rail`、`brand`、`logo`、`settingsLabel`；事件 `select / settings / toggle`。**没有 `create` 事件**。`logo` 为品牌图标地址（默认空），传值时品牌行渲染 `<img>`（26px 方形，`--kl-hairline` 细边，白底 LOGO 在明暗主题下都保持原样），留空时回退到内置几何标记 `.k-sidebar__logo-mark`；rail 形态下品牌行整体隐藏。
  - `KSegment`：`options: KSegmentOption[]`、`size`（`md | sm`）、`ariaLabel`、`v-model`；选中指示由绝对定位的 `.k-segment__thumb` 承担，`ResizeObserver` 测量当前选中项的 `offsetLeft / offsetWidth` 写入 `transform: translateX(...)` 与 `width`，切换时左右滑动（`--kl-dur`，reduced-motion 下无过渡）；按下时沿用全局点击弹性。
  - `KOtpInput`：`length` 默认 6（1–12）、`masked`、`showToggle`、`disabled`、`invalid`、`ariaLabel`；事件 `complete`；内部单个隐藏 input（`inputmode="numeric"`、`autocomplete="one-time-code"`），支持粘贴、圆点隐藏、眼睛切换、按位截断。
  - `KQrCode`：`value`、`size`（默认 160）、`level`（`L/M/Q/H`，默认 `M`）、`margin`（静区模块数，默认 4）、`label`；暴露 `svgString()` 与 `download(filename)`。编码器在 `base/qr.ts`：`encodeQr(text, level)` 返回 `{ size, version, mask, dataCodewords, totalCodewords, modules }`，另有 `getQrByteCapacity(version, level)`、`getQrMaxByteCapacity(level)`、`QR_MAX_VERSION = 10`；超出容量时 `KQrCode` 显示错误占位而不渲染坏码。修改编码器后务必用独立解码器回归（每个版本 / 纠错等级都要能解出原文）。
  - `KCodeBlock`：`code`、`language`（默认 `'auto'`，支持 `vue / ts / js / html / css / json / bash / powershell / python / sql / yaml / markdown / text` 及别名 `shell / pwsh / md` 等）、`filename`、`showLineNumbers`。高亮引擎在 `base/highlight.ts`：`highlightCode(code, language)` 返回每行 `CodeToken[]`（`{ type, text }`），`detectLanguage(code)`、`resolveLanguage(language, code)`、`getLanguageLabel(language)`、`normalizeLanguage(language)`、`CODE_LANGUAGES`、`AUTO_LANGUAGE`；`KCodeBlock` 根元素带 `data-language` 与 `data-language-detected`。新增语言时同时补 `CODE_LANGUAGES`、检测规则与 `TOKENIZERS`。
  - `KPreload`：`variant`（`skeleton | spinner | bar`，默认 `skeleton`）、`loading`（默认 `true`，为 false 时渲染默认插槽）、`label`（默认 `'正在加载'`，同时作为无障碍名称与可见文案）、`rows`（1–10，默认 3）、`avatar`、`size`（旋转指示尺寸，默认 20）、`progress`（0–100 或 `null` 不确定进度）、`overlay`。结构：外层 `.k-preload__content`（`display: contents`）或 `.k-preload-host`（`position: relative`），指示器 `.k-preload.k-preload--<variant>`，骨架行 `.k-preload__line`、头像 `.k-preload__avatar`、旋转 `.k-preload__spinner`、进度条 `.k-preload__bar`（内层 `role="progressbar"`）。插槽 `default` 为加载完成后的内容；overlay 模式下始终保留在遮罩下方。
  - `KImagePreview`：`src`、`alt`、`caption`、`images`（`PreviewImage[]`，类型在 `base/types.ts`）、`initialIndex`、`preview`（默认 `true`）、`v-model:open`；事件 `update:open`、`change`（index）；暴露 `open(index?)` 与 `close()`。缩略图 `.k-image-preview`（button，`preview=false` 时为 span），查看器 `.k-image-preview__viewer`（Teleport 到 body）→ `__mask` / `__dialog` / `__stage` / `__img` / `__nav` / `__tool` / `__zoom` / `__caption` / `__error`；缩放 50%–400%、旋转 90°、放大后拖拽平移；Esc / ←→ / +/- / 0 快捷键与 Tab 焦点陷阱，打开锁定 body 滚动、关闭还原焦点。加载中复用 `KPreload` 旋转指示（`__loading` 内用 `:deep()` 改为查看器配色）。演示图（`public/gallery/`）全部为真实风景照片：`lake-helen.jpg`、`yosemite-sunset.jpg`、`moke-lake-milky-way.jpg`，不得替换为自绘插画。
  - 图表：`KLineChart`（`data: ChartPoint[]`、`height`、`tone`、`showArea`、`showDots`、`label`、`valueFormatter`）、`KBarChart`、`KDonutChart`（`size`、`thickness`、`centerLabel`）、`KSparkline`（`data: number[]`、`height`、`tone`、`filled`、`label`）；色调 `ChartTone = 'accent' | 'ok' | 'warn' | 'danger' | 'done' | 'neutral'`。
- 类型不要从 `<script setup>` 里 `export interface`；公共类型放到同目录 `types.ts` 或 `chart.ts`，再从 `index.ts` 导出（见 `KSegmentOption`、`SidebarGroup`）。

## 8. 新增 / 修改组件的流程

1. 在 `src/components/{base|layout|charts}/` 新建 `KXxx.vue`，只消费语义令牌，补齐焦点 / 禁用 / reduced-motion 状态。
2. 在同目录 `index.ts` 导出；`src/index.ts` 已 `export *`，一般无需改动。
3. 图标统一用 `<KIcon name="..." />`：上游图标已全量登记在 `ICONS`，直接写 Lucide 官方 kebab-case 名称（如 `'chart-bar'`、`'arrow-right'`）即可；需要项目内语义别名时在 `components/base/icons.ts` 的 `ICONS` 中追加（别名不得与上游图标重名，除非有意覆盖）。
4. 在 `src/playground/demos/` 新建 `XxxDemo.vue`，演示核心状态与交互（交互目标带可访问名称，方便验收脚本定位）。
5. 在 `src/playground/docs/registry.ts` 追加一条 `ComponentDoc`：`id`、`name`（如 `Button 按钮`）、`title`、`subtitle`、`group`、`icon`、`description`、`demo`、`usage`（可复制的完整 Vue 代码）、`props`、`events`、`slots`、`notes`。侧栏、首页目录、翻页会自动生效。
   - 命名：`title` 为 PascalCase 组件名；`subtitle` 为简短中文名（2–5 字，如「按钮」「分段选择器」「文字提示」「消息提示」「迷你趋势图」）；`name` 为 `Title 中文名`。避免使用「工具提示」「轻提示」「侧栏行」这类生硬或缩写式叫法。
   - `notes`（设计要点）统一写成 3–5 条短句，每条聚焦一个维度，按「外观与结构 → 交互与反馈 → 可访问性 → 边界与降级」的顺序排列；使用用户能理解的中文描述，不写内部类名、CSS 属性名或 `--kl-*` 令牌名（API 与令牌见文档其他章节）；单条不超过约 50 字，不重复 `description` 的原文。
6. 若组件总数变化，更新 `OverviewPage.vue` 的 `stats`（当前「24 组件文档」）。
7. 同步更新 `README.md` 的页面表 / 目录结构 / 验收说明。
8. 在 `scripts/verify.mjs` 为重要交互补检查；运行 `npm.cmd run build` 与 `npm.cmd run verify`，确保全绿。

> 在 `.vue` 的 `<script setup>` 字符串字面量里写示例代码时，**不要出现裸 `</script>`**，否则 SFC 会被提前截断；写成 `<\/script>`（见 `StartPage.vue`）。`registry.ts` 是纯 TS 文件，不受此限制。

## 9. 验收清单（提交前）

- [ ] `npm.cmd run build` 通过（`vue-tsc` 无错误、Vite 构建成功）。
- [ ] dev server 运行中，`npm.cmd run verify` 全部通过（当前 145 项）。
- [ ] 浅色与深色主题下都检查过新界面（可加 `?theme=dark` 或点顶栏调色盘按钮切换）。
- [ ] 无硬编码颜色、无组件内主题选择器、无 `!important`、无 1px 中性边框。
- [ ] hover / active / selected / focus-visible / disabled / expanded 可区分；键盘可达；Esc 与焦点还原正常。
- [ ] `prefers-reduced-motion` 下无动画；窄屏（900px rail、700px 抽屉）未破坏布局。
- [ ] 更新了 registry / demo / README / verify 中受影响的部分。

## 10. 许可与致谢

- 图标来自 [Lucide](https://lucide.dev)（ISC License），部分图标源自 Feather（MIT License）；完整声明见 `THIRD-PARTY-NOTICES.md`，分发时请随附。
- 演示风景照片来自 Wikimedia Commons：`lake-helen.jpg`（Frank Schulenburg，CC BY-SA 4.0）、`yosemite-sunset.jpg`（Rennett Stowe，CC BY 2.0）、`moke-lake-milky-way.jpg`（Paul Stewart，CC0）；作者、来源与许可详见 `THIRD-PARTY-NOTICES.md`。
- 设计与实现均为 KeyLife UI 独立完成，不依赖、不隶属任何外部设计体系。
- 本项目以 **Apache License 2.0** 发布（[LICENSE](./LICENSE)，Copyright 2026 yinuoya）；项目介绍见 [RANDME.md](./RANDME.md)。第三方图标与照片仍遵循各自许可。
- GitHub 仓库与 npm 发布：https://github.com/1069137617/keylife-ui（完整项目源码：组件库 + 预览宣传站；`public/logo.svg` 源文件不入库）、npm 包 `keylife-ui@0.1.0`。库构建用 `npm.cmd run build:lib`（`vite.lib.config.ts` + `tsconfig.lib.json`，入口 `src/library.ts`）；发布仓库目录为 `D:\code\keylife-ui`，不要提交 `public/logo.svg`、`dist/`、`node_modules/`、`.preview/`、`.dsh-meow/` 等已被 `.gitignore` 忽略的内容。
