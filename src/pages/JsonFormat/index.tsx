import { useState } from 'react'
import { App, Button, Card, Dropdown, Select, Space, Typography } from 'antd'
import {
  CheckCircleOutlined,
  CodeOutlined,
  CompressOutlined,
  CopyOutlined,
  DeleteOutlined,
  DownloadOutlined,
  FullscreenExitOutlined,
  FullscreenOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  SortAscendingOutlined,
  SwapOutlined,
  ToolOutlined,
} from '@ant-design/icons'
import { JsonEditor } from '@/components/JsonEditor'
import {
  LAND_SAMPLE_JSON,
  SAMPLE_JSON,
  compressJson,
  copyText,
  downloadText,
  escapeJsonText,
  formatJson,
  repairJson,
  sortJsonKeys,
  unescapeJsonText,
  validateJson,
} from '@/utils/jsonTools'
import '../JsonTools/shared.css'

const { Title, Text } = Typography

type Indent = 2 | 4 | '\t'

export default function JsonFormat() {
  const { message } = App.useApp()
  const [text, setText] = useState(LAND_SAMPLE_JSON)
  const [indent, setIndent] = useState<Indent>(2)
  const [fullscreen, setFullscreen] = useState(false)
  const [folded, setFolded] = useState(false)

  const apply = (label: string, action: () => string) => {
    try {
      setText(action())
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
            JSON 格式化
          </Title>
          <Text className="page-desc">
            对 JSON 文本进行格式化、校验、修复、压缩、排序与转义。
          </Text>
        </div>
      </div>

      <div className="json-toolbar">
        <Select
          value={indent}
          onChange={(value) => setIndent(value as Indent)}
          options={[
            { label: '2 个空格缩进', value: 2 },
            { label: '4 个空格缩进', value: 4 },
            { label: 'Tab 缩进', value: '\t' },
          ]}
        />
        <Select
          placeholder="选择示例"
          onChange={setText}
          options={[
            { label: '示例：土地数据', value: LAND_SAMPLE_JSON },
            { label: '示例：用户信息', value: SAMPLE_JSON },
            { label: '示例：空对象', value: '{}' },
          ]}
        />
        <Button icon={<CodeOutlined />} onClick={() => apply('格式化', () => formatJson(text, indent))}>
          格式化
        </Button>
        <Button
          icon={<CheckCircleOutlined />}
          onClick={() => {
            const result = validateJson(text)
            if (result.ok) message.success(result.message)
            else message.error(result.message)
          }}
        >
          校验
        </Button>
        <Button icon={<ToolOutlined />} onClick={() => apply('修复', () => repairJson(text))}>
          修复
        </Button>
        <Button icon={<CompressOutlined />} onClick={() => apply('压缩', () => compressJson(text))}>
          压缩
        </Button>
        <Dropdown
          menu={{
            items: [
              { key: 'asc', label: '按键名升序', onClick: () => apply('键排序', () => sortJsonKeys(text)) },
              { key: 'desc', label: '按键名降序', onClick: () => apply('键排序', () => sortJsonKeys(text, true)) },
            ],
          }}
        >
          <Button icon={<SortAscendingOutlined />}>键排序</Button>
        </Dropdown>
        <Dropdown
          menu={{
            items: [
              { key: 'escape', label: '转义', onClick: () => apply('转义', () => escapeJsonText(text)) },
              { key: 'unescape', label: '去除转义', onClick: () => apply('去除转义', () => unescapeJsonText(text)) },
            ],
          }}
        >
          <Button icon={<SwapOutlined />}>转义</Button>
        </Dropdown>
        <Button
          icon={<CopyOutlined />}
          onClick={async () => {
            await copyText(text)
            message.success('已复制到剪贴板')
          }}
        >
          复制
        </Button>
        <Button
          icon={<DownloadOutlined />}
          onClick={() => {
            downloadText('formatted.json', text)
            message.success('已下载 formatted.json')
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
        <Button danger icon={<DeleteOutlined />} onClick={() => setText('')}>
          清空
        </Button>
      </div>

      <Card styles={{ body: { padding: 0 } }}>
        <JsonEditor
          value={text}
          onChange={setText}
          fullscreen={fullscreen}
          folded={folded}
          readOnly={folded}
          showCopy
          label={<Space size={6}>JSON 文本</Space>}
          minHeight={520}
        />
      </Card>
      <div className="json-hint">
        提示：修复功能可处理尾逗号、单引号、未加引号的键和 // 行注释；折叠只影响显示，不会修改原文。
      </div>
    </div>
  )
}
