<script setup lang="ts">
import { computed, ref } from 'vue'
import { KTabs } from '@/components/base'
import type { KTabItem } from '@/components/base'

const tabs: KTabItem[] = [
  { label: '概览', value: 'overview', icon: 'home' },
  { label: '成员', value: 'members', icon: 'users' },
  { label: '设置', value: 'settings', icon: 'settings' },
  { label: '归档', value: 'archived', disabled: true },
]

const sizes: KTabItem[] = [
  { label: '今天', value: 'day' },
  { label: '本周', value: 'week' },
  { label: '本月', value: 'month' },
]

const active = ref('overview')
const range = ref('week')

const activeLabel = computed(() => tabs.find((tab) => tab.value === active.value)?.label ?? '')
</script>

<template>
  <div class="demo-stack">
    <KTabs v-model="active" :tabs="tabs" aria-label="项目分区" />
    <div class="tabs-demo__panel" role="tabpanel" :aria-label="`${activeLabel}面板`">
      当前分区：{{ activeLabel }}（{{ active }}）
    </div>
    <p class="demo-note">用 Tab 进入标签栏后，← → 切换、Home / End 跳到首尾，禁用项会被跳过。</p>

    <KTabs v-model="range" :tabs="sizes" size="sm" aria-label="时间范围" />
    <p class="demo-note">小尺寸（size="sm"）用在筛选栏里，当前：{{ range }}</p>
  </div>
</template>

<style scoped>
.tabs-demo__panel {
  padding: var(--kl-space-7);
  border-radius: var(--kl-radius-md);
  background: var(--kl-bg-card);
  font: var(--kl-type-13);
  color: var(--kl-fg-2);
}
</style>
