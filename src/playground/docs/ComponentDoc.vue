<script setup lang="ts">
import { computed } from 'vue'
import { KButton, KCodeBlock, KIcon, KTag } from '@/components/base'
import { DOCS, DOC_GROUPS, type ComponentDoc } from '@/playground/docs/registry'

const props = defineProps<{ doc: ComponentDoc }>()
const emit = defineEmits<{ navigate: [id: string] }>()

const groupLabel = computed(
  () => DOC_GROUPS.find((group) => group.id === props.doc.group)?.label ?? '组件',
)

const index = computed(() => DOCS.findIndex((item) => item.id === props.doc.id))
const prev = computed(() => (index.value > 0 ? DOCS[index.value - 1] : null))
const next = computed(() => (index.value < DOCS.length - 1 ? DOCS[index.value + 1] : null))

function go(id: string) {
  emit('navigate', id)
}
</script>

<template>
  <article class="doc">
    <header class="doc__hero">
      <nav class="doc__eyebrow" aria-label="面包屑">
        <button type="button" class="doc__crumb" @click="go('overview')">组件</button>
        <KIcon name="chevron-right" :size="12" />
        <button type="button" class="doc__crumb" @click="go('overview')">{{ groupLabel }}</button>
        <KIcon name="chevron-right" :size="12" />
        <span class="doc__current">{{ doc.title }}</span>
      </nav>

      <div class="doc__title-row">
        <span class="doc__icon"><KIcon :name="doc.icon" :size="22" /></span>
        <div class="doc__heading">
          <h2 class="doc__title">
            {{ doc.title }}
            <span class="doc__subtitle">{{ doc.subtitle }}</span>
          </h2>
          <p class="doc__desc">{{ doc.description }}</p>
        </div>
        <KTag tone="accent">v0.2</KTag>
      </div>
    </header>

    <section class="doc__section">
      <div class="doc__section-head">
        <h3 class="doc__section-title">预览</h3>
        <span class="doc__section-hint">实时组件 · 可交互</span>
      </div>
      <div class="doc__demo">
        <component :is="doc.demo" />
      </div>
    </section>

    <section class="doc__section">
      <div class="doc__section-head">
        <h3 class="doc__section-title">使用方法</h3>
        <span class="doc__section-hint">从组件入口按需引入</span>
      </div>
      <KCodeBlock :code="doc.usage" language="vue" :filename="`${doc.title} 示例`" />
    </section>

    <section v-if="doc.props?.length || doc.events?.length || doc.slots?.length || doc.methods?.length" class="doc__section">
      <div class="doc__section-head">
        <h3 class="doc__section-title">API</h3>
        <span class="doc__section-hint">属性 · 事件 · 插槽 · 方法</span>
      </div>

      <div v-if="doc.props?.length" class="doc__api-block">
        <h4 class="doc__api-title">Props</h4>
        <div class="doc__table-wrap">
          <table class="doc__table">
            <thead>
              <tr>
                <th>属性</th>
                <th>类型</th>
                <th>默认值</th>
                <th>说明</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="prop in doc.props" :key="prop.name">
                <td><code class="doc__code">{{ prop.name }}</code></td>
                <td><code class="doc__code doc__code--type">{{ prop.type }}</code></td>
                <td><code v-if="prop.default" class="doc__code doc__code--muted">{{ prop.default }}</code><span v-else class="doc__muted">—</span></td>
                <td>{{ prop.description }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div v-if="doc.events?.length" class="doc__api-block">
        <h4 class="doc__api-title">Events</h4>
        <div class="doc__table-wrap">
          <table class="doc__table">
            <thead>
              <tr>
                <th>事件</th>
                <th>参数</th>
                <th>说明</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="event in doc.events" :key="event.name">
                <td><code class="doc__code">{{ event.name }}</code></td>
                <td><code v-if="event.payload" class="doc__code doc__code--type">{{ event.payload }}</code><span v-else class="doc__muted">—</span></td>
                <td>{{ event.description }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div v-if="doc.slots?.length" class="doc__api-block">
        <h4 class="doc__api-title">Slots</h4>
        <div class="doc__table-wrap">
          <table class="doc__table">
            <thead>
              <tr>
                <th>插槽</th>
                <th>说明</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="slot in doc.slots" :key="slot.name">
                <td><code class="doc__code">{{ slot.name }}</code></td>
                <td>{{ slot.description }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div v-if="doc.methods?.length" class="doc__api-block">
        <h4 class="doc__api-title">Methods</h4>
        <div class="doc__table-wrap">
          <table class="doc__table">
            <thead>
              <tr>
                <th>方法</th>
                <th>说明</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="method in doc.methods" :key="method.name">
                <td><code class="doc__code">{{ method.name }}</code></td>
                <td>{{ method.description }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <section v-if="doc.notes?.length" class="doc__section">
      <div class="doc__section-head">
        <h3 class="doc__section-title">设计要点</h3>
        <span class="doc__section-hint">视觉、交互与可访问性约定</span>
      </div>
      <ul class="doc__notes">
        <li v-for="note in doc.notes" :key="note" class="doc__note">
          <KIcon name="check" :size="14" />
          <span>{{ note }}</span>
        </li>
      </ul>
    </section>

    <footer class="doc__pager">
      <KButton v-if="prev" variant="outline" @click="go(prev.id)">
        <template #leading><KIcon name="chevron-left" :size="15" /></template>
        {{ prev.name }}
      </KButton>
      <span v-else />
      <KButton v-if="next" variant="outline" @click="go(next.id)">
        {{ next.name }}
        <template #trailing><KIcon name="chevron-right" :size="15" /></template>
      </KButton>
    </footer>
  </article>
</template>

<style scoped>
.doc {
  display: flex;
  flex-direction: column;
  gap: 28px;
  min-width: 0;
}

.doc__hero {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.doc__eyebrow {
  display: flex;
  align-items: center;
  gap: 6px;
  font: var(--kl-type-12);
  color: var(--kl-fg-3);
}

.doc__crumb {
  color: var(--kl-fg-3);
  font: inherit;
  cursor: pointer;
  border-radius: var(--kl-radius-xs);
}

@media (hover: hover) {
  .doc__crumb:hover {
    color: var(--kl-fg-1);
  }
}

.doc__crumb:focus-visible {
  outline: var(--kl-focus-ring) solid var(--kl-accent);
  outline-offset: 2px;
}

.doc__current {
  color: var(--kl-fg-1);
}

.doc__title-row {
  display: flex;
  align-items: flex-start;
  gap: 14px;
}

.doc__icon {
  flex: none;
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: var(--kl-radius-md);
  background: var(--kl-bg-card);
  border: var(--kl-hairline) solid var(--kl-line-2);
  color: var(--kl-fg-1);
}

.doc__heading {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.doc__title {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 8px;
  margin: 0;
  font: var(--kl-type-24);
  color: var(--kl-fg-1);
  letter-spacing: -0.01em;
}

.doc__subtitle {
  font: var(--kl-type-16);
  font-weight: 400;
  color: var(--kl-fg-3);
}

.doc__desc {
  margin: 0;
  max-width: 680px;
  font: var(--kl-type-14);
  line-height: 22px;
  color: var(--kl-fg-2);
}

.doc__section {
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
}

.doc__section-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
}

.doc__section-title {
  margin: 0;
  font: var(--kl-type-16-strong);
  font-weight: 600;
  color: var(--kl-fg-1);
}

.doc__section-hint {
  font: var(--kl-type-12);
  color: var(--kl-fg-3);
}

.doc__demo {
  padding: 22px;
  border-radius: var(--kl-radius-xl);
  background: var(--kl-bg-card);
  border: var(--kl-hairline) solid var(--kl-line-2);
  min-width: 0;
}

.doc__api-block {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
}

.doc__api-title {
  margin: 0;
  font: var(--kl-type-13-strong);
  color: var(--kl-fg-2);
}

.doc__table-wrap {
  overflow-x: auto;
  border-radius: var(--kl-radius-lg);
  border: var(--kl-hairline) solid var(--kl-line-2);
  background: var(--kl-bg-card);
}

.doc__table {
  width: 100%;
  min-width: 560px;
  border-collapse: collapse;
  font: var(--kl-type-13);
  color: var(--kl-fg-2);
}

.doc__table th {
  padding: 10px 14px;
  text-align: left;
  font: var(--kl-type-12-strong);
  color: var(--kl-fg-3);
  border-bottom: var(--kl-hairline) solid var(--kl-line-2);
  white-space: nowrap;
}

.doc__table td {
  padding: 10px 14px;
  vertical-align: top;
  border-bottom: var(--kl-hairline) solid var(--kl-line-1);
  line-height: 20px;
}

.doc__table tr:last-child td {
  border-bottom: 0;
}

.doc__code {
  font-family: var(--kl-font-mono);
  font-size: calc(12px * var(--kl-text-scale));
  line-height: calc(18px * var(--kl-text-scale));
  color: var(--kl-fg-1);
  white-space: nowrap;
}

.doc__code--type {
  color: var(--kl-fg-link);
  white-space: normal;
}

.doc__code--muted {
  color: var(--kl-fg-3);
}

.doc__muted {
  color: var(--kl-fg-4);
}

.doc__notes {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 16px 18px;
  border-radius: var(--kl-radius-xl);
  background: var(--kl-bg-card);
  border: var(--kl-hairline) solid var(--kl-line-2);
}

.doc__note {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  font: var(--kl-type-13);
  line-height: 20px;
  color: var(--kl-fg-2);
}

.doc__note :deep(.k-icon) {
  margin-top: 3px;
  color: var(--kl-ok);
}

.doc__pager {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-top: 8px;
  border-top: var(--kl-hairline) solid var(--kl-line-2);
}

@media (max-width: 640px) {
  .doc__demo {
    padding: 16px;
  }
  .doc__section-head {
    flex-direction: column;
    gap: 2px;
  }
}
</style>
