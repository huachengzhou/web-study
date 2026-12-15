/**
 * 文本对比工具：清理规则 + 行级差异算法。
 * 全部为纯函数，与页面解耦，便于单测或复用。
 */

/** 两侧文本共用的清理勾选项 */
export const CLEAN_OPTIONS = [
  { key: 'dedupe', label: '去重', tip: '删除重复行，仅保留第一次出现（忽略行首行尾空格）' },
  { key: 'removeEmptyChars', label: '去除空字符', tip: '删除没有任何字符的空行（长度为 0）' },
  { key: 'removeEmptyParagraphs', label: '去除空段落', tip: '删除由空行分隔出的空段落' },
  { key: 'removeBlankStrings', label: '去除全空字符串', tip: '删除仅由空格、制表符等空白字符组成的行' },
  { key: 'removeBlankParagraphs', label: '去除全空段落', tip: '删除仅由空白字符组成的段落' },
  { key: 'removeSpecialSymbols', label: '去除特殊符号（中英文）', tip: '删除中英文标点符号与特殊符号，不影响字母数字' },
  { key: 'removeNumbers', label: '去除数字', tip: '删除阿拉伯数字（含全角数字）' },
  { key: 'removeLetters', label: '去除字母', tip: '删除英文字母（含全角字母），不影响中文' },
  { key: 'removeAscii', label: '去除 ASCII 字符', tip: '删除所有 ASCII 字符（换行符作为行分隔保留）' },
  { key: 'removeRoman', label: '去除罗马数字', tip: '删除 Ⅰ Ⅱ Ⅲ Ⅳ Ⅴ 等罗马数字字符' },
  { key: 'removeHtml', label: '去除 HTML', tip: '删除 HTML 标签及 script / style / 注释内容' },
] as const

export type CleanKey = (typeof CLEAN_OPTIONS)[number]['key']
export type CleanOptions = Record<CleanKey, boolean>

/** 创建清理选项，未指定的项默认为 false */
export function createCleanOptions(overrides: Partial<CleanOptions> = {}): CleanOptions {
  const result = {} as CleanOptions
  CLEAN_OPTIONS.forEach(({ key }) => {
    result[key] = overrides[key] ?? false
  })
  return result
}

/** 一行对比时的比较规则 */
export interface CompareOptions {
  ignoreCase?: boolean
  ignoreWhitespace?: boolean
}

export type DiffType = 'equal' | 'remove' | 'add'

export interface DiffRow {
  type: DiffType
  text: string
  aLine: number | null
  bLine: number | null
}

export interface DiffResult {
  rows: DiffRow[]
  aCount: number
  bCount: number
  removedCount: number
  addedCount: number
  sameCount: number
  /** 相似度百分比（0 - 100） */
  similarity: number
  /** 是否因文本过大退化为集合比对（非严格顺序） */
  approximate: boolean
}

const normalizeNewlines = (text: string) => text.replace(/\r\n?/g, '\n')

const stripHtml = (text: string) =>
  text
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<[^>]+>/g, '')

