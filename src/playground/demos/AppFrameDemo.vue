<script setup lang="ts">
import { ref } from 'vue'
import { KButton } from '@/components/base'
import { KAppFrame, KSidebar, type SidebarGroup } from '@/components/layout'

const collapsed = ref(false)
const rightbarOpen = ref(false)
const active = ref('home')

const groups: SidebarGroup[] = [
  {
    label: '工作区',
    entries: [
      { id: 'home', label: '概览', icon: 'home' },
      { id: 'notes', label: '笔记', icon: 'book' },
      { id: 'charts', label: '统计', icon: 'chart' },
    ],
  },
]
</script>

<template>
  <div class="demo-stack">
    <div class="demo-row">
      <KButton variant="outline" size="sm" @click="collapsed = !collapsed">
        {{ collapsed ? '展开侧栏' : '收起侧栏' }}
      </KButton>
      <KButton variant="outline" size="sm" @click="rightbarOpen = !rightbarOpen">
        {{ rightbarOpen ? '关闭右栏' : '打开右栏' }}
      </KButton>
    </div>

    <div class="demo-frame">
      <KAppFrame
        v-model:sidebar-collapsed="collapsed"
        v-model:rightbar-open="rightbarOpen"
        :initial-sidebar="264"
        :initial-rightbar="300"
      >
        <template #sidebar="{ rail, toggle }">
          <KSidebar
            :groups="groups"
            :active-id="active"
            :rail="rail"
            @select="active = $event"
            @toggle="toggle(!collapsed)"
          />
        </template>

        <div class="frame-center">
          <h4 class="frame-title">中栏内容区</h4>
          <p class="frame-text">拖拽列边界可调整宽度；收起侧栏后保留 56px rail。</p>
        </div>

        <template #rightbar>
          <div class="frame-right">
            <h4 class="frame-title">右栏面板</h4>
            <p class="frame-text">贴边面板，关闭后中栏自动让位。</p>
          </div>
        </template>
      </KAppFrame>
    </div>
  </div>
</template>

<style scoped>
.frame-center,
.frame-right {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 18px;
}

.frame-right {
  height: 100%;
  background: var(--kl-bg-raised);
  border-left: var(--kl-hairline) solid var(--kl-line-3);
}

.frame-title {
  margin: 0;
  font: var(--kl-type-14-strong);
  font-weight: 600;
  color: var(--kl-fg-1);
}

.frame-text {
  margin: 0;
  font: var(--kl-type-13);
  color: var(--kl-fg-2);
}
</style>
