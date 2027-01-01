<script setup lang="ts">
import { KDivider } from '@/components/base'
</script>

<template>
  <div class="demo-stack">
    <p class="demo-note">分割线可以只是线，也可以带一段文字。</p>
    <KDivider />
    <KDivider>或</KDivider>
    <KDivider align="start">左对齐文案</KDivider>
    <KDivider align="end">右对齐文案</KDivider>
    <div class="demo-row">
      <span class="demo-note">左</span>
      <KDivider orientation="vertical" class="divider-demo__vertical" />
      <span class="demo-note">中</span>
      <KDivider orientation="vertical" class="divider-demo__vertical" />
      <span class="demo-note">右</span>
    </div>
  </div>
</template>

<style scoped>
.divider-demo__vertical {
  height: 20px;
}
</style>