const SPECIAL_SYMBOL_RE =
  /[!-/:-@[-`{-~\u2000-\u206F\u3000-\u303F\uFE10-\uFE1F\uFE30-\uFE4F\uFF01-\uFF0F\uFF1A-\uFF20\uFF3B-\uFF40\uFF5B-\uFF65]/g
const NUMBER_RE = /[0-9\uFF10-\uFF19]/g
const LETTER_RE = /[A-Za-z\uFF21-\uFF3A\uFF41-\uFF5A]/g
const ASCII_RE = /[\x00-\x7F]/g
const ROMAN_RE = /[\u2160-\u217F]/g

/** 段落以「空行」为界；段落内部换行保留 */
const splitParagraphs = (text: string) => text.split(/\n[ \t]*\n+/)
const joinParagraphs = (paragraphs: string[]) => paragraphs.join('\n\n')

/**
 * 按勾选规则清理文本。字符级规则按行处理，换行符本身始终保留，
 * 因此清理后的结果仍可逐行对比。
 */
export function cleanText(raw: string, options: CleanOptions): string {
  let text = normalizeNewlines(raw)

  if (options.removeHtml) text = stripHtml(text)
  if (options.removeEmptyParagraphs) {
    text = joinParagraphs(splitParagraphs(text).filter((paragraph) => paragraph !== ''))
  }
  if (options.removeBlankParagraphs) {
    text = joinParagraphs(splitParagraphs(text).filter((paragraph) => paragraph.trim() !== ''))
  }

  // 字符级清理放在空行过滤之前：先删内容，再判断这一行是否为空。
  text = text
    .split('\n')
    .map((line) => {
      let value = line
      if (options.removeSpecialSymbols) value = value.replace(SPECIAL_SYMBOL_RE, '')
      if (options.removeNumbers) value = value.replace(NUMBER_RE, '')
      if (options.removeLetters) value = value.replace(LETTER_RE, '')
      if (options.removeAscii) value = value.replace(ASCII_RE, '')
      if (options.removeRoman) value = value.replace(ROMAN_RE, '')
      return value
    })
    .join('\n')

  let lines = text.split('\n')
  if (options.removeEmptyChars) lines = lines.filter((line) => line !== '')
  if (options.removeBlankStrings) lines = lines.filter((line) => line.trim() !== '')
  if (options.dedupe) {
    const seen = new Set<string>()
    lines = lines.filter((line) => {
      const key = line.trim()
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
  }

  return lines.join('\n')
}

function normalizeLine(line: string, options: CompareOptions): string {
  let value = line
  if (options.ignoreWhitespace) value = value.replace(/\s+/g, '')
  if (options.ignoreCase) value = value.toLowerCase()
  return value
}

function summarize(rows: DiffRow[], aCount: number, bCount: number, approximate: boolean): DiffResult {
  let removedCount = 0
  let addedCount = 0
  let sameCount = 0
  rows.forEach((row) => {
    if (row.type === 'remove') removedCount += 1
    else if (row.type === 'add') addedCount += 1
    else sameCount += 1
  })
  const similarity = aCount + bCount === 0
    ? 100
    : Math.round((2 * sameCount * 100) / (aCount + bCount))
  return { rows, aCount, bCount, removedCount, addedCount, sameCount, similarity, approximate }
}

/** 超大文本退化为集合比对：复杂度 O(n + m)，顺序不严格但结果可用 */
function compareBySet(aLines: string[], bLines: string[], aKeys: string[], bKeys: string[]): DiffRow[] {
  const rows: DiffRow[] = []
  const positions = new Map<string, number[]>()
  bKeys.forEach((key, index) => {
    const list = positions.get(key) ?? []
    list.push(index)
    positions.set(key, list)
  })
  const usedB = new Set<number>()

  aLines.forEach((line, index) => {
    const candidates = positions.get(aKeys[index])
    const matched = candidates?.find((position) => !usedB.has(position))
    if (matched === undefined) {
      rows.push({ type: 'remove', text: line, aLine: index + 1, bLine: null })
    } else {
      usedB.add(matched)
      rows.push({ type: 'equal', text: line, aLine: index + 1, bLine: matched + 1 })
    }
  })
  bLines.forEach((line, index) => {
    if (!usedB.has(index)) rows.push({ type: 'add', text: line, aLine: null, bLine: index + 1 })
  })
  return rows
}

/**
 * 逐行对比两段文本，返回带行号的差异序列。
 * 默认使用 LCS 保证顺序；行数乘积超过 100 万时退化为集合比对以避免卡顿。
 */
export function diffText(textA: string, textB: string, options: CompareOptions = {}): DiffResult {
  const aLines = normalizeNewlines(textA).split('\n')
  const bLines = normalizeNewlines(textB).split('\n')
  const aKeys = aLines.map((line) => normalizeLine(line, options))
  const bKeys = bLines.map((line) => normalizeLine(line, options))
  const n = aLines.length
  const m = bLines.length

  if (n * m > 1_000_000) {
    return summarize(compareBySet(aLines, bLines, aKeys, bKeys), n, m, true)
  }

  const width = m + 1
  const dp = new Uint32Array((n + 1) * width)
  for (let i = n - 1; i >= 0; i -= 1) {
    for (let j = m - 1; j >= 0; j -= 1) {
      dp[i * width + j] = aKeys[i] === bKeys[j]
        ? dp[(i + 1) * width + j + 1] + 1
        : Math.max(dp[(i + 1) * width + j], dp[i * width + j + 1])
    }
  }

  const rows: DiffRow[] = []
  let i = 0
  let j = 0
  while (i < n && j < m) {
    if (aKeys[i] === bKeys[j]) {
      rows.push({ type: 'equal', text: aLines[i], aLine: i + 1, bLine: j + 1 })
      i += 1
      j += 1
    } else if (dp[(i + 1) * width + j] >= dp[i * width + j + 1]) {
      rows.push({ type: 'remove', text: aLines[i], aLine: i + 1, bLine: null })
      i += 1
    } else {
      rows.push({ type: 'add', text: bLines[j], aLine: null, bLine: j + 1 })
      j += 1
    }
  }
  while (i < n) {
    rows.push({ type: 'remove', text: aLines[i], aLine: i + 1, bLine: null })
    i += 1
  }
  while (j < m) {
    rows.push({ type: 'add', text: bLines[j], aLine: null, bLine: j + 1 })
    j += 1
  }

  return summarize(rows, n, m, false)
}

/** 将差异行渲染为便于复制的纯文本（统一 diff 格式） */
export function diffToText(rows: DiffRow[]): string {
  return rows
    .map((row) => {
      const prefix = row.type === 'add' ? '+ ' : row.type === 'remove' ? '- ' : '  '
      return `${prefix}${row.text}`
    })
    .join('\n')
}
