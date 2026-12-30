# KeyLife UI

面向内容与工具场景的 Vue 3 组件库：克制的主色、只表达状态的强调色、0.5px 发丝线、按角色分级的圆角与柔和分层阴影。

- **25 个组件**：基础 18（Button、Input、OtpInput、QrCode、Switch、Checkbox、Tag、Segment、Menu、Modal、Tooltip、Toast、Icon、StateDot、CodeBlock、Preload、ImagePreview 等）、布局 3（AppFrame、Sidebar、SidebarItem）、图表 4（LineChart、BarChart、DonutChart、Sparkline，全部原生 SVG）。
- **零第三方 UI 依赖**：图表、代码高亮、二维码编码、图片查看器均为仓库内原生实现；图标仅通过官方 `@lucide/vue` 引入。
- **主题与可访问性**：浅色 / 深色 / 跟随系统，字号与圆角可调，焦点环常驻，浮层支持 Esc 关闭与焦点还原，动效在 `prefers-reduced-motion` 下降级。
- **独立实现**：全部设计令牌以 `--kl-*` 命名，组件以 `K*` 命名。

> 本仓库只包含组件库源码；预览宣传站不在此仓库内。项目介绍见 [RANDME.md](./RANDME.md)。

## 安装

```bash
npm install keylife-ui vue @lucide/vue
```

## 使用

在入口引入一次样式：

```ts
import 'keylife-ui/style.css'
```

按需引入组件：

```vue
<script setup lang="ts">
import { KButton, KIcon, useToast } from 'keylife-ui'
</script>

<template>
  <KButton variant="primary">
    <KIcon name="spark" :size="16" />
    开始使用
  </KButton>
</template>
```

主题、字号与圆角由 composables 控制：

```ts
import { initTheme, initTextSize, initRadius } from 'keylife-ui'

initTheme()      // 读取 keylife.theme，写 data-kl-theme
initTextSize()   // 读取 keylife.textSize，写 --kl-text-scale / --kl-text-size
initRadius()     // 读取 keylife.radius，写 --kl-radius-scale
```

## 包内容

| 路径 | 说明 |
| --- | --- |
| `dist/index.js` | ESM 组件库产物（`vue`、`@lucide/vue` 为外部依赖，不打入包内） |
| `dist/style.css` | 全部样式：令牌、基础样式、组件样式、富文本排版 |
| `dist/**/*.d.ts` | TypeScript 类型声明 |

## 开发

```bash
npm install
npm run build:lib   # 构建组件库产物到 dist/
npm run icons:sync  # 升级 @lucide/vue 后重新生成图标目录
```

## 许可

本项目以 **Apache License 2.0** 发布，全文见 [LICENSE](./LICENSE)，版权人 `Copyright 2026 yinuoya`。

第三方图标与照片遵循各自许可，详见 [THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md)。
