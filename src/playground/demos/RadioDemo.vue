<script setup lang="ts">
import { computed, ref } from 'vue'
import { KRadioGroup } from '@/components/base'
import type { KRadioOption } from '@/components/base'

const plans: KRadioOption[] = [
  { label: '普通', value: 'normal', description: '工作日 24 小时内处理' },
  { label: '加急', value: 'urgent', description: '4 小时内响应，额外计费' },
  { label: '批量归档', value: 'archive', description: '暂未开放', disabled: true },
]

const priority = ref('normal')
const current = computed(() => plans.find((plan) => plan.value === priority.value)?.label ?? '未选择')
</script>

<template>
  <div class="demo-stack">
    <KRadioGroup v-model="priority" :options="plans" label="工单处理方式" direction="vertical" />
    <p class="demo-note">
      当前选择：{{ current }}（{{ priority }}）。方向键可在选项间切换，禁用项会被跳过。
    </p>
  </div>
</template>
