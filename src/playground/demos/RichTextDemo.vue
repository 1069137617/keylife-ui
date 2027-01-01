<script setup lang="ts">
import { ref } from 'vue'
import { KRichText } from '@/components/base'

const content = ref('')
const locked = ref('<p>只读内容：外部改了内容，这里跟着变。</p>')
const limited = ref('')
</script>

<template>
  <div class="demo-stack">
    <KRichText
      v-model="content"
      label="内容"
      placeholder="写点什么…"
      hint="快捷键：Ctrl+B 加粗、Ctrl+I 斜体、Ctrl+U 下划线；行首输入 #、>、-、1. 再加空格可以切换样式"
    />
    <p class="demo-note">当前 HTML 长度：{{ content.length }}</p>

    <KRichText v-model="locked" label="只读" readonly :min-height="120" />
    <KRichText v-model="locked" label="禁用" disabled :min-height="120" />
    <KRichText v-model="limited" label="最多 20 字" :max-length="20" show-count :min-height="100" />
  </div>
</template>
