export { default as KButton } from './KButton.vue'
export { default as KCard } from './KCard.vue'
export { default as KCheckbox } from './KCheckbox.vue'
export { default as KCodeBlock } from './KCodeBlock.vue'
export { default as KIcon } from './KIcon.vue'
export { default as KImagePreview } from './KImagePreview.vue'
export { default as KInput } from './KInput.vue'
export { default as KMenu } from './KMenu.vue'
export { default as KMenuItem } from './KMenuItem.vue'
export { default as KModal } from './KModal.vue'
export { default as KOtpInput } from './KOtpInput.vue'
export { default as KPreload } from './KPreload.vue'
export { default as KQrCode } from './KQrCode.vue'
export { default as KSegment } from './KSegment.vue'
export { default as KStateDot } from './KStateDot.vue'
export { default as KSwitch } from './KSwitch.vue'
export { default as KTag } from './KTag.vue'
export { default as KToast } from './KToast.vue'
export { default as KTooltip } from './KTooltip.vue'
export { ICONS, type IconName } from './icons'
export type { KSegmentOption, PreviewImage } from './types'
export {
  AUTO_LANGUAGE,
  CODE_LANGUAGES,
  detectLanguage,
  getLanguageLabel,
  highlightCode,
  normalizeLanguage,
  resolveLanguage,
  type CodeLanguageId,
  type CodeLanguageOption,
  type CodeToken,
  type CodeTokenType,
  type ResolvedLanguage,
} from './highlight'
export {
  encodeQr,
  getQrByteCapacity,
  getQrMaxByteCapacity,
  QR_MAX_VERSION,
  type QrCode,
  type QrErrorLevel,
} from './qr'
