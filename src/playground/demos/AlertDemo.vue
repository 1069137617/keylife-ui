<script setup lang="ts">
import { ref } from 'vue'
import { KAlert, KButton } from '@/components/base'

const closed = ref(false)
</script>

<template>
  <div class="demo-stack">
    <KAlert tone="info" title="提示">
      内联提示用于说明当前页面的状态，不打断操作。
    </KAlert>
    <KAlert tone="success" title="保存成功">
      修改已经同步到所有设备。
    </KAlert>
    <KAlert tone="warn" title="配额即将用完">
      剩余流量不足 10%，请及时续费。
    </KAlert>
    <KAlert tone="danger" title="连接失败">
      请检查网络后重试；如果一直失败，可以联系管理员。
    </KAlert>
    <KAlert tone="info" :show-icon="false">
      这一条不显示左侧图标，只保留提示文案。
    </KAlert>

    <div class="demo-row">
      <KButton variant="outline" size="sm" :disabled="!closed" @click="closed = false">
        重新显示可关闭的提示
      </KButton>
      <span class="demo-note">{{ closed ? '提示已关闭。' : '提示正在显示。' }}</span>
    </div>

    <KAlert v-if="!closed" tone="info" title="账户安全" closable @close="closed = true">
      检测到新的登录设备，如果不是你本人操作，请修改密码。
    </KAlert>
  </div>
</template>
