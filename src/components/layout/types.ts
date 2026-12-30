import type { IconName } from '@/components/base/icons'

export interface SidebarEntry {
  id: string
  label: string
  icon: IconName
  meta?: string
}

export interface SidebarGroup {
  label: string
  entries: SidebarEntry[]
  /** 分组标题是否可点击折叠 */
  collapsible?: boolean
  /** 折叠分组的初始展开状态，默认展开 */
  defaultOpen?: boolean
}
