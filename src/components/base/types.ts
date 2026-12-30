export interface KSegmentOption {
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
