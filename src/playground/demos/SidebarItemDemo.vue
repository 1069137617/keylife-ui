<script setup lang="ts">
import { ref } from 'vue'
import { KIcon, KStateDot } from '@/components/base'
import { KSidebarItem } from '@/components/layout'

const active = ref('a')
const entries = [
  { id: 'a', label: '界面风格评审', icon: 'message-circle' as const, meta: '10:24' },
  { id: 'b', label: '组件文档整理', icon: 'book' as const, meta: '昨天' },
  { id: 'c', label: '图表配色讨论', icon: 'chart' as const, meta: '周一' },
]
</script>

<template>
  <div class="item-demo">
    <KSidebarItem
      v-for="entry in entries"
      :key="entry.id"
      :active="active === entry.id"
      @select="active = entry.id"
    >
      <template #icon><KIcon :name="entry.icon" :size="16" /></template>
      {{ entry.label }}
      <template #trailing>
        <span class="item-meta">{{ entry.meta }}</span>
      </template>
    </KSidebarItem>
    <KSidebarItem :active="active === 'd'" @select="active = 'd'">
      <template #icon><KStateDot state="running" /></template>
      正在运行的任务
    </KSidebarItem>
    <KSidebarItem disabled>
      <template #icon><KIcon name="list" :size="16" /></template>
      已禁用条目
    </KSidebarItem>
  </div>
</template>

<style scoped>
.item-demo {
  display: flex;
  flex-direction: column;
  gap: 2px;
  width: 280px;
  max-width: 100%;
  padding: 6px;
  border-radius: var(--kl-radius-lg);
  background: var(--kl-bg-sidebar);
  border: var(--kl-hairline) solid var(--kl-line-2);
}

.item-meta {
  font: var(--kl-type-12);
  color: var(--kl-fg-3);
}
</style>
