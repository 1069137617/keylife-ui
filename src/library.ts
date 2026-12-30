/**
 * KeyLife UI 组件库发布入口
 * 引入全局样式（令牌 / 基础样式 / 富文本排版）后导出全部组件与 composables。
 * 使用方只需 `import 'keylife-ui/style.css'` 即可获得完整样式。
 */
import './styles/tokens.css'
import './styles/base.css'
import './styles/markdown.css'

export * from './index'
