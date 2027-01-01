<script setup lang="ts">
import { KAvatar, KBadge, KButton, KIcon } from '@/components/base'
</script>

<template>
  <div class="demo-stack">
    <div class="demo-row">
      <KBadge :value="3">
        <KButton variant="outline" size="sm">消息</KButton>
      </KBadge>
      <KBadge :value="12">
        <KIcon name="bell" :size="20" />
      </KBadge>
      <KBadge :value="128" :max="99">
        <KIcon name="bell" :size="20" />
      </KBadge>
      <KBadge dot>
        <KIcon name="bell" :size="20" />
      </KBadge>
      <KBadge tone="accent" value="新" />
    </div>

    <div class="demo-row">
      <KBadge :value="2">
        <KAvatar name="听雨" />
      </KBadge>
      <KBadge :value="9" :hidden="true">
        <KAvatar name="听雨" />
      </KBadge>
      <span class="demo-note">右上角：数字徽标、超过上限的 99+、红点、文字徽标；第二张头像的徽标被 hidden 隐藏</span>
    </div>
  </div>
</template>
