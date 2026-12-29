export const SAMPLE_JSON = `{
  "name": "Tony Stark",
  "age": 53,
  "isStudent": false,
  "grades": [85, 92, 78, 90],
  "work": "锤子在线工具网",
  "address": {
    "street": "123 Main St",
    "zip": "230071"
  }
}`

export const LAND_SAMPLE_JSON = `{
  "ret": true,
  "code": 200,
  "message": "ok",
  "realErrorMessage": "",
  "data": [
    {
      "id": 0,
      "uuid": "",
      "puuid": "",
      "classify": "",
      "category": "",
      "type": "",
      "landLevelUuid": "",
      "name": "",
      "price": 0,
      "maxPrice": 0,
      "floorPrice": 0,
      "landAcquisitionProportion": "",
      "legalAge": 0,
      "volumeRate": 0,
      "startVolumeRate": 0,
      "endVolumeRate": 0
    }
  ]
}`

type JsonLike = unknown

export function formatJson(text: string, indent: number | string = 2): string {
  return JSON.stringify(JSON.parse(text) as JsonLike, null, indent)
}

export function validateJson(text: string): { ok: boolean; message: string } {
  try {
    JSON.parse(text)
    return { ok: true, message: 'JSON 格式正确，可以正常解析' }
  } catch (error) {
    return { ok: false, message: `JSON 格式错误：${(error as Error).message}` }
  }
}

export function repairJson(text: string): string {
  const repaired = text
    .trim()
    .replace(/^\s*\/\/.*$/gm, '')
    .replace(/,\s*([}\]])/g, '$1')
    .replace(/'([^']*)'/g, (_match, value: string) => `"${value.replace(/"/g, '\\"')}"`)
    .replace(/([{,]\s*)([A-Za-z_]\w*)\s*:/g, '$1"$2":')
  return JSON.stringify(JSON.parse(repaired) as JsonLike, null, 2)
}

export function compressJson(text: string): string {
  return JSON.stringify(JSON.parse(text) as JsonLike)
}

function sortValue(value: JsonLike, desc: boolean): JsonLike {
  if (Array.isArray(value)) return value.map((item) => sortValue(item, desc))
  if (value && typeof value === 'object') {
    const source = value as Record<string, JsonLike>
    const result: Record<string, JsonLike> = {}
    Object.keys(source)
      .sort((a, b) => (desc ? b.localeCompare(a) : a.localeCompare(b)))
      .forEach((key) => {
        result[key] = sortValue(source[key], desc)
      })
    return result
  }
  return value
}

export function sortJsonKeys(text: string, desc = false): string {
  return JSON.stringify(sortValue(JSON.parse(text) as JsonLike, desc), null, 2)
}

export function escapeJsonText(text: string): string {
  return JSON.stringify(text)
}

export function unescapeJsonText(text: string): string {
  const trimmed = text.trim()
  if (trimmed.startsWith('"') && trimmed.endsWith('"')) {
    try {
      const parsed = JSON.parse(trimmed)
      if (typeof parsed === 'string') return parsed
    } catch {
      // 继续用下面的兜底逻辑
    }
  }
  return trimmed
    .replace(/^"|"$/g, '')
    .replace(/\\n/g, '\n')
    .replace(/\\t/g, '\t')
    .replace(/\\"/g, '"')
    .replace(/\\\\/g, '\\')
}

export function unicodeToChinese(text: string): string {
  return text.replace(/\\u([0-9a-fA-F]{4})/g, (_match, hex: string) =>
    String.fromCharCode(parseInt(hex, 16)),
  )
}

export function chineseToUnicode(text: string): string {
  return text.replace(/[\u4e00-\u9fa5]/g, (char) =>
    `\\u${char.charCodeAt(0).toString(16).padStart(4, '0')}`,
  )
}

const chineseSymbolMap: Record<string, string> = {
  '，': ',',
  '。': '.',
  '：': ':',
  '；': ';',
  '（': '(',
  '）': ')',
  '【': '[',
  '】': ']',
  '“': '"',
  '”': '"',
  '‘': "'",
  '’': "'",
  '？': '?',
  '！': '!',
  '、': ',',
}

export function chineseSymbolsToEnglish(text: string): string {
  return text.replace(/[，。：；（）【】“”‘’？！、]/g, (char) => chineseSymbolMap[char] ?? char)
}

export function jsonToQuery(text: string, encode = true): string {
  const obj = JSON.parse(text) as Record<string, JsonLike>
  const params = new URLSearchParams()
  Object.entries(obj).forEach(([key, value]) => {
    const raw =
      value && typeof value === 'object' ? JSON.stringify(value) : String(value)
    params.append(key, raw)
  })
  if (encode) return params.toString()
  return decodeURIComponent(params.toString()).replace(/\+/g, ' ')
}

export function queryToJson(text: string): string {
  const query = text.includes('?') ? text.split('?').slice(1).join('?') : text
  const params = new URLSearchParams(query)
  const result: Record<string, JsonLike> = {}
  params.forEach((value, key) => {
    let parsed: JsonLike = value
    if (/^[\[{]/.test(value.trim())) {
      try {
        parsed = JSON.parse(value) as JsonLike
      } catch {
        parsed = value
      }
    }
    result[key] = parsed
  })
  return JSON.stringify(result, null, 2)
}

export function foldText(text: string, maxLines = 24): string {
  const lines = text.split('\n')
  if (lines.length <= maxLines) return text
  return `${lines.slice(0, maxLines).join('\n')}\n// ... 已折叠，共 ${lines.length} 行`
}

