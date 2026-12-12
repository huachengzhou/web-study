import { useState } from 'react'
import {
  Alert,
  App,
  Button,
  Card,
  Col,
  DatePicker,
  Descriptions,
  Form,
  Input,
  InputNumber,
  Radio,
  Row,
  Select,
  Space,
  Typography,
} from 'antd'
import dayjs from 'dayjs'
import { randomDate, randomInt, randomPick } from '@/utils/random'

const { Title, Text } = Typography
const { TextArea } = Input

interface FormValues {
  name: string
  email: string
  department: string
  role: string
  age: number
  date: dayjs.Dayjs
  bio: string
}

type Submitted = Omit<FormValues, 'date'> & { date: string }

export default function FormDemo() {
  const { message } = App.useApp()
  const [form] = Form.useForm<FormValues>()
  const [submitted, setSubmitted] = useState<Submitted | null>(null)

  const fillRandom = () => {
    form.setFieldsValue({
      name: `${randomPick(['张', '李', '王', '陈', '刘'])}${randomPick(['子轩', '雨桐', '浩然', '嘉怡'])}`,
      email: `demo${randomInt(100, 999)}@example.com`,
      department: randomPick(['研发中心', '产品设计', '市场运营', '数据平台']),
      role: randomPick(['管理员', '编辑', '访客']),
      age: randomInt(20, 45),
      date: dayjs(randomDate(400)),
      bio: '这个人很懒，只留下了一段随机生成的简介。',
    })
    setSubmitted(null)
    message.info('已填入随机数据')
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <Title level={3} className="page-title">
            表单示例
          </Title>
          <Text className="page-desc">
            包含校验规则、下拉选择、单选、数字输入、日期选择与多行文本。
          </Text>
        </div>
        <Button onClick={fillRandom}>随机填充</Button>
      </div>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={14}>
          <Card title="新建用户">
            <Form<FormValues>
              form={form}
              layout="vertical"
              initialValues={{ role: '编辑', age: 25, date: dayjs() }}
              onFinish={(values) => {
                setSubmitted({ ...values, date: values.date.format('YYYY-MM-DD') })
                message.success('提交成功，数据仅在浏览器本地展示')
              }}
            >
              <Row gutter={16}>
                <Col xs={24} md={12}>
                  <Form.Item
                    label="用户名"
                    name="name"
                    rules={[{ required: true, message: '请输入用户名' }, { min: 2, message: '至少 2 个字符' }]}
                  >
                    <Input placeholder="请输入用户名" />
                  </Form.Item>
                </Col>
                <Col xs={24} md={12}>
                  <Form.Item
                    label="邮箱"
                    name="email"
                    rules={[
                      { required: true, message: '请输入邮箱' },
                      { type: 'email', message: '邮箱格式不正确' },
                    ]}
                  >
                    <Input placeholder="name@example.com" />
                  </Form.Item>
                </Col>
                <Col xs={24} md={12}>
                  <Form.Item label="部门" name="department" rules={[{ required: true, message: '请选择部门' }]}>
                    <Select
                      placeholder="请选择部门"
                      options={['研发中心', '产品设计', '市场运营', '数据平台', '客户成功'].map((item) => ({
                        label: item,
                        value: item,
                      }))}
                    />
                  </Form.Item>
                </Col>
                <Col xs={24} md={12}>
                  <Form.Item label="角色" name="role">
                    <Radio.Group options={['管理员', '编辑', '访客']} />
                  </Form.Item>
                </Col>
                <Col xs={24} md={12}>
                  <Form.Item label="年龄" name="age">
                    <InputNumber min={18} max={60} style={{ width: '100%' }} />
                  </Form.Item>
                </Col>
                <Col xs={24} md={12}>
                  <Form.Item label="入职日期" name="date">
                    <DatePicker style={{ width: '100%' }} />
                  </Form.Item>
                </Col>
              </Row>
              <Form.Item label="个人简介" name="bio">
                <TextArea rows={3} placeholder="随便写点什么…" />
              </Form.Item>
              <Form.Item>
                <Space>
                  <Button type="primary" htmlType="submit">
                    提交
                  </Button>
                  <Button onClick={() => form.resetFields()}>重置</Button>
                </Space>
              </Form.Item>
            </Form>
          </Card>
        </Col>

        <Col xs={24} lg={10}>
          <Card title="提交结果">
            {submitted ? (
              <Descriptions column={1} size="small" bordered>
                <Descriptions.Item label="用户名">{submitted.name}</Descriptions.Item>
                <Descriptions.Item label="邮箱">{submitted.email}</Descriptions.Item>
                <Descriptions.Item label="部门">{submitted.department}</Descriptions.Item>
                <Descriptions.Item label="角色">{submitted.role}</Descriptions.Item>
                <Descriptions.Item label="年龄">{submitted.age}</Descriptions.Item>
                <Descriptions.Item label="入职日期">{submitted.date}</Descriptions.Item>
                <Descriptions.Item label="简介">{submitted.bio || '—'}</Descriptions.Item>
              </Descriptions>
            ) : (
              <Alert
                type="info"
                showIcon
                message="还没有提交数据"
                description="填写左侧表单并点击提交，结果会显示在这里。本模板不依赖后端。"
              />
            )}
          </Card>
        </Col>
      </Row>
    </div>
  )
}
