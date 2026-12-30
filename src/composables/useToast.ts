import { readonly, ref } from 'vue'

export interface ToastOptions {
  message: string
  actionLabel?: string
  onAction?: () => void
  duration?: number
}

export interface ToastItem extends ToastOptions {
  id: number
}

const toasts = ref<ToastItem[]>([])
let seq = 0

export function useToast() {
  function dismiss(id: number) {
    toasts.value = toasts.value.filter((item) => item.id !== id)
  }

  function show(options: ToastOptions | string) {
    const normalized: ToastOptions = typeof options === 'string' ? { message: options } : options
    const id = ++seq
    toasts.value = [...toasts.value.slice(-2), { ...normalized, id }]
    const duration = normalized.duration ?? 3000
    window.setTimeout(() => dismiss(id), duration + 1000)
    return id
  }

  return { toasts: readonly(toasts), show, dismiss }
}
