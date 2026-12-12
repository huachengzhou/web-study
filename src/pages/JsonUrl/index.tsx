import { useState } from 'react'
import { App, Button, Card, Checkbox, Typography } from 'antd'
import {
  DeleteOutlined,
  DownloadOutlined,
  ExperimentOutlined,
  SwapOutlined,
} from '@ant-design/icons'
import { JsonEditor } from '@/components/JsonEditor'
import {
  SAMPLE_JSON,
  downloadText,
  jsonToQuery,
  queryToJson,
} from '@/utils/jsonTools'
import '../JsonTools/shared.css'

const { Title, Text } = Typography

export default function JsonUrl() {
  const { message } = App.useApp()
  const [encode, setEncode] = useState(true)
  const [input, setInput] = useState(SAMPLE_JSON)
  const [output, setOutput] = useState(() => jsonToQuery(SAMPLE_JSON))

  const apply = (label: string, action: () => string) => {
    try {
      setOutput(action())
      message.success(`${label}完成`)
    } catch (error) {
      message.error(`${label}失败：${(error as Error).message}`)
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <Title level={3} className="page-title">
            JSON 与 URL 参数互转
          </Title>
          <Text className="page-desc">
            将 URL 参数与 JSON 文本互相转换，数组和对象会先序列化为字符串再编码。
          </Text>
        </div>
      </div>

      <div className="json-toolbar">
        <Checkbox checked={encode} onChange={(event) => setEncode(event.target.checked)}>
          URL 参数转义
        </Checkbox>
        <Button
          icon={<ExperimentOutlined />}
          onClick={() => {
            setInput(SAMPLE_JSON)
            message.success('已载入示例')
          }}
        >
          示例
        </Button>
        <Button onClick={() => apply('JSON 转 URL 参数', () => jsonToQuery(input, encode))}>
          JSON 转 URL 参数
        </Button>
        <Button onClick={() => apply('URL 参数转 JSON', () => queryToJson(input))}>
          URL 参数转 JSON
        </Button>
        <Button
          icon={<SwapOutlined />}
          onClick={() => {
            setInput(output)
            setOutput(input)
          }}
        >
          交换
        </Button>
        <Button
          icon={<DownloadOutlined />}
          onClick={() => {
            downloadText('url-params.txt', output)
            message.success('已下载 url-params.txt')
          }}
        >
          下载
        </Button>
        <Button
          danger
          icon={<DeleteOutlined />}
          onClick={() => {
            setInput('')
            setOutput('')
          }}
        >
          清空
        </Button>
      </div>

      <div className="json-two-panes">
        <Card title="JSON 文本" size="small" styles={{ body: { padding: 0 } }}>
          <JsonEditor value={input} onChange={setInput} label="输入" minHeight={380} showCopy />
        </Card>
        <Card title="URL 参数" size="small" styles={{ body: { padding: 0 } }}>
          <JsonEditor value={output} onChange={setOutput} label="输出" minHeight={380} showCopy />
        </Card>
      </div>
    </div>
  )
}
