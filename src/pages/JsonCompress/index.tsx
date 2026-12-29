import { useState } from 'react'
import { App, Button, Card, Checkbox, Dropdown, Space, Typography } from 'antd'
import {
  CheckCircleOutlined,
  ClearOutlined,
  DownOutlined,
  DownloadOutlined,
  ExperimentOutlined,
  PlayCircleOutlined,
  SwapOutlined,
  UnorderedListOutlined,
} from '@ant-design/icons'
import { JsonEditor } from '@/components/JsonEditor'
import { compressToParam, paramToJson, downloadText, validateJson } from '@/utils/jsonTools'

const { Paragraph } = Typography

const DIRECTORY_SAMPLE = [
  { level: 1, itemIndex: 0, itemTitle: '目录-1-0', rule: 'limit', children: [
    { level: 2, itemIndex: 0, itemTitle: '目录-2-0', rule: 'none', children: [] },
  ] },
  { level: 1, itemIndex: 1, itemTitle: '目录-1-1', rule: 'none', children: [] },
  { level: 1, itemIndex: 2, itemTitle: '目录-1-2', rule: 'limit', children: [
    { level: 2, itemIndex: 0, itemTitle: '目录-2-0', rule: 'limit', children: [
      { level: 3, itemIndex: 0, itemTitle: '目录-3-0', rule: 'none', children: [] },
      { level: 3, itemIndex: 1, itemTitle: '目录-3-1', rule: 'none', children: [] },
      { level: 3, itemIndex: 2, itemTitle: '目录-3-2', rule: 'none', children: [] },
      { level: 3, itemIndex: 3, itemTitle: '目录-3-3', rule: 'none', children: [] },
    ] },
    { level: 2, itemIndex: 1, itemTitle: '目录-2-1', rule: 'limit', children: [
      { level: 3, itemIndex: 0, itemTitle: '目录-3-0', rule: 'none', children: [] },
      { level: 3, itemIndex: 1, itemTitle: '目录-3-1', rule: 'none', children: [] },
    ] },
    { level: 2, itemIndex: 2, itemTitle: '目录-2-2', rule: 'none', children: [] },
    { level: 2, itemIndex: 3, itemTitle: '目录-2-3', rule: 'limit', children: [
      { level: 3, itemIndex: 0, itemTitle: '目录-3-0', rule: 'none', children: [] },
      { level: 3, itemIndex: 1, itemTitle: '目录-3-1', rule: 'none', children: [] },
      { level: 3, itemIndex: 2, itemTitle: '目录-3-2', rule: 'none', children: [] },
    ] },
  ] },
  { level: 1, itemIndex: 3, itemTitle: '目录-1-3', rule: 'none', children: [] },
  { level: 1, itemIndex: 4, itemTitle: '目录-1-4', rule: 'limit', children: [
    { level: 2, itemIndex: 0, itemTitle: '目录-2-0', rule: 'limit', children: [
      { level: 3, itemIndex: 0, itemTitle: '目录-3-0', rule: 'none', children: [] },
      { level: 3, itemIndex: 1, itemTitle: '目录-3-1', rule: 'none', children: [] },
      { level: 3, itemIndex: 2, itemTitle: '目录-3-2', rule: 'none', children: [] },
    ] },
    { level: 2, itemIndex: 1, itemTitle: '目录-2-1', rule: 'limit', children: [
      { level: 3, itemIndex: 0, itemTitle: '目录-3-0', rule: 'none', children: [] },
      { level: 3, itemIndex: 1, itemTitle: '目录-3-1', rule: 'none', children: [] },
    ] },
    { level: 2, itemIndex: 2, itemTitle: '目录-2-2', rule: 'limit', children: [
      { level: 3, itemIndex: 0, itemTitle: '目录-3-0', rule: 'none', children: [] },
      { level: 3, itemIndex: 1, itemTitle: '目录-3-1', rule: 'none', children: [] },
      { level: 3, itemIndex: 2, itemTitle: '目录-3-2', rule: 'none', children: [] },
    ] },
  ] },
]

const SAMPLE = JSON.stringify(DIRECTORY_SAMPLE, null, 2)

