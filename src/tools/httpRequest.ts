/**
 * HTTP 请求调试工具的纯函数层：请求构造、变量替换、代码生成与响应格式化。
 * 不依赖 React，便于单独测试与复用。
 */

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' | 'HEAD' | 'OPTIONS'
export type BodyMode = 'none' | 'form-data' | 'urlencoded' | 'raw' | 'binary'
export type RawMode = 'json' | 'text' | 'xml' | 'html'
export type AuthMode = 'none' | 'bearer' | 'basic'

export const HTTP_METHODS: HttpMethod[] = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS']

export const METHOD_COLORS: Record<HttpMethod, string> = {
  GET: 'blue',
  POST: 'green',
  PUT: 'orange',
  PATCH: 'purple',
  DELETE: 'red',
  HEAD: 'default',
  OPTIONS: 'cyan',
}

export const BODY_MODES: { value: BodyMode; label: string }[] = [
  { value: 'none', label: 'none' },
  { value: 'form-data', label: 'form-data' },
  { value: 'urlencoded', label: 'x-www-form-urlencoded' },
  { value: 'raw', label: 'raw' },
  { value: 'binary', label: 'binary' },
]

export const RAW_MODES: { value: RawMode; label: string; contentType: string }[] = [
  { value: 'json', label: 'JSON', contentType: 'application/json' },
  { value: 'text', label: 'Text', contentType: 'text/plain' },
  { value: 'xml', label: 'XML', contentType: 'application/xml' },
  { value: 'html', label: 'HTML', contentType: 'text/html' },
]

export const AUTH_MODES: { value: AuthMode; label: string }[] = [
  { value: 'none', label: 'No Auth' },
  { value: 'bearer', label: 'Bearer Token' },
  { value: 'basic', label: 'Basic Auth' },
]

export interface KeyValue {
  key: string
  value: string
  enabled: boolean
  desc?: string
}

export interface HttpRequestDraft {
  method: HttpMethod
  url: string
  params: KeyValue[]
  headers: KeyValue[]
  bodyMode: BodyMode
  rawMode: RawMode
  raw: string
  formdata: KeyValue[]
  urlencoded: KeyValue[]
  authMode: AuthMode
  bearerToken: string
  basicUsername: string
  basicPassword: string
  timeout: number
  proxyPrefix: string
}

export interface HttpHistoryItem {
  id: string
  time: string
  draft: HttpRequestDraft
  status: number | string
  duration: number
  size: number
}

export interface RequestPreset {
  id: string
  name: string
  description: string
  draft: Partial<HttpRequestDraft>
}

export const STORAGE_KEYS = {
  history: 'web-study:http-history',
  variables: 'web-study:http-variables',
  proxy: 'web-study:http-proxy',
} as const

/** 默认直连，不经过第三方代理；需要时可一键填入建议的公共 CORS 代理 */
export const DEFAULT_PROXY_PREFIX = ''
export const SUGGESTED_PROXY_PREFIX = 'https://corsproxy.io/?'

