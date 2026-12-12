import { useMemo, useState } from 'react'
import { Button, Card, Input, Table, Typography } from 'antd'
import type { ToolConfig } from '@/tools/registry'

const SAMPLE =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/146.0.0.0 Safari/537.36'

function parseUserAgent(ua: string) {
  const rows: { key: string; field: string; value: string }[] = []
  const push = (field: string, value: string) =>
    rows.push({ key: field, field, value: value || '未知' })

  const edge = ua.match(/Edg\/([\d.]+)/)
  const firefox = ua.match(/Firefox\/([\d.]+)/)
  const chrome = ua.match(/(?:Chrome|CriOS)\/([\d.]+)/)
  const safari = ua.match(/Version\/([\d.]+).*Safari/)
  const opera = ua.match(/OPR\/([\d.]+)/)

  let browser = '未知浏览器'
  let version = '-'
  if (edge) [browser, version] = ['Edge', edge[1]]
  else if (opera) [browser, version] = ['Opera', opera[1]]
  else if (firefox) [browser, version] = ['Firefox', firefox[1]]
  else if (chrome) [browser, version] = ['Chrome', chrome[1]]
  else if (safari) [browser, version] = ['Safari', safari[1]]

  let os = '未知系统'
  if (/Windows NT 10\.0/.test(ua)) os = 'Windows 10 / 11'
  else if (/Windows NT 6\.3/.test(ua)) os = 'Windows 8.1'
  else if (/Windows NT 6\.1/.test(ua)) os = 'Windows 7'
  else if (/Android ([\d.]+)/.test(ua)) os = `Android ${ua.match(/Android ([\d.]+)/)![1]}`
  else if (/iPhone OS ([\d_]+)/.test(ua)) os = `iOS ${ua.match(/iPhone OS ([\d_]+)/)![1].replace(/_/g, '.')}`
  else if (/Mac OS X ([\d_]+)/.test(ua)) os = `macOS ${ua.match(/Mac OS X ([\d_]+)/)![1].replace(/_/g, '.')}`
  else if (/Linux/.test(ua)) os = 'Linux'

  let engine = '未知内核'
  if (/Edg\//.test(ua)) engine = 'Blink (Chromium)'
  else if (/Chrome\//.test(ua) || /CriOS\//.test(ua)) engine = 'Blink'
  else if (/Firefox\//.test(ua)) engine = 'Gecko'
  else if (/AppleWebKit\//.test(ua)) engine = 'WebKit'

  const device = /Mobile|Android|iPhone|iPad/i.test(ua)
    ? /iPad|Tablet/i.test(ua) ? '平板' : '手机'
    : '桌面设备'

  push('浏览器', browser)
  push('浏览器版本', version)
  push('系统平台', os)
  push('浏览器内核', engine)
  push('设备类型', device)
  push('UserAgent 长度', String(ua.length))
  return rows
}

export default function UserAgentTool({ tool }: { tool: ToolConfig }) {
  const [ua, setUa] = useState(SAMPLE)
  const [parsed, setParsed] = useState(() => parseUserAgent(SAMPLE))

  const analyze = () => setParsed(parseUserAgent(ua))
  const matched = useMemo(() => parsed, [parsed])

  return (
    <div>
      <div className="page-header">
        <div>
          <Typography.Title level={3} className="page-title">
            {tool.title}
          </Typography.Title>
          <Typography.Text className="page-desc">{tool.description}</Typography.Text>
        </div>
        <Button onClick={() => setUa(SAMPLE)}>填入示例</Button>
      </div>

      <Card size="small" title="UserAgent 字符串">
        <Input.TextArea
          value={ua}
          onChange={(event) => setUa(event.target.value)}
          rows={4}
          placeholder="粘贴 UserAgent 字符串"
        />
        <div style={{ marginTop: 12 }}>
          <Button type="primary" onClick={analyze}>
            分析 (Analyze)
          </Button>
          <Button style={{ marginLeft: 8 }} onClick={() => { setUa(''); setParsed([]) }}>
            清空
          </Button>
        </div>
      </Card>

      <Card size="small" title="分析结果" style={{ marginTop: 16 }}>
        <Table
          size="small"
          pagination={false}
          dataSource={matched}
          columns={[
            { title: '字段', dataIndex: 'field', key: 'field', width: 160 },
            { title: '结果', dataIndex: 'value', key: 'value' },
          ]}
          locale={{ emptyText: '请先输入 UserAgent 并点击分析' }}
        />
      </Card>
    </div>
  )
}
