<script setup lang="ts">
import { ref } from 'vue'
import { KRichText } from '@/components/base'

const content = ref('')
const locked = ref('<p>只读内容：可以由外部通过 <code>v-model</code> 更新。</p>')
</script>

<template>
  <div class="demo-stack">
    <KRichText
      v-model="content"
      label="内容"
      placeholder="写点什么…"
      hint="快捷键：Ctrl+B 加粗、Ctrl+I 斜体、Ctrl+U 下划线"
    />
    <p class="demo-note">当前 HTML 长度：{{ content.length }}</p>

    <KRichText v-model="locked" label="只读" readonly :min-height="120" />
    <KRichText v-model="locked" label="禁用" disabled :min-height="120" />
  </div>
</template>
