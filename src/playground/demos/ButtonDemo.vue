<script setup lang="ts">
import { KButton, KIcon } from '@/components/base'
</script>

<template>
  <div class="demo-stack">
    <div class="demo-row">
      <KButton variant="primary">主操作</KButton>
      <KButton variant="ghost">幽灵按钮</KButton>
      <KButton variant="outline">描边按钮</KButton>
      <KButton variant="toolbar">工具栏</KButton>
      <KButton variant="danger">危险操作</KButton>
    </div>
    <div class="demo-row">
      <KButton variant="primary" size="sm">小号主操作</KButton>
      <KButton variant="ghost" size="sm">小号幽灵</KButton>
      <KButton variant="outline" size="sm">小号描边</KButton>
      <KButton variant="primary" disabled>已禁用</KButton>
      <KButton variant="primary" loading>提交中</KButton>
    </div>
    <div class="demo-row">
      <KButton variant="primary">
        <template #leading><KIcon name="plus" :size="16" /></template>
        带图标
      </KButton>
      <KButton variant="outline">
        下一步
        <template #trailing><KIcon name="arrow-right" :size="16" /></template>
      </KButton>
    </div>
  </div>
</template>
