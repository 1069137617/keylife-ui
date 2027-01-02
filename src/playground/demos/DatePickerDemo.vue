<script setup lang="ts">
import { ref } from 'vue'
import { KDatePicker } from '@/components/base'

const release = ref('')
const sprintStart = ref('2027-01-12')
</script>

<template>
  <div class="demo-stack">
    <div class="demo-grid">
      <KDatePicker v-model="release" label="上线日期" hint="点击输入框展开日历" />
      <KDatePicker
        v-model="sprintStart"
        label="迭代开始"
        min="2027-01-10"
        max="2027-02-10"
        hint="仅可选 2027-01-10 至 2027-02-10"
      />
    </div>
    <p class="demo-note">
      当前选择：{{ release || '未选择' }}。可用「今天」和清空按钮快速处理，Esc 收起日历。
    </p>
  </div>
</template>
