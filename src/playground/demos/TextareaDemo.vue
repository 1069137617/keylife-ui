<script setup lang="ts">
import { ref } from 'vue'
import { KTextarea } from '@/components/base'

const description = ref('')
</script>

<template>
  <div class="demo-stack">
    <KTextarea
      v-model="description"
      label="需求描述"
      placeholder="写下背景、目标与验收标准"
      hint="会补充在任务详情页中"
      :rows="4"
      :maxlength="200"
      show-count
      auto-resize
    />
    <KTextarea
      model-value="归档后的任务不可修改，需要调整请先恢复任务。"
      label="归档说明"
      :rows="2"
      disabled
    />
    <p class="demo-note">
      开启自动增高后，内容变多会撑开输入框；右下角实时显示已输入字数与上限（当前
      {{ description.length }} / 200）。
    </p>
  </div>
</template>
