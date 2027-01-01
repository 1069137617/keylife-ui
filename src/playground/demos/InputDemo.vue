<script setup lang="ts">
import { ref } from 'vue'
import { KInput } from '@/components/base'

const name = ref('')
const email = ref('not-an-email')
const note = ref('')
</script>

<template>
  <div class="demo-grid">
    <KInput v-model="name" label="显示名称" placeholder="请输入名称" hint="将显示在个人资料与导出文件中。" />
    <KInput v-model="email" label="邮箱" placeholder="name@example.com" :invalid="true" error="邮箱格式不正确" />
    <KInput v-model="note" label="备注（可清空）" placeholder="输入一些备注" clearable />
    <KInput label="禁用状态" placeholder="不可编辑" disabled />
  </div>
</template>
