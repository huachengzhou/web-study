import { useState } from 'react'
import { Button, Card, Col, Input, Row, Segmented, Space, Typography } from 'antd'
import { ReloadOutlined } from '@ant-design/icons'
import { MarkdownRenderer } from '@/components/MarkdownRenderer'
import { getAllPosts } from '@/utils/posts'
import { randomPick } from '@/utils/random'
import './index.css'

const { Title, Text } = Typography
const { TextArea } = Input

type PreviewMode = '分栏' | '编辑' | '预览'

const snippets: Record<string, string> = {
  标题: '\n## 二级标题\n\n### 三级标题\n',
  列表: '\n- 项目一\n- 项目二\n  - 子项目\n',
  代码: '\n```ts\nconst answer: number = 42\n```\n',
  表格: '\n| 列 A | 列 B |\n| --- | --- |\n| 1 | 2 |\n',
}

export default function MarkdownDemo() {
  const posts = getAllPosts()
  const [value, setValue] = useState(() => randomPick(posts).content)
  const [mode, setMode] = useState<PreviewMode>('分栏')

  const editor = (
    <Card title="Markdown 源码" size="small">
      <TextArea
        className="md-editor"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        spellCheck={false}
      />
    </Card>
  )

  const preview = (
    <Card title="渲染结果" size="small">
      <div className="md-preview">
        <MarkdownRenderer content={value} />
      </div>
    </Card>
  )

  return (
    <div>
      <div className="page-header">
        <div>
          <Title level={3} className="page-title">
            Markdown 演示
          </Title>
          <Text className="page-desc">
            使用 marked 解析、github-markdown-css 还原 GitHub 风格排版，支持暗色主题。
          </Text>
        </div>
        <Space wrap>
          <Segmented
            options={['分栏', '编辑', '预览'] as PreviewMode[]}
            value={mode}
            onChange={(next) => setMode(next as PreviewMode)}
          />
          <Button
            icon={<ReloadOutlined />}
            onClick={() => setValue(randomPick(posts).content)}
          >
            随机换一篇
          </Button>
        </Space>
      </div>

      <Card size="small" style={{ marginBottom: 16 }}>
        <Space wrap>
          <Text type="secondary">插入片段：</Text>
          {Object.entries(snippets).map(([label, snippet]) => (
            <Button key={label} size="small" onClick={() => setValue((prev) => prev + snippet)}>
              {label}
            </Button>
          ))}
          <Button size="small" onClick={() => setValue('')} danger>
            清空
          </Button>
        </Space>
      </Card>

      <Row gutter={[16, 16]}>
        {mode !== '预览' && (
          <Col xs={24} lg={mode === '分栏' ? 12 : 24}>
            {editor}
          </Col>
        )}
        {mode !== '编辑' && (
          <Col xs={24} lg={mode === '分栏' ? 12 : 24}>
            {preview}
          </Col>
        )}
      </Row>
    </div>
  )
}
