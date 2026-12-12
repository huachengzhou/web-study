import { useState } from 'react'
import { Alert, Button, Card, Input, Radio, Table, Typography } from 'antd'
import { CopyOutlined } from '@ant-design/icons'
import { copyText, downloadText } from '@/utils/jsonTools'
import { transformers } from '@/tools/functions'
import type { ToolConfig } from '@/tools/registry'

const BASES = [2, 8, 10, 16, 32, 58, 62, 64]

export default function RadixTool({ tool }: { tool: ToolConfig }) {
  const [value, setValue] = useState(tool.sample)
  const [from, setFrom] = useState('10')
  const [result, setResult] = useState<Record<string, string> | null>(null)

  const convert = () => {
    const rows: Record<string, string> = {}
    BASES.forEach((base) => {
      rows[String(base)] = transformers.radixConvert(value, { from, to: String(base) })
    })
    setResult(rows)
  }

  const columns = [
    { title: '进制', dataIndex: 'base', key: 'base', width: 90 },
    {
      title: '结果',
      dataIndex: 'value',
      key: 'value',
      render: (text: string) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <code style={{ wordBreak: 'break-all' }}>{text}</code>
          <Button
            type="text"
            size="small"
            icon={<CopyOutlined />}
            onClick={() => void copyText(text)}
          />
        </div>
      ),
    },
  ]

  const dataSource = result
    ? BASES.map((base) => ({ key: base, base: `${base} 进制`, value: result[String(base)] }))
    : []

  return (
    <div>
      <div className="page-header">
        <div>
          <Typography.Title level={3} className="page-title">
            {tool.title}
          </Typography.Title>
          <Typography.Text className="page-desc">{tool.description}</Typography.Text>
        </div>
        <Button onClick={() => setValue(tool.sample)}>填入示例</Button>
      </div>

      <Card size="small" title="输入数值">
        <div className="tool-field">
          <Radio.Group value={from} onChange={(event) => setFrom(event.target.value)}>
            {BASES.map((base) => (
              <Radio.Button key={base} value={String(base)}>
                {base} 进制
              </Radio.Button>
            ))}
          </Radio.Group>
        </div>
        <div className="tool-field">
          <label>数值</label>
          <Input
            value={value}
            onChange={(event) => setValue(event.target.value)}
            placeholder="请输入数值"
            style={{ maxWidth: 420 }}
          />
          <Button type="primary" onClick={convert}>
            转换
          </Button>
        </div>
        <Alert
          type="info"
          showIcon
          message="大整数使用 BigInt 计算；32 / 58 / 62 / 64 进制分别使用对应字符表，转换结果可逐行复制。"
          style={{ marginTop: 12 }}
        />
      </Card>

      {result && (
        <Card
          size="small"
          title="转换结果"
          style={{ marginTop: 16 }}
          extra={
            <Button
              size="small"
              onClick={() =>
                downloadText(
                  'radix-result.txt',
                  BASES.map((base) => `${base} 进制: ${result[String(base)]}`).join('\n'),
                )
              }
            >
              下载全部
            </Button>
          }
        >
          <Table columns={columns} dataSource={dataSource} pagination={false} size="small" />
        </Card>
      )}
    </div>
  )
}
