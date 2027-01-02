import type { IconName } from './icons'

export interface KSegmentOption {
  label: string
  value: string
  disabled?: boolean
}

/** 标签页中的单个标签 */
export interface KTabItem {
  label: string
  value: string
  icon?: IconName
  disabled?: boolean
}

/** 下拉选择中的单个选项 */
export interface KSelectOption {
  label: string
  value: string
  disabled?: boolean
}

/** 图片预览中的单张图片 */
export interface PreviewImage {
  src: string
  alt?: string
  caption?: string
}

/** Markdown 编辑器的视图模式 */
export type MarkdownEditorMode = 'edit' | 'split' | 'preview'

/** 单选框组中的单个选项 */
export interface KRadioOption {
  label: string
  value: string
  /** 选项下方的补充说明 */
  description?: string
  disabled?: boolean
}
