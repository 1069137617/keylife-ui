import { computed, readonly, ref } from 'vue'

const STORAGE_KEY = 'keylife.textSize'
export const TEXT_SIZE_MIN = 10
export const TEXT_SIZE_MAX = 22
export const TEXT_SIZE_DEFAULT = 14

const textSize = ref(TEXT_SIZE_DEFAULT)
let initialized = false

function clampSize(px: number) {
  return Math.min(TEXT_SIZE_MAX, Math.max(TEXT_SIZE_MIN, Math.round(px)))
}

function paint() {
  // 缩放系数供全部 --kl-type-* 令牌使用（<html> 上才能驱动 :root 的令牌重算）
  document.documentElement.style.setProperty(
    '--kl-text-scale',
    (textSize.value / TEXT_SIZE_DEFAULT).toFixed(4),
  )
  document.body.style.setProperty('--kl-text-size', `${textSize.value}px`)
}

export function initTextSize() {
  if (initialized || typeof window === 'undefined') return
  initialized = true
  try {
    const stored = Number(localStorage.getItem(STORAGE_KEY))
    if (Number.isInteger(stored) && stored >= TEXT_SIZE_MIN && stored <= TEXT_SIZE_MAX) {
      textSize.value = stored
    }
  } catch {
    /* 使用默认值 */
  }
  paint()
}

export function useTextSize() {
  function setSize(px: number) {
    const next = clampSize(px)
    textSize.value = next
    try {
      localStorage.setItem(STORAGE_KEY, String(next))
    } catch {
      /* 忽略 */
    }
    if (typeof document !== 'undefined') paint()
  }

  function step(delta: number) {
    setSize(textSize.value + delta)
  }

  function reset() {
    setSize(TEXT_SIZE_DEFAULT)
  }

  const canStepDown = computed(() => textSize.value > TEXT_SIZE_MIN)
  const canStepUp = computed(() => textSize.value < TEXT_SIZE_MAX)

  return {
    textSize: readonly(textSize),
    setSize,
    step,
    reset,
    canStepDown,
    canStepUp,
  }
}
