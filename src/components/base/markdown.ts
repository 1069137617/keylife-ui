/**
 * src/components/base/markdown.ts
 * 职责：把 Markdown 源文本渲染为 HTML 字符串，供 KMarkdown 的实时预览使用。
 * - 原生实现：标题、段落、强调、行内代码、链接、图片、引用、列表、围栏代码块、表格、分隔线
 * - 文本先转义再拼装；链接只放行 http / https / mailto / tel 与相对地址，原始 HTML 一律按文本显示
 * - 代码块的分词复用 highlight.ts，输出的 k-md-tok--* 类名由 KMarkdown 的样式消费
 */
import { highlightCode, resolveLanguage } from './highlight'

const HTML_ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
}

function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (ch) => HTML_ESCAPES[ch] ?? ch)
}

/** 只放行明确允许的协议；javascript: / data: 等一律按普通文字处理 */
function safeUrl(raw: string): string | null {
  const value = raw.trim()
  if (!value) return null
  if (/[\u0000-\u001f]/.test(value)) return null
  if (/^(https?:|mailto:|tel:)/i.test(value)) return escapeHtml(value)
  if (/^[a-z][a-z0-9+.-]*:/i.test(value)) return null
  return escapeHtml(value)
}

function externalAttr(url: string): string {
  return /^https?:\/\//i.test(url) ? ' target="_blank" rel="noopener noreferrer"' : ''
}

interface LinkTarget {
  label: string
  url: string
  end: number
}

function findClosingBracket(text: string, start: number): number {
  let depth = 0
  for (let i = start; i < text.length; i += 1) {
    const ch = text[i]
    if (ch === '\\') {
      i += 1
      continue
    }
    if (ch === '[') depth += 1
    else if (ch === ']') {
      depth -= 1
      if (depth === 0) return i
    }
  }
  return -1
}

