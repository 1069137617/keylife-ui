<script setup lang="ts">
import { ref } from 'vue'
import { KButton, KInput, KModal } from '@/components/base'

const open = ref(false)
const name = ref('')
const saved = ref('')
</script>

<template>
  <div class="demo-stack">
    <div class="demo-row">
      <KButton variant="primary" @click="open = true">打开弹窗</KButton>
      <span class="demo-note">{{ saved ? `上次保存：${saved}` : '支持 Esc 关闭与焦点陷阱' }}</span>
    </div>

    <KModal
      :open="open"
      title="重命名项目"
      description="修改后的名称会立即同步到侧栏列表。"
      @close="open = false"
    >
      <KInput v-model="name" label="项目名称" placeholder="例如：KeyLife 设计系统" clearable />
      <template #footer>
        <KButton variant="ghost" @click="open = false">取消</KButton>
        <KButton
          variant="primary"
          @click="
            () => {
              saved = name || '（未命名）'
              open = false
            }
          "
        >
          保存
        </KButton>
      </template>
    </KModal>
  </div>
</template>
