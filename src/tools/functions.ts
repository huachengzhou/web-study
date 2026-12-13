/**
 * 通用转换工具函数库：全部为纯函数，输入输出均为字符串。
 * 与页面完全解耦，便于单测或复用。
 */
export type Transformer = (input: string, options?: Record<string, string>) => string

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const splitLines = (input: string) => input.replace(/\r\n?/g, '\n').split('\n')

/* ---------------- 命名与编码 ---------------- */

/**
 * 驼峰转下划线（保留空格、换行等空白字符）
 * @param input
 */
const camelToSnake: Transformer = (input) =>
    input
        .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
        .replace(/([A-Z]+)([A-Z][a-z])/g, '$1_$2')
        // 仅把连字符转下划线；\s（空格、换行、制表符等）原样保留
        .replace(/-+/g, '_')
        .toLowerCase()

/**
 * 下划线转驼峰（保留空格、换行等空白字符）
 * @param input
 */
const snakeToCamel: Transformer = (input) =>
    input
        .toLowerCase()
        // 只匹配 _ 和 -，不再匹配 \s；`.` 默认不匹配换行，因此换行会保留
        .replace(/[-_]+(.)?/g, (_, char: string | undefined) =>
            char ? char.toUpperCase() : ''
        )

const upperCase: Transformer = (input) => input.toUpperCase()
const lowerCase: Transformer = (input) => input.toLowerCase()
const titleCase: Transformer = (input) =>
    input.replace(/\b\w/g, (char) => char.toUpperCase())

const fullwidthToHalfwidth: Transformer = (input) =>
    input.replace(/[\uFF01-\uFF5E]/g, (char) =>
        String.fromCharCode(char.charCodeAt(0) - 0xfee0),
    ).replace(/\u3000/g, ' ')

const halfwidthToFullwidth: Transformer = (input) =>
    input.replace(/[!-~]/g, (char) =>
        String.fromCharCode(char.charCodeAt(0) + 0xfee0),
    ).replace(/ /g, '\u3000')

