<script setup lang="ts">
import { ref } from 'vue'
import { KMarkdown } from '@/components/base'

const draft = ref(
  [
    '# 项目周报',
    '',
    '本周完成了 **登录页改版** 与 *导出功能*，修复了 `KInput` 占位符对比度的问题。',
    '',
    '## 本周进展',
    '',
    '- 登录页支持验证码登录',
    '- 导出任务可以取消',
    '- 文档站补齐了组件示例',
    '',
    '## 下周计划',
    '',
    '1. 接入消息通知',
    '2. 补充移动端适配',
    '',
    '> 评审时间改到周四下午三点，地点不变。',
    '',
    '```ts',
    "const tasks = ['登录页', '导出']",
    'console.log(tasks.length)',
    '```',
    '',
    '| 事项 | 负责人 | 状态 |',
    '| --- | --- | --- |',
    '| 登录页 | 小林 | 已完成 |',
    '| 导出 | 小周 | 进行中 |',
    '',
    '更多说明见 [帮助文档](https://example.com/guide)。',
  ].join('\n'),
)

const revision = ref(0)
</script>

<template>
  <div class="demo-stack">
    <KMarkdown v-model="draft" label="周报草稿" @change="revision += 1" />
    <p class="demo-note">
      工具栏按当前选区改写语法：Ctrl+B 加粗、Ctrl+I 斜体、Ctrl+K 插入链接；在列表或引用里回车会自动续上标记。已修改
      {{ revision }} 次。
    </p>
  </div>
</template>
