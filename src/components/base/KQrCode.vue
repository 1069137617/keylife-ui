<script setup lang="ts">
import { computed, useTemplateRef } from 'vue'
import { encodeQr, type QrCode, type QrErrorLevel } from './qr'

const props = withDefaults(
  defineProps<{
    /** 要编码的内容：网址、文本、Wi-Fi 配置串等任意 UTF-8 文本 */
    value: string
    /** 渲染尺寸（像素，正方形） */
    size?: number
    /** 纠错等级：L 约 7%、M 约 15%、Q 约 25%、H 约 30% 可恢复 */
    level?: QrErrorLevel
    /** 静区宽度（模块数），标准建议 4 */
    margin?: number
    /** 无障碍名称 */
    label?: string
  }>(),
  {
    size: 160,
    level: 'M',
    margin: 4,
    label: '二维码',
  },
)

interface QrResult {
  code: QrCode | null
  error: string
}

const svgEl = useTemplateRef<SVGSVGElement>('svg')

const result = computed<QrResult>(() => {
  try {
    return { code: encodeQr(props.value, props.level), error: '' }
  } catch (error) {
    return { code: null, error: error instanceof Error ? error.message : '无法生成二维码' }
  }
})

/** 含静区的总模块数 */
const viewSize = computed(() => (result.value.code ? result.value.code.size + props.margin * 2 : 0))

/** 合并同一行的连续深色模块，生成紧凑路径 */
const pathData = computed(() => {
  const code = result.value.code
  if (!code) return ''
  let d = ''
  for (let y = 0; y < code.size; y++) {
    let x = 0
    while (x < code.size) {
      if (!code.modules[y][x]) {
        x++
        continue
      }
      let run = 1
      while (x + run < code.size && code.modules[y][x + run]) run++
      d += `M${x + props.margin} ${y + props.margin}h${run}v1h-${run}z`
      x += run
    }
  }
  return d
})

/** 生成可独立使用的 SVG 字符串（内联当前主题下的实际颜色） */
function svgString(): string {
  const el = svgEl.value
  if (!el) return ''
  const clone = el.cloneNode(true) as SVGSVGElement
  const fg = el.querySelector<SVGElement>('.k-qr__fg')
  const bg = el.querySelector<SVGElement>('.k-qr__bg')
  if (fg) clone.querySelector('.k-qr__fg')?.setAttribute('fill', getComputedStyle(fg).fill)
  if (bg) clone.querySelector('.k-qr__bg')?.setAttribute('fill', getComputedStyle(bg).fill)
  clone.setAttribute('width', String(props.size))
  clone.setAttribute('height', String(props.size))
  clone.removeAttribute('class')
  clone.removeAttribute('aria-hidden')
  clone.setAttribute('role', 'img')
  clone.setAttribute('aria-label', props.label)
  return new XMLSerializer().serializeToString(clone)
}

/** 导出为 SVG 文件 */
function download(filename = 'qrcode.svg'): void {
  const markup = svgString()
  if (!markup) return
  const blob = new Blob([markup], { type: 'image/svg+xml;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

defineExpose({ svgString, download })
</script>

<template>
  <div
    class="k-qr"
    :class="{ 'is-invalid': !result.code }"
    :style="{ width: `${size}px`, height: `${size}px` }"
    role="img"
    :aria-label="result.code ? label : `${label}：${result.error}`"
  >
    <svg
      v-if="result.code"
      ref="svg"
      class="k-qr__svg"
      xmlns="http://www.w3.org/2000/svg"
      :viewBox="`0 0 ${viewSize} ${viewSize}`"
      shape-rendering="crispEdges"
      aria-hidden="true"
    >
      <rect class="k-qr__bg" :width="viewSize" :height="viewSize" />
      <path class="k-qr__fg" :d="pathData" />
    </svg>
    <div v-else class="k-qr__error">
      <span class="k-qr__error-title">无法生成二维码</span>
      <span class="k-qr__error-text">{{ result.error }}</span>
    </div>
  </div>
</template>

<style scoped>
.k-qr {
  position: relative;
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  border-radius: var(--kl-radius-md);
  /* 二维码始终保持深码浅底，不随主题反转，保证扫码识别率 */
  background: var(--kl-qr-bg);
  box-shadow: inset 0 0 0 var(--kl-hairline) var(--kl-line-2);
}

.k-qr__svg {
  display: block;
  width: 100%;
  height: 100%;
}

.k-qr__bg {
  fill: var(--kl-qr-bg);
}

.k-qr__fg {
  fill: var(--kl-qr-fg);
}

.k-qr__error {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 12px;
  text-align: center;
}

.k-qr__error-title {
  font: var(--kl-type-13-strong);
  color: var(--kl-danger);
}

.k-qr__error-text {
  font: var(--kl-type-11);
  color: var(--kl-fg-3);
  word-break: break-word;
}
</style>