export const PRESETS: RequestPreset[] = [
  {
    id: 'jsonplaceholder-get',
    name: 'JSONPlaceholder · 获取文章',
    description: 'GET https://jsonplaceholder.typicode.com/posts/1（支持跨域）',
    draft: {
      method: 'GET',
      url: 'https://jsonplaceholder.typicode.com/posts/1',
      params: [],
      bodyMode: 'none',
      authMode: 'none',
    },
  },
  {
    id: 'jsonplaceholder-post',
    name: 'JSONPlaceholder · 创建文章',
    description: 'POST JSON，演示 raw body 与自定义请求头',
    draft: {
      method: 'POST',
      url: 'https://jsonplaceholder.typicode.com/posts',
      params: [],
      headers: [{ key: 'X-Demo-Source', value: 'web-study', enabled: true }],
      bodyMode: 'raw',
      rawMode: 'json',
      raw: '{\n  "title": "HTTP 请求工具测试",\n  "body": "来自 web-study 的 POST 请求",\n  "userId": 1\n}',
      authMode: 'none',
    },
  },
  {
    id: 'httpbin-post-form',
    name: 'httpbin · POST Body 表单',
    description: 'POST https://httpbin.org/post，以 form-data 表单参数提交',
    draft: {
      method: 'POST',
      url: 'https://httpbin.org/post',
      params: [],
      bodyMode: 'form-data',
      formdata: [
        { key: 'username', value: 'web-study', enabled: true },
        { key: 'scene', value: 'post-body-demo', enabled: true },
      ],
      authMode: 'none',
    },
  },
  {
    id: 'httpbin-get',
    name: 'httpbin · 回显请求',
    description: 'GET https://httpbin.org/get，可查看服务器收到的参数与请求头',
    draft: {
      method: 'GET',
      url: 'https://httpbin.org/get',
      params: [
        { key: 'page', value: '1', enabled: true },
        { key: 'size', value: '20', enabled: true },
      ],
      bodyMode: 'none',
      authMode: 'none',
    },
  },
  {
    id: 'github-api',
    name: 'GitHub API · 仓库信息',
    description: 'GET https://api.github.com/repos/facebook/react（匿名限频）',
    draft: {
      method: 'GET',
      url: 'https://api.github.com/repos/facebook/react',
      params: [],
      headers: [
        { key: 'Accept', value: 'application/vnd.github+json', enabled: true },
      ],
      bodyMode: 'none',
      authMode: 'none',
    },
  },
]

export function createEmptyDraft(proxyPrefix = DEFAULT_PROXY_PREFIX): HttpRequestDraft {
  return {
    method: 'GET',
    url: '',
    params: [{ key: '', value: '', enabled: true }],
    headers: [{ key: 'Accept', value: 'application/json', enabled: true }],
    bodyMode: 'none',
    rawMode: 'json',
    raw: '{\n  \n}',
    formdata: [{ key: '', value: '', enabled: true }],
    urlencoded: [{ key: '', value: '', enabled: true }],
    authMode: 'none',
    bearerToken: '',
    basicUsername: '',
    basicPassword: '',
    timeout: 15000,
    proxyPrefix,
  }
}

export function createPresetDraft(preset: RequestPreset, proxyPrefix = DEFAULT_PROXY_PREFIX): HttpRequestDraft {
  return { ...createEmptyDraft(proxyPrefix), ...preset.draft }
}

/** 将 {{变量名}} 替换为已启用变量的值；未定义的变量保持原样 */
export function substituteVariables(text: string, variables: KeyValue[]): string {
  if (!text || !variables.length) return text
  const map = new Map<string, string>()
  for (const item of variables) {
    if (item.enabled && item.key.trim()) map.set(item.key.trim(), item.value)
  }
  return text.replace(/\{\{\s*([^{}]+?)\s*\}\}/g, (match, name: string) =>
    map.has(name.trim()) ? map.get(name.trim())! : match,
  )
}

/** 合并 URL 原有查询参数与 Params 表格中已启用的行 */
export function mergeQueryParams(url: string, params: KeyValue[], variables: KeyValue[] = []): string {
  const resolved = url.trim()
  const hashIndex = resolved.indexOf('#')
  const hash = hashIndex >= 0 ? resolved.slice(hashIndex) : ''
  const beforeHash = hashIndex >= 0 ? resolved.slice(0, hashIndex) : resolved
  const questionIndex = beforeHash.indexOf('?')
  const base = questionIndex >= 0 ? beforeHash.slice(0, questionIndex) : beforeHash
  const existing = questionIndex >= 0 ? beforeHash.slice(questionIndex + 1) : ''

  const sp = new URLSearchParams(existing)
  for (const row of params) {
    const key = substituteVariables(row.key.trim(), variables)
    if (row.enabled && key) sp.append(key, substituteVariables(row.value, variables))
  }
  const query = sp.toString()
  return `${base}${query ? `?${query}` : ''}${hash}`
}

