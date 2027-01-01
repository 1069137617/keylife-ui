<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  KButton,
  KCodeBlock,
  KSegment,
  resolveLanguage,
  type KSegmentOption,
} from '@/components/base'

const mode = ref('auto')
const current = ref(0)

const modeOptions: KSegmentOption[] = [
  { label: '自动识别', value: 'auto' },
  { label: 'Vue', value: 'vue' },
  { label: 'TypeScript', value: 'ts' },
  { label: 'JSON', value: 'json' },
  { label: 'CSS', value: 'css' },
  { label: 'Shell', value: 'bash' },
  { label: 'Python', value: 'python' },
]

const samples = [
  {
    label: 'Vue 组件',
    filename: 'SaveButton.vue',
    code: `<script setup lang="ts">
import { ref } from 'vue'
import { KButton } from '@/components/base'

const saving = ref(false)

// 模拟一次异步保存
async function save() {
  saving.value = true
  await new Promise((resolve) => setTimeout(resolve, 800))
  saving.value = false
}
<\/script>

<template>
  <KButton variant="primary" :loading="saving" @click="save">
    {{ saving ? '保存中…' : '保存更改' }}
  </KButton>
</template>

<style scoped>
.k-actions {
  display: flex;
  gap: 8px;
}
</style>`,
  },
  {
    label: 'TypeScript',
    filename: 'summarize.ts',
    code: `interface ChartPoint {
  label: string
  value: number
}

// 按时间范围汇总数据
export function summarize(points: ChartPoint[], days = 7): number {
  const recent = points.slice(-days)
  return recent.reduce((total, point) => total + point.value, 0)
}`,
  },
  {
    label: 'JSON 配置',
    filename: 'keylife.json',
    code: `{
  "name": "KeyLife UI",
  "version": "0.1.0",
  "theme": { "default": "light", "accent": "#4176e6" },
  "features": ["components", "charts", "qrcode"]
}`,
  },
  {
    label: 'CSS 样式',
    filename: 'code.css',
    code: `.k-code__pre {
  margin: 0;
  padding: 6px 22px 20px;
  overflow-x: auto;
  color: var(--kl-fg-1);
}

@media (prefers-reduced-motion: reduce) {
  .k-code__tok {
    transition: none;
  }
}`,
  },
  {
    label: 'Shell 命令',
    filename: 'verify.sh',
    code: `# 启动文档站并运行交互验收
npm install
npm run dev -- --port 5173

export KL_BASE_URL="http://127.0.0.1:5173"
node scripts/verify.mjs`,
  },
  {
    label: 'Python',
    filename: 'count_languages.py',
    code: `from collections import Counter

def count_languages(files: list[str]) -> Counter:
    """统计每种后缀的文件数量"""
    suffixes = (path.rsplit(".", 1)[-1] for path in files)
    return Counter(suffixes)`,
  },
]

const resolved = computed(() => resolveLanguage(mode.value, samples[current.value].code))

function select(index: number) {
  current.value = index
  mode.value = 'auto'
}
</script>

<template>
  <div class="demo-stack">
    <div class="demo-row">
      <KSegment v-model="mode" :options="modeOptions" size="sm" aria-label="语言模式" />
    </div>

    <div class="demo-row">
      <KButton
        v-for="(sample, index) in samples"
        :key="sample.label"
        :variant="index === current ? 'primary' : 'outline'"
        size="sm"
        @click="select(index)"
      >
        {{ sample.label }}
      </KButton>
    </div>

    <KCodeBlock
      :code="samples[current].code"
      :language="mode"
      :filename="samples[current].filename"
    />

    <p class="demo-note">
      当前高亮语言：{{ resolved.label }}{{ resolved.detected ? '（自动识别）' : '（手动指定）' }}。语言模式选「自动识别」时会根据内容特征推断；手动指定则强制按所选语言着色。
    </p>
  </div>
</template>
