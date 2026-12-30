<script setup lang="ts">
import { reactive } from 'vue'
import KIcon from '@/components/base/KIcon.vue'
import KSidebarItem from './KSidebarItem.vue'
import type { SidebarGroup } from './types'

const props = withDefaults(
  defineProps<{
    brand?: string
    logo?: string
    groups?: SidebarGroup[]
    activeId?: string
    rail?: boolean
    settingsLabel?: string
  }>(),
  {
    brand: 'KeyLife',
    logo: '',
    groups: () => [],
    activeId: '',
    rail: false,
    settingsLabel: '设置',
  },
)

const collapsedGroups = reactive(new Set<string>())
for (const group of props.groups) {
  if (group.collapsible !== false && group.defaultOpen === false) collapsedGroups.add(group.label)
}

function isCollapsed(group: SidebarGroup) {
  return group.collapsible !== false && collapsedGroups.has(group.label)
}

function toggleGroup(group: SidebarGroup) {
  if (collapsedGroups.has(group.label)) collapsedGroups.delete(group.label)
  else collapsedGroups.add(group.label)
}

defineEmits<{
  select: [id: string]
  settings: []
  toggle: []
}>()
</script>

<template>
  <div class="k-sidebar" :class="{ 'is-rail': rail }">
    <div class="k-sidebar__brand">
      <span
        v-if="!rail"
        class="k-sidebar__logo"
        :class="{ 'k-sidebar__logo--image': logo }"
        aria-hidden="true"
      >
        <img v-if="logo" class="k-sidebar__logo-img" :src="logo" alt="" draggable="false" />
        <span v-else class="k-sidebar__logo-mark" />
      </span>
      <span v-if="!rail" class="k-sidebar__name">{{ brand }}</span>
      <button
        type="button"
        class="k-sidebar__icon-btn"
        :aria-label="rail ? '展开侧栏' : '收起侧栏'"
        @click="$emit('toggle')"
      >
        <KIcon :name="rail ? 'chevron-right' : 'chevron-left'" :size="16" />
      </button>
    </div>

    <nav class="k-sidebar__nav" aria-label="侧栏导航">
      <section v-for="group in groups" :key="group.label" class="k-sidebar__group">
        <template v-if="!rail">
          <button
            v-if="group.collapsible !== false"
            type="button"
            class="k-sidebar__group-toggle"
            :aria-expanded="!isCollapsed(group)"
            @click="toggleGroup(group)"
          >
            <span class="k-sidebar__group-title">{{ group.label }}</span>
            <KIcon
              name="chevron-down"
              :size="13"
              class="k-sidebar__group-chevron"
              :class="{ 'is-collapsed': isCollapsed(group) }"
            />
          </button>
          <h3 v-else class="k-sidebar__group-title k-sidebar__group-title--static">{{ group.label }}</h3>
        </template>

        <div class="k-sidebar__entries" :class="{ 'is-collapsed': !rail && isCollapsed(group) }">
          <div class="k-sidebar__entries-inner">
            <KSidebarItem
              v-for="entry in group.entries"
              :key="entry.id"
              :active="entry.id === activeId"
              :rail="rail"
              :title="rail ? entry.label : undefined"
              @select="$emit('select', entry.id)"
            >
              <template #icon>
                <KIcon :name="entry.icon" :size="16" />
              </template>
              {{ entry.label }}
              <template v-if="entry.meta" #trailing>{{ entry.meta }}</template>
            </KSidebarItem>
          </div>
        </div>
      </section>
    </nav>

    <div class="k-sidebar__footer">
      <KSidebarItem :rail="rail" :title="rail ? settingsLabel : undefined" @select="$emit('settings')">
        <template #icon><KIcon name="settings" :size="16" /></template>
        {{ settingsLabel }}
      </KSidebarItem>
    </div>
  </div>
</template>

<style scoped>
.k-sidebar {
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: 6px 8px;
  background: var(--kl-bg-sidebar);
  color: var(--kl-fg-1);
  font-size: calc(14px * var(--kl-text-scale));
}

.k-sidebar.is-rail {
  align-items: center;
  padding: 12px 10px 6px;
}

.k-sidebar__brand {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 60px;
  padding: 8px 0 8px 8px;
}

.k-sidebar.is-rail .k-sidebar__brand {
  flex-direction: column;
  gap: 10px;
  height: auto;
  padding: 0;
}

.k-sidebar__logo {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  border-radius: var(--kl-radius-sm);
  background: var(--kl-ink);
  color: var(--kl-ink-foreground);
}

.k-sidebar__logo-mark {
  width: 12px;
  height: 12px;
  border: 2px solid currentColor;
  border-radius: var(--kl-radius-xs);
  transform: rotate(45deg);
}

.k-sidebar__logo--image {
  overflow: hidden;
  background: transparent;
  border: var(--kl-hairline) solid var(--kl-line-2);
}

.k-sidebar__logo-img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
  pointer-events: none;
}

.k-sidebar__name {
  flex: 1;
  font: var(--kl-type-16-strong);
  font-weight: 600;
  letter-spacing: 0.01em;
}

.k-sidebar__icon-btn {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  border-radius: var(--kl-radius-sm);
  color: var(--kl-fg-2);
  cursor: pointer;
}

@media (hover: hover) {
  .k-sidebar__icon-btn:hover {
    background: var(--kl-bg-hover);
    color: var(--kl-fg-1);
  }
}

.k-sidebar__nav {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding-top: 4px;
}

.k-sidebar.is-rail .k-sidebar__nav {
  width: 100%;
  align-items: center;
}

.k-sidebar__group {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.k-sidebar.is-rail .k-sidebar__group {
  width: 100%;
  align-items: center;
}

.k-sidebar__group-toggle {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  width: 100%;
  padding: 6px 10px 4px;
  border: 0;
  border-radius: var(--kl-radius-sm);
  background: transparent;
  color: var(--kl-fg-3);
  cursor: pointer;
  text-align: left;
}

@media (hover: hover) {
  .k-sidebar__group-toggle:hover {
    color: var(--kl-fg-1);
  }
}

.k-sidebar__group-toggle:focus-visible {
  outline: var(--kl-focus-ring) solid var(--kl-accent);
  outline-offset: -2px;
}

.k-sidebar__group-title {
  margin: 0;
  font: var(--kl-type-12-strong);
  color: inherit;
}

.k-sidebar__group-title--static {
  padding: 6px 10px 4px;
  color: var(--kl-fg-3);
}

.k-sidebar__group-chevron {
  color: var(--kl-fg-4);
  transition: transform var(--kl-dur-fast) ease;
}

.k-sidebar__group-chevron.is-collapsed {
  transform: rotate(-90deg);
}

.k-sidebar__entries {
  display: grid;
  grid-template-rows: 1fr;
  transition: grid-template-rows var(--kl-dur) var(--kl-ease);
}

.k-sidebar__entries.is-collapsed {
  grid-template-rows: 0fr;
}

.k-sidebar__entries-inner {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-height: 0;
  overflow: hidden;
}

.k-sidebar.is-rail .k-sidebar__entries-inner {
  width: 100%;
  align-items: center;
}

.k-sidebar.is-rail .k-sidebar__entries {
  width: 100%;
}

@media (prefers-reduced-motion: reduce) {
  .k-sidebar__entries,
  .k-sidebar__group-chevron {
    transition: none;
  }
}

.k-sidebar__footer {
  padding-top: 8px;
}

.k-sidebar.is-rail .k-sidebar__footer {
  width: 100%;
}
</style>
