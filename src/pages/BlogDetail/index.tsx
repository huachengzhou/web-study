import { Button, Card, Divider, Result, Space, Tag, Typography } from 'antd'
import {
  ArrowLeftOutlined,
  CalendarOutlined,
  ClockCircleOutlined,
  FolderOutlined,
} from '@ant-design/icons'
import { useNavigate, useParams } from 'react-router-dom'
import { MarkdownRenderer } from '@/components/MarkdownRenderer'
import { getAdjacentPosts, getPost } from '@/utils/posts'

const { Title, Text } = Typography

export default function BlogDetail() {
  const { slug = '' } = useParams()
  const navigate = useNavigate()
  const post = getPost(slug)

  if (!post) {
    return (
      <Result
        status="404"
        title="文章不存在"
        subTitle={`没有找到 slug 为 ${slug} 的文章`}
        extra={
          <Button type="primary" onClick={() => navigate('/blog')}>
            返回博客列表
          </Button>
        }
      />
    )
  }

  const { previous, next } = getAdjacentPosts(slug)

  return (
    <div>
      <div className="page-header">
        <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/blog')}>
          返回列表
        </Button>
      </div>

      <Card>
        <Title level={2} style={{ marginTop: 0 }}>
          {post.title}
        </Title>
        <Space size="large" wrap style={{ marginBottom: 8 }}>
          <Tag icon={<FolderOutlined />} color="geekblue">
            {post.category}
          </Tag>
          <Text type="secondary">
            <CalendarOutlined /> {post.date}
          </Text>
          <Text type="secondary">
            <ClockCircleOutlined /> 约 {post.readingMinutes} 分钟
          </Text>
          {post.tags.map((tag) => (
            <Tag key={tag} color="blue">
              {tag}
            </Tag>
          ))}
        </Space>

        <Divider />

        <MarkdownRenderer content={post.content} />

        <Divider />
        <Space direction="vertical" style={{ width: '100%' }}>
          {previous && (
            <Button type="link" onClick={() => navigate(`/blog/${previous.slug}`)}>
              ← 上一篇：{previous.title}
            </Button>
          )}
          {next && (
            <Button type="link" onClick={() => navigate(`/blog/${next.slug}`)}>
              → 下一篇：{next.title}
            </Button>
          )}
        </Space>
      </Card>
    </div>
  )
}
