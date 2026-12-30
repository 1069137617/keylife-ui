/**
 * KeyLife UI 代码高亮引擎
 *
 * 纯 TypeScript 原生实现，不依赖 highlight.js / Shiki 等第三方库。
 * 提供：语言别名归一化、基于特征规则的自动识别、按语言分词。
 * 输出带类型的 token 列表，由 KCodeBlock 渲染为多色代码。
 */

export type CodeTokenType =
  | 'plain'
  | 'keyword'
  | 'string'
  | 'number'
  | 'boolean'
  | 'comment'
  | 'tag'
  | 'attr'
  | 'property'
  | 'function'
  | 'operator'
  | 'punctuation'
  | 'type'
  | 'variable'
  | 'regex'
  | 'meta'

export interface CodeToken {
  type: CodeTokenType
  text: string
}

export type CodeLanguageId =
  | 'vue'
  | 'html'
  | 'css'
  | 'js'
  | 'ts'
  | 'json'
  | 'bash'
  | 'powershell'
  | 'python'
  | 'sql'
  | 'yaml'
  | 'markdown'
  | 'text'

export interface CodeLanguageOption {
  id: CodeLanguageId
  label: string
  /** 大小写不敏感的别名，供 language 属性使用 */
  aliases: string[]
}

/** language 属性传入该值（或不传）时启用自动识别 */
export const AUTO_LANGUAGE = 'auto'

export const CODE_LANGUAGES: CodeLanguageOption[] = [
  { id: 'vue', label: 'Vue', aliases: ['vue', 'sfc'] },
  { id: 'ts', label: 'TypeScript', aliases: ['ts', 'typescript', 'tsx'] },
  { id: 'js', label: 'JavaScript', aliases: ['js', 'javascript', 'jsx', 'mjs'] },
  { id: 'html', label: 'HTML', aliases: ['html', 'htm', 'xml'] },
  { id: 'css', label: 'CSS', aliases: ['css', 'scss', 'less'] },
  { id: 'json', label: 'JSON', aliases: ['json', 'jsonc'] },
  { id: 'bash', label: 'Shell', aliases: ['bash', 'sh', 'shell', 'zsh', 'terminal', 'console'] },
  { id: 'powershell', label: 'PowerShell', aliases: ['powershell', 'ps1', 'pwsh'] },
  { id: 'python', label: 'Python', aliases: ['python', 'py'] },
  { id: 'sql', label: 'SQL', aliases: ['sql'] },
  { id: 'yaml', label: 'YAML', aliases: ['yaml', 'yml'] },
  { id: 'markdown', label: 'Markdown', aliases: ['markdown', 'md'] },
  { id: 'text', label: '纯文本', aliases: ['text', 'txt', 'plain', 'plaintext'] },
]

function labelOf(id: CodeLanguageId): string {
  return CODE_LANGUAGES.find((item) => item.id === id)?.label ?? '纯文本'
}

/** 把 language 归一化为受支持的 id；auto / 空值返回 null，未知语言回退 text */
export function normalizeLanguage(language: string | undefined | null): CodeLanguageId | null {
  if (!language) return null
  const value = language.trim().toLowerCase()
  if (!value || value === AUTO_LANGUAGE) return null
  for (const item of CODE_LANGUAGES) {
    if (item.id === value || item.aliases.includes(value)) return item.id
  }
  return 'text'
}

/** 语言显示名；auto 返回「自动识别」 */
export function getLanguageLabel(language: string): string {
  const normalized = normalizeLanguage(language)
  return normalized ? labelOf(normalized) : '自动识别'
}

export interface ResolvedLanguage {
  /** 最终用于高亮的语言 id */
  id: CodeLanguageId
  label: string
  /** 是否由自动识别得出 */
  detected: boolean
}

/** 解析 language 属性：显式指定优先，其次自动识别 */
export function resolveLanguage(language: string | undefined, code: string): ResolvedLanguage {
  const normalized = normalizeLanguage(language)
  if (normalized) return { id: normalized, label: labelOf(normalized), detected: false }
  const id = detectLanguage(code)
  return { id, label: labelOf(id), detected: true }
}