export async function copyText(text: string): Promise<void> {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text)
    return
  }
  const textarea = document.createElement('textarea')
  textarea.value = text
  textarea.style.position = 'fixed'
  textarea.style.opacity = '0'
  document.body.appendChild(textarea)
  textarea.select()
  document.execCommand('copy')
  document.body.removeChild(textarea)
}

export function downloadText(filename: string, content: string): void {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  document.body.appendChild(anchor)
  anchor.click()
  document.body.removeChild(anchor)
  URL.revokeObjectURL(url)
}

export interface CSharpOptions {
  pascalCase: boolean
  jsonProperty: boolean
}

function toPascalCase(name: string): string {
  const cleaned = name.replace(/[\s_-]+(.)/g, (_match, char: string) => char.toUpperCase())
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1)
}

function inferCSharpType(
  value: JsonLike,
  name: string,
  classes: string[],
  options: CSharpOptions,
): string {
  if (value === null) return 'object'
  if (Array.isArray(value)) {
    if (value.length === 0) return 'List<object>'
    const first = value[0] as JsonLike
    if (first && typeof first === 'object' && !Array.isArray(first)) {
      const className = toPascalCase(name.replace(/s$/, ''))
      collectCSharpClass(first as Record<string, JsonLike>, className, classes, options)
      return `List<${className}>`
    }
    return `List<${inferCSharpType(first, name, classes, options)}>`
  }
  if (typeof value === 'object') {
    const className = toPascalCase(name)
    collectCSharpClass(value as Record<string, JsonLike>, className, classes, options)
    return className
  }
  if (typeof value === 'number') return Number.isInteger(value) ? 'int' : 'double'
  if (typeof value === 'boolean') return 'bool'
  return 'string'
}

function collectCSharpClass(
  obj: Record<string, JsonLike>,
  className: string,
  classes: string[],
  options: CSharpOptions,
): void {
  const lines = [`public class ${className}`, '{']
  Object.entries(obj).forEach(([key, value]) => {
    const propertyName = options.pascalCase ? toPascalCase(key) : key
    const type = inferCSharpType(value, propertyName, classes, options)
    if (options.jsonProperty) lines.push(`    [JsonProperty("${key}")]`)
    lines.push(`    public ${type} ${propertyName} { get; set; }`)
  })
  lines.push('}')
  classes.push(lines.join('\n'))
}

export function generateCSharp(text: string, options: CSharpOptions): string {
  const obj = JSON.parse(text) as Record<string, JsonLike>
  const nestedClasses: string[] = []
  const rootLines = ['public class Root', '{']

  Object.entries(obj).forEach(([key, value]) => {
    const propertyName = options.pascalCase ? toPascalCase(key) : key
    const type = inferCSharpType(value, propertyName, nestedClasses, options)
    if (options.jsonProperty) rootLines.push(`    [JsonProperty("${key}")]`)
    rootLines.push(`    public ${type} ${propertyName} { get; set; }`)
  })
  rootLines.push('}')

  return [rootLines.join('\n'), ...nestedClasses].join('\n\n')
}

/** 将 JSON 压缩为单行紧凑字符串参数（去除所有空白与换行，可直接作为 URL/请求参数） */
export function compressToParam(text: string, encode = false): string {
  const compact = JSON.stringify(JSON.parse(text))
  return encode ? encodeURIComponent(compact) : compact
}

/** 将压缩字符串参数还原为格式化 JSON（自动尝试 URL 解码） */
export function paramToJson(text: string, indent: number | string = 2): string {
  let raw = text.trim()
  try {
    raw = decodeURIComponent(raw)
  } catch {
    // 不是 URL 编码，保留原样
  }
  const parsed = JSON.parse(raw)
  return formatJson(JSON.stringify(parsed), indent)
}
