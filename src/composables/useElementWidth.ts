import { onBeforeUnmount, onMounted, ref, type Ref } from 'vue'

/** 观察元素内容宽度（用于响应式 SVG 图表），组件卸载时自动断开。 */
export function useElementWidth(target: Ref<HTMLElement | null>, fallback = 640) {
  const width = ref(fallback)
  let observer: ResizeObserver | null = null

  onMounted(() => {
    if (!target.value || typeof ResizeObserver === 'undefined') return
    observer = new ResizeObserver((entries) => {
      const next = entries[0]?.contentRect.width
      if (typeof next === 'number') width.value = Math.max(220, Math.round(next))
    })
    observer.observe(target.value)
  })

  onBeforeUnmount(() => observer?.disconnect())

  return width
}