/** 解析 [label](url "title")，start 指向 '[' */
function parseLinkTarget(text: string, start: number): LinkTarget | null {
  if (text[start] !== '[') return null
  const closeLabel = findClosingBracket(text, start)
  if (closeLabel === -1 || text[closeLabel + 1] !== '(') return null

  let depth = 1
  let i = closeLabel + 2
  while (i < text.length) {
    const ch = text[i]
    if (ch === '\\') {
      i += 2
      continue
    }
    if (ch === '(') depth += 1
    else if (ch === ')') {
      depth -= 1
      if (depth === 0) break
    }
    i += 1
  }
  if (i >= text.length) return null

  let rest = text.slice(closeLabel + 2, i).trim()
  if (!rest) return null

  let rawUrl = ''
  if (rest.startsWith('<')) {
    const gt = rest.indexOf('>')
    if (gt === -1) return null
    rawUrl = rest.slice(1, gt)
    rest = rest.slice(gt + 1).trim()
  } else {
    const first = rest.match(/^\S+/)
    if (!first) return null
    rawUrl = first[0]
    rest = rest.slice(rawUrl.length).trim()
  }
  // 目标地址后面只允许一个可选的标题
  if (rest && !/^(?:"[^"]*"|'[^']*'|\([^)]*\))$/.test(rest)) return null

  const url = safeUrl(rawUrl)
  if (!url) return null
  return { label: text.slice(start + 1, closeLabel), url, end: i + 1 }
}

function parseAutolink(text: string, start: number): { html: string; end: number } | null {
  const close = text.indexOf('>', start + 1)
  if (close === -1) return null
  const inner = text.slice(start + 1, close)
  if (!inner || /\s/.test(inner)) return null

  let url = ''
  let label = inner
  if (/^https?:\/\//i.test(inner)) {
    url = inner
  } else if (/^mailto:/i.test(inner)) {
    url = inner
    label = inner.slice(7)
  } else if (/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(inner)) {
    url = `mailto:${inner}`
  } else {
    return null
  }

  const safe = safeUrl(url)
  if (!safe) return null
  return {
    html: `<a href="${safe}"${externalAttr(url)}>${escapeHtml(label)}</a>`,
    end: close + 1,
  }
}

function parseEmphasis(text: string, start: number): { html: string; end: number } | null {
  const char = text[start]
  let run = 0
  while (text[start + run] === char && run < 3) run += 1
  if (char === '~' && run < 2) return null

  const size = char === '~' ? 2 : run
  if (char === '_') {
    const before = start > 0 ? text[start - 1] : ''
    // 词内下划线（snake_case）不当作强调
    if (before && /[0-9A-Za-z\u4e00-\u9fff]/.test(before)) return null
  }

  const marker = char.repeat(size)
  let from = start + size
  for (;;) {
    const close = text.indexOf(marker, from)
    if (close === -1) return null
    const content = text.slice(start + size, close)
    const after = text[close + size] ?? ''
    const validClose = content.trim() !== '' && !/\s$/.test(content)
    const validUnderscore = char !== '_' || !after || !/[0-9A-Za-z\u4e00-\u9fff]/.test(after)
    if (!validClose || !validUnderscore) {
      from = close + 1
      continue
    }

    const inner = renderInline(content)
    let html = inner
    if (char === '~') html = `<del>${inner}</del>`
    else if (size === 1) html = `<em>${inner}</em>`
    else if (size === 2) html = `<strong>${inner}</strong>`
    else html = `<strong><em>${inner}</em></strong>`
    return { html, end: close + size }
  }
}

const ESCAPABLE = /[\\`*_{}[\]()#+\-.!~|<>]/

function renderInline(text: string): string {
  let out = ''
  let i = 0
  const length = text.length

  while (i < length) {
    const ch = text[i]

    if (ch === '\\' && i + 1 < length && ESCAPABLE.test(text[i + 1])) {
      out += escapeHtml(text[i + 1])
      i += 2
      continue
    }

    if (ch === '`') {
      let run = 0
      while (text[i + run] === '`') run += 1
      const close = text.indexOf('`'.repeat(run), i + run)
      if (close !== -1) {
        let code = text.slice(i + run, close)
        // 首尾各一个空格只是包裹，不算内容（让 `` `code` `` 能显示反引号）
        if (code.length > 1 && code.startsWith(' ') && code.endsWith(' ') && code.trim() !== '') {
          code = code.slice(1, -1)
        }
        out += `<code>${escapeHtml(code)}</code>`
        i = close + run
        continue
      }
      out += '`'.repeat(run)
      i += run
      continue
    }

    if (ch === '!' && text[i + 1] === '[') {
      const target = parseLinkTarget(text, i + 1)
      if (target) {
        const alt = escapeHtml(target.label.replace(/[*_`~]/g, '').trim())
        out += `<img src="${target.url}" alt="${alt}" loading="lazy" />`
        i = target.end
        continue
      }
    }

    if (ch === '[') {
      const target = parseLinkTarget(text, i)
      if (target) {
        out += `<a href="${target.url}"${externalAttr(target.url)}>${renderInline(target.label)}</a>`
        i = target.end
        continue
      }
    }

    if (ch === '<') {
      const auto = parseAutolink(text, i)
      if (auto) {
        out += auto.html
        i = auto.end
        continue
      }
    }

    if (ch === '*' || ch === '_' || ch === '~') {
      const emphasis = parseEmphasis(text, i)
      if (emphasis) {
        out += emphasis.html
        i = emphasis.end
        continue
      }
    }

    out += escapeHtml(ch)
    i += 1
  }

  return out
}

function leadingSpaces(line: string): number {
  const match = line.match(/^ */)
  return match ? match[0].length : 0
}

function splitTableRow(line: string): string[] {
  let text = line.trim()
  if (text.startsWith('|')) text = text.slice(1)
  if (text.endsWith('|') && !text.endsWith('\\|')) text = text.slice(0, -1)

  const cells: string[] = []
  let current = ''
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i]
    if (ch === '\\' && text[i + 1] === '|') {
      current += '|'
      i += 1
      continue
    }
    if (ch === '|') {
      cells.push(current.trim())
      current = ''
      continue
    }
    current += ch
  }
  cells.push(current.trim())
  return cells
}

function isTableDelimiter(line: string): boolean {
  if (!line.includes('|') || !line.includes('-')) return false
  const cells = splitTableRow(line)
  return cells.length > 0 && cells.every((cell) => /^:?-{2,}:?$/.test(cell.trim()))
}

function renderTable(lines: string[], start: number): { html: string; next: number } {
  const header = splitTableRow(lines[start])
  const aligns = splitTableRow(lines[start + 1]).map((cell) => {
    const value = cell.trim()
    const left = value.startsWith(':')
    const right = value.endsWith(':')
    if (left && right) return 'center'
    if (right) return 'right'
    if (left) return 'left'
    return ''
  })
  const columns = header.length
  const alignAttr = (index: number) => (aligns[index] ? ` style="text-align: ${aligns[index]}"` : '')

  let html = '<table><thead><tr>'
  header.forEach((cell, index) => {
    html += `<th${alignAttr(index)}>${renderInline(cell)}</th>`
  })
  html += '</tr></thead><tbody>'

  let i = start + 2
  while (i < lines.length && lines[i].trim() && lines[i].includes('|')) {
    const cells = splitTableRow(lines[i])
    html += '<tr>'
    for (let column = 0; column < columns; column += 1) {
      html += `<td${alignAttr(column)}>${renderInline(cells[column] ?? '')}</td>`
    }
    html += '</tr>'
    i += 1
  }
  html += '</tbody></table>'
  return { html, next: i }
}

function renderCodeBlock(code: string, language: string): string {
  const resolved = resolveLanguage(language || 'auto', code)
  const lines = highlightCode(code, resolved.id)
  const body = lines
    .map((tokens) =>
      tokens
        .map((token) =>
          token.type === 'plain'
            ? escapeHtml(token.text)
            : `<span class="k-md-tok k-md-tok--${token.type}">${escapeHtml(token.text)}</span>`,
        )
        .join(''),
    )
    .join('\n')
  return `<pre data-language="${resolved.id}"><code>${body}</code></pre>`
}

const LIST_ITEM = /^( *)([-*+]|\d{1,9}[.)])[ \t]+(.*)$/
const FENCE_LINE = /^ {0,3}(`{3,}|~{3,})[ \t]*([^`]*)$/
const HEADING_LINE = /^ {0,3}(#{1,6})[ \t]+(.*?)[ \t]*#*[ \t]*$/
const HR_LINE = /^ {0,3}(?:(?:-[ \t]*){3,}|(?:\*[ \t]*){3,}|(?:_[ \t]*){3,})$/
const QUOTE_LINE = /^ {0,3}>/

function isBlockStart(lines: string[], index: number): boolean {
  const line = lines[index]
  if (FENCE_LINE.test(line) || HEADING_LINE.test(line) || HR_LINE.test(line) || QUOTE_LINE.test(line)) return true
  if (LIST_ITEM.test(line)) return true
  if (line.includes('|') && index + 1 < lines.length && isTableDelimiter(lines[index + 1])) return true
  return false
}

function renderList(lines: string[], start: number): { html: string; next: number } | null {
  const first = lines[start].match(LIST_ITEM)
  if (!first) return null

  const baseIndent = first[1].length
  const ordered = /^\d/.test(first[2])
  const startNumber = ordered ? parseInt(first[2], 10) : 1
  const items: string[][] = []
  let i = start

  while (i < lines.length) {
    const match = lines[i].match(LIST_ITEM)
    if (!match) break
    if (match[1].length !== baseIndent) break
    if (/^\d/.test(match[2]) !== ordered) break

    const itemLines: string[] = [match[3]]
    i += 1
    while (i < lines.length) {
      const line = lines[i]
      if (!line.trim()) {
        // 空行后若仍是更深缩进的内容，视为当前条目的延续
        let probe = i + 1
        while (probe < lines.length && !lines[probe].trim()) probe += 1
        if (probe < lines.length && leadingSpaces(lines[probe]) > baseIndent) {
          itemLines.push('')
          i += 1
          continue
        }
        break
      }
      if (leadingSpaces(line) <= baseIndent) break
      itemLines.push(line.slice(Math.min(leadingSpaces(line), baseIndent + 2)))
      i += 1
    }
    items.push(itemLines)

    // 松散列表：条目之间隔了空行但下一个仍是同级同类条目，继续当前列表
    let probe = i
    while (probe < lines.length && !lines[probe].trim()) probe += 1
    if (probe > i && probe < lines.length) {
      const nextItem = lines[probe].match(LIST_ITEM)
      if (nextItem && nextItem[1].length === baseIndent && /^\d/.test(nextItem[2]) === ordered) i = probe
    }
  }

  const tag = ordered ? 'ol' : 'ul'
  const startAttr = ordered && startNumber !== 1 ? ` start="${startNumber}"` : ''
  const body = items.map((item) => `<li>${renderBlocks(item)}</li>`).join('')
  return { html: `<${tag}${startAttr}>${body}</${tag}>`, next: i }
}

function renderBlocks(lines: string[]): string {
  const out: string[] = []
  let i = 0

  while (i < lines.length) {
    const line = lines[i]
    if (!line.trim()) {
      i += 1
      continue
    }

    const fence = line.match(FENCE_LINE)
    if (fence) {
      const marker = fence[1]
      const language = (fence[2] || '').trim().split(/\s+/)[0] || ''
      const code: string[] = []
      i += 1
      while (i < lines.length) {
        const close = lines[i].match(/^ {0,3}(`{3,}|~{3,})[ \t]*$/)
        if (close && close[1][0] === marker[0] && close[1].length >= marker.length) {
          i += 1
          break
        }
        code.push(lines[i])
        i += 1
      }
      out.push(renderCodeBlock(code.join('\n'), language))
      continue
    }

    const heading = line.match(HEADING_LINE)
    if (heading) {
      const level = Math.min(heading[1].length, 4)
      out.push(`<h${level}>${renderInline(heading[2])}</h${level}>`)
      i += 1
      continue
    }

    if (HR_LINE.test(line)) {
      out.push('<hr />')
      i += 1
      continue
    }

    if (QUOTE_LINE.test(line)) {
      const quoted: string[] = []
      while (i < lines.length && QUOTE_LINE.test(lines[i])) {
        quoted.push(lines[i].replace(/^ {0,3}> ?/, ''))
        i += 1
      }
      out.push(`<blockquote>${renderBlocks(quoted)}</blockquote>`)
      continue
    }

    if (line.includes('|') && i + 1 < lines.length && isTableDelimiter(lines[i + 1])) {
      const table = renderTable(lines, i)
      out.push(table.html)
      i = table.next
      continue
    }

    const list = renderList(lines, i)
    if (list) {
      out.push(list.html)
      i = list.next
      continue
    }

    const paragraph: string[] = [line.trim()]
    i += 1
    while (i < lines.length) {
      const next = lines[i]
      if (!next.trim() || isBlockStart(lines, i)) break
      paragraph.push(next.trim())
      i += 1
    }
    out.push(`<p>${paragraph.map(renderInline).join('<br />')}</p>`)
  }

  return out.join('\n')
}

/** 把 Markdown 文本渲染为 HTML 字符串（不使用原始 HTML 透传） */
export function renderMarkdown(source: string): string {
  if (!source) return ''
  return renderBlocks(source.replace(/\r\n?/g, '\n').split('\n'))
}
