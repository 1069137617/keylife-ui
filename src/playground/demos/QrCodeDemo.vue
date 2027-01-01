<script setup lang="ts">
import { computed, ref, useTemplateRef } from 'vue'
import {
  KButton,
  KInput,
  KQrCode,
  KSegment,
  encodeQr,
  getQrMaxByteCapacity,
  type KSegmentOption,
  type QrErrorLevel,
} from '@/components/base'
import { useToast } from '@/composables/useToast'

const { show } = useToast()

const value = ref('https://keylife.example/docs')
const level = ref<QrErrorLevel>('M')
const size = ref('160')

const levelOptions: KSegmentOption[] = [
  { label: 'L · 7%', value: 'L' },
  { label: 'M · 15%', value: 'M' },
  { label: 'Q · 25%', value: 'Q' },
  { label: 'H · 30%', value: 'H' },
]

const sizeOptions: KSegmentOption[] = [
  { label: '128', value: '128' },
  { label: '160', value: '160' },
  { label: '200', value: '200' },
]

const levelPercent: Record<QrErrorLevel, number> = { L: 7, M: 15, Q: 25, H: 30 }

const presets: { label: string; value: string }[] = [
  { label: '网址', value: 'https://keylife.example/docs' },
  { label: '文本', value: 'KeyLife UI · 原生二维码生成组件' },
  { label: 'Wi-Fi', value: 'WIFI:T:WPA;S:KeyLife;P:keylife123;;' },
  { label: '名片', value: 'BEGIN:VCARD\nVERSION:3.0\nN:KeyLife\nFN:KeyLife UI\nEND:VCARD' },
]

const qrRef = useTemplateRef<{ download: (filename?: string) => void }>('qr')

const info = computed(() => {
  try {
    const qr = encodeQr(value.value, level.value)
    return {
      version: qr.version,
      modules: qr.size,
      mask: qr.mask,
      capacity: getQrMaxByteCapacity(level.value),
      bytes: new TextEncoder().encode(value.value).length,
      error: '',
    }
  } catch (error) {
    return {
      version: 0,
      modules: 0,
      mask: 0,
      capacity: getQrMaxByteCapacity(level.value),
      bytes: new TextEncoder().encode(value.value).length,
      error: error instanceof Error ? error.message : '无法生成二维码',
    }
  }
})

function exportSvg() {
  if (info.value.error) return
  const name = `keylife-qr-v${info.value.version}.svg`
  qrRef.value?.download(name)
  show(`已导出 ${name}`)
}
</script>

<template>
  <div class="demo-stack">
    <div class="demo-row">
      <KSegment v-model="level" :options="levelOptions" size="sm" aria-label="纠错等级" />
      <KSegment v-model="size" :options="sizeOptions" size="sm" aria-label="二维码尺寸" />
    </div>

    <div class="qr-demo">
      <div class="qr-demo__stage">
        <KQrCode
          ref="qr"
          :value="value"
          :level="level"
          :size="Number(size)"
          label="示例二维码"
        />
        <span class="qr-demo__caption">扫码查看当前内容</span>
      </div>

      <div class="qr-demo__panel">
        <KInput
          v-model="value"
          label="二维码内容"
          placeholder="输入网址、文本或 Wi-Fi 配置串"
          clearable
        />

        <div class="demo-row">
          <KButton
            v-for="preset in presets"
            :key="preset.label"
            variant="outline"
            size="sm"
            @click="value = preset.value"
          >
            {{ preset.label }}
          </KButton>
        </div>

        <dl v-if="!info.error" class="qr-meta">
          <div class="qr-meta__item">
            <dt>版本</dt>
            <dd>v{{ info.version }} · {{ info.modules }} × {{ info.modules }} 模块</dd>
          </div>
          <div class="qr-meta__item">
            <dt>纠错</dt>
            <dd>{{ level }} · 可恢复约 {{ levelPercent[level] }}%</dd>
          </div>
          <div class="qr-meta__item">
            <dt>掩码</dt>
            <dd>#{{ info.mask }}</dd>
          </div>
          <div class="qr-meta__item">
            <dt>内容</dt>
            <dd>{{ info.bytes }} / {{ info.capacity }} 字节</dd>
          </div>
        </dl>
        <p v-else class="qr-error">{{ info.error }}</p>

        <div class="demo-row">
          <KButton variant="primary" size="sm" :disabled="Boolean(info.error)" @click="exportSvg">
            下载 SVG
          </KButton>
          <span class="demo-note">内容变化时自动重新编码，纯原生实现、无第三方依赖。</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.qr-demo {
  display: grid;
  grid-template-columns: minmax(0, auto) minmax(0, 1fr);
  gap: 24px;
  align-items: start;
}

.qr-demo__stage {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding: 20px;
  border-radius: var(--kl-radius-xl);
  background: var(--kl-bg-card);
  border: var(--kl-hairline) solid var(--kl-line-2);
}

.qr-demo__caption {
  font: var(--kl-type-12);
  color: var(--kl-fg-3);
}

.qr-demo__panel {
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-width: 0;
}

.qr-meta {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px 16px;
  margin: 0;
  padding: 12px 14px;
  border-radius: var(--kl-radius-md);
  background: var(--kl-bg-card);
  border: var(--kl-hairline) solid var(--kl-line-2);
}

.qr-meta__item {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.qr-meta__item dt {
  font: var(--kl-type-11-strong);
  color: var(--kl-fg-3);
}

.qr-meta__item dd {
  margin: 0;
  font: var(--kl-type-13);
  color: var(--kl-fg-1);
  font-variant-numeric: tabular-nums;
  word-break: break-word;
}

.qr-error {
  margin: 0;
  padding: 10px 14px;
  border-radius: var(--kl-radius-md);
  background: var(--kl-danger-wash);
  font: var(--kl-type-13);
  color: var(--kl-danger);
}

@media (max-width: 720px) {
  .qr-demo {
    grid-template-columns: minmax(0, 1fr);
  }
  .qr-demo__stage {
    justify-self: start;
  }
}
</style>
