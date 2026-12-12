import { useMemo, useState, type Key } from 'react'
import {
  App,
  Avatar,
  Button,
  Card,
  Col,
  Input,
  Row,
  Select,
  Space,
  Table,
  Tag,
  Typography,
} from 'antd'
import type { ColumnsType } from 'antd/es/table'
import { ReloadOutlined } from '@ant-design/icons'
import type { UserRecord } from '@/types'
import { generateUsers } from '@/utils/random'

const { Title, Text } = Typography

const roleColors: Record<UserRecord['role'], string> = {
  管理员: 'gold',
  编辑: 'blue',
  访客: 'default',
}

export default function TableDemo() {
  const { message } = App.useApp()
  const [users, setUsers] = useState(() => generateUsers(60))
  const [keyword, setKeyword] = useState('')
  const [department, setDepartment] = useState<string | undefined>()
  const [selectedRowKeys, setSelectedRowKeys] = useState<Key[]>([])

  const departments = useMemo(
    () => [...new Set(users.map((user) => user.department))].sort(),
    [users],
  )

  const filtered = useMemo(
    () =>
      users.filter((user) => {
        const matchKeyword =
          !keyword ||
          user.name.includes(keyword) ||
          user.email.includes(keyword) ||
          user.id.includes(keyword)
        const matchDepartment = !department || user.department === department
        return matchKeyword && matchDepartment
      }),
    [users, keyword, department],
  )

  const columns: ColumnsType<UserRecord> = [
    {
      title: '用户',
      dataIndex: 'name',
      key: 'name',
      render: (name: string, record) => (
        <Space>
          <Avatar style={{ background: record.avatarColor }}>{name[0]}</Avatar>
          <div>
            <div>{name}</div>
            <Text type="secondary" style={{ fontSize: 12 }}>
              {record.email}
            </Text>
          </div>
        </Space>
      ),
    },
    { title: '部门', dataIndex: 'department', key: 'department' },
    { title: '年龄', dataIndex: 'age', key: 'age', sorter: (a, b) => a.age - b.age },
    {
      title: '角色',
      dataIndex: 'role',
      key: 'role',
      render: (role: UserRecord['role']) => (
        <Tag color={roleColors[role]}>{role}</Tag>
      ),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: UserRecord['status']) => (
        <Tag color={status === '启用' ? 'success' : 'default'}>{status}</Tag>
      ),
    },
    { title: '创建日期', dataIndex: 'createdAt', key: 'createdAt', defaultSortOrder: 'descend' },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Button type="link" size="small" onClick={() => message.info(`查看 ${record.name} 的详情`)}>
          详情
        </Button>
      ),
    },
  ]

  return (
    <div>
      <div className="page-header">
        <div>
          <Title level={3} className="page-title">
            数据表格
          </Title>
          <Text className="page-desc">
            表格数据在每次进入页面时随机生成；支持搜索、筛选、排序、分页与批量选择。
          </Text>
        </div>
        <Button
          icon={<ReloadOutlined />}
          onClick={() => {
            setUsers(generateUsers(60))
            setSelectedRowKeys([])
            message.success('已重新生成 60 条随机数据')
          }}
        >
          重新生成
        </Button>
      </div>

      <Card>
        <Row gutter={[12, 12]} align="middle" style={{ marginBottom: 16 }}>
          <Col xs={24} md={8}>
            <Input.Search
              allowClear
              placeholder="搜索姓名 / 邮箱 / ID"
              value={keyword}
              onChange={(event) => setKeyword(event.target.value)}
            />
          </Col>
          <Col xs={24} md={6}>
            <Select
              allowClear
              style={{ width: '100%' }}
              placeholder="按部门筛选"
              value={department}
              onChange={setDepartment}
              options={departments.map((item) => ({ label: item, value: item }))}
            />
          </Col>
          <Col xs={24} md={10}>
            <Text type="secondary">
              共 {filtered.length} 条结果
              {selectedRowKeys.length > 0 && ` · 已选 ${selectedRowKeys.length} 项`}
            </Text>
          </Col>
        </Row>

        <Table<UserRecord>
          rowKey="id"
          columns={columns}
          dataSource={filtered}
          size="middle"
          scroll={{ x: 900 }}
          rowSelection={{
            selectedRowKeys,
            onChange: setSelectedRowKeys,
          }}
          pagination={{
            pageSize: 8,
            showSizeChanger: true,
            showTotal: (total) => `总计 ${total} 条`,
          }}
        />
      </Card>
    </div>
  )
}
