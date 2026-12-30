/**
 * 同步上游图标目录
 * 读取已安装的 @lucide/vue 的规范图标清单（dist/esm/icons/index.mjs），
 * 生成 src/components/base/icons.generated.ts —— 每个图标以 kebab-case 原名导出。
 * 不包含 alias / Icon 后缀 / Lucide 前缀等重复导出。
 *
 * 用法：node scripts/generate-icons.mjs（或 npm.cmd run icons:sync）
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const pkgRoot = path.join(root, 'node_modules', '@lucide', 'vue')
const pkg = JSON.parse(fs.readFileSync(path.join(pkgRoot, 'package.json'), 'utf8'))
const indexPath = path.join(pkgRoot, 'dist', 'esm', 'icons', 'index.mjs')
const indexSource = fs.readFileSync(indexPath, 'utf8')

const pairs = [...indexSource.matchAll(/export \{ default as ([A-Za-z0-9]+) \} from '\.\/([a-z0-9-]+)\.mjs';/g)].map(
  (match) => ({ pascal: match[1], kebab: match[2] }),
)

if (pairs.length === 0) {
  throw new Error('未能在 @lucide/vue 中解析到任何图标，请检查上游目录结构是否变化')
}

const kebabSeen = new Set()
for (const { pascal, kebab } of pairs) {
  if (kebabSeen.has(kebab)) throw new Error(`图标名重复：${kebab}`)
  kebabSeen.add(kebab)
}

pairs.sort((a, b) => a.kebab.localeCompare(b.kebab, 'en'))

const lines = []
lines.push('/**')
lines.push(` * 本文件由 scripts/generate-icons.mjs 根据 @lucide/vue ${pkg.version} 自动生成，请勿手动编辑。`)
lines.push(' * 升级 @lucide/vue 后运行 npm.cmd run icons:sync 重新生成。')
lines.push(` * 共 ${pairs.length} 个上游规范图标，键名为 Lucide 官方 kebab-case 图标名。`)
lines.push(' */')
lines.push("import type { LucideIcon } from '@lucide/vue'")
lines.push('import {')
const imported = pairs.map(({ pascal }) => pascal)
for (let i = 0; i < imported.length; i += 8) {
  lines.push(`  ${imported.slice(i, i + 8).join(', ')},`)
}
lines.push("} from '@lucide/vue'")
lines.push('')
lines.push('export const LUCIDE_ICONS = {')
for (const { pascal, kebab } of pairs) {
  const key = /^[a-z][a-z0-9-]*$/.test(kebab) ? kebab : JSON.stringify(kebab)
  lines.push(`  '${key}': ${pascal},`)
}
lines.push('} as const satisfies Record<string, LucideIcon>')
lines.push('')
lines.push('export type LucideIconName = keyof typeof LUCIDE_ICONS')
lines.push('')

const target = path.join(root, 'src', 'components', 'base', 'icons.generated.ts')
fs.writeFileSync(target, lines.join('\n'), 'utf8')
console.log(`已生成 ${path.relative(root, target)}：@lucide/vue ${pkg.version}，${pairs.length} 个规范图标`)
