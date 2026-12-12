import { useMemo, useState } from 'react'
import { Button, Card, Col, Empty, Input, Row, Space, Tag, Typography } from 'antd'
import { ArrowRightOutlined, FireOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { getAllPosts } from '@/utils/posts'
import { randomPick } from '@/utils/random'
import './index.css'

const { Title, Text, Paragraph } = Typography

export default function Blog() {
  const navigate = useNavigate()
  const posts = useMemo(() => getAllPosts(), [])
  const [featured] = useState(() => randomPick(posts))
  const [keyword, setKeyword] = useState('')

  const filtered = posts.filter(
    (post) =>
      !keyword ||
      post.title.toLowerCase().includes(keyword.toLowerCase()) ||
      post.tags.some((tag) => tag.toLowerCase().includes(keyword.toLowerCase())),
  )

  return (
    <div>
      <div className="page-header">
        <div>
          <Title level={3} className="page-title">
            博客列表
          </Title>
          <Text className="page-desc">
            文章来自 src/posts 目录下的 Markdown 文件，构建时静态打包，无需 CMS。
          </Text>
        </div>
        <Input.Search
          allowClear
          style={{ width: 260 }}
          placeholder="搜索标题或标签"
          value={keyword}
          onChange={(event) => setKeyword(event.target.value)}
        />
      </div>

      {featured && !keyword && (
        <Card className="featured-card" onClick={() => navigate(`/blog/${featured.slug}`)}>
          <div className="featured-inner">
            <div>
              <Tag icon={<FireOutlined />} color="volcano">
                随机推荐
              </Tag>
              <Title level={3} style={{ margin: '12px 0 8px' }}>
                {featured.title}
              </Title>
              <Paragraph type="secondary" style={{ maxWidth: 620, marginBottom: 12 }}>
                {featured.summary}
              </Paragraph>
              <Space>
                <Text type="secondary">{featured.date}</Text>
                <Text type="secondary">约 {featured.readingMinutes} 分钟</Text>
              </Space>
            </div>
            <Button type="primary" icon={<ArrowRightOutlined />}>
              阅读全文
            </Button>
          </div>
        </Card>
      )}

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        {filtered.map((post) => (
          <Col xs={24} sm={12} lg={8} key={post.slug}>
            <Card
              className="post-card"
              hoverable
              title={post.title}
              onClick={() => navigate(`/blog/${post.slug}`)}
              extra={<Text type="secondary">{post.date}</Text>}
            >
              <Paragraph type="secondary" ellipsis={{ rows: 3 }}>
                {post.summary}
              </Paragraph>
              <div className="post-tags">
                {post.tags.map((tag) => (
                  <Tag key={tag} color="blue">
                    {tag}
                  </Tag>
                ))}
              </div>
              <div className="post-meta">约 {post.readingMinutes} 分钟阅读 · {post.slug}</div>
            </Card>
          </Col>
        ))}
      </Row>

      {filtered.length === 0 && (
        <Card style={{ marginTop: 16 }}>
          <Empty description="没有匹配的文章" />
        </Card>
      )}
    </div>
  )
}