const unicodeDecode: Transformer = (input) =>
    input
        .replace(/\\u([0-9a-fA-F]{4})/g, (_, hex: string) =>
            String.fromCharCode(parseInt(hex, 16)),
        )
        .replace(/&#x([0-9a-fA-F]+);/gi, (_, hex: string) =>
            String.fromCharCode(parseInt(hex, 16)),
        )
        .replace(/&#(\d+);/g, (_, code: string) => String.fromCharCode(Number(code)))

const unicodeEncode: Transformer = (input) =>
    [...input]
        .map((char) => {
            const code = char.codePointAt(0)!
            return code > 0xffff
                ? `\\u${code.toString(16).padStart(4, '0')}`
                : `\\u${code.toString(16).padStart(4, '0')}`
        })
        .join('')

const punctToEnglish: Transformer = (input) => {
    const map: Record<string, string> = {
        '，': ',', '。': '.', '；': ';', '：': ':', '？': '?', '！': '!',
        '（': '(', '）': ')', '【': '[', '】': ']', '“': '"', '”': '"',
        '‘': "'", '’': "'", '、': ',', '—': '-', '＋': '+', '＝': '=',
    }
    return input.replace(/./gu, (char) => map[char] ?? char)
}

/* ---------------- 数字与中文 ---------------- */

const DIGITS = '零一二三四五六七八九'
const UNITS = ['', '十', '百', '千']
const BIG_UNITS = ['', '万', '亿', '兆']
const CN_UPPER = '零壹贰叁肆伍陆柒捌玖'
const CN_UPPER_UNIT = ['', '拾', '佰', '仟']

function integerToChinese(num: number, upper = false): string {
    const digits = upper ? CN_UPPER : DIGITS
    const units = upper ? CN_UPPER_UNIT : UNITS
    if (num === 0) return digits[0]
    const groups: string[] = []
    let groupIndex = 0
    let rest = num
    while (rest > 0) {
        const group = rest % 10000
        let part = ''
        let zero = false
        for (let i = 3; i >= 0; i -= 1) {
            const digit = Math.floor(group / 10 ** i) % 10
            if (digit === 0) {
                zero = true
            } else {
                if (zero && part) part += digits[0]
                part += digits[digit] + units[i]
                zero = false
            }
        }
        if (part) groups.unshift(part + BIG_UNITS[groupIndex])
        groupIndex += 1
        rest = Math.floor(rest / 10000)
    }
    return groups.join('').replace(/零+$/g, '')
}

const numberToChinese: Transformer = (input) => {
    const text = input.trim()
    if (!/^-?\d+(\.\d+)?$/.test(text)) return '请输入有效数字'
    const negative = text.startsWith('-')
    const [intPart, decimalPart = ''] = text.replace('-', '').split('.')
    const head = `${negative ? '负' : ''}${integerToChinese(Number(intPart))}`
    if (!decimalPart) return head
    return head + '点' + [...decimalPart].map((d) => DIGITS[Number(d)]).join('')
}

const numberToRmbUpper: Transformer = (input) => {
    const text = input.trim()
    if (!/^-?\d+(\.\d+)?$/.test(text)) return '请输入有效金额'
    const [intPart, decimalPart = ''] = text.replace('-', '').split('.')
    const yuan = integerToChinese(Number(intPart), true)
    const jiao = decimalPart[0] ? CN_UPPER[Number(decimalPart[0])] + '角' : ''
    const fen = decimalPart[1] ? CN_UPPER[Number(decimalPart[1])] + '分' : ''
    if (!jiao && !fen) return `${yuan}元整`
    return `${yuan}元${jiao}${fen}`
}

const chineseToNumber: Transformer = (input) => {
    const text = input.trim()
    if (!text) return ''
    const charToDigit = (char: string) => {
        const idx = DIGITS.indexOf(char)
        return idx >= 0 ? idx : '零壹两贰叁叁肆伍陆柒捌玖'.indexOf(char) >= 0 ? 1 : NaN
    }
    let total = 0
    let section = 0
    let number = 0
    for (const char of text) {
        if (/[零一二三四五六七八九两壹贰叁肆伍陆柒捌玖]/.test(char)) {
            const d = charToDigit(char)
            number = Number.isNaN(d) ? 0 : d
        } else if (UNITS.includes(char)) {
            const u = UNITS.indexOf(char)
            section += (number || 1) * 10 ** u
            number = 0
        } else if (BIG_UNITS.includes(char) && char) {
            const b = BIG_UNITS.indexOf(char)
            section += number
            total += section * 10 ** (b * 4)
            section = 0
            number = 0
        } else if (char === '点') {
            total += section + number
            section = 0
            number = 0
            // 小数部分按字逐位拼接
            const tail = text.slice(text.indexOf(char) + 1)
            return String(total) + '.' + [...tail].map((c) => charToDigit(c)).join('')
        }
    }
    return String(total + section + number)
}

/* ---------------- 进制转换 ---------------- */

const BASE62 = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'
const BASE58 = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz'
const BASE64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'

function toBase(value: bigint, alphabet: string): string {
    if (value === 0n) return alphabet[0]
    const base = BigInt(alphabet.length)
    let rest = value
    let result = ''
    while (rest > 0n) {
        result = alphabet[Number(rest % base)] + result
        rest /= base
    }
    return result
}

function fromBase(text: string, alphabet: string): bigint {
    const base = BigInt(alphabet.length)
    let result = 0n
    for (const char of text.toUpperCase() === text.toLowerCase() ? text : text) {
        const idx = alphabet.indexOf(char)
        if (idx < 0) throw new Error(`无效字符：${char}`)
        result = result * base + BigInt(idx)
    }
    return result
}

const radixConvert: Transformer = (input, options) => {
    const from = Number(options?.from ?? 10)
    const to = Number(options?.to ?? 2)
    const getAlphabet = (base: number) => {
        if (base === 58) return BASE58
        if (base === 62) return BASE62
        if (base === 64) return BASE64
        return BASE62.slice(0, base)
    }
    try {
        const value = fromBase(input.trim(), getAlphabet(from))
        return toBase(value, getAlphabet(to))
    } catch (error) {
        return `转换失败：${(error as Error).message}`
    }
}

/* ---------------- HTML / JS ---------------- */

const htmlToJs: Transformer = (input) => {
    const lines = splitLines(input).filter(Boolean)
    return ['var text = "";', ...lines.map((line) => `text += "${line.replace(/"/g, '\\"')}";`)].join('\n')
}

const jsToHtml: Transformer = (input) =>
    splitLines(input)
        .map((line) => line.match(/text\s*\+?=\s*"?(.*?)"?;?$/)?.[1] ?? line)
        .filter((line) => line.trim() && !line.includes('var text'))
        .map((line) => line.replace(/\\"/g, '"'))
        .join('\n')

const htmlToJsArray: Transformer = (input) => {
    const lines = splitLines(input).filter(Boolean).map((line) => `  "${line.replace(/"/g, '\\"')}"`)
    return `var lines = [\n${lines.join(',\n')}\n];`
}

/* ---------------- YAML / JSON / Properties ---------------- */

function yamlValueToJs(raw: string): unknown {
    const text = raw.trim()
    if (text === 'true') return true
    if (text === 'false') return false
    if (text === 'null' || text === '~') return null
    if (/^-?\d+(\.\d+)?$/.test(text)) return Number(text)
    if ((text.startsWith('"') && text.endsWith('"')) || (text.startsWith("'") && text.endsWith("'"))) {
        return text.slice(1, -1)
    }
    if (text.startsWith('[') && text.endsWith(']')) {
        return text.slice(1, -1).split(',').map((item) => yamlValueToJs(item)).filter(Boolean)
    }
    return text
}

function parseYaml(input: string): unknown {
    const lines = splitLines(input).filter(
        (line) => line.trim() && !line.trim().startsWith('#'),
    )
    type Frame = { indent: number; value: Record<string, unknown> | unknown[] }
    const root: Record<string, unknown> = {}
    const stack: Frame[] = [{indent: -1, value: root}]
    for (const line of lines) {
        const indent = line.search(/\S/)
        const text = line.trim()
        while (stack.length > 1 && stack[stack.length - 1].indent >= indent) stack.pop()
        const parent = stack[stack.length - 1].value
        if (text.startsWith('- ')) {
            if (!Array.isArray(parent)) continue
            const item = text.slice(2)
            if (item.includes(':')) {
                const [key, ...rest] = item.split(':')
                const obj: Record<string, unknown> = {[key.trim()]: yamlValueToJs(rest.join(':'))}
                parent.push(obj)
                stack.push({indent: indent + 2, value: obj})
            } else {
                parent.push(yamlValueToJs(item))
            }
            continue
        }
        const colon = text.indexOf(':')
        if (colon < 0) continue
        const key = text.slice(0, colon).trim()
        const raw = text.slice(colon + 1).trim()
        if (!Array.isArray(parent)) {
            if (raw === '') {
                const childGuess: unknown[] = []
                parent[key] = childGuess
                // 预置为数组，若后续是对象则会被替换
                stack.push({indent, value: childGuess as unknown as Record<string, unknown>})
                // 延迟决定类型：用特殊标记在下一行处理
                stack[stack.length - 1].value = childGuess as unknown as Record<string, unknown>
            } else {
                parent[key] = yamlValueToJs(raw)
            }
        }
    }
    return root
}

function toYaml(value: unknown, indent = 0): string {
    const pad = ' '.repeat(indent)
    if (Array.isArray(value)) {
        return value
            .map((item) => {
                if (typeof item === 'object' && item !== null) {
                    const nested = toYaml(item, indent + 2)
                    const lines = nested.split('\n')
                    return `${pad}- ${lines[0].trim()}\n${lines.slice(1).join('\n')}`
                }
                return `${pad}- ${String(item)}`
            })
            .join('\n')
    }
    if (typeof value === 'object' && value !== null) {
        return Object.entries(value)
            .map(([key, val]) => {
                if (Array.isArray(val)) return `${pad}${key}:\n${toYaml(val, indent + 2)}`
                if (typeof val === 'object' && val !== null) return `${pad}${key}:\n${toYaml(val, indent + 2)}`
                return `${pad}${key}: ${String(val)}`
            })
            .join('\n')
    }
    return `${pad}${String(value)}`
}

const yamlToJson: Transformer = (input) => {
    try {
        return JSON.stringify(parseYaml(input), null, 2)
    } catch (error) {
        return `解析失败：${(error as Error).message}`
    }
}

const jsonToYaml: Transformer = (input) => {
    try {
        return toYaml(JSON.parse(input))
    } catch (error) {
        return `解析失败：${(error as Error).message}`
    }
}

function flattenJson(value: unknown, prefix = '', result: Record<string, string> = {}) {
    if (Array.isArray(value)) {
        value.forEach((item, index) => flattenJson(item, prefix ? `${prefix}.${index}` : String(index), result))
    } else if (typeof value === 'object' && value !== null) {
        Object.entries(value).forEach(([key, val]) =>
            flattenJson(val, prefix ? `${prefix}.${key}` : key, result),
        )
    } else {
        result[prefix] = String(value)
    }
    return result
}

const jsonToProperties: Transformer = (input) => {
    try {
        const flat = flattenJson(JSON.parse(input))
        return Object.entries(flat).map(([key, value]) => `${key}=${value}`).join('\n')
    } catch (error) {
        return `解析失败：${(error as Error).message}`
    }
}

const propertiesToJson: Transformer = (input) => {
    const result: Record<string, unknown> = {}
    splitLines(input)
        .map((line) => line.trim())
        .filter((line) => line && !line.startsWith('#'))
        .forEach((line) => {
            const idx = line.search(/[=:]/)
            if (idx < 0) return
            const key = line.slice(0, idx).trim()
            const value = line.slice(idx + 1).trim()
            const parts = key.split('.')
            let cursor = result
            parts.forEach((part, i) => {
                if (i === parts.length - 1) cursor[part] = yamlValueToJs(value)
                else cursor = (cursor[part] ??= {}) as Record<string, unknown>
            })
        })
    return JSON.stringify(result, null, 2)
}

/* ---------------- 文本处理 ---------------- */

const dedupeLines: Transformer = (input) => {
    const seen = new Set<string>()
    return splitLines(input)
        .filter((line) => {
            const key = line.trim()
            if (!key || seen.has(key)) return false
            seen.add(key)
            return true
        })
        .join('\n')
}

const sortLines: Transformer = (input, options) =>
    splitLines(input)
        .filter((line) => line.trim())
        .sort((a, b) =>
            options?.caseSensitive === 'true'
                ? a.localeCompare(b)
                : a.toLowerCase().localeCompare(b.toLowerCase()),
        )
        .join('\n')

const reverseLines: Transformer = (input) =>
    splitLines(input).filter((line) => line.trim()).reverse().join('\n')

const reverseText: Transformer = (input) => [...input].reverse().join('')

const addLineNumbers: Transformer = (input, options) => {
    const separator = options?.separator ?? '. '
    return splitLines(input)
        .map((line, index) => `${index + 1}${separator}${line}`)
        .join('\n')
}

const removeLineNumbers: Transformer = (input) =>
    splitLines(input).map((line) => line.replace(/^\s*\d+\s*[.、:：)]\s*/, '')).join('\n')

const newlineToLf: Transformer = (input) => input.replace(/\r\n?/g, '\n')
const newlineToCrLf: Transformer = (input) =>
    input.replace(/\r\n?/g, '\n').replace(/\n/g, '\r\n')
const removeNewlines: Transformer = (input) => input.replace(/[\r\n]+/g, '')

const addPrefixSuffix: Transformer = (input, options) => {
    const prefix = options?.prefix ?? ''
    const suffix = options?.suffix ?? ''
    return splitLines(input)
        .filter((line) => line.trim())
        .map((line) => `${prefix}${line}${suffix}`)
        .join('\n')
}

const removeHtmlTags: Transformer = (input) =>
    input.replace(/<script[\s\S]*?<\/script>/gi, '')
        .replace(/<style[\s\S]*?<\/style>/gi, '')
        .replace(/<[^>]+>/g, '')

const removeEmoji: Transformer = (input) =>
    input.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, '')

const cleanText: Transformer = (input) =>
    splitLines(input)
        .map((line) => line.replace(/[ \t]+/g, ' ').trim())
        .filter(Boolean)
        .join('\n')

const whitespaceToTab: Transformer = (input, options) => {
    const size = Number(options?.size ?? 4)
    return input.replace(new RegExp(` {${size}}`, 'g'), '\t')
}

const tabToWhitespace: Transformer = (input, options) => {
    const size = Number(options?.size ?? 4)
    return input.replace(/\t/g, ' '.repeat(size))
}

const maskText: Transformer = (input) =>
    input
        .replace(/(1[3-9]\d)\d{4}(\d{4})/g, '$1****$2')
        .replace(/(\d{6})\d{8}(\d{4})/g, '$1********$2')
        .replace(/([\w.-]+)@([\w.-]+)/g, (_, name: string, domain: string) =>
            `${name.slice(0, 1)}***@${domain}`,
        )

const extractInfo: Transformer = (input, options) => {
    const kind = options?.kind ?? 'phone'
    const patterns: Record<string, RegExp> = {
        phone: /1[3-9]\d{9}/g,
        email: /[\w.-]+@[\w.-]+\.\w+/g,
        ip: /\b(?:\d{1,3}\.){3}\d{1,3}\b/g,
        url: /https?:\/\/[^\s"'<>]+/g,
        domain: /\b(?:[a-z0-9-]+\.)+(?:com|cn|net|org|io|dev|gov|edu)\b/gi,
        idcard: /\b\d{17}[\dXx]\b/g,
        number: /-?\d+(?:\.\d+)?/g,
        word: /[A-Za-z][A-Za-z'-]*/g,
    }
    const pattern = patterns[kind] ?? patterns.phone
    return [...new Set(input.match(pattern) ?? [])].join('\n')
}

const replaceText: Transformer = (input, options) => {
    const from = options?.from ?? ''
    if (!from) return input
    const to = options?.to ?? ''
    const flags = options?.regex === 'true' ? 'g' : 'g'
    return options?.regex === 'true'
        ? input.replace(new RegExp(from, flags), to)
        : input.split(from).join(to)
}

const textStats: Transformer = (input) => {
    const lines = splitLines(input).filter((line) => line.trim()).length
    const chars = input.replace(/\s/g, '').length
    const words = (input.match(/[A-Za-z0-9_]+/g) ?? []).length
    const bytes = new TextEncoder().encode(input).length
    return `行数：${lines}\n非空白字符：${chars}\n英文单词/数字：${words}\nUTF-8 字节：${bytes}\n总字符：${input.length}`
}

const randomGenerator: Transformer = (_input, options) => {
    const kind = options?.kind ?? 'uuid'
    const count = Math.max(1, Math.min(500, Number(options?.count ?? 10)))
    const uuid = () =>
        'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (char) => {
            const r = (Math.random() * 16) | 0
            return (char === 'x' ? r : (r & 0x3) | 0x8).toString(16)
        })
    const email = () => {
        const name = Math.random().toString(36).slice(2, 10)
        return `${name}@${['example.com', 'test.cn', 'mail.dev'][Math.floor(Math.random() * 3)]}`
    }
    return Array.from({length: count}, () => (kind === 'email' ? email() : uuid())).join('\n')
}

const truncateText: Transformer = (input, options) => {
    const length = Math.max(1, Number(options?.length ?? 20))
    return splitLines(input)
        .filter(Boolean)
        .map((line) => (line.length > length ? `${line.slice(0, length)}…` : line))
        .join('\n')
}

const repeatText: Transformer = (input, options) => {
    const count = Math.max(1, Math.min(1000, Number(options?.count ?? 3)))
    return Array.from({length: count}, () => input).join('\n')
}

/* ---------------- 代码工具 ---------------- */

const jsPurify: Transformer = (input) =>
    input
        .replace(/\/\*[\s\S]*?\*\//g, '')
        .replace(/(^|[^:])\/\/.*$/gm, '$1')
        .replace(/\n{3,}/g, '\n\n')

const jsMinify: Transformer = (input) =>
    jsPurify(input)
        .replace(/\s*([{}();,:=<>+\-*/])\s*/g, '$1')
        .replace(/\n/g, '')
        .trim()

const jsBeautify: Transformer = (input) => {
    let result = jsPurify(input).replace(/\s*([{};])\s*/g, '$1\n')
    let indent = 0
    return result
        .split('\n')
        .map((line) => {
            const trimmed = line.trim()
            if (trimmed.startsWith('}')) indent = Math.max(0, indent - 1)
            const formatted = '  '.repeat(indent) + trimmed
            if (trimmed.endsWith('{')) indent += 1
            return formatted
        })
        .filter(Boolean)
        .join('\n')
}

const jsEncode: Transformer = (input) => {
    try {
        return btoa(unescape(encodeURIComponent(input)))
    } catch {
        return '编码失败'
    }
}

const jsDecode: Transformer = (input) => {
    try {
        return decodeURIComponent(escape(atob(input.trim())))
    } catch {
        return '解码失败：请输入有效的 Base64 字符串'
    }
}

const jsUglify: Transformer = (input) => {
    const names = [...new Set(input.match(/\b(?:var|let|const)\s+([A-Za-z_$][\w$]*)/g) ?? [])]
        .map((decl) => decl.split(/\s+/).pop()!)
    let result = jsMinify(input)
    names.forEach((name, index) => {
        result = result.replace(new RegExp(`\\b${escapeRegExp(name)}\\b`, 'g'), `_$${index.toString(36)}`)
    })
    return result
}

const cssPurify: Transformer = (input) =>
    input
        .replace(/\/\*[\s\S]*?\*\//g, '')
        .replace(/\n{3,}/g, '\n\n')

const cssBeautify: Transformer = (input) =>
    cssPurify(input)
        .replace(/\s*\{/g, ' {\n  ')
        .replace(/\s*;/g, ';\n  ')
        .replace(/\s*\}/g, '\n}\n')
        .replace(/\n{3,}/g, '\n\n')
        .trim()

const cssMinify: Transformer = (input) =>
    cssPurify(input).replace(/\s*([{}:;,>])\s*/g, '$1').replace(/\n/g, '').trim()

const pxToRem: Transformer = (input, options) => {
    const base = Number(options?.base ?? 16)
    return input.replace(/(\d+(?:\.\d+)?)px/g, (_, px: string) =>
        `${Number((Number(px) / base).toFixed(4))}rem`,
    )
}

const remToPx: Transformer = (input, options) => {
    const base = Number(options?.base ?? 16)
    return input.replace(/(\d+(?:\.\d+)?)rem/g, (_, rem: string) =>
        `${Number((Number(rem) * base).toFixed(2))}px`,
    )
}

const pxToRpx: Transformer = (input, options) => {
    const design = Number(options?.design ?? 750)
    return input.replace(/(\d+(?:\.\d+)?)px/g, (_, px: string) =>
        `${Number(((Number(px) * 750) / design).toFixed(2))}rpx`,
    )
}

const rpxToPx: Transformer = (input, options) => {
    const design = Number(options?.design ?? 750)
    return input.replace(/(\d+(?:\.\d+)?)rpx/g, (_, rpx: string) =>
        `${Number(((Number(rpx) * design) / 750).toFixed(2))}px`,
    )
}

const cssScopify: Transformer = (input, options) => {
    const scope = options?.scope ?? '.scoped'
    return cssPurify(input).replace(/([^{}]+)\{/g, (selectors) =>
        selectors
            .split(',')
            .map((selector) => `${scope} ${selector.trim()}`.trim())
            .join(', ') + ' {',
    )
}

const sqlBeautify: Transformer = (input) => {
    const keywords =
        /\b(SELECT|FROM|WHERE|AND|OR|ORDER BY|GROUP BY|HAVING|LIMIT|INSERT INTO|VALUES|UPDATE|SET|DELETE|JOIN|LEFT JOIN|RIGHT JOIN|ON|AS|INNER JOIN|CREATE TABLE|NOT EXISTS)\b/gi
    return cssPurify(input)
        .replace(/\s+/g, ' ')
        .replace(keywords, (match) => `\n${match.toUpperCase()}`)
        .replace(/^(\s|;)+/, '')
        .trim()
}

const sqlMinify: Transformer = (input) =>
    cssPurify(input).replace(/\s+/g, ' ').replace(/\s*([(),=])\s*/g, '$1').trim()

const xmlBeautify: Transformer = (input) => {
    const normalized = input.replace(/>\s*</g, '>\n<').trim()
    let indent = 0
    return normalized
        .split('\n')
        .map((line) => {
            const trimmed = line.trim()
            if (/^<\//.test(trimmed)) indent = Math.max(0, indent - 1)
            const formatted = '  '.repeat(indent) + trimmed
            if (/^<[^!?/][^>]*[^/]?>$/.test(trimmed) && !/<\/[^>]+>$/.test(trimmed)) indent += 1
            return formatted
        })
        .join('\n')
}

const xmlPurify: Transformer = (input) =>
    input.replace(/<!--[\s\S]*?-->/g, '').replace(/\n{3,}/g, '\n\n')

/* ---------------- 导出 ---------------- */

export const transformers: Record<string, Transformer> = {
    camelToSnake,
    snakeToCamel,
    upperCase,
    lowerCase,
    titleCase,
    fullwidthToHalfwidth,
    halfwidthToFullwidth,
    unicodeDecode,
    unicodeEncode,
    punctToEnglish,
    numberToChinese,
    numberToRmbUpper,
    chineseToNumber,
    radixConvert,
    htmlToJs,
    jsToHtml,
    htmlToJsArray,
    yamlToJson,
    jsonToYaml,
    jsonToProperties,
    propertiesToJson,
    dedupeLines,
    sortLines,
    reverseLines,
    reverseText,
    addLineNumbers,
    removeLineNumbers,
    newlineToLf,
    newlineToCrLf,
    removeNewlines,
    addPrefixSuffix,
    removeHtmlTags,
    removeEmoji,
    cleanText,
    whitespaceToTab,
    tabToWhitespace,
    maskText,
    extractInfo,
    replaceText,
    textStats,
    randomGenerator,
    truncateText,
    repeatText,
    jsBeautify,
    jsMinify,
    jsPurify,
    jsEncode,
    jsDecode,
    jsUglify,
    cssBeautify,
    cssMinify,
    cssPurify,
    pxToRem,
    remToPx,
    pxToRpx,
    rpxToPx,
    cssScopify,
    sqlBeautify,
    sqlMinify,
    xmlBeautify,
    xmlPurify,
}

export function runTransformer(
    key: string,
    input: string,
    options?: Record<string, string>,
): string {
    const fn = transformers[key]
    if (!fn) return `未实现的转换：${key}`
    try {
        return fn(input, options)
    } catch (error) {
        return `转换失败：${(error as Error).message}`
    }
}
