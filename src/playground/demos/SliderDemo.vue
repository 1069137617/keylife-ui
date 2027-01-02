<script setup lang="ts">
import { ref } from 'vue'
import { KSlider } from '@/components/base'

const volume = ref(60)
const threshold = ref(25)
const dim = ref(80)
</script>

<template>
  <div class="demo-stack">
    <KSlider v-model="volume" label="提示音量" suffix="%" />
    <KSlider v-model="threshold" label="告警阈值" :min="0" :max="200" :step="5" suffix=" 次" />
    <KSlider v-model="dim" label="禁用状态" disabled suffix="%" />
    <p class="demo-note">
      拖动或用方向键调整，Home / End 跳到两端。当前音量 {{ volume }}%，告警阈值 {{ threshold }} 次。
    </p>
  </div>
</template>
