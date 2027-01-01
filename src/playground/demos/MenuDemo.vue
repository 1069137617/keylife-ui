<script setup lang="ts">
import { ref } from 'vue'
import { KButton, KMenu, KMenuItem } from '@/components/base'

const anchor = ref<HTMLElement | null>(null)
const open = ref(false)
const pinned = ref(true)
const picked = ref('')

function choose(label: string) {
  picked.value = label
  open.value = false
}
</script>

<template>
  <div class="demo-stack">
    <div class="demo-row">
      <span ref="anchor" style="display: inline-flex">
        <KButton variant="outline" :aria-expanded="open" aria-haspopup="menu" @click="open = !open">
          打开菜单
        </KButton>
      </span>
      <span class="demo-note">{{ picked ? `已选择：${picked}` : '点击按钮打开，Esc 关闭并还原焦点' }}</span>
    </div>

    <KMenu :open="open" :anchor="anchor" label="示例菜单" :min-width="200" @close="open = false">
      <KMenuItem icon="copy" shortcut="Ctrl+C" @select="choose('复制')">复制</KMenuItem>
      <KMenuItem icon="refresh" shortcut="Ctrl+R" @select="choose('重新生成')">重新生成</KMenuItem>
      <KMenuItem icon="check" :checked="pinned" @select="pinned = !pinned">
        {{ pinned ? '取消固定' : '固定到顶部' }}
      </KMenuItem>
      <KMenuItem icon="trash" danger shortcut="Delete" @select="choose('删除')">删除</KMenuItem>
    </KMenu>
  </div>
</template>
