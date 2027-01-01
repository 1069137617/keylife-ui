import { onBeforeUnmount, ref, watch, type Ref } from 'vue'

/** 观察元素内容宽度（用于响应式 SVG 图表），组件卸载时自动断开。 */
export function useElementWidth(target: Ref<HTMLElement | null>, fallback = 640) {
  const width = ref(fallback)
  let observer: ResizeObserver | null = null

  function observe(el: HTMLElement | null) {
    observer?.disconnect()
    observer = null
    if (!el || typeof ResizeObserver === 'undefined') return
    observer = new ResizeObserver((entries) => {
      const next = entries[0]?.contentRect.width
      if (typeof next === 'number') width.value = Math.max(220, Math.round(next))
    })
    observer.observe(el)
  }

  /* 用 watch 而不是 onMounted：目标元素晚于组件挂载出现（v-if 等）时，挂载那一刻还是 null，
     只挂一次 observer 就再也接不上了 */
  watch(target, observe, { immediate: true, flush: 'post' })

  onBeforeUnmount(() => observer?.disconnect())

  return width
}