/** 应用代理前缀；若未配置或 URL 已是完整地址则原样返回 */
export function applyProxyPrefix(url: string, proxyPrefix: string): string {
  const prefix = typeof proxyPrefix === 'string' ? proxyPrefix.trim() : ''
  if (!prefix) return url
  if (/^(data|blob):/i.test(url)) return url
  return `${prefix}${encodeURIComponent(url)}`
}

function encodeBase64Utf8(text: string): string {
  const bytes = new TextEncoder().encode(text)
  let binary = ''
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return btoa(binary)
}

/** 根据草稿构造请求头（含 Content-Type 与鉴权） */
export function buildHeaders(draft: HttpRequestDraft, variables: KeyValue[] = []): Record<string, string> {
  const headers: Record<string, string> = {}
  for (const row of draft.headers) {
    const key = substituteVariables(row.key.trim(), variables)
    if (row.enabled && key) headers[key] = substituteVariables(row.value, variables)
  }

  const rawMeta = RAW_MODES.find((item) => item.value === draft.rawMode)
  if (draft.bodyMode === 'raw' && rawMeta && !Object.keys(headers).some((k) => k.toLowerCase() === 'content-type')) {
    headers['Content-Type'] = rawMeta.contentType
  }
  if (draft.bodyMode === 'urlencoded' && !Object.keys(headers).some((k) => k.toLowerCase() === 'content-type')) {
    headers['Content-Type'] = 'application/x-www-form-urlencoded'
  }

  if (draft.authMode === 'bearer') {
    const token = substituteVariables(draft.bearerToken.trim(), variables)
    if (token) headers['Authorization'] = `Bearer ${token}`
  } else if (draft.authMode === 'basic') {
    const username = substituteVariables(draft.basicUsername, variables)
    const password = substituteVariables(draft.basicPassword, variables)
    headers['Authorization'] = `Basic ${encodeBase64Utf8(`${username}:${password}`)}`
  }
  return headers
}

/** 构造 fetch 的 body 与自动补充的 Content-Type */
export function buildRequestBody(
  draft: HttpRequestDraft,
  variables: KeyValue[] = [],
  binaryFile?: { name: string; blob: Blob } | null,
): { body?: BodyInit; headers: Record<string, string> } {
  const headers: Record<string, string> = {}
  const method = draft.method.toUpperCase()
  if (method === 'GET' || method === 'HEAD') return { headers }

  switch (draft.bodyMode) {
    case 'raw': {
      headers['Content-Type'] = RAW_MODES.find((item) => item.value === draft.rawMode)?.contentType ?? 'text/plain'
      return { body: substituteVariables(draft.raw, variables), headers }
    }
    case 'urlencoded': {
      const sp = new URLSearchParams()
      for (const row of draft.urlencoded) {
        const key = substituteVariables(row.key.trim(), variables)
        if (row.enabled && key) sp.append(key, substituteVariables(row.value, variables))
      }
      headers['Content-Type'] = 'application/x-www-form-urlencoded'
      return { body: sp.toString(), headers }
    }
    case 'form-data': {
      const fd = new FormData()
      for (const row of draft.formdata) {
        const key = substituteVariables(row.key.trim(), variables)
        if (row.enabled && key) fd.append(key, substituteVariables(row.value, variables))
      }
      if (binaryFile) fd.append('file', binaryFile.blob, binaryFile.name)
      // Content-Type 由浏览器自动加 boundary，不要手动设置
      return { body: fd, headers }
    }
    case 'binary': {
      if (binaryFile) return { body: binaryFile.blob, headers: { 'Content-Type': binaryFile.blob.type || 'application/octet-stream' } }
      return { headers }
    }
    default:
      return { headers }
  }
}

