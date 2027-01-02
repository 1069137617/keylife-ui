<script setup lang="ts">
import { ref } from 'vue'
import { KNumberInput } from '@/components/base'

const seats = ref(2)
const interval = ref(2.5)
</script>

<template>
  <div class="demo-stack">
    <KNumberInput
      v-model="seats"
      label="席位数量"
      :min="1"
      :max="20"
      hint="1–20 个席位，含 1 位管理员"
    />
    <KNumberInput v-model="interval" label="自动保存间隔" :min="0.5" :max="10" :step="0.5" hint="单位：秒" />
    <p class="demo-note">
      可以直接输入数字，也可以点两侧按钮或用 ↑ ↓ 调整；失焦时越界值会自动收敛到边界。当前席位
      {{ seats }} 位，间隔 {{ interval }} 秒。
    </p>
  </div>
</template>
