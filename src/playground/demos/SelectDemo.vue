<script setup lang="ts">
import { ref } from 'vue'
import { KSelect } from '@/components/base'
import type { KSelectOption } from '@/components/base'

const options: KSelectOption[] = [
  { label: '华东一区', value: 'east-1' },
  { label: '华东二区', value: 'east-2' },
  { label: '华北一区', value: 'north-1' },
  { label: '已下线机房', value: 'legacy', disabled: true },
]

const region = ref('east-1')
const empty = ref('')
const invalid = ref('')
</script>

<template>
  <div class="demo-stack">
    <div class="demo-grid">
      <KSelect v-model="region" :options="options" label="部署区域" clearable />
      <KSelect
        v-model="empty"
        :options="options"
        label="目标机房"
        placeholder="请选择机房"
        hint="可选择、可清空，按 Esc 收起"
        clearable
      />
      <KSelect v-model="invalid" :options="options" label="回滚区域" error="请选择一个区域" />
      <KSelect :options="options" label="禁用状态" disabled model-value="east-1" />
    </div>
    <p class="demo-note">当前选择：{{ region || '（未选择）' }}</p>
  </div>
</template>
