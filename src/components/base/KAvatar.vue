<!--
src/components/base/KAvatar.vue
组件：头像（KAvatar）
职责：
- 图片头像（src），图片缺失或加载失败时回退到 name 的缩写，再没有就显示默认图标
- size 为直径（px）；正圆用固定 50% 圆角，不随 --kl-radius-scale 变形
-->
<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import KIcon from './KIcon.vue'

const props = withDefaults(
  defineProps<{
    /** 图片地址 */
    src?: string
    /** 图片替代文本；同时作为无障碍名称，缺省用 name */
    alt?: string
    /** 名称：无图片时取缩写（两个英文单词取首字母，否则取前两个字符） */
    name?: string
    /** 直径（像素） */
    size?: number
  }>(),
  {
    src: '',
    alt: '',
    name: '',
    size: 32,
  },
)

const failed = ref(false)

watch(
  () => props.src,
  () => {
    failed.value = false
  },
)

const showImage = computed(() => Boolean(props.src) && !failed.value)

const initials = computed(() => {
  const name = props.name.trim()
  if (!name) return ''
  const words = name.split(/\s+/)
  if (words.length > 1) return (words[0]![0]! + words[1]![0]!).toUpperCase()
  return name.slice(0, 2).toUpperCase()
})

const label = computed(() => props.alt || props.name || '')
const iconSize = computed(() => Math.max(12, Math.round(props.size * 0.5)))
</script>

<template>
  <span
    class="k-avatar"
    :style="{ '--k-avatar-size': `${props.size}px` }"
    role="img"
    :aria-label="label || '头像'"
  >
    <img
      v-if="showImage"
      class="k-avatar__img"
      :src="props.src"
      :alt="props.alt"
      draggable="false"
      @error="failed = true"
    />
    <span v-else-if="initials" class="k-avatar__initials" aria-hidden="true">{{ initials }}</span>
    <KIcon v-else name="user" :size="iconSize" class="k-avatar__icon" />
  </span>
</template>

<style scoped>
.k-avatar {
  position: relative;
  display: inline-grid;
  place-items: center;
  flex: none;
  width: var(--k-avatar-size);
  height: var(--k-avatar-size);
  overflow: hidden;
  border-radius: 50%;
  corner-shape: round;
  background: var(--kl-accent-weak);
  color: var(--kl-fg-link);
  user-select: none;
}

/* 图片和浅色底在白色页面上容易糊成一片，加一圈发丝线定界 */
.k-avatar::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  box-shadow: inset 0 0 0 var(--kl-hairline) var(--kl-line-2);
  pointer-events: none;
}

.k-avatar__img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.k-avatar__initials {
  font: var(--kl-type-12-strong);
  font-size: max(10px, calc(var(--k-avatar-size) * 0.38));
  font-weight: 600;
  line-height: 1;
  letter-spacing: 0.02em;
}

.k-avatar__icon {
  color: var(--kl-fg-link);
}
</style>