/** 依据代码特征推断语言；无法判断时返回 text */
export function detectLanguage(code: string): CodeLanguageId {
  const source = code.replace(/\r\n?/g, '\n').trim()
  if (!source) return 'text'

  // Vue 单文件组件
  if (/^<template[\s>]/m.test(source) && /<\/template>/i.test(source)) return 'vue'
  if (/<script\s+setup\b/i.test(source) && /<\/script>/i.test(source)) return 'vue'

  // JSON：整段可被解析
  if (/^[{[]/.test(source)) {
    try {
      JSON.parse(source)
      return 'json'
    } catch {
      /* 继续按其他语言判断 */
    }
  }

  // HTML / XML
  if (/^<!doctype\s+html/i.test(source) || /<html[\s>]/i.test(source)) return 'html'
  if (
    /<(?:div|span|section|article|header|footer|main|nav|ul|ol|li|table|form|input|button|img|a|p|h[1-6]|template)\b[^>]*>/i.test(
      source,
    ) &&
    !/^\s*(?:const|let|var|function|import|export)\b/m.test(source)
  ) {
    return 'html'
  }

  // CSS
  if (/@(?:media|import|keyframes|supports|font-face|layer|container)\b/.test(source)) return 'css'
  if (/^\s*[.#]?[A-Za-z][\w-]*[^{}()=;\n]*\{[^{}()=;\n]*:[^{}()=;\n]*;[^{}()=;\n]*\}/m.test(source)) {
    return 'css'
  }

  // PowerShell：cmdlet、param 块、$env:
  if (
    /\b(?:Get|Set|New|Remove|Write|Select|Where|ForEach|Install|Start|Stop|Import|Export|Test|Invoke|Out|Add|Clear|Copy|Move|Join|Split|Format|ConvertTo|ConvertFrom)-[A-Z]\w+/.test(
      source,
    ) ||
    /^\s*param\s*\(/mi.test(source) ||
    /\$env:\w+/i.test(source)
  ) {
    return 'powershell'
  }

  // Python
  if (/^\s*(?:async\s+)?def\s+\w+\s*\([^)]*\)\s*(?:->[^:]+)?:\s*$/m.test(source)) return 'python'
  if (/^\s*(?:from\s+[\w.]+\s+)?import\s+[\w.,\s*]+$/m.test(source) && !/[;{}]/.test(source)) {
    return 'python'
  }
  if (/^\s*(?:if|elif|else|for|while|try|except|finally|with|class)\b[^\n{]*:\s*$/m.test(source)) {
    return 'python'
  }

  // Shell（在 JS 之前判断：shell 脚本里同样会出现 export 等关键字）
  if (/^#!\s*\/(?:usr\/bin\/env\s+)?(?:ba|z|da)?sh\b/m.test(source)) return 'bash'
  if (/^export\s+[A-Z_][A-Z0-9_]*=/m.test(source)) return 'bash'
  if (
    /^(?:npm|pnpm|yarn|npx|git|cd|echo|curl|wget|mkdir|rm|cp|mv|chmod|sudo|docker|pip|python3?|node|vite|tsc|cat|ls|grep|find|tar|ssh)\s+\S/m.test(
      source,
    )
  ) {
    return 'bash'
  }

  // Markdown：按特征计分，至少两个信号才算，避免把带注释的脚本误判为 Markdown
  let markdownScore = 0
  if (/^#{1,6}\s+\S/m.test(source)) markdownScore += 1
  if (/```/.test(source)) markdownScore += 2
  if (/^[ \t]*[-*+]\s+\S/m.test(source)) markdownScore += 1
  if (/^\s*>\s+\S/m.test(source)) markdownScore += 1
  if (/\[[^\]\n]+\]\([^)\n]+\)/.test(source)) markdownScore += 1
  if (/\*\*[^*\n]+\*\*/.test(source)) markdownScore += 1
  if (markdownScore >= 2) return 'markdown'

  // TypeScript / JavaScript
  if (
    /\b(?:interface|type)\s+\w+\s*(?:=|extends|\{)/.test(source) ||
    /:\s*(?:string|number|boolean|void|unknown|never|any)\b/.test(source) ||
    /\bimport\s+type\b/.test(source) ||
    /\bas\s+const\b/.test(source) ||
    /\b(?:enum|implements|readonly|declare|namespace)\b/.test(source)
  ) {
    return 'ts'
  }
  if (
    /\b(?:const|let|var|function|import|export|class|return|async|await|new)\b/.test(source) ||
    /=>/.test(source) ||
    /console\.\w+/.test(source)
  ) {
    return 'js'
  }

  // SQL
  if (
    /\b(?:select|insert|update|delete|create|alter|drop)\b[\s\S]*\b(?:from|into|table|set|values|where|join)\b/i.test(
      source,
    )
  ) {
    return 'sql'
  }

  // YAML
  if (/^[ \t]*[\w.-]+:[ \t]*(?:$|[^:{\n])/m.test(source) && !/[{};]/.test(source)) return 'yaml'

  return 'text'
}

/* -------------------------------------------------------------------------- */
/* 分词规则                                                                   */
/* -------------------------------------------------------------------------- */

interface TokenRule {
  type: CodeTokenType
  /** 必须带 y（sticky）标志，配合 lastIndex 从当前位置匹配 */
  pattern: RegExp
}

const JS_KEYWORDS =
  'import|export|from|default|const|let|var|function|return|if|else|for|while|do|switch|case|break|continue|new|class|extends|super|this|try|catch|finally|throw|typeof|instanceof|in|of|delete|void|yield|async|await|static'
const TS_KEYWORDS =
  'interface|type|enum|implements|readonly|public|private|protected|abstract|declare|namespace|module|as|satisfies|keyof|infer|is|override'

function jsRules(ts: boolean): TokenRule[] {
  const keywords = ts ? `${JS_KEYWORDS}|${TS_KEYWORDS}` : JS_KEYWORDS
  return [
    { type: 'comment', pattern: /\/\/[^\n]*|\/\*[\s\S]*?\*\//y },
    {
      type: 'string',
      pattern: /'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\])*`/y,
    },
    {
      type: 'number',
      pattern: /(?:0[xX][\da-fA-F_]+|0[bB][01_]+|0[oO][0-7_]+|\d[\d_]*(?:\.\d+)?(?:[eE][+-]?\d+)?)n?\b/y,
    },
    { type: 'boolean', pattern: /\b(?:true|false|null|undefined|NaN|Infinity)\b/y },
    { type: 'keyword', pattern: new RegExp(`\\b(?:${keywords})\\b`, 'y') },
    { type: 'function', pattern: /\b[A-Za-z_$][\w$]*(?=\s*\()/y },
    { type: 'property', pattern: /(?<=\.)[A-Za-z_$][\w$]*/y },
    { type: 'type', pattern: /\b[A-Z][A-Za-z0-9_$]*\b/y },
    { type: 'punctuation', pattern: /[{}[\]();,.:?]/y },
    { type: 'operator', pattern: /[+\-*/%=<>!&|^~]+/y },
  ]
}

const CSS_RULES: TokenRule[] = [
  { type: 'comment', pattern: /\/\*[\s\S]*?\*\//y },
  { type: 'string', pattern: /'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"/y },
  { type: 'keyword', pattern: /@[\w-]+/y },
  { type: 'number', pattern: /#[\da-fA-F]{3,8}(?![\w-])/y },
  { type: 'number', pattern: /-?\d*\.?\d+(?:px|rem|em|vh|vw|vmin|vmax|%|s|ms|deg|fr|ch|ex|pt)?(?![\w-])/y },
  { type: 'variable', pattern: /--[\w-]+/y },
  { type: 'function', pattern: /[\w-]+(?=\()/y },
  { type: 'tag', pattern: /(?<![\w-])[.#][\w-]+/y },
  { type: 'property', pattern: /(?<![\w-])[a-z-]+(?=\s*:)/y },
  { type: 'punctuation', pattern: /[{}:;,()]/y },
  { type: 'operator', pattern: /[>+~*]/y },
]

const JSON_RULES: TokenRule[] = [
  { type: 'property', pattern: /"(?:\\.|[^"\\\n])*"(?=\s*:)/y },
  { type: 'string', pattern: /"(?:\\.|[^"\\\n])*"/y },
  { type: 'number', pattern: /-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/y },
  { type: 'boolean', pattern: /\b(?:true|false|null)\b/y },
  { type: 'punctuation', pattern: /[{}[\],:]/y },
]

const BASH_RULES: TokenRule[] = [
  { type: 'comment', pattern: /#[^\n]*/y },
  { type: 'string', pattern: /'[^'\n]*'|"(?:\\.|[^"\\\n])*"/y },
  { type: 'variable', pattern: /\$\{[^}\n]*\}|\$[\w@#?*!-]+/y },
  {
    type: 'keyword',
    pattern:
      /\b(?:if|then|else|elif|fi|for|in|do|done|while|case|esac|function|return|export|local|readonly|source|alias|unset|set|shift|exit)\b/y,
  },
  {
    type: 'function',
    pattern:
      /\b(?:npm|pnpm|yarn|npx|node|git|cd|echo|curl|wget|mkdir|rm|cp|mv|chmod|sudo|docker|kubectl|pip|python|cat|ls|grep|sed|awk|touch|find|tar|ssh|scp|brew|apt|vite|tsc)\b/y,
  },
  { type: 'number', pattern: /\b\d+\b/y },
  { type: 'operator', pattern: /&&|\|\||[|&;<>]=?|=/y },
  { type: 'punctuation', pattern: /[()[\]{}]/y },
]

const POWERSHELL_RULES: TokenRule[] = [
  { type: 'comment', pattern: /#[^\n]*/y },
  { type: 'string', pattern: /'[^'\n]*'|"(?:\\.|[^"\\\n])*"/y },
  { type: 'variable', pattern: /\$(?:env:|script:|global:|local:)?\w+/y },
  {
    type: 'keyword',
    pattern:
      /\b(?:if|else|elseif|foreach|for|while|do|until|switch|function|param|return|break|continue|try|catch|finally|throw|in|begin|process|end)\b/iy,
  },
  { type: 'function', pattern: /\b[A-Z][a-z]+(?:-[A-Z][a-z]+)+\b/y },
  { type: 'attr', pattern: /-[A-Za-z]\w*/y },
  { type: 'number', pattern: /\b\d+(?:\.\d+)?\b/y },
  { type: 'operator', pattern: /\|\||&&|[|&;=+\-*/<>!]+/y },
  { type: 'punctuation', pattern: /[()[\]{}.,]/y },
]

const PYTHON_RULES: TokenRule[] = [
  { type: 'comment', pattern: /#[^\n]*/y },
  {
    type: 'string',
    pattern:
      /(?:[rbfRBF]{0,2})"""[\s\S]*?"""|'''[\s\S]*?'''|[rbfRBF]{0,2}'(?:\\.|[^'\\\n])*'|[rbfRBF]{0,2}"(?:\\.|[^"\\\n])*"/y,
  },
  {
    type: 'keyword',
    pattern:
      /\b(?:def|class|return|if|elif|else|for|while|in|not|and|or|is|None|True|False|import|from|as|with|try|except|finally|raise|pass|break|continue|lambda|yield|global|nonlocal|assert|del|async|await|match|case)\b/y,
  },
  { type: 'function', pattern: /\b[A-Za-z_]\w*(?=\s*\()/y },
  { type: 'type', pattern: /\b[A-Z][A-Za-z0-9_]*\b/y },
  { type: 'number', pattern: /\b\d+(?:\.\d+)?\b/y },
  { type: 'variable', pattern: /@[\w.]+/y },
  { type: 'operator', pattern: /[+\-*/%=<>!&|^~]+/y },
  { type: 'punctuation', pattern: /[{}[\]();,.:]/y },
]

const SQL_RULES: TokenRule[] = [
  { type: 'comment', pattern: /--[^\n]*|\/\*[\s\S]*?\*\//y },
  { type: 'string', pattern: /'(?:''|[^'\n])*'|"(?:[^"\n])*"/y },
  {
    type: 'keyword',
    pattern:
      /\b(?:select|from|where|insert|into|values|update|set|delete|create|table|alter|drop|index|join|left|right|inner|outer|on|group|by|order|limit|offset|as|and|or|not|null|is|distinct|having|union|all|primary|key|foreign|references|default|constraint|if|exists|case|when|then|else|end)\b/iy,
  },
  { type: 'function', pattern: /\b[A-Za-z_]\w*(?=\s*\()/y },
  { type: 'number', pattern: /\b\d+(?:\.\d+)?\b/y },
  { type: 'punctuation', pattern: /[(),;.]/y },
  { type: 'operator', pattern: /[=<>!+\-*/]+/y },
]

const YAML_RULES: TokenRule[] = [
  { type: 'comment', pattern: /#[^\n]*/y },
  { type: 'meta', pattern: /^---$/my },
  { type: 'property', pattern: /(?<![\w-])[A-Za-z_][\w.-]*(?=\s*:)/y },
  { type: 'string', pattern: /'(?:''|[^'\n])*'|"(?:\\.|[^"\\\n])*"/y },
  { type: 'boolean', pattern: /\b(?:true|false|null|yes|no|on|off)\b/iy },
  { type: 'number', pattern: /(?<![\w.-])-?\d+(?:\.\d+)?(?![\w.-])/y },
  { type: 'punctuation', pattern: /[:,[\]{}]/y },
  { type: 'operator', pattern: /^[ \t]*- /my },
]

const MARKDOWN_RULES: TokenRule[] = [
  { type: 'string', pattern: /```[\s\S]*?```|`[^`\n]+`/y },
  { type: 'meta', pattern: /^#{1,6}[^\n]*/my },
  { type: 'comment', pattern: /^>[^\n]*/my },
  { type: 'keyword', pattern: /\*\*[^*\n]+\*\*|__[^_\n]+__/y },
  { type: 'attr', pattern: /\[[^\]\n]*\]\([^)\n]*\)/y },
  { type: 'operator', pattern: /^[ \t]*[-*+][ \t]/my },
  { type: 'number', pattern: /^[ \t]*\d+\.[ \t]/my },
]

/* -------------------------------------------------------------------------- */
/* 分词器                                                                     */
/* -------------------------------------------------------------------------- */

function tokenizeRules(code: string, rules: TokenRule[]): CodeToken[] {
  const tokens: CodeToken[] = []
  let plain = ''
  let index = 0
  const flushPlain = () => {
    if (plain) {
      tokens.push({ type: 'plain', text: plain })
      plain = ''
    }
  }

  while (index < code.length) {
    let matched = false
    for (const rule of rules) {
      rule.pattern.lastIndex = index
      const match = rule.pattern.exec(code)
      if (match && match[0].length > 0) {
        flushPlain()
        tokens.push({ type: rule.type, text: match[0] })
        index += match[0].length
        matched = true
        break
      }
    }
    if (!matched) {
      plain += code[index]
      index += 1
    }
  }
  flushPlain()
  return tokens
}

/**
 * 标记语言分词：注释、标签、属性、字符串，以及 Vue 的 {{ 表达式 }}。
 * 表达式内部按 TypeScript 规则再分词。
 */
function tokenizeMarkup(code: string, vue: boolean): CodeToken[] {
  const tokens: CodeToken[] = []
  const push = (type: CodeTokenType, text: string) => {
    if (text) tokens.push({ type, text })
  }
  const TAG_START = /<\/?[A-Za-z][\w:.-]*/y
  const ATTR = /(?:v-[\w:.-]+|[:@#][\w:.-]+|[A-Za-z_:][\w:.-]*)(?=\s*=)/y
  const STRING = /"[^"]*"|'[^']*'/y
  const COMMENT = /<!--[\s\S]*?-->/y
  const WHITESPACE = /\s+/y
  let index = 0
  let plainStart = 0
  const flushPlain = (end: number) => {
    if (end > plainStart) push('plain', code.slice(plainStart, end))
  }

  while (index < code.length) {
    if (code.startsWith('<!--', index)) {
      COMMENT.lastIndex = index
      const match = COMMENT.exec(code)
      if (match) {
        flushPlain(index)
        push('comment', match[0])
        index += match[0].length
        plainStart = index
        continue
      }
    }

    if (vue && code.startsWith('{{', index)) {
      const end = code.indexOf('}}', index + 2)
      if (end !== -1) {
        flushPlain(index)
        push('punctuation', '{{')
        for (const token of tokenizeRules(code.slice(index + 2, end), jsRules(true))) {
          push(token.type, token.text)
        }
        push('punctuation', '}}')
        index = end + 2
        plainStart = index
        continue
      }
    }

    if (code[index] === '<') {
      TAG_START.lastIndex = index
      const tag = TAG_START.exec(code)
      if (tag) {
        flushPlain(index)
        push('tag', tag[0])
        index += tag[0].length
        let guard = 0
        while (index < code.length && guard++ < 100000) {
          if (code.startsWith('/>', index)) {
            push('punctuation', '/>')
            index += 2
            break
          }
          if (code[index] === '>') {
            push('punctuation', '>')
            index += 1
            break
          }
          WHITESPACE.lastIndex = index
          const space = WHITESPACE.exec(code)
          if (space) {
            push('plain', space[0])
            index += space[0].length
            continue
          }
          STRING.lastIndex = index
          const string = STRING.exec(code)
          if (string) {
            push('string', string[0])
            index += string[0].length
            continue
          }
          ATTR.lastIndex = index
          const attr = ATTR.exec(code)
          if (attr) {
            push('attr', attr[0])
            index += attr[0].length
            continue
          }
          push('operator', code[index])
          index += 1
        }
        plainStart = index
        continue
      }
    }

    index += 1
  }
  flushPlain(code.length)
  return tokens
}

/** Vue 单文件组件：script / style 块分别按 TS、CSS 分词，其余按模板分词 */
function tokenizeVue(code: string): CodeToken[] {
  const tokens: CodeToken[] = []
  const OPEN = /<(script|style)\b([^>]*)>/gi
  let cursor = 0
  let match: RegExpExecArray | null

  while ((match = OPEN.exec(code)) !== null) {
    const tagName = match[1].toLowerCase()
    const openStart = match.index
    const openEnd = match.index + match[0].length
    const closeIndex = code.toLowerCase().indexOf(`</${tagName}>`, openEnd)
    if (closeIndex === -1) break

    tokens.push(...tokenizeMarkup(code.slice(cursor, openStart), true))
    tokens.push(...tokenizeMarkup(match[0], true))

    const inner = code.slice(openEnd, closeIndex)
    if (tagName === 'script') {
      const isTs = /\blang\s*=\s*["']tsx?["']/i.test(match[2] ?? '')
      tokens.push(...tokenizeRules(inner, jsRules(isTs)))
    } else {
      tokens.push(...tokenizeRules(inner, CSS_RULES))
    }

    const closeEnd = closeIndex + tagName.length + 3
    tokens.push(...tokenizeMarkup(code.slice(closeIndex, closeEnd), true))
    cursor = closeEnd
    OPEN.lastIndex = cursor
  }

  if (cursor < code.length) tokens.push(...tokenizeMarkup(code.slice(cursor), true))
  return tokens
}

const TOKENIZERS: Record<CodeLanguageId, (code: string) => CodeToken[]> = {
  vue: tokenizeVue,
  html: (code) => tokenizeMarkup(code, true),
  css: (code) => tokenizeRules(code, CSS_RULES),
  js: (code) => tokenizeRules(code, jsRules(false)),
  ts: (code) => tokenizeRules(code, jsRules(true)),
  json: (code) => tokenizeRules(code, JSON_RULES),
  bash: (code) => tokenizeRules(code, BASH_RULES),
  powershell: (code) => tokenizeRules(code, POWERSHELL_RULES),
  python: (code) => tokenizeRules(code, PYTHON_RULES),
  sql: (code) => tokenizeRules(code, SQL_RULES),
  yaml: (code) => tokenizeRules(code, YAML_RULES),
  markdown: (code) => tokenizeRules(code, MARKDOWN_RULES),
  text: (code) => [{ type: 'plain', text: code }],
}

/**
 * 把代码按行分词。
 * @param code 源码（\r\n 会被归一化为 \n）
 * @param language 语言 id / 别名；传 'auto'、空串或未知值之外的 auto 会自动识别
 * @returns 每行的 token 数组，长度始终至少为 1
 */
export function highlightCode(code: string, language: string): CodeToken[][] {
  const source = code.replace(/\r\n?/g, '\n')
  const normalized = normalizeLanguage(language) ?? detectLanguage(source)
  const tokens = TOKENIZERS[normalized](source)

  const lines: CodeToken[][] = [[]]
  for (const token of tokens) {
    const parts = token.text.split('\n')
    parts.forEach((part, index) => {
      if (index > 0) lines.push([])
      if (part) lines[lines.length - 1].push({ type: token.type, text: part })
    })
  }
  return lines
}
