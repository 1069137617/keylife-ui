<script setup lang="ts">
import { computed, ref } from 'vue'
import KIcon from './KIcon.vue'
import { highlightCode, resolveLanguage } from './highlight'

const props = withDefaults(
  defineProps<{
    code: string
    /** 语言 id 或别名；'auto' 或不传时自动识别 */
    language?: string
    filename?: string
    showLineNumbers?: boolean
  }>(),
  {
    language: 'auto',
    filename: '',
    showLineNumbers: true,
  },
)

const copied = ref(false)

/** 解析最终语言：显式指定优先，否则按内容特征识别 */
const resolved = computed(() => resolveLanguage(props.language, props.code))

/** 去掉末尾换行，避免多出一个空行；行尾换行符统一 */
const source = computed(() => props.code.replace(/\r\n?/g, '\n').replace(/\n$/, ''))

const lines = computed(() => highlightCode(source.value, resolved.value.id))

const bannerLabel = computed(() => {
  if (props.filename) return props.filename
  return resolved.value.detected ? `${resolved.value.label} · 自动识别` : resolved.value.label
})

async function copy() {
  copied.value = true
  window.setTimeout(() => (copied.value = false), 1600)
  try {
    await navigator.clipboard.writeText(props.code)
  } catch {
    /* 剪贴板不可用时仍给出反馈 */
  }
}
</script>

<template>
  <figure
    class="k-code"
    :data-language="resolved.id"
    :data-language-detected="resolved.detected ? 'true' : 'false'"
  >
    <figcaption class="k-code__banner">
      <span class="k-code__lang">{{ bannerLabel }}</span>
      <button
        type="button"
        class="k-code__copy"
        :aria-label="copied ? '已复制' : '复制代码'"
        @click="copy"
      >
        <KIcon :name="copied ? 'check' : 'copy'" :size="14" />
        <span>{{ copied ? '已复制' : '复制' }}</span>
      </button>
    </figcaption>
    <pre class="k-code__pre" :class="{ 'has-gutter': showLineNumbers }"><code><span
          v-for="(line, index) in lines"
          :key="index"
          class="k-code__line"
        ><span v-if="showLineNumbers" class="k-code__no">{{ index + 1 }}</span><template v-if="line.length"><span
            v-for="(token, tokenIndex) in line"
            :key="tokenIndex"
            class="k-code__tok"
            :class="`k-code__tok--${token.type}`"
          >{{ token.text }}</span></template><template v-else>{{ ' ' }}</template></span></code></pre>
  </figure>
</template>

<style scoped>
.k-code {
  margin: 0;
  overflow: hidden;
  border-radius: var(--kl-radius-lg);
  background: var(--kl-code-bg);
}

.k-code__banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 18px 8px 22px;
  background: var(--kl-code-banner);
  color: var(--kl-fg-3);
  font: var(--kl-type-11-strong);
  font-weight: 500;
}

.k-code__copy {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 6px;
  border-radius: var(--kl-radius-sm);
  color: var(--kl-fg-2);
  font: var(--kl-type-12);
  cursor: pointer;
}

@media (hover: hover) {
  .k-code__copy:hover {
    background: var(--kl-bg-hover);
    color: var(--kl-fg-1);
  }
}

.k-code__copy:focus-visible {
  outline: var(--kl-focus-ring) solid var(--kl-accent);
  outline-offset: 2px;
}

.k-code__pre {
  margin: 0;
  padding: 6px 22px 20px;
  overflow-x: auto;
  font-family: var(--kl-font-mono);
  font-size: calc(11px + var(--kl-code-delta, 0px));
  line-height: calc(19px + var(--kl-code-delta, 0px));
  color: var(--kl-fg-1);
}

.k-code__pre.has-gutter {
  padding-left: 0;
}

.k-code__line {
  display: block;
  min-width: max-content;
}

.k-code__no {
  display: inline-block;
  width: 30px;
  padding-right: 10px;
  color: var(--kl-fg-4);
  text-align: right;
  user-select: none;
}

/* ------------------------------------------------------------------ 语法着色 */
.k-code__tok--keyword {
  color: var(--kl-code-keyword);
}

.k-code__tok--string {
  color: var(--kl-code-string);
}

.k-code__tok--number,
.k-code__tok--boolean {
  color: var(--kl-code-number);
}

.k-code__tok--comment {
  color: var(--kl-code-comment);
  font-style: italic;
}

.k-code__tok--tag {
  color: var(--kl-code-tag);
}

.k-code__tok--attr {
  color: var(--kl-code-attr);
}

.k-code__tok--property {
  color: var(--kl-code-property);
}

.k-code__tok--function {
  color: var(--kl-code-function);
}

.k-code__tok--type {
  color: var(--kl-code-type);
}

.k-code__tok--variable {
  color: var(--kl-code-variable);
}

.k-code__tok--operator {
  color: var(--kl-code-operator);
}

.k-code__tok--punctuation {
  color: var(--kl-code-punctuation);
}

.k-code__tok--regex {
  color: var(--kl-code-regex);
}

.k-code__tok--meta {
  color: var(--kl-code-meta);
}
</style>
