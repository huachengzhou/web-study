import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Alert,
  Button,
  Card,
  Checkbox,
  Empty,
  Input,
  InputNumber,
  Popconfirm,
  Radio,
  Segmented,
  Select,
  Space,
  Tabs,
  Tag,
  Tooltip,
  Typography,
} from 'antd'
import {
  ApiOutlined,
  BookOutlined,
  ClearOutlined,
  CloseCircleOutlined,
  CodeOutlined,
  CopyOutlined,
  DeleteOutlined,
  DownloadOutlined,
  HistoryOutlined,
  MenuOutlined,
  PlusOutlined,
  SendOutlined,
  SettingOutlined,
  StopOutlined,
  ThunderboltOutlined,
} from '@ant-design/icons'
import type { ToolConfig } from '@/tools/registry'
import {
  AUTH_MODES,
  BODY_MODES,
  DEFAULT_PROXY_PREFIX,
  HTTP_METHODS,
  METHOD_COLORS,
  PRESETS,
  RAW_MODES,
  STORAGE_KEYS,
  SUGGESTED_PROXY_PREFIX,
  applyProxyPrefix,
  buildFetchRequest,
  createPresetDraft,
  formatBytes,
  formatDuration,
  formatResponseBody,
  generateCurl,
  generateFetchCode,
  headersToString,
  mergeQueryParams,
  parseHeaderLines,
  substituteVariables,
  type AuthMode,
  type BodyMode,
  type HttpHistoryItem,
  type HttpMethod,
  type HttpRequestDraft,
  type KeyValue,
  type RawMode,
} from '@/tools/httpRequest'
import { copyText, downloadText } from '@/utils/jsonTools'
import './HttpRequestTool.css'

const { Text, Paragraph } = Typography

interface ResponseState {
  status: number
  statusText: string
  ok: boolean
  duration: number
  size: number
  bodyText: string
  headersText: string
  headers: Record<string, string>
  finalUrl: string
}

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function writeStorage(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // 隐私模式或空间不足时忽略
  }
}

/** 可勾选的 Key-Value 表格行编辑器 */
function KeyValueEditor({
  rows,
  onChange,
  keyPlaceholder = 'Key',
  valuePlaceholder = 'Value',
}: {
  rows: KeyValue[]
  onChange: (rows: KeyValue[]) => void
  keyPlaceholder?: string
  valuePlaceholder?: string
}) {
  const update = (index: number, patch: Partial<KeyValue>) =>
    onChange(rows.map((row, i) => (i === index ? { ...row, ...patch } : row)))

  return (
    <div className="http-kv">
      {rows.map((row, index) => (
        <div className="http-kv-row" key={index}>
          <Checkbox
            checked={row.enabled}
            onChange={(e) => update(index, { enabled: e.target.checked })}
          />
          <Input
            size="small"
            placeholder={keyPlaceholder}
            value={row.key}
            onChange={(e) => update(index, { key: e.target.value })}
          />
          <Input
            size="small"
            placeholder={valuePlaceholder}
            value={row.value}
            onChange={(e) => update(index, { value: e.target.value })}
          />
          <Tooltip title="删除此行">
            <Button
              size="small"
              type="text"
              danger
              icon={<DeleteOutlined />}
              onClick={() => onChange(rows.filter((_, i) => i !== index))}
            />
          </Tooltip>
        </div>
      ))}
      <Button
        size="small"
        type="dashed"
        icon={<PlusOutlined />}
        onClick={() => onChange([...rows, { key: '', value: '', enabled: true }])}
      >
        添加一行
      </Button>
    </div>
  )
}

export type HttpToolVariant = 'full' | 'get' | 'post'

interface GuideStep {
  title: string
  detail: string
  tag?: string
}

/** 定型工具：GET 固定 URL 传参，POST 固定 Body 传参 */
const VARIANT_CONFIG: Record<
  HttpToolVariant,
  {
    description: string
    lockedMethod?: HttpMethod
    defaultTab: string
    hideTabs: string[]
    presetIds?: string[]
    guideTitle: string
    guideSteps: GuideStep[]
  }
