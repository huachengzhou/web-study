import { useMemo, useState } from 'react'
import {
  Avatar,
  Button,
  Card,
  Col,
  List,
  Progress,
  Row,
  Space,
  Statistic,
  Tag,
  Typography,
} from 'antd'
import {
  ArrowDownOutlined,
  ArrowUpOutlined,
  ReloadOutlined,
} from '@ant-design/icons'
import {
  generateActivities,
  generateTrend,
  randomInt,
  randomPick,
} from '@/utils/random'
import './index.css'

const { Title, Text } = Typography

function createMetrics() {
  return {
    visitors: randomInt(8000, 24000),
    orders: randomInt(300, 1500),
    revenue: randomInt(40000, 180000),
    conversion: Number((Math.random() * 5 + 1).toFixed(2)),
    projects: ['官网改版', '数据看板', '移动端适配', '搜索优化'].map((name) => ({
      name,
      percent: randomInt(25, 100),
      color: randomPick(['#1677ff', '#52c41a', '#722ed1', '#fa8c16']),
    })),
  }
}

function TrendChart({ data }: { data: number[] }) {
  const max = Math.max(...data, 1)
  const points = data
    .map((value, index) => {
      const x = (index / Math.max(1, data.length - 1)) * 100
      const y = 96 - (value / max) * 88
      return `${x},${y}`
    })
    .join(' ')

  return (
    <div className="trend-wrap">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="trend-svg">
        <defs>
          <linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1677ff" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#1677ff" stopOpacity="0" />
          </linearGradient>
        </defs>
        <polygon points={`0,100 ${points} 100,100`} fill="url(#trendFill)" />
        <polyline
          points={points}
          fill="none"
          stroke="#1677ff"
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <div className="trend-labels">
        {data.map((value, index) => (
          <span key={index}>
            周{index + 1} · {value}
          </span>
        ))}
      </div>
    </div>
  )
}

export default function Dashboard() {
  const [metrics, setMetrics] = useState(createMetrics)
  const [trend, setTrend] = useState(() => generateTrend(7))
  const [activities] = useState(() => generateActivities(5))

  const refresh = () => {
    setMetrics(createMetrics())
    setTrend(generateTrend(7))
  }

  const stats = useMemo(
    () => [
      { title: '今日访问', value: metrics.visitors, suffix: '次', growth: randomInt(-12, 32) },
      { title: '新增订单', value: metrics.orders, suffix: '单', growth: randomInt(-8, 25) },
      { title: '本周营收', value: metrics.revenue, prefix: '¥', growth: randomInt(-5, 28) },
      { title: '转化率', value: metrics.conversion, suffix: '%', growth: randomInt(-4, 12) },
    ],
    [metrics],
  )

  return (
    <div>
      <div className="page-header">
        <div>
          <Title level={3} className="page-title">
            仪表盘
          </Title>
          <Text className="page-desc">
            数据每次进入页面或点击刷新都会重新随机生成，不是写死的示例值。
          </Text>
        </div>
        <Button icon={<ReloadOutlined />} onClick={refresh}>
          刷新数据
        </Button>
      </div>

      <Row gutter={[16, 16]}>
        {stats.map((item) => (
          <Col xs={24} sm={12} lg={6} key={item.title}>
            <Card size="small">
              <Statistic
                title={item.title}
                value={item.value}
                precision={item.title === '转化率' ? 2 : 0}
                prefix={item.prefix}
                suffix={item.suffix}
              />
              <div className="stat-growth">
                {item.growth >= 0 ? (
                  <Tag color="error" icon={<ArrowUpOutlined />}>
                    +{item.growth}%
                  </Tag>
                ) : (
                  <Tag color="success" icon={<ArrowDownOutlined />}>
                    {item.growth}%
                  </Tag>
                )}
                <Text type="secondary">较上周</Text>
              </div>
            </Card>
          </Col>
        ))}
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} lg={14}>
          <Card title="访问趋势（近 7 周）" extra={<Text type="secondary">随机数据</Text>}>
            <TrendChart data={trend} />
          </Card>
        </Col>
        <Col xs={24} lg={10}>
          <Card title="项目进度">
            <Space direction="vertical" style={{ width: '100%' }} size="middle">
              {metrics.projects.map((project) => (
                <div key={project.name}>
                  <div className="progress-head">
                    <Text>{project.name}</Text>
                    <Text type="secondary">{project.percent}%</Text>
                  </div>
                  <Progress
                    percent={project.percent}
                    strokeColor={project.color}
                    showInfo={false}
                    size="small"
                  />
                </div>
              ))}
            </Space>
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col span={24}>
          <Card title="最近动态">
            <List
              dataSource={activities}
              renderItem={(item) => (
                <List.Item>
                  <List.Item.Meta
                    avatar={<Avatar style={{ background: item.color }}>{item.user[0]}</Avatar>}
                    title={`${item.user} ${item.action}`}
                    description={`${item.minutesAgo} 分钟前 · 来自模拟数据`}
                  />
                  <Tag>#{randomInt(100, 999)}</Tag>
                </List.Item>
              )}
            />
          </Card>
        </Col>
      </Row>
    </div>
  )
}
