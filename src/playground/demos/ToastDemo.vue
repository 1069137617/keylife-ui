<script setup lang="ts">
import { KButton } from '@/components/base'
import { useToast } from '@/composables/useToast'

const { show } = useToast()
</script>

<template>
  <div class="demo-row">
    <KButton variant="primary" @click="show('设置已保存')">普通提示</KButton>
    <KButton
      variant="outline"
      @click="show({ message: '已删除 1 条记录', actionLabel: '撤销', onAction: () => show('已撤销') })"
    >
      带操作按钮
    </KButton>
    <KButton variant="ghost" @click="show({ message: '这条提示会停留 5 秒', duration: 5000 })">
      延长停留
    </KButton>
  </div>
</template>