> = {
  full: {
    description: '浏览器内发起真实 HTTP 请求 · 支持变量、鉴权、代理与历史记录',
    defaultTab: 'params',
    hideTabs: [],
    guideTitle: 'HTTP 请求工具使用说明',
    guideSteps: [
      {
        title: '选择请求方法并填写地址',
        detail: 'Method 支持 GET / POST / PUT / PATCH / DELETE / HEAD / OPTIONS；URL 可写完整地址，也可用 {{变量名}} 引用左侧环境变量。地址中的 ?a=1 会自动同步到 Params 表格。',
        tag: '必填',
      },
      {
        title: '按需配置 Params / Headers / Body / Auth',
        detail: 'Params 勾选后拼接到 URL；Headers 支持逐行或批量粘贴 Key: Value；Body 支持 none、form-data、x-www-form-urlencoded、raw（JSON / Text / XML / HTML）与 binary 文件；Auth 支持 Bearer Token 与 Basic Auth。',
      },
      {
        title: '设置超时、变量与代理',
        detail: '超时默认 15 秒，发送中可随时取消；在左侧「环境变量」维护常用 baseUrl 等变量；遇到跨域报错时可按需开启代理前缀（默认关闭，直连目标接口）。',
        tag: '可选',
      },
      {
        title: '发送请求并查看响应',
        detail: '响应区展示状态码、耗时、体积与最终请求地址；Body 会自动格式化 JSON，可复制或下载；切换 Headers / Cookies / 生成代码可查看响应头与对应的 cURL、JavaScript fetch 代码。',
      },
      {
        title: '使用示例与历史记录',
        detail: '左侧示例可一键填入常用接口；每次发送会自动存历史（最多 30 条），点击历史即可回填当时的请求配置，变量、历史与代理设置保存在本地浏览器。',
        tag: '技巧',
      },
    ],
  },
  get: {
    description: '固定 GET 方法 · 参数默认以 URL 查询串（?key=value）传递',
    lockedMethod: 'GET',
    defaultTab: 'params',
    hideTabs: ['body'],
    presetIds: ['jsonplaceholder-get', 'httpbin-get', 'github-api'],
    guideTitle: 'GET 请求调试使用说明',
    guideSteps: [
      {
        title: '方法已锁定为 GET',
        detail: '当前页面专门用于调试 GET 请求，方法不可切换，Body 选项卡已隐藏；只需填写接口地址，例如 https://jsonplaceholder.typicode.com/todos/1 或 {{baseUrl}}/todos/1。',
        tag: '固定 GET',
      },
      {
        title: '在 Params 中填写 URL 查询参数',
        detail: '勾选参数行并填写「参数名 / 参数值」，发送时会自动拼成 ?key=value&... 附加到地址后；也可以直接在 URL 栏输入带 ? 的完整地址，页面会自动把查询串拆分到 Params 表格。',
        tag: 'URL 传参',
      },
      {
        title: '必要时补充 Headers 或鉴权',
        detail: '默认无需额外配置；如果接口要求自定义请求头或 Token，可在 Headers 中逐行填写 Key: Value，或在 Auth 中选择 Bearer Token / Basic Auth。',
        tag: '可选',
      },
      {
        title: '发送并查看结果',
        detail: '点击「发送」发起真实请求，响应区显示状态码、耗时、体积与格式化后的 JSON，可复制/下载；「生成代码」页签可直接产出 cURL 或 fetch 调用代码。',
      },
      {
        title: '示例、历史与环境变量',
        detail: '左侧仅列出 GET 示例和历史记录，点击一键回填；支持 {{变量名}}、超时取消与按需代理，配置保存在本地浏览器。',
        tag: '技巧',
      },
    ],
  },
  post: {
    description: '固定 POST 方法 · 参数默认放在请求 Body 中传递，可切换 JSON / 表单格式',
    lockedMethod: 'POST',
    defaultTab: 'body',
    hideTabs: [],
    presetIds: ['jsonplaceholder-post', 'httpbin-post-form'],
    guideTitle: 'POST 请求调试使用说明',
    guideSteps: [
      {
        title: '方法已锁定为 POST',
        detail: '当前页面专门用于调试 POST 请求，方法不可切换；填写提交地址后即可在 Body 中配置要发送的数据，默认打开 Body 选项卡并选中 form-data。',
        tag: '固定 POST',
      },
      {
        title: '默认以 form-data 表单传参',
        detail: '在 Body 的 form-data 表格勾选参数行并填写「字段名 / 字段值」，发送时作为表单字段放入请求体，浏览器会自动设置 multipart/form-data 边界；上传单个文件可切换到 binary 模式。',
        tag: 'Body 传参',
      },
      {
        title: '按接口要求切换 Body 格式',
        detail: '可切换 x-www-form-urlencoded（键值对编码）、raw（选 JSON / Text / XML / HTML，选 JSON 时自动补 Content-Type）、binary（上传单个文件）或 none；也可在 Params 中附带 URL 查询参数。',
      },
      {
        title: '补充 Headers 与鉴权',
        detail: '如需自定义请求头请在 Headers 中填写，或在 Auth 中选择 Bearer Token / Basic Auth；form-data 与 binary 模式不要手工指定 Content-Type，以免破坏边界或文件类型。',
        tag: '可选',
      },
      {
        title: '发送、查看与复用',
        detail: '点击查看状态码、耗时、体积与格式化 JSON 响应，可复制/下载或生成 cURL / fetch 代码；左侧仅显示 POST 示例与历史，支持 {{变量名}}、超时取消、按需代理与一键回填。',
      },
    ],
  },
}

