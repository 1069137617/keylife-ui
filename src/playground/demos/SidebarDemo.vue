<script setup lang="ts">
import { ref } from 'vue'
import { KButton } from '@/components/base'
import { KSidebar, type SidebarGroup } from '@/components/layout'

const rail = ref(false)
const active = ref('overview')
// 品牌图标使用转换后的 PNG，并按部署基路径拼接
const brandLogo = `${import.meta.env.BASE_URL}logo-128.png`
const groups: SidebarGroup[] = [
  {
    label: '开始',
    entries: [
      { id: 'overview', label: '总览', icon: 'spark' },
      { id: 'start', label: '快速开始', icon: 'rocket' },
    ],
  },
  {
    label: '基础组件',
    collapsible: true,
    entries: [
      { id: 'button', label: 'Button 按钮', icon: 'pointer' },
      { id: 'input', label: 'Input 输入框', icon: 'text-input' },
      { id: 'tag', label: 'Tag 标签', icon: 'tag' },
    ],
  },
  {
    label: '图表组件',
    collapsible: true,
    entries: [
      { id: 'linechart', label: 'LineChart 折线图', icon: 'chart' },
      { id: 'donutchart', label: 'DonutChart 环形图', icon: 'chart-pie' },
    ],
  },
]
</script>

<template>
  <div class="demo-stack">
    <div class="demo-row">
      <KButton variant="outline" size="sm" @click="rail = !rail">
        {{ rail ? '展开侧栏' : '收起为 rail' }}
      </KButton>
      <span class="demo-note">点击分组标题可折叠 / 展开分组</span>
    </div>

    <div class="sidebar-demo" :class="{ 'is-rail': rail }">
      <KSidebar
        :groups="groups"
        :active-id="active"
        :rail="rail"
        :logo="brandLogo"
        @select="active = $event"
        @toggle="rail = !rail"
      />
    </div>
  </div>
</template>

<style scoped>
.sidebar-demo {
  width: 280px;
  height: 420px;
  overflow: hidden;
  border-radius: var(--kl-radius-lg);
  border: var(--kl-hairline) solid var(--kl-line-2);
  transition: width var(--kl-dur-slow) var(--kl-ease);
}

.sidebar-demo.is-rail {
  width: 56px;
}

@media (prefers-reduced-motion: reduce) {
  .sidebar-demo {
    transition: none;
  }
}
</style>
