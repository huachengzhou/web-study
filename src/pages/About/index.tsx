import { useMemo } from 'react'
import { Card, Col, Descriptions, Row, Space, Tag, Typography } from 'antd'
import { MarkdownRenderer } from '@/components/MarkdownRenderer'
import { randomDate, randomId } from '@/utils/random'

const { Title, Text, Paragraph } = Typography

const structure = [
  '```text',
  'react-static-template/',
  '├── .github/workflows/   # 部署与 CI',
  '├── src/',
  '│   ├── components/      # 通用组件（MarkdownRenderer）',
  '│   ├── layouts/         # 后台整体布局',
  '│   ├── pages/           # 路由页面',
  '│   ├── posts/           # Markdown 文章（递归扫描，含子目录）',
  '│   ├── router/          # 菜单与路由配置',
  '│   ├── store/           # Redux Toolkit',
  '│   └── utils/           # 随机数据 / 文章解析',
  '├── index.html',
  '├── vite.config.ts',
  '└── package.json',
  '```',
].join('\n')

const commands = [
  '```bash',
  'npm install       # 安装依赖',
  'npm run dev       # 本地开发 http://localhost:25173',
  'npm run build     # 类型检查 + 打包到 dist/',
  'npm run preview   # 本地预览打包结果',
  '```',
].join('\n')


const others = [
  '```bash',
  ' blog链接地址 "https://huachengzhou.github.io/blog/"',
  '```',
].join('\n')

export default function About() {
  const build = useMemo(
      () => ({ id: randomId('build'), date: randomDate(90) }),
      [],
  )

  return (
      <div>
        <div className="page-header">
          <div>
            <Title level={3} className="page-title">
              关于模板
            </Title>
            <Text className="page-desc">
              一个不需要后端、可直接部署到 GitHub Pages 的 React 静态管理模板 + 博客。
            </Text>
          </div>
          <Tag color="green">静态站点</Tag>
        </div>

        <Row gutter={[16, 16]}>
          <Col xs={24} lg={12}>
            <Card title="技术栈">
              <Space wrap>
                {[
                  'React 19',
                  'TypeScript',
                  'Ant Design 5',
                  'Redux Toolkit',
                  'React Router 6',
                  'marked',
                  'github-markdown-css',
                  'Vite 6',
                ].map((item) => (
                    <Tag key={item} color="blue">
                      {item}
                    </Tag>
                ))}
              </Space>
              <Paragraph style={{ marginTop: 16 }}>
                左侧菜单点击切换右侧内容；顶部含面包屑、搜索、通知与多标签页；设置抽屉可切换明暗主题、侧栏风格与主题色。
              </Paragraph>
            </Card>
          </Col>
          <Col xs={24} lg={12}>
            <Card title="设计思路">
              <ol>
                <li>路由表驱动菜单与面包屑，新增页面只改一处配置。</li>
                <li>UI 状态（折叠、主题、标签页）统一放 Redux，组件只 dispatch。</li>
                <li>示例数据运行时随机生成，避免演示页面千篇一律。</li>
                <li>博客文章以 Markdown 文件形式静态打包，构建期递归解析 posts 及子目录，文件夹自动成为分类。</li>
                <li>使用 HashRouter，静态托管无需配置 404 回退。</li>
              </ol>
            </Card>
          </Col>
        </Row>

        <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
          <Col xs={24} lg={12}>
            <Card title="目录结构" size="small">
              <MarkdownRenderer content={structure} />
            </Card>
          </Col>

          <Col xs={24} lg={12}>
            <Card title="本地运行" size="small">
              <MarkdownRenderer content={commands} />
              <Descriptions size="small" column={1} style={{ marginTop: 16 }}>
                <Descriptions.Item label="构建标识">{build.id}</Descriptions.Item>
                <Descriptions.Item label="数据快照日期">{build.date}</Descriptions.Item>
                <Descriptions.Item label="数据来源">浏览器运行时随机生成</Descriptions.Item>
              </Descriptions>
            </Card>
          </Col>

          <Col xs={24} lg={12}>
            <Card title="其它" size="small">
              <MarkdownRenderer content={others} />
            </Card>
          </Col>
        </Row>
      </div>
  )
}
