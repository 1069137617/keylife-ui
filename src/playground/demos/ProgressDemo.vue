<script setup lang="ts">
import { ref } from 'vue'
import { KButton, KProgress } from '@/components/base'

const value = ref(64)

function step() {
  value.value = Math.min(100, value.value + 17)
}

function reset() {
  value.value = 0
}
</script>

<template>
  <div class="demo-stack">
    <KProgress :value="value" label="正在上传" show-value />
    <div class="demo-row">
      <KButton variant="outline" size="sm" @click="step">进度 +17%</KButton>
      <KButton variant="ghost" size="sm" @click="reset">归零</KButton>
      <span class="demo-note">当前：{{ value }}%</span>
    </div>

    <div class="demo-row">
      <KProgress variant="ring" :value="value" :size="72" label="圆环进度" show-value />
      <KProgress variant="ring" :value="100" :size="72" tone="ok" label="已完成" show-value />
      <KProgress variant="ring" :value="30" :size="72" tone="warn" label="配额" show-value />
    </div>

    <KProgress :value="40" tone="ok" label="正常" show-value />
    <KProgress :value="55" tone="warn" label="预警" show-value />
    <KProgress :value="80" tone="danger" label="超限" show-value />

    <KProgress indeterminate label="正在同步" />
    <div class="demo-row">
      <KProgress variant="ring" indeterminate :size="56" label="正在加载" />
      <span class="demo-note">不确定进度：横条往返滚动，圆环匀速旋转</span>
    </div>
  </div>
</template>
