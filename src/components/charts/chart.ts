/**
 * KeyLife UI 图表公共类型与工具
 * 图表全部用原生 SVG 自绘，不依赖第三方图表库；颜色一律引用语义令牌。
 */

export type ChartTone = 'accent' | 'ok' | 'warn' | 'danger' | 'done' | 'neutral'

export interface ChartPoint {
  label: string
  value: number
  tone?: ChartTone
}

export const TONE_COLOR: Record<ChartTone, string> = {
  accent: 'var(--kl-accent)',
  ok: 'var(--kl-ok)',
  warn: 'var(--kl-warn)',
  danger: 'var(--kl-danger)',
  done: 'var(--kl-done)',
  neutral: 'var(--kl-fg-3)',
}

export const CHART_PADDING = { top: 16, right: 16, bottom: 28, left: 44 }

/** 计算一个“好看”的坐标轴上界与刻度值。 */
export function niceScale(rawMax: number, tickCount = 4): { max: number; ticks: number[] } {
  if (!Number.isFinite(rawMax) || rawMax <= 0) {
    return { max: tickCount, ticks: Array.from({ length: tickCount + 1 }, (_, i) => i) }
  }
  const rough = rawMax / tickCount
  const power = 10 ** Math.floor(Math.log10(rough))
  const step = [1, 2, 2.5, 5, 10].map((m) => m * power).find((v) => v >= rough) ?? 10 * power
  const max = step * tickCount
  const ticks = Array.from({ length: tickCount + 1 }, (_, i) => Number((step * i).toFixed(6)))
  return { max, ticks }
}

export function formatNumber(value: number): string {
  if (Math.abs(value) >= 10000) {
    const wan = value / 10000
    return `${Number.isInteger(wan) ? wan : wan.toFixed(1)}万`
  }
  return value.toLocaleString('zh-CN')
}

/** 取不超过 maxLabels 个的均匀下标，首尾必含。 */
export function pickLabelIndexes(count: number, maxLabels: number): number[] {
  if (count <= 0) return []
  if (count <= maxLabels) return Array.from({ length: count }, (_, i) => i)
  const result = new Set<number>([0, count - 1])
  const step = (count - 1) / (maxLabels - 1)
  for (let i = 1; i < maxLabels - 1; i += 1) result.add(Math.round(step * i))
  return [...result].sort((a, b) => a - b)
}

/** 经过点列的折线路径（横向切线的三次贝塞尔，足够平滑且不会过冲）。 */
export function linePath(points: { x: number; y: number }[]): string {
  if (!points.length) return ''
  if (points.length === 1) return `M ${points[0]!.x} ${points[0]!.y}`
  let d = `M ${points[0]!.x} ${points[0]!.y}`
  for (let i = 1; i < points.length; i += 1) {
    const prev = points[i - 1]!
    const cur = points[i]!
    const midX = (prev.x + cur.x) / 2
    d += ` C ${midX} ${prev.y}, ${midX} ${cur.y}, ${cur.x} ${cur.y}`
  }
  return d
}
