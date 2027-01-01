<script setup lang="ts">
import { KAvatar } from '@/components/base'

const sizes = [24, 32, 40] as const
</script>

<template>
  <div class="demo-stack">
    <div class="demo-row">
      <KAvatar name="听雨" />
      <KAvatar name="KeyLife UI" />
      <KAvatar name="Ada Lovelace" />
      <KAvatar />
    </div>

    <div class="demo-row">
      <KAvatar v-for="size in sizes" :key="size" name="听雨" :size="size" />
      <span class="demo-note">24 / 32 / 40px</span>
    </div>

    <div class="demo-row">
      <KAvatar src="/gallery/lake-helen.jpg" alt="海伦湖" />
      <KAvatar src="/gallery/yosemite-sunset.jpg" alt="优胜美地日落" :size="40" />
      <KAvatar src="data:text/plain,not-an-image" name="回退" alt="图片加载失败时回退到文字缩写" />
      <span class="demo-note">前两张是图片头像，第三张地址失效，自动回退为姓名缩写</span>
    </div>
  </div>
</template>
