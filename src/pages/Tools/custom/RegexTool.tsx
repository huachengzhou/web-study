import { useMemo, useState } from 'react'
import { Alert, Button, Card, Checkbox, Input, Space, Table, Tag, Typography } from 'antd'
import type { ToolConfig } from '@/tools/registry'

export default function RegexTool({ tool }: { tool: ToolConfig }) {
  const [pattern, setPattern] = useState('\\b\\d{3}-\\d{4}\\b')
  const [flags, setFlags] = useState<string[]>(['g'])
  const [text, setText] = useState('电话 123-4567，备用 890-1234，无效 12-345')

  const { matches, error } = useMemo(() => {
    try {
      const regex = new RegExp(pattern, flags.join(''))
      const result: { key: number; match: string; index: number; groups: string }[] = []
      let match: RegExpExecArray | null
      let guard = 0
      while ((match = regex.exec(text)) !== null && guard < 200) {
        result.push({
          key: result.length,
          match: match[0],
          index: match.index,
          groups: match.slice(1).join(' | ') || '-',
        })
        if (!flags.includes('g')) break
        if (match[0] === '') regex.lastIndex += 1
        guard += 1
      }
      return { matches: result, error: '' }
    } catch (caught) {
      return { matches: [], error: (caught as Error).message }
    }
  }, [pattern, flags, text])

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

      <Card size="small" title="正则表达式">
        <div className="tool-field">
          <label>模式</label>
          <Input
            value={pattern}
            onChange={(event) => setPattern(event.target.value)}
            placeholder="请输入正则表达式"
            style={{ maxWidth: 460 }}
          />
        </div>
        <div className="tool-field">
          <label>匹配选项</label>
          <Checkbox.Group
            value={flags}
            onChange={(values) => setFlags(values as string[])}
            options={[
              { label: 'g 全局', value: 'g' },
              { label: 'i 忽略大小写', value: 'i' },
              { label: 'm 多行', value: 'm' },
              { label: 's 单行', value: 's' },
              { label: 'u Unicode', value: 'u' },
            ]}
          />
        </div>
        {error && <Alert type="error" showIcon message={`表达式错误：${error}`} style={{ marginTop: 8 }} />}
      </Card>

      <Card size="small" title="测试文本" style={{ marginTop: 16 }}>
        <Input.TextArea
          value={text}
          onChange={(event) => setText(event.target.value)}
          rows={6}
          placeholder="输入待匹配的文本"
        />
      </Card>

      <Card
        size="small"
        title={
          <Space>
            匹配结果 <Tag color="processing">{matches.length} 处</Tag>
          </Space>
        }
        style={{ marginTop: 16 }}
        extra={<Button onClick={() => setText('')}>清空文本</Button>}
      >
        <Table
          size="small"
          pagination={false}
          dataSource={matches}
          columns={[
            { title: '#', dataIndex: 'key', key: 'key', width: 60 },
            {
              title: '匹配内容',
              dataIndex: 'match',
              key: 'match',
              render: (value: string) => <code>{value}</code>,
            },
            { title: '起始位置', dataIndex: 'index', key: 'index', width: 100 },
            { title: '捕获组', dataIndex: 'groups', key: 'groups' },
          ]}
          locale={{ emptyText: '没有匹配到内容' }}
        />
      </Card>
    </div>
  )
}
