import { useMemo, useState } from 'react'
import { App, Button, Card, Checkbox, Typography } from 'antd'
import {
  CopyOutlined,
  DeleteOutlined,
  DownloadOutlined,
  ExperimentOutlined,
  FullscreenExitOutlined,
  FullscreenOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
} from '@ant-design/icons'
import { JsonEditor } from '@/components/JsonEditor'
import {
  SAMPLE_JSON,
  copyText,
  downloadText,
  generateCSharp,
  type CSharpOptions,
} from '@/utils/jsonTools'
import '../JsonTools/shared.css'

const { Title, Text } = Typography

export default function JsonEntity() {
  const { message } = App.useApp()
  const [input, setInput] = useState(SAMPLE_JSON)
  const [options, setOptions] = useState<CSharpOptions>({
    pascalCase: false,
    jsonProperty: false,
  })
  const [fullscreen, setFullscreen] = useState(false)
  const [folded, setFolded] = useState(false)

  const output = useMemo(() => {
    try {
      return generateCSharp(input, options)
    } catch (error) {
      return `// 生成失败：${(error as Error).message}`
    }
  }, [input, options])

  return (
    <div>
      <div className="page-header">
        <div>
          <Title level={3} className="page-title">
            JSON 生成实体类
          </Title>
          <Text className="page-desc">
            根据提供的 JSON 文本生成对应的 C# 实体类，方便快速构建数据模型。
          </Text>
        </div>
      </div>

      <div className="json-toolbar">
        <Checkbox
          checked={options.pascalCase}
          onChange={(event) =>
            setOptions((prev) => ({ ...prev, pascalCase: event.target.checked }))
          }
        >
          Use pascal case
        </Checkbox>
        <Checkbox
          checked={options.jsonProperty}
          onChange={(event) =>
            setOptions((prev) => ({ ...prev, jsonProperty: event.target.checked }))
          }
        >
          Add JsonProperty attributes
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
        <Button
          icon={<CopyOutlined />}
          onClick={async () => {
            await copyText(output)
            message.success('实体类代码已复制')
          }}
        >
          复制
        </Button>
        <Button
          icon={<DownloadOutlined />}
          onClick={() => {
            downloadText('Entities.cs', output)
            message.success('已下载 Entities.cs')
          }}
        >
          下载
        </Button>
        <Button
          icon={fullscreen ? <FullscreenExitOutlined /> : <FullscreenOutlined />}
          onClick={() => setFullscreen((value) => !value)}
        >
          全屏
        </Button>
        <Button
          icon={folded ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
          onClick={() => setFolded((value) => !value)}
        >
          折叠
        </Button>
        <Button
          danger
          icon={<DeleteOutlined />}
          onClick={() => setInput('')}
        >
          清空
        </Button>
      </div>

      <div className="json-two-panes">
        <Card title="JSON 文本" size="small" styles={{ body: { padding: 0 } }}>
          <JsonEditor value={input} onChange={setInput} label="输入 JSON" minHeight={460} showCopy />
        </Card>
        <Card title="C# 实体类" size="small" styles={{ body: { padding: 0 } }}>
          <JsonEditor
            value={output}
            readOnly
            fullscreen={fullscreen}
            folded={folded}
            label="生成结果"
            minHeight={460}
            showCopy
          />
        </Card>
      </div>
      <div className="json-hint">
        数组元素会被推断为 List&lt;T&gt;，嵌套对象会生成独立类；类名会随属性名变化。
      </div>
    </div>
  )
}