/** 一次性生成最终 URL 与 RequestInit */
export function buildFetchRequest(
  draft: HttpRequestDraft,
  variables: KeyValue[] = [],
  binaryFile?: { name: string; blob: Blob } | null,
): { url: string; init: RequestInit } {
  const mergedUrl = mergeQueryParams(substituteVariables(draft.url.trim(), variables), draft.params, variables)
  const url = applyProxyPrefix(mergedUrl, substituteVariables(draft.proxyPrefix, variables))
  const headerOverrides = buildHeaders(draft, variables)
  const bodyPart = buildRequestBody(draft, variables, binaryFile)
  const headers: Record<string, string> = { ...bodyPart.headers, ...headerOverrides }
  // 删除用户手工设置但与当前 body 冲突的 Content-Type（form-data 无 boundary）
  if (draft.bodyMode === 'form-data' && Object.keys(headers).some((k) => k.toLowerCase() === 'content-type')) {
    delete headers['Content-Type']
  }
  const init: RequestInit = { method: draft.method, headers }
  if (bodyPart.body !== undefined) init.body = bodyPart.body
  return { url, init }
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return '-'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`
}

export function formatDuration(ms: number): string {
  if (!Number.isFinite(ms) || ms < 0) return '-'
  return ms < 1000 ? `${Math.round(ms)} ms` : `${(ms / 1000).toFixed(2)} s`
}

/** 尽可能把响应体格式化为漂亮 JSON */
export function formatResponseBody(text: string, pretty = true): { text: string; isJson: boolean } {
  const trimmed = text.trim()
  if (!trimmed || !pretty) return { text, isJson: false }
  try {
    return { text: JSON.stringify(JSON.parse(trimmed), null, 2), isJson: true }
  } catch {
    return { text, isJson: false }
  }
}

/** 解析 "Key: Value" 多行文本为表格行 */
export function parseHeaderLines(raw: string): KeyValue[] {
  return raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('//') && !line.startsWith('#'))
    .map((line) => {
      const index = line.indexOf(':')
      if (index <= 0) return { key: line, value: '', enabled: true }
      return { key: line.slice(0, index).trim(), value: line.slice(index + 1).trim(), enabled: true }
    })
}

export function headersToString(headers: Headers): string {
  const lines: string[] = []
  headers.forEach((value, key) => lines.push(`${key}: ${value}`))
  return lines.join('\n')
}

function shellQuote(value: string): string {
  return `'${value.replace(/'/g, `'\\''`)}'`
}

/** 生成等价的 cURL 命令 */
export function generateCurl(draft: HttpRequestDraft, variables: KeyValue[] = []): string {
  const { url, init } = buildFetchRequest(draft, variables)
  const parts = [`curl -X ${draft.method} ${shellQuote(url)}`]
  const headers = (init.headers ?? {}) as Record<string, string>
  for (const [key, value] of Object.entries(headers)) {
    parts.push(`  -H ${shellQuote(`${key}: ${value}`)}`)
  }
  if (init.body && typeof init.body === 'string') {
    parts.push(`  --data-raw ${shellQuote(init.body)}`)
  } else if (init.body instanceof FormData) {
    init.body.forEach((value, key) => {
      parts.push(`  -F ${shellQuote(typeof value === 'string' ? `${key}=${value}` : `${key}=@${value.name}`)}`)
    })
  }
  return parts.join(' \\\n')
}

/** 生成等价的浏览器 fetch 代码片段 */
export function generateFetchCode(draft: HttpRequestDraft, variables: KeyValue[] = []): string {
  const { url, init } = buildFetchRequest(draft, variables)
  const headers = (init.headers ?? {}) as Record<string, string>
  const lines = [
    `const response = await fetch(${JSON.stringify(url)}, {`,
    `  method: ${JSON.stringify(draft.method)},`,
  ]
  if (Object.keys(headers).length) {
    lines.push(`  headers: ${JSON.stringify(headers, null, 2).replace(/\n/g, '\n  ')},`)
  }
  if (typeof init.body === 'string') {
    lines.push(`  body: ${JSON.stringify(init.body)},`)
  } else if (init.body instanceof FormData) {
    lines.push('  body: formData, // 请按上方参数构造 FormData')
  }
  lines.push('})')
  lines.push('const data = await response.text()')
  lines.push('console.log(response.status, data)')
  return lines.join('\n')
}
