<script setup lang="ts">
import { KButton, KTooltip } from '@/components/base'
</script>

<template>
  <div class="demo-row">
    <KTooltip text="上方提示" placement="top">
      <KButton variant="outline">上方</KButton>
    </KTooltip>
    <KTooltip text="下方提示" placement="bottom">
      <KButton variant="outline">下方</KButton>
    </KTooltip>
    <KTooltip text="左侧提示" placement="left">
      <KButton variant="outline">左侧</KButton>
    </KTooltip>
    <KTooltip text="右侧提示" placement="right">
      <KButton variant="outline">右侧</KButton>
    </KTooltip>
    <KTooltip text="带快捷键的提示" shortcut="Ctrl+K">
      <KButton variant="ghost">悬停查看</KButton>
    </KTooltip>
  </div>
</template>
