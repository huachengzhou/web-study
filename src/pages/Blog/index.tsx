import { useMemo, useState } from 'react'
import { Button, Card, Col, Empty, Input, Row, Select, Space, Tag, Typography } from 'antd'
import { ArrowRightOutlined, FireOutlined, FolderOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { getAllCategories, getAllPosts } from '@/utils/posts'
import { randomPick } from '@/utils/random'
import './index.css'

const { Title, Text, Paragraph } = Typography

export default function Blog() {
  const navigate = useNavigate()
  const posts = useMemo(() => getAllPosts(), [])
  const categories = useMemo(() => ['全部', ...getAllCategories()], [])
  const [featured] = useState(() => randomPick(posts))
  const [keyword, setKeyword] = useState('')
  const [category, setCategory] = useState('全部')

  const filtered = posts.filter((post) => {
    const matchCategory = category === '全部' || post.category === category
    const matchKeyword =
      !keyword ||
      post.title.toLowerCase().includes(keyword.toLowerCase()) ||
      post.summary.toLowerCase().includes(keyword.toLowerCase()) ||
      post.category.toLowerCase().includes(keyword.toLowerCase()) ||
      post.tags.some((tag) => tag.toLowerCase().includes(keyword.toLowerCase()))
    return matchCategory && matchKeyword
  })

  return (
    <div>
      <div className="page-header">
        <div>
          <Title level={3} className="page-title">
            博客列表
          </Title>
          <Text className="page-desc">
            文章来自 src/posts 及其子目录的 Markdown 文件，文件夹会自动成为文章分类。
          </Text>
        </div>
        <Space wrap>
          <Select
            style={{ width: 160 }}
            value={category}
            onChange={setCategory}
            options={categories.map((item) => ({ label: item, value: item }))}
          />
          <Input.Search
            allowClear
            style={{ width: 240 }}
            placeholder="搜索标题、分类或标签"
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
          />
        </Space>
      </div>

      {featured && !keyword && category === '全部' && (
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
              <Space wrap>
                <Tag icon={<FolderOutlined />}>{featured.category}</Tag>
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
                <Tag icon={<FolderOutlined />} color="geekblue">
                  {post.category}
                </Tag>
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
