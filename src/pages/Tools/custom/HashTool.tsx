import { useState } from 'react'
import { Button, Card, Input, Radio, Typography } from 'antd'
import type { ToolConfig } from '@/tools/registry'
import { copyText } from '@/utils/jsonTools'

type Algorithm = 'SHA-256' | 'SHA-1' | 'SHA-384' | 'SHA-512'

async function digest(text: string, algorithm: Algorithm): Promise<string> {
  const subtle = globalThis.crypto?.subtle
  if (!subtle) return '当前环境不支持 Web Crypto（需 HTTPS 或 localhost）'
  const bytes = new TextEncoder().encode(text)
  const buffer = await subtle.digest(algorithm, bytes)
  return [...new Uint8Array(buffer)]
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('')
}

export default function HashTool({ tool }: { tool: ToolConfig }) {
  const [text, setText] = useState(tool.sample)
  const [algorithm, setAlgorithm] = useState<Algorithm>('SHA-256')
  const [result, setResult] = useState('')
  const [busy, setBusy] = useState(false)

  const calculate = async () => {
    setBusy(true)
    try {
      setResult(await digest(text, algorithm))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <Typography.Title level={3} className="page-title">
            {tool.title}
          </Typography.Title>
          <Typography.Text className="page-desc">{tool.description}</Typography.Text>
        </div>
      </div>

      <Card size="small" title="输入文本">
        <Input.TextArea
          value={text}
          onChange={(event) => setText(event.target.value)}
          rows={6}
          placeholder="输入要计算摘要的文本"
        />
        <div className="tool-field" style={{ marginTop: 12 }}>
          <label>算法</label>
          <Radio.Group
            value={algorithm}
            onChange={(event) => setAlgorithm(event.target.value)}
            options={['SHA-256', 'SHA-1', 'SHA-384', 'SHA-512'].map((value) => ({
              label: value,
              value,
            }))}
          />
          <Button type="primary" loading={busy} onClick={() => void calculate()}>
            计算
          </Button>
        </div>
      </Card>

      {result && (
        <Card
          size="small"
          title={`${algorithm} 摘要`}
          style={{ marginTop: 16 }}
          extra={<Button onClick={() => void copyText(result)}>复制</Button>}
        >
          <div className="tool-result-box">{result}</div>
        </Card>
      )}
    </div>
  )
}
