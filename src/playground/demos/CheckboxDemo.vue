<script setup lang="ts">
import { ref } from 'vue'
import { KCheckbox } from '@/components/base'

const agree = ref(true)
const notify = ref(false)
</script>

<template>
  <div class="demo-stack">
    <KCheckbox v-model="agree" label="记住我的选择" description="下次打开时自动恢复" />
    <KCheckbox v-model="notify" label="提交前询问" description="提交前弹出确认" />
    <KCheckbox :model-value="false" label="禁用复选" disabled />
  </div>
</template>
