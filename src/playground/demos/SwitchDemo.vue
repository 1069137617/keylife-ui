<script setup lang="ts">
import { ref } from 'vue'
import { KSwitch } from '@/components/base'

const enabled = ref(true)
const compact = ref(false)
</script>

<template>
  <div class="demo-stack">
    <KSwitch v-model="enabled" label="启用通知" description="有新消息时提醒我" />
    <KSwitch v-model="compact" label="紧凑模式" description="减少列表行间距" />
    <KSwitch :model-value="false" label="禁用开关" description="当前不可更改" disabled />
  </div>
</template>
