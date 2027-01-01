<script setup lang="ts">
import { ref } from 'vue'
import { KButton, KCard, KTag } from '@/components/base'

const sizes = ['sm', 'md', 'lg'] as const

const noticeVisible = ref(true)
const closedCount = ref(0)

const tasks = [
  { title: '补齐卡片文档页', desc: '进行中 · 今天到期', tag: '进行中', tone: 'warn' },
  { title: '核对深色主题', desc: '已完成 · 昨天', tag: '完成', tone: 'success' },
] as const

function closeNotice() {
  noticeVisible.value = false
  closedCount.value += 1
}
</script>

<template>
  <div class="demo-stack">
    <div class="demo-grid">
      <KCard title="发布新版本" description="修改会立即生效，可随时回滚。">
        <p class="demo-note">卡片是最基础的容器：0.5px 发丝描边、语义圆角与卡片底色。</p>
        <template #footer>
          <KButton variant="ghost" size="sm">取消</KButton>
          <KButton variant="primary" size="sm">发布</KButton>
        </template>
      </KCard>

      <KCard>
        <p class="demo-note">不传标题时，正文独占整张卡片，没有标题区也没有多余留白。</p>
      </KCard>
    </div>

    <div class="demo-grid">
      <KCard
        v-if="noticeVisible"
        title="订阅提醒"
        description="每晚 20:00 汇总一次未读消息"
        closable
        @close="closeNotice"
      >
        <template #extra>
          <KTag tone="accent" size="md">新</KTag>
        </template>
        <p class="demo-note">点右上角关闭按钮，卡片会被使用方移除并触发 close 事件。</p>
      </KCard>
      <KCard v-else title="提示卡已关闭" description="close 事件已触发">
        <p class="demo-note">是否移除卡片由使用方决定，这里用一个状态位记住它。</p>
      </KCard>
    </div>

    <div class="demo-row">
      <KButton variant="outline" size="sm" :disabled="noticeVisible" @click="noticeVisible = true">
        重新显示提示卡
      </KButton>
      <span class="demo-note">已关闭 {{ closedCount }} 次</span>
    </div>

    <div class="demo-grid demo-grid--3">
      <KCard
        v-for="size in sizes"
        :key="size"
        :size="size"
        :title="`size=${size}`"
        description="内边距示例"
      >
        <p class="demo-note">内边距只由尺寸档位决定。</p>
      </KCard>
    </div>

    <div class="demo-grid">
      <KCard title="数据同步 · 分段" description="最近同步：2 分钟前" segmented>
        <p class="demo-note">开启分段后，标题区与正文、正文与操作区之间各有一条通栏发丝线。</p>
        <template #footer>
          <KButton variant="ghost" size="sm">稍后处理</KButton>
          <KButton variant="outline" size="sm">立即同步</KButton>
        </template>
      </KCard>
      <KCard title="数据同步 · 普通" description="最近同步：2 分钟前">
        <p class="demo-note">不开启分段时，各区共用一份留白。</p>
        <template #footer>
          <KButton variant="ghost" size="sm">稍后处理</KButton>
          <KButton variant="outline" size="sm">立即同步</KButton>
        </template>
      </KCard>
    </div>

    <div class="demo-grid">
      <KCard title="海伦湖" description="封面插槽里的真实照片">
        <template #cover>
          <img src="/gallery/lake-helen.jpg" alt="海伦湖" />
        </template>
        <p class="demo-note">封面贴顶铺满、宽度自适应，上下圆角由卡片统一裁剪。</p>
      </KCard>

      <KCard title="本周任务" description="2 项待处理">
        <KCard
          v-for="task in tasks"
          :key="task.title"
          embedded
          size="sm"
          :title="task.title"
          :description="task.desc"
        >
          <template #extra>
            <KTag :tone="task.tone" size="sm">{{ task.tag }}</KTag>
          </template>
        </KCard>
      </KCard>
    </div>

    <div class="demo-grid">
      <KCard title="可悬停的卡片" description="把指针移上来看看底色变化" hoverable>
        <p class="demo-note">悬停只换底色，不位移不加阴影；触屏与键盘焦点不会触发悬停态。</p>
      </KCard>

      <KCard title="不描边的卡片" :bordered="false">
        <p class="demo-note">关闭描边时保留同等边框宽度，只把颜色设为透明，切换时布局不跳动。</p>
      </KCard>
    </div>

    <KCard>
      <template #header>
        <div class="card-person">
          <span class="card-person__avatar" aria-hidden="true">KL</span>
          <span class="card-person__text">
            <strong class="card-person__name">KeyLife 设计组</strong>
            <span class="card-person__meta">12 分钟前更新</span>
          </span>
        </div>
      </template>
      <template #extra>
        <KButton variant="outline" size="sm">关注</KButton>
      </template>
      <p class="demo-note">header 插槽替换默认的「标题 + 描述」结构，extra 与关闭按钮仍然保留。</p>
    </KCard>
  </div>
</template>

<style scoped>
.card-person {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.card-person__avatar {
  display: grid;
  place-items: center;
  flex: none;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  corner-shape: round;
  background: var(--kl-ink);
  color: var(--kl-ink-foreground);
  font: var(--kl-type-12-strong);
}

.card-person__text {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.card-person__name {
  font: var(--kl-type-14-strong);
  font-weight: 600;
}

.card-person__meta {
  font: var(--kl-type-12);
  color: var(--kl-fg-3);
}
</style>
