<script setup lang="ts">
import { ref } from 'vue'
import { KButton, KPreload } from '@/components/base'

const loading = ref(true)
const overlayLoading = ref(true)
const progress = ref(35)

function advance() {
  progress.value = Math.min(100, progress.value + 20)
}

function resetProgress() {
  progress.value = 0
}
</script>

<template>
  <div class="demo-stack">
    <div class="preload-grid">
      <section class="preload-section preload-section--skeleton">
        <h4 class="preload-section__title">骨架屏</h4>
        <KPreload variant="skeleton" :rows="3" avatar label="正在加载列表" />
      </section>

      <section class="preload-section preload-section--spinner">
        <h4 class="preload-section__title">旋转指示</h4>
        <div class="demo-stack">
          <KPreload variant="spinner" label="正在同步数据" />
          <KPreload variant="spinner" :size="16" label="正在校验" />
        </div>
      </section>

      <section class="preload-section preload-section--bar">
        <h4 class="preload-section__title">进度条</h4>
        <div class="demo-stack">
          <KPreload variant="bar" :progress="progress" label="正在上传文件" />
          <KPreload variant="bar" label="正在准备资源" />
          <div class="demo-row">
            <KButton variant="outline" size="sm" @click="advance">推进进度</KButton>
            <KButton variant="ghost" size="sm" @click="resetProgress">重置</KButton>
          </div>
        </div>
      </section>
    </div>

    <section class="preload-section preload-section--gate">
      <h4 class="preload-section__title">加载完成后展示内容</h4>
      <div class="demo-row">
        <KButton variant="primary" size="sm" @click="loading = !loading">
          {{ loading ? '模拟加载完成' : '重新加载' }}
        </KButton>
        <span class="demo-note">
          {{ loading ? '加载中：显示骨架屏' : '已加载：显示默认插槽内容' }}
        </span>
      </div>
      <KPreload :loading="loading" variant="skeleton" :rows="2" avatar label="正在加载用户资料">
        <article class="profile-card">
          <span class="profile-card__avatar">K</span>
          <div class="profile-card__body">
            <strong class="profile-card__name">KeyLife 团队</strong>
            <span class="profile-card__meta">24 位成员 · 12 个项目</span>
          </div>
        </article>
      </KPreload>
    </section>

    <section class="preload-section preload-section--overlay">
      <h4 class="preload-section__title">覆盖层加载</h4>
      <div class="demo-row">
        <KButton variant="primary" size="sm" @click="overlayLoading = !overlayLoading">
          {{ overlayLoading ? '完成保存' : '重新保存' }}
        </KButton>
        <span class="demo-note">覆盖层模式需要父容器 position: relative</span>
      </div>
      <div class="overlay-host">
        <KPreload overlay :loading="overlayLoading" variant="spinner" label="正在保存更改">
          <div class="overlay-content">
            <strong class="overlay-content__title">项目设置</strong>
            <p class="overlay-content__text">
              关闭覆盖层后即可继续编辑；加载期间内容仍保留在下方。
            </p>
          </div>
        </KPreload>
      </div>
    </section>
  </div>
</template>

<style scoped>
.preload-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}

.preload-section {
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-width: 0;
  padding: 16px;
  border-radius: var(--kl-radius-lg);
  background: var(--kl-bg-card);
  border: var(--kl-hairline) solid var(--kl-line-2);
}

.preload-section__title {
  margin: 0;
  font: var(--kl-type-13-strong);
  color: var(--kl-fg-2);
}

.profile-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  border-radius: var(--kl-radius-md);
  background: var(--kl-bg-surface);
  border: var(--kl-hairline) solid var(--kl-line-2);
}

.profile-card__avatar {
  display: inline-grid;
  flex: none;
  place-items: center;
  width: 40px;
  height: 40px;
  border-radius: var(--kl-radius-round);
  corner-shape: round;
  background: var(--kl-ink);
  color: var(--kl-ink-foreground);
  font: var(--kl-type-16-strong);
}

.profile-card__body {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.profile-card__name {
  font: var(--kl-type-14-strong);
  color: var(--kl-fg-1);
}

.profile-card__meta {
  font: var(--kl-type-12);
  color: var(--kl-fg-3);
}

.overlay-host {
  position: relative;
  overflow: hidden;
  border-radius: var(--kl-radius-md);
  border: var(--kl-hairline) solid var(--kl-line-2);
  background: var(--kl-bg-surface);
}

.overlay-content {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 16px;
}

.overlay-content__title {
  font: var(--kl-type-14-strong);
  color: var(--kl-fg-1);
}

.overlay-content__text {
  margin: 0;
  font: var(--kl-type-13);
  color: var(--kl-fg-2);
}

@media (max-width: 860px) {
  .preload-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