export default function JsonCompress() {
  const { message } = App.useApp()
  const [mode, setMode] = useState<'compress' | 'decompress'>('compress')
  const [input, setInput] = useState(SAMPLE)
  const [output, setOutput] = useState(() => {
    try {
      return compressToParam(SAMPLE)
    } catch {
      return ''
    }
  })
  const [encode, setEncode] = useState(false)

  /** 按指定模式执行转换；成功返回 true */
  const run = (target: 'compress' | 'decompress' = mode, encodeFlag: boolean = encode): boolean => {
    try {
      if (target === 'compress') {
        const result = compressToParam(input, encodeFlag)
        setOutput(result)
        message.success(`已压缩为 ${result.length} 字符的单行字符串参数`)
      } else {
        const result = paramToJson(input)
        setOutput(result)
        message.success('已还原为格式化 JSON')
      }
      return true
    } catch (err) {
      message.error(`JSON 解析失败：${(err as Error).message}`)
      return false
    }
  }

  /** 切换模式并立即执行一次转换 */
  const switchMode = (next: 'compress' | 'decompress') => {
    setMode(next)
    run(next)
  }

  const toggleEncode = (checked: boolean) => {
    setEncode(checked)
    if (mode === 'compress') run('compress', checked)
  }

  const validate = () => {
    const r = validateJson(input)
    message[r.ok ? 'success' : 'error'](r.message)
  }

  const download = () => {
    if (!output) return
    downloadText(mode === 'compress' ? 'json-param.txt' : 'json-restored.json', output)
  }

  return (
    <div className="json-page">
      <Card className="json-card">
        <Paragraph type="secondary" style={{ marginBottom: 12 }}>
          {mode === 'compress'
            ? '把结构化的 JSON 压缩成单行紧凑字符串，去除所有空白与换行，可直接作为 URL 参数、请求参数或存储值；支持可选 URL 编码（encodeURIComponent）。'
            : '把压缩后的字符串参数还原为可读的格式化 JSON，自动识别并解码 URL 编码。'}
        </Paragraph>

        <div className="json-switch" style={{ marginBottom: 12 }}>
          <Space wrap size={10}>
            <Dropdown
              trigger={['click']}
              menu={{
                items: [
                  { key: 'compress', icon: <UnorderedListOutlined />, label: '压缩成字符串参数' },
                  { key: 'run', icon: <PlayCircleOutlined />, label: mode === 'compress' ? '压缩' : '还原' },
                  { key: 'validate', icon: <CheckCircleOutlined />, label: '校验 JSON' },
                ],
                onClick: ({ key }) => {
                  if (key === 'compress') switchMode('compress')
                  else if (key === 'run') run()
                  else validate()
                },
              }}
            >
              <Button type={mode === 'compress' ? 'primary' : 'default'} icon={<UnorderedListOutlined />}>
                压缩成字符串参数 <DownOutlined style={{ fontSize: 10 }} />
              </Button>
            </Dropdown>
            <Button
              type={mode === 'decompress' ? 'primary' : 'default'}
              icon={<ExperimentOutlined />}
              onClick={() => switchMode('decompress')}
            >
              还原为 JSON
            </Button>
            <Checkbox checked={encode} onChange={(e) => toggleEncode(e.target.checked)}>
              URL 编码（encodeURIComponent）
            </Checkbox>
            <Button
              icon={<SwapOutlined />}
              onClick={() => {
                setInput(output || input)
                setOutput('')
              }}
            >
              结果转为输入
            </Button>
            <Button icon={<DownloadOutlined />} onClick={download} disabled={!output}>
              下载
            </Button>
            <Button
              type="dashed"
              onClick={() => {
                setInput(mode === 'compress' ? SAMPLE : compressToParam(SAMPLE))
                setOutput('')
              }}
            >
              加载示例
            </Button>
            <Button
              icon={<ClearOutlined />}
              onClick={() => {
                setInput('')
                setOutput('')
                message.success('已清空')
              }}
            >
              清空
            </Button>
          </Space>
        </div>

        <div className="json-editor-row" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <div>
            <div className="json-editor-title">
              {mode === 'compress' ? '原始 JSON' : '压缩字符串参数'}
            </div>
            <JsonEditor
              value={input}
              onChange={setInput}
              minHeight={380}
              placeHolder={mode === 'compress' ? '粘贴 JSON' : '粘贴压缩后的字符串参数'}
            />
          </div>
          <div>
            <div className="json-editor-title">
              {mode === 'compress' ? '压缩结果（单行字符串）' : '还原的格式化 JSON'}
            </div>
            <JsonEditor
              value={output}
              onChange={setOutput}
              minHeight={380}
              showCopy
              placeHolder="结果将显示在这里"
            />
          </div>
        </div>
      </Card>
    </div>
  )
}
