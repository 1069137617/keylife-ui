<script setup lang="ts">
import { computed } from 'vue'
import { ICONS, type IconName } from './icons'

const props = withDefaults(
  defineProps<{
    name: IconName
    size?: number | string
    strokeWidth?: number
  }>(),
  {
    size: 16,
    strokeWidth: 1.5,
  },
)

const icon = computed(() => ICONS[props.name])
</script>

<template>
  <component
    :is="icon"
    class="k-icon"
    :size="size"
    :stroke-width="strokeWidth"
    aria-hidden="true"
    focusable="false"
  />
</template>

<style scoped>
.k-icon {
  flex: none;
  display: block;
}
</style>
