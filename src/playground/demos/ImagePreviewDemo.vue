<script setup lang="ts">
import { ref, useTemplateRef } from 'vue'
import { KButton, KImagePreview, type PreviewImage } from '@/components/base'

// 演示图片按部署基路径拼接（本地 / 为根，GitHub Pages 为 /keylife-ui/）
const base = import.meta.env.BASE_URL

const images: PreviewImage[] = [
  {
    src: `${base}gallery/lake-helen.jpg`,
    alt: 'Lake Helen 雪山冰湖风景照',
    caption: 'Lake Helen · 拉森火山国家公园（2022 年 6 月）',
  },
  {
    src: `${base}gallery/yosemite-sunset.jpg`,
    alt: 'Yosemite 山谷日落风景照',
    caption: 'Yosemite Sunset · 优胜美地山谷（Rennett Stowe 摄）',
  },
  {
    src: `${base}gallery/moke-lake-milky-way.jpg`,
    alt: 'Moke Lake 银河夜景风景照',
    caption: 'Moke Lake · 银河与山影（Paul Stewart 摄）',
  },
]

const galleryRef = useTemplateRef<{ open: (index?: number) => void; close: () => void }>('gallery')
const lastIndex = ref(0)

function openThird() {
  galleryRef.value?.open(2)
}
</script>

<template>
  <div class="demo-stack">
    <section class="preview-section">
      <h4 class="preview-section__title">单图预览</h4>
      <div class="preview-row">
        <KImagePreview
          :src="images[0].src"
          :alt="images[0].alt"
          :caption="images[0].caption"
          class="preview-thumb preview-thumb--single"
        />
        <p class="demo-note">
          演示图片均为真实风景照片（来自 Wikimedia Commons，作者与许可见 THIRD-PARTY-NOTICES.md）。点击缩略图打开查看器：滚轮或按钮缩放、放大后拖拽平移、旋转与重置；Esc 或点击遮罩关闭。
        </p>
      </div>
    </section>

    <section class="preview-section">
      <h4 class="preview-section__title">图库预览</h4>
      <div class="preview-gallery">
        <KImagePreview
          ref="gallery"
          :src="images[0].src"
          :alt="images[0].alt"
          :images="images"
          class="preview-thumb"
          @change="lastIndex = $event"
        />
        <KImagePreview
          :src="images[1].src"
          :alt="images[1].alt"
          :images="images"
          class="preview-thumb"
          @change="lastIndex = $event"
        />
        <KImagePreview
          :src="images[2].src"
          :alt="images[2].alt"
          :images="images"
          class="preview-thumb"
          @change="lastIndex = $event"
        />
      </div>
      <div class="demo-row">
        <KButton variant="outline" size="sm" @click="openThird">用 open(2) 打开图库</KButton>
        <span class="demo-note">
          点击任意缩略图会定位到对应图片；查看器内可用方向键翻页，当前下标：{{ lastIndex }}
        </span>
      </div>
    </section>

    <section class="preview-section">
      <h4 class="preview-section__title">仅展示图片</h4>
      <div class="preview-row">
        <KImagePreview
          :src="images[0].src"
          :alt="images[0].alt"
          :preview="false"
          class="preview-thumb"
        />
        <p class="demo-note">设置 preview=false 时只渲染图片，不提供点击预览。</p>
      </div>
    </section>
  </div>
</template>

<style scoped>
.preview-section {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  border-radius: var(--kl-radius-lg);
  background: var(--kl-bg-card);
  border: var(--kl-hairline) solid var(--kl-line-2);
}

.preview-section__title {
  margin: 0;
  font: var(--kl-type-13-strong);
  color: var(--kl-fg-2);
}

.preview-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 16px;
}

.preview-thumb {
  width: 220px;
  aspect-ratio: 3 / 2;
}

.preview-thumb--single {
  width: 320px;
}

.preview-gallery {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}

.preview-gallery .preview-thumb {
  width: 100%;
}

@media (max-width: 640px) {
  .preview-gallery {
    grid-template-columns: minmax(0, 1fr);
  }
  .preview-thumb--single {
    width: 100%;
  }
}
</style>
