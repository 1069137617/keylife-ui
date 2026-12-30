import { readonly, ref } from 'vue'

const STORAGE_KEY = 'keylife.radius'

/** 圆角调节档位（百分比）：100% 默认，50% 减半，0% 全部为直角 */
export const RADIUS_LEVELS = [100, 50, 0] as const
export type RadiusPercent = (typeof RADIUS_LEVELS)[number]
export const RADIUS_DEFAULT: RadiusPercent = 100

const radius = ref<RadiusPercent>(RADIUS_DEFAULT)
let initialized = false

function paint() {
  // 写到 <html>，驱动 :root 上的 --kl-radius-* 令牌重算
  document.documentElement.style.setProperty('--kl-radius-scale', String(radius.value / 100))
}

export function initRadius() {
  if (initialized || typeof window === 'undefined') return
  initialized = true
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const stored = Number(raw)
    // 注意：localStorage 无值时 Number(null) === 0，会误判为 0% 档位，必须先判空
    if (raw !== null && (RADIUS_LEVELS as readonly number[]).includes(stored)) {
      radius.value = stored as RadiusPercent
    }
  } catch {
    /* 使用默认值 */
  }
  paint()
}

export function useRadius() {
  function setRadius(percent: number) {
    const next = (RADIUS_LEVELS as readonly number[]).includes(percent)
      ? (percent as RadiusPercent)
      : RADIUS_DEFAULT
    radius.value = next
    try {
      localStorage.setItem(STORAGE_KEY, String(next))
    } catch {
      /* 忽略 */
    }
    if (typeof document !== 'undefined') paint()
  }

  function reset() {
    setRadius(RADIUS_DEFAULT)
  }

  return {
    radius: readonly(radius),
    setRadius,
    reset,
  }
}
