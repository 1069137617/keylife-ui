<script setup lang="ts">
import { computed, ref } from 'vue'
import { KButton, KOtpInput, KSegment, KSwitch } from '@/components/base'

const code = ref('')
const masked = ref(true)
const length = ref('6')

const lengthOptions = [
  { label: '4 位', value: '4' },
  { label: '6 位', value: '6' },
  { label: '8 位', value: '8' },
]

const digits = computed(() => Number(length.value))
const complete = computed(() => (code.value.length === digits.value ? code.value : ''))
</script>

<template>
  <div class="demo-stack">
    <div class="demo-row">
      <KSegment v-model="length" :options="lengthOptions" size="sm" aria-label="验证码位数" />
      <KSwitch v-model="masked" label="隐藏输入内容" />
    </div>

    <KOtpInput v-model="code" :length="digits" :masked="masked" aria-label="验证码" />

    <div class="demo-row">
      <span class="demo-note">已输入 {{ code.length }} / {{ digits }} 位{{ complete ? ` · 完成值：${complete}` : '' }}</span>
      <KButton variant="outline" size="sm" @click="code = ''">清空</KButton>
    </div>
    <p class="demo-note">
      默认 6 个框，可切换为 4 / 6 / 8 位；开启「隐藏输入内容」后以圆点显示，点击右侧眼睛按钮可临时查看。
    </p>
  </div>
</template>
