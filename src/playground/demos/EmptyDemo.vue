<script setup lang="ts">
import { ref } from 'vue'
import { KButton, KEmpty } from '@/components/base'

const clicked = ref(0)
</script>

<template>
  <div class="demo-stack">
    <KEmpty title="还没有任务" description="创建第一个任务，开始跟踪进度。" icon="square-check">
      <KButton variant="primary" size="sm" @click="clicked += 1">新建任务</KButton>
    </KEmpty>
    <p v-if="clicked" class="demo-note">已点击新建任务 {{ clicked }} 次</p>

    <KEmpty
      title="没有找到匹配的记录"
      description="换个关键字，或者清除筛选条件再试一次。"
      icon="image-off"
    />
  </div>
</template>
