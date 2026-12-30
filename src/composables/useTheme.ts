import { computed, readonly, ref } from 'vue'

export type ThemePreference = 'light' | 'dark' | 'system'

const STORAGE_KEY = 'keylife.theme'

const preference = ref<ThemePreference>('system')
const systemDark = ref(false)
let mediaQuery: MediaQueryList | null = null
let initialized = false

function isPreference(value: unknown): value is ThemePreference {
  return value === 'light' || value === 'dark' || value === 'system'
}

function readPreference(): ThemePreference {
  try {
    const value = localStorage.getItem(STORAGE_KEY)
    return isPreference(value) ? value : 'system'
  } catch {
    return 'system'
  }
}

function persist(value: ThemePreference) {
  try {
    localStorage.setItem(STORAGE_KEY, value)
  } catch {
    /* 存储不可用时仅保留内存偏好 */
  }
}

function paint(root: HTMLElement) {
  const dark = preference.value === 'dark' || (preference.value === 'system' && systemDark.value)
  root.dataset.klTheme = dark ? 'dark' : 'light'
  root.dataset.klThemeSource = preference.value
  root.style.colorScheme = dark ? 'dark' : 'light'
}

export function initTheme() {
  if (initialized || typeof window === 'undefined') return
  initialized = true
  const query = new URLSearchParams(window.location.search).get('theme')
  preference.value = isPreference(query) ? query : readPreference()
  mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
  systemDark.value = mediaQuery.matches
  mediaQuery.addEventListener('change', (event) => {
    systemDark.value = event.matches
    paint(document.documentElement)
  })
  paint(document.documentElement)
}

export function useTheme() {
  const isDark = computed(
    () => preference.value === 'dark' || (preference.value === 'system' && systemDark.value),
  )

  function setTheme(next: ThemePreference) {
    preference.value = next
    persist(next)
    if (typeof document !== 'undefined') paint(document.documentElement)
  }

  function toggle() {
    setTheme(isDark.value ? 'light' : 'dark')
  }

  return {
    preference: readonly(preference),
    isDark,
    setTheme,
    toggle,
  }
}