function initialDraftFor(variant: HttpToolVariant, proxy: string): HttpRequestDraft {
  if (variant === 'get') {
    const base = createPresetDraft(PRESETS[0], proxy)
    return { ...base, method: 'GET', bodyMode: 'none', params: [{ key: 'userId', value: '1', enabled: true }, { key: '', value: '', enabled: true }] }
  }
  if (variant === 'post') {
    const preset = PRESETS.find((item) => item.id === 'httpbin-post-form') ?? PRESETS[0]
    return { ...createPresetDraft(preset, proxy), method: 'POST', bodyMode: 'form-data' }
  }
  return createPresetDraft(PRESETS[0], proxy)
}

export default function HttpRequestTool({ tool, variant = 'full' }: { tool: ToolConfig; variant?: HttpToolVariant }) {
  const config = VARIANT_CONFIG[variant]
  const initialProxy = readStorage<string>(STORAGE_KEYS.proxy, DEFAULT_PROXY_PREFIX)
  const [draft, setDraft] = useState<HttpRequestDraft>(() => initialDraftFor(variant, initialProxy))
  const [urlText, setUrlText] = useState<string>(() => mergeQueryParams(draft.url, draft.params))
  const [variables, setVariables] = useState<KeyValue[]>(() => readStorage(STORAGE_KEYS.variables, [
    { key: 'baseUrl', value: 'https://jsonplaceholder.typicode.com', enabled: true },
  ]))
  const [history, setHistory] = useState<HttpHistoryItem[]>(() => readStorage(STORAGE_KEYS.history, []))
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [loading, setLoading] = useState(false)
  const [response, setResponse] = useState<ResponseState | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [reqTab, setReqTab] = useState(config.defaultTab)
  const [resTab, setResTab] = useState('body')
  const [codeType, setCodeType] = useState<'curl' | 'fetch'>('curl')
  const [pretty, setPretty] = useState(true)
  const [headersBulkOpen, setHeadersBulkOpen] = useState(false)
  const [headersBulk, setHeadersBulk] = useState('')
  const [binaryFile, setBinaryFile] = useState<{ name: string; blob: Blob } | null>(null)
  const abortRef = useRef<AbortController | null>(null)

  useEffect(() => writeStorage(STORAGE_KEYS.variables, variables), [variables])
  useEffect(() => writeStorage(STORAGE_KEYS.history, history), [history])
  useEffect(() => writeStorage(STORAGE_KEYS.proxy, draft.proxyPrefix), [draft.proxyPrefix])

  const finalUrl = useMemo(
    () => applyProxyPrefix(mergeQueryParams(substituteVariables(draft.url.trim(), variables), draft.params, variables), substituteVariables(draft.proxyPrefix, variables)),
    [draft.url, draft.params, draft.proxyPrefix, variables],
  )
  const formattedBody = useMemo(
    () => (response ? formatResponseBody(response.bodyText, pretty) : { text: '', isJson: false }),
    [response, pretty],
  )
  const generatedCode = useMemo(() => {
    if (codeType === 'curl') return generateCurl(draft, variables)
    return generateFetchCode(draft, variables)
  }, [codeType, draft, variables])
  const setCookies = useMemo(() => {
    if (!response) return ''
    return Object.entries(response.headers)
      .filter(([key]) => key.toLowerCase() === 'set-cookie')
      .map(([, value]) => value)
      .join('\n')
  }, [response])

  const patchDraft = (patch: Partial<HttpRequestDraft>) => setDraft((prev) => ({ ...prev, ...patch }))

  /** 切换示例或历史时，同步草稿与地址栏 */
  const applyDraft = (next: HttpRequestDraft) => {
    const resolved: HttpRequestDraft = {
      ...next,
      method: config.lockedMethod ?? next.method,
      proxyPrefix: draft.proxyPrefix,
    }
    setDraft(resolved)
    setUrlText(mergeQueryParams(resolved.url, resolved.params))
    setResponse(null)
    setError(null)
    setBinaryFile(null)
  }

  /** Params 表格变化时同步刷新地址栏 */
  const updateParams = (params: KeyValue[]) => {
    setDraft((prev) => ({ ...prev, params }))
    setUrlText(mergeQueryParams(draft.url, params))
  }

  /** 用户直接编辑 URL 栏时把查询参数同步到 Params 表格，避免出现重复参数 */
  const handleUrlInput = (value: string) => {
    setUrlText(value)
    const hashIndex = value.indexOf('#')
    const beforeHash = hashIndex >= 0 ? value.slice(0, hashIndex) : value
    const hash = hashIndex >= 0 ? value.slice(hashIndex) : ''
    const questionIndex = beforeHash.indexOf('?')
    const base = questionIndex >= 0 ? beforeHash.slice(0, questionIndex) : beforeHash
    const query = questionIndex >= 0 ? beforeHash.slice(questionIndex + 1) : ''
    const rows: KeyValue[] = []
    try {
      new URLSearchParams(query).forEach((val, key) => rows.push({ key, value: val, enabled: true }))
    } catch {
      if (query) rows.push({ key: query, value: '', enabled: true })
    }
    if (!rows.length) rows.push({ key: '', value: '', enabled: true })
    setDraft((prev) => ({ ...prev, url: `${base}${hash}`, params: rows }))
  }

  const applyBulkHeaders = () => {
    const parsed = parseHeaderLines(headersBulk)
    if (parsed.length) {
      patchDraft({ headers: parsed })
      setHeadersBulkOpen(false)
      setHeadersBulk('')
    }
  }

  const cancel = () => {
    abortRef.current?.abort()
  }

  const send = async () => {
    if (!draft.url.trim()) {
      setError('请先填写请求 URL')
      return
    }
    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller
    let timedOut = false
    const timeout = Math.max(1, draft.timeout || 15000)
    const timer = window.setTimeout(() => {
      timedOut = true
      controller.abort()
    }, timeout)

    setLoading(true)
    setError(null)
    setResponse(null)
    const started = performance.now()

    try {
      const { url, init } = buildFetchRequest(draft, variables, binaryFile)
      const res = await fetch(url, { ...init, signal: controller.signal })
      const bodyText = await res.text()
      const duration = performance.now() - started
      const size = new TextEncoder().encode(bodyText).length
      const headers: Record<string, string> = {}
      res.headers.forEach((value, key) => {
        headers[key] = value
      })
      setResponse({
        status: res.status,
        statusText: res.statusText,
        ok: res.ok,
        duration,
        size,
        bodyText,
        headersText: headersToString(res.headers),
        headers,
        finalUrl: res.url || url,
      })
      setResTab('body')
      setHistory((prev) => [
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          time: new Date().toLocaleString('zh-CN', { hour12: false }),
          draft: { ...draft, params: [...draft.params], headers: [...draft.headers] },
          status: res.status,
          duration,
          size,
        },
        ...prev,
      ].slice(0, 30))
    } catch (err) {
      let message = err instanceof Error ? err.message : String(err)
      if (timedOut) {
        message = `请求超时（超过 ${timeout} ms），可调大超时时间或检查网络。`
      } else if (controller.signal.aborted) {
        message = '请求已手动取消。'
      } else if (err instanceof TypeError) {
        message = '网络请求失败：可能是目标地址不可达，或被浏览器 CORS 跨域策略拦截。可尝试在「高级设置」中配置 CORS 代理前缀，或改用允许跨域的接口。'
      }
      setError(message)
    } finally {
      window.clearTimeout(timer)
      setLoading(false)
      abortRef.current = null
    }
  }

  const copy = async (text: string) => {
    try {
      await copyText(text)
    } catch {
      setError('复制失败，请手动选中文本复制。')
    }
  }

  const filteredHistory = useMemo(
    () => history.filter((item) => !config.lockedMethod || item.draft.method === config.lockedMethod),
    [history, config.lockedMethod],
  )

  const statusColor = (status: number | string) => {
    const code = Number(status)
    if (!Number.isFinite(code)) return 'default'
    if (code >= 200 && code < 300) return 'green'
    if (code >= 300 && code < 400) return 'blue'
    if (code >= 400 && code < 500) return 'orange'
    if (code >= 500) return 'red'
    return 'default'
  }

  return (
    <div className="http-page">
      <div className="http-toolbar">
        <Button
          className="http-sidebar-toggle"
          icon={<MenuOutlined />}
          onClick={() => setSidebarOpen((v) => !v)}
        >
          侧栏
        </Button>
        <Text strong>{tool.title}</Text>
        <Text type="secondary" className="http-toolbar-desc">
          {config.description}
        </Text>
      </div>

      <div className="http-layout">
        {sidebarOpen && (
          <aside className="http-sidebar">
            <Card size="small" className="http-sidebar-card">
              <Tabs
                size="small"
                items={[
                  {
                    key: 'presets',
                    label: <span><ThunderboltOutlined /> 示例</span>,
                    children: (
                      <div className="http-list">
                        {PRESETS.filter((preset) => !config.presetIds || config.presetIds.includes(preset.id)).map((preset) => (
                          <div
                            className="http-list-item"
                            key={preset.id}
                            onClick={() => applyDraft(createPresetDraft(preset, draft.proxyPrefix))}
                          >
                            <div className="http-list-title">{preset.name}</div>
                            <div className="http-list-desc">{preset.description}</div>
                          </div>
                        ))}
                      </div>
                    ),
                  },
                  {
                    key: 'history',
                    label: <span><HistoryOutlined /> 历史</span>,
                    children: filteredHistory.length ? (
                      <>
                        <div className="http-list-head">
                          <Text type="secondary">最近 {filteredHistory.length} 条{config.lockedMethod ? ` ${config.lockedMethod}` : ''}</Text>
                          <Popconfirm title="清空全部历史？" onConfirm={() => setHistory([])}>
                            <Button size="small" type="text" danger icon={<ClearOutlined />} />
                          </Popconfirm>
                        </div>
                        <div className="http-list">
                          {filteredHistory.map((item) => (
                            <div
                              className="http-list-item"
                              key={item.id}
                              onClick={() => applyDraft(item.draft)}
                            >
                              <div className="http-list-title">
                                <Tag color={METHOD_COLORS[item.draft.method]} style={{ marginInlineEnd: 6 }}>
                                  {item.draft.method}
                                </Tag>
                                <Tag color={statusColor(item.status)}>{item.status}</Tag>
                                <span>{formatDuration(item.duration)}</span>
                              </div>
                              <div className="http-list-url">{item.draft.url}</div>
                              <div className="http-list-desc">{item.time} · {formatBytes(item.size)}</div>
                            </div>
                          ))}
                        </div>
                      </>
                    ) : <Empty description="暂无请求记录" image={Empty.PRESENTED_IMAGE_SIMPLE} />,
                  },
                  {
                    key: 'vars',
                    label: <span><SettingOutlined /> 变量</span>,
                    children: (
                      <>
                        <Paragraph className="http-hint">
                          在 URL、Headers、Body 中使用 <Text code>{'{{baseUrl}}'}</Text> 引用变量。
                        </Paragraph>
                        <KeyValueEditor
                          rows={variables}
                          onChange={setVariables}
                          keyPlaceholder="变量名"
                          valuePlaceholder="变量值"
                        />
                      </>
                    ),
                  },
                ]}
              />
            </Card>
          </aside>
        )}

        <main className="http-main">
          <Card size="small" className="http-request-card">
            <div className="http-url-bar">
              {config.lockedMethod ? (
                <div className="http-locked-method">
                  <Tag color={METHOD_COLORS[config.lockedMethod]}>{config.lockedMethod}</Tag>
                </div>
              ) : (
                <Select<HttpMethod>
                  value={draft.method}
                  onChange={(method) => patchDraft({ method })}
                  options={HTTP_METHODS.map((method) => ({
                    value: method,
                    label: <span className={`http-method-${method.toLowerCase()}`}>{method}</span>,
                  }))}
                  className="http-method-select"
                />
              )}
              <Input
                value={urlText}
                onChange={(e) => handleUrlInput(e.target.value)}
                placeholder="输入请求地址，例如 https://jsonplaceholder.typicode.com/posts/1 或 {{baseUrl}}/posts/1"
                allowClear
                onPressEnter={() => { if (!loading) void send() }}
                className="http-url-input"
              />
              {loading ? (
                <Button danger icon={<StopOutlined />} onClick={cancel}>
                  取消
                </Button>
              ) : (
                <Button type="primary" icon={<SendOutlined />} onClick={() => void send()}>
                  发送
                </Button>
              )}
            </div>

            {variant === 'get' && (
              <div className="http-url-tip">
                <Text type="secondary">GET 参数会按 <Text code>?key=value</Text> 形式拼接到 URL 后发送，可在 Params 中勾选启用或停用。</Text>
              </div>
            )}
            {variant === 'post' && (
              <div className="http-url-tip">
                <Text type="secondary">POST 参数默认写在 Body（form-data）中发送，也可切换为 JSON / x-www-form-urlencoded / binary。</Text>
              </div>
            )}

            <Tabs
              className="http-req-tabs"
              activeKey={reqTab}
              onChange={setReqTab}
              items={[
                {
                  key: 'params',
                  label: `Params${draft.params.filter((r) => r.enabled && r.key.trim()).length ? ` (${draft.params.filter((r) => r.enabled && r.key.trim()).length})` : ''}`,
                  children: <KeyValueEditor rows={draft.params} onChange={updateParams} keyPlaceholder="参数名" valuePlaceholder="参数值" />,
                },
                {
                  key: 'headers',
                  label: `Headers${draft.headers.filter((r) => r.enabled && r.key.trim()).length ? ` (${draft.headers.filter((r) => r.enabled && r.key.trim()).length})` : ''}`,
                  children: (
                    <>
                      <div className="http-section-head">
                        <Text type="secondary">按 Postman 风格以键值对填写请求头</Text>
                        <Space size={4}>
                          <Button size="small" type="link" onClick={() => setHeadersBulkOpen((v) => !v)}>
                            {headersBulkOpen ? '收起批量编辑' : '批量编辑'}
                          </Button>
                          <Button size="small" type="link" danger onClick={() => patchDraft({ headers: [] })}>清空</Button>
                        </Space>
                      </div>
                      {headersBulkOpen && (
                        <div className="http-bulk-editor">
                          <Input.TextArea
                            rows={4}
                            value={headersBulk}
                            onChange={(e) => setHeadersBulk(e.target.value)}
                            placeholder={'Accept: application/json\nX-Token: {{token}}'}
                          />
                          <Button size="small" type="primary" onClick={applyBulkHeaders}>解析并应用</Button>
                        </div>
                      )}
                      <KeyValueEditor rows={draft.headers} onChange={(headers) => patchDraft({ headers })} keyPlaceholder="Header Key" valuePlaceholder="Header Value" />
                    </>
                  ),
                },
                {
                  key: 'body',
                  label: 'Body',
                  children: (
                    <>
                      <Radio.Group
                        size="small"
                        value={draft.bodyMode}
                        onChange={(e) => patchDraft({ bodyMode: e.target.value as BodyMode })}
                        options={BODY_MODES}
                        optionType="button"
                        buttonStyle="solid"
                      />
                      <div className="http-body-content">
                        {draft.bodyMode === 'raw' && (
                          <>
                            <Space size={8} wrap>
                              <Text type="secondary">格式：</Text>
                              <Select<RawMode>
                                size="small"
                                value={draft.rawMode}
                                onChange={(rawMode) => patchDraft({ rawMode })}
                                options={RAW_MODES.map((item) => ({ value: item.value, label: item.label }))}
                                style={{ width: 120 }}
                              />
                              <Text type="secondary">
                                {RAW_MODES.find((item) => item.value === draft.rawMode)?.contentType}
                              </Text>
                            </Space>
                            <Input.TextArea
                              className="http-body-textarea"
                              value={draft.raw}
                              onChange={(e) => patchDraft({ raw: e.target.value })}
                              rows={8}
                              spellCheck={false}
                              placeholder="输入请求体内容，支持 {{变量}}"
                            />
                          </>
                        )}
                        {draft.bodyMode === 'form-data' && (
                          <KeyValueEditor rows={draft.formdata} onChange={(formdata) => patchDraft({ formdata })} keyPlaceholder="字段名" valuePlaceholder="字段值" />
                        )}
                        {draft.bodyMode === 'urlencoded' && (
                          <KeyValueEditor rows={draft.urlencoded} onChange={(urlencoded) => patchDraft({ urlencoded })} keyPlaceholder="字段名" valuePlaceholder="字段值" />
                        )}
                        {draft.bodyMode === 'binary' && (
                          <Space direction="vertical" size={6}>
                            <Input
                              type="file"
                              onChange={(e) => {
                                const file = e.target.files?.[0]
                                setBinaryFile(file ? { name: file.name, blob: file } : null)
                              }}
                            />
                            <Text type="secondary">{binaryFile ? `已选择：${binaryFile.name}（${formatBytes(binaryFile.blob.size)}）` : '选择一个本地文件作为二进制请求体'}</Text>
                          </Space>
                        )}
                        {draft.bodyMode === 'none' && (
                          <Text type="secondary">当前请求不带请求体（GET / HEAD 请求通常无需 Body）。</Text>
                        )}
                      </div>
                    </>
                  ),
                },
                {
                  key: 'auth',
                  label: 'Auth',
                  children: (
                    <div className="http-auth">
                      <Select<AuthMode>
                        size="small"
                        value={draft.authMode}
                        onChange={(authMode) => patchDraft({ authMode })}
                        options={AUTH_MODES}
                        style={{ width: 180 }}
                      />
                      {draft.authMode === 'bearer' && (
                        <Input.Password
                          size="small"
                          value={draft.bearerToken}
                          onChange={(e) => patchDraft({ bearerToken: e.target.value })}
                          placeholder="Bearer Token，支持 {{token}}"
                          style={{ maxWidth: 480 }}
                        />
                      )}
                      {draft.authMode === 'basic' && (
                        <Space wrap>
                          <Input
                            size="small"
                            value={draft.basicUsername}
                            onChange={(e) => patchDraft({ basicUsername: e.target.value })}
                            placeholder="用户名"
                            style={{ width: 180 }}
                          />
                          <Input.Password
                            size="small"
                            value={draft.basicPassword}
                            onChange={(e) => patchDraft({ basicPassword: e.target.value })}
                            placeholder="密码"
                            style={{ width: 180 }}
                          />
                        </Space>
                      )}
                      {draft.authMode === 'none' && <Text type="secondary">不使用鉴权头。</Text>}
                    </div>
                  ),
                },
              ].filter((item) => !config.hideTabs.includes(item.key))}
            />

            <div className="http-advanced">
              <div className="http-final-url">
                <Text type="secondary">实际请求：</Text>
                <Text code ellipsis title={finalUrl}>{finalUrl || '（未填写地址）'}</Text>
              </div>
              <Space size={10} wrap>
                <Tooltip title="浏览器发起跨域请求受 CORS 限制；可配置代理前缀，例如 https://corsproxy.io/? 或自建本地代理">
                  <Button
                    size="small"
                    icon={<ApiOutlined />}
                    onClick={() => patchDraft({ proxyPrefix: draft.proxyPrefix ? '' : SUGGESTED_PROXY_PREFIX })}
                  >
                    {draft.proxyPrefix ? '已启用代理前缀（点击关闭）' : '启用 CORS 代理前缀'}
                  </Button>
                </Tooltip>
                <Space size={4}>
                  <Text type="secondary">超时</Text>
                  <InputNumber
                    size="small"
                    min={1000}
                    max={120000}
                    step={1000}
                    value={draft.timeout}
                    onChange={(v) => patchDraft({ timeout: Number(v) || 15000 })}
                    addonAfter="ms"
                    style={{ width: 130 }}
                  />
                </Space>
                <Space size={4}>
                  <Text type="secondary">代理前缀</Text>
                  <Input
                    size="small"
                    value={draft.proxyPrefix}
                    onChange={(e) => patchDraft({ proxyPrefix: e.target.value })}
                    placeholder="留空则直接请求原地址"
                    style={{ width: 240 }}
                  />
                </Space>
              </Space>
            </div>
          </Card>

          {error && (
            <Alert
              className="http-error"
              type="error"
              showIcon
              icon={<CloseCircleOutlined />}
              message="请求失败"
              description={error}
              closable
              onClose={() => setError(null)}
            />
          )}

          <Card size="small" className="http-response-card">
            <div className="http-response-head">
              <Text strong>响应</Text>
              {response ? (
                <Space size={10} wrap>
                  <Tag color={statusColor(response.status)}>{response.status} {response.statusText}</Tag>
                  <Text type="secondary">{formatDuration(response.duration)}</Text>
                  <Text type="secondary">{formatBytes(response.size)}</Text>
                  <Tooltip title={response.finalUrl}>
                    <Text type="secondary" className="http-response-url" ellipsis>{response.finalUrl}</Text>
                  </Tooltip>
                </Space>
              ) : (
                <Text type="secondary">点击「发送」后显示响应内容</Text>
              )}
            </div>

            <Tabs
              activeKey={resTab}
              onChange={setResTab}
              items={[
                {
                  key: 'body',
                  label: 'Body',
                  children: response ? (
                    <>
                      <div className="http-section-head">
                        <Space size={12}>
                          <Checkbox checked={pretty} onChange={(e) => setPretty(e.target.checked)}>
                            格式化 JSON
                          </Checkbox>
                          {formattedBody.isJson && <Tag color="blue">JSON</Tag>}
                        </Space>
                        <Space size={4}>
                          <Button size="small" icon={<CopyOutlined />} onClick={() => void copy(formattedBody.text)}>复制</Button>
                          <Button
                            size="small"
                            icon={<DownloadOutlined />}
                            onClick={() => downloadText(`response-${response.status}.txt`, response.bodyText)}
                          >
                            下载
                          </Button>
                        </Space>
                      </div>
                      <pre className="http-code-block">{formattedBody.text || '(空响应体)'}</pre>
                    </>
                  ) : <Empty description="暂无响应" image={Empty.PRESENTED_IMAGE_SIMPLE} />,
                },
                {
                  key: 'headers',
                  label: 'Headers',
                  children: response ? (
                    <>
                      <div className="http-section-head">
                        <Text type="secondary">{Object.keys(response.headers).length} 个响应头</Text>
                        <Button size="small" icon={<CopyOutlined />} onClick={() => void copy(response.headersText)}>复制</Button>
                      </div>
                      <pre className="http-code-block">{response.headersText || '(无响应头)'}</pre>
                    </>
                  ) : <Empty description="暂无响应" image={Empty.PRESENTED_IMAGE_SIMPLE} />,
                },
                {
                  key: 'cookies',
                  label: 'Cookies',
                  children: setCookies ? (
                    <pre className="http-code-block">{setCookies}</pre>
                  ) : (
                    <Alert
                      type="info"
                      showIcon
                      message="未读取到 Set-Cookie"
                      description="浏览器原生 fetch 出于安全限制会隐藏部分 Set-Cookie 响应头；如需查看 Cookie，可通过自建代理转发响应头。"
                    />
                  ),
                },
                {
                  key: 'code',
                  label: <span><CodeOutlined /> 生成代码</span>,
                  children: (
                    <>
                      <div className="http-section-head">
                        <Segmented
                          size="small"
                          value={codeType}
                          onChange={(value) => setCodeType(value as 'curl' | 'fetch')}
                          options={[
                            { label: 'cURL', value: 'curl' },
                            { label: 'JavaScript fetch', value: 'fetch' },
                          ]}
                        />
                        <Button size="small" icon={<CopyOutlined />} onClick={() => void copy(generatedCode)}>复制代码</Button>
                      </div>
                      <pre className="http-code-block">{generatedCode}</pre>
                    </>
                  ),
                },
              ]}
            />
          </Card>

          <Alert
            className="http-cors-note"
            type="info"
            showIcon
            message="关于跨域（CORS）"
            description="纯静态页面在浏览器中直接发请求，目标接口必须允许跨域访问。若遇到 CORS 报错，可启用代理前缀（默认示例为公共 CORS 代理，仅用于调试，请勿发送敏感数据），或填写你自己的本地代理地址。"
          />

          <Card
            className="http-guide-card"
            size="small"
            title={<span><BookOutlined /> {config.guideTitle}</span>}
          >
            <div className="http-guide-list">
              {config.guideSteps.map((step, index) => (
                <div className="http-guide-item" key={step.title}>
                  <span className="http-guide-index">{index + 1}</span>
                  <div className="http-guide-content">
                    <div className="http-guide-title">
                      <Text strong>{step.title}</Text>
                      {step.tag && <Tag className="http-guide-tag" color="blue">{step.tag}</Tag>}
                    </div>
                    <Paragraph type="secondary" className="http-guide-detail">
                      {step.detail}
                    </Paragraph>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </main>
      </div>
    </div>
  )
}
