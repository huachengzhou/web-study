import { useState } from 'react'
import { App, Button, Card, Typography } from 'antd'
import {
  CodeOutlined,
  CompressOutlined,
  DeleteOutlined,
  DownloadOutlined,
  ExperimentOutlined,
  SwapOutlined,
} from '@ant-design/icons'
import { JsonEditor } from '@/components/JsonEditor'
import {
  SAMPLE_JSON,
  chineseSymbolsToEnglish,
  chineseToUnicode,
  compressJson,
  downloadText,
  escapeJsonText,
  unescapeJsonText,
  unicodeToChinese,
} from '@/utils/jsonTools'
import '../JsonTools/shared.css'

const { Title, Text } = Typography

export default function JsonEscape() {
  const { message } = App.useApp()
  const [input, setInput] = useState(SAMPLE_JSON)
  const [output, setOutput] = useState(escapeJsonText(SAMPLE_JSON))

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
            JSON 转义
          </Title>
          <Text className="page-desc">
            对 JSON 文本进行转义、去除转义、压缩与 Unicode / 中文符号互转。
          </Text>
        </div>
      </div>

      <div className="json-toolbar">
        <Button
          icon={<ExperimentOutlined />}
          onClick={() => {
            setInput(SAMPLE_JSON)
            message.success('已载入示例')
          }}
        >
          示例
        </Button>
        <Button icon={<CompressOutlined />} onClick={() => apply('压缩', () => compressJson(input))}>
          压缩
        </Button>
        <Button
          icon={<CompressOutlined />}
          onClick={() => apply('压缩并转义', () => escapeJsonText(compressJson(input)))}
        >
          压缩并转义
        </Button>
        <Button icon={<CodeOutlined />} onClick={() => apply('转义', () => escapeJsonText(input))}>
          转义
        </Button>
        <Button icon={<CodeOutlined />} onClick={() => apply('去除转义', () => unescapeJsonText(input))}>
          去除转义
        </Button>
        <Button onClick={() => apply('Unicode 转中文', () => unicodeToChinese(input))}>
          Unicode转中文
        </Button>
        <Button onClick={() => apply('中文转 Unicode', () => chineseToUnicode(input))}>
          中文转Unicode
        </Button>
        <Button onClick={() => apply('符号转换', () => chineseSymbolsToEnglish(input))}>
          中文符号转英文符号
        </Button>
        <Button
          icon={<DownloadOutlined />}
          onClick={() => {
            downloadText('escaped.txt', output)
            message.success('已下载 escaped.txt')
          }}
        >
          下载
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
        <Card title="输入 JSON" size="small" styles={{ body: { padding: 0 } }}>
          <JsonEditor value={input} onChange={setInput} label="源文本" minHeight={420} showCopy />
        </Card>
        <Card title="处理结果" size="small" styles={{ body: { padding: 0 } }}>
          <JsonEditor value={output} onChange={setOutput} label="输出文本" minHeight={420} showCopy />
        </Card>
      </div>
    </div>
  )
}
