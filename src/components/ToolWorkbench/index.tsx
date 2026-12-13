import { useMemo, useState } from 'react'
import { Button, Card, Checkbox, Input, Select, Space, Tag, Typography } from 'antd'
import {
  CheckCircleOutlined,
  CopyOutlined,
  DownloadOutlined,
  ExperimentOutlined,
  ReloadOutlined,
  SwapOutlined,
} from '@ant-design/icons'
import JsonEditor from '@/components/JsonEditor'
import { copyText, downloadText } from '@/utils/jsonTools'
import { runTransformer } from '@/tools/functions'
import type { ToolConfig, ToolOption } from '@/tools/registry'
import './index.css'

const { Text } = Typography

interface ToolWorkbenchProps {
  tool: ToolConfig
}

export default function ToolWorkbench({ tool }: ToolWorkbenchProps) {
  const initialOptions = useMemo(() => {
    const result: Record<string, string> = {}
    tool.options?.forEach((option) => {
      result[option.key] = option.defaultValue ?? (option.type === 'checkbox' ? 'false' : '')
    })
    return result
  }, [tool])

  const [input, setInput] = useState(tool.sample)
  const [output, setOutput] = useState('')
  const [options, setOptions] = useState(initialOptions)
  const [lastAction, setLastAction] = useState('')
  const [copied, setCopied] = useState(false)

  // 切换工具时由 key 强制重建组件，这里只需响应选项变化
  const setOption = (key: string, value: string) =>
    setOptions((previous) => ({ ...previous, [key]: value }))

  const run = (fn: string, label: string, withOptions?: Record<string, string>) => {
    setOutput(runTransformer(fn, input, { ...options, ...withOptions }))
    setLastAction(label)
    setCopied(false)
  }

  const swap = () => {
    if (!output) return
    setInput(output)
    setOutput('')
    setLastAction('')
  }

  const doCopy = async () => {
    if (!output) return
    await copyText(output)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1600)
  }

  const renderOption = (option: ToolOption) => {
    if (option.type === 'checkbox') {
      return (
        <Checkbox
          key={option.key}
          checked={options[option.key] === 'true'}
          onChange={(event) => setOption(option.key, String(event.target.checked))}
        >
          {option.label}
        </Checkbox>
      )
    }
    if (option.type === 'select') {
      return (
        <Select
          key={option.key}
          value={options[option.key]}
          onChange={(value) => setOption(option.key, value)}
          options={option.options}
          style={{ width: 150 }}
          suffixIcon={<span style={{ fontSize: 11 }}>{option.label}</span>}
          placeholder={option.label}
        />
      )
    }
    return (
      <Input
        key={option.key}
        addonBefore={option.label}
        value={options[option.key]}
        placeholder={option.placeholder}
        onChange={(event) => setOption(option.key, event.target.value)}
        style={{ width: 180 }}
      />
    )
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <Typography.Title level={3} className="page-title">
            {tool.title}
          </Typography.Title>
          <Text className="page-desc">{tool.description}</Text>
        </div>
        <Space wrap>
          <Button icon={<ExperimentOutlined />} onClick={() => setInput(tool.sample)}>
            示例
          </Button>
          <Button icon={<ReloadOutlined />} onClick={() => {
            setInput('')
            setOutput('')
            setLastAction('')
          }}>
            清空
          </Button>
        </Space>
      </div>

      <div className="tool-action-bar">
        <Space wrap size="small">
          {tool.actions.map((action, index) => (
            <Button
              key={action.label}
              type={index === 0 ? 'primary' : 'default'}
              onClick={() => run(action.fn, action.label, action.with)}
            >
              {action.label}
            </Button>
          ))}
        </Space>
        <Space wrap size="small">
          {tool.options?.map(renderOption)}
        </Space>
      </div>

      <div className="json-two-panes">
        <Card
          title={tool.inputLabel ?? '输入'}
          size="small"
          styles={{ body: { padding: 0 } }}
        >
          <JsonEditor placeHolder={"输入"}  value={input} onChange={setInput} minHeight={220} />
        </Card>
        <Card
          title={
            <Space>
              {tool.outputLabel ?? '输出'}
              {lastAction && <Tag color="processing">{lastAction}</Tag>}
            </Space>
          }
          size="small"
          extra={
            <Space size="small">
              <Button
                type="text"
                size="small"
                icon={<SwapOutlined />}
                onClick={swap}
                disabled={!output}
                title="将结果放入输入"
              />
              <Button
                type="text"
                size="small"
                icon={copied ? <CheckCircleOutlined /> : <CopyOutlined />}
                onClick={() => void doCopy()}
                disabled={!output}
                title="复制结果"
              />
              <Button
                type="text"
                size="small"
                icon={<DownloadOutlined />}
                onClick={() => downloadText(`${tool.id}-result.txt`, output)}
                disabled={!output}
                title="下载结果"
              />
            </Space>
          }
          styles={{ body: { padding: 0 } }}
        >
          <JsonEditor placeHolder={"输出"}   value={output} readOnly minHeight={220} />
        </Card>
      </div>

      <div className="json-hint">
        所有转换均在浏览器本地完成，数据不会上传；结果可复制、下载，或一键放回输入框继续处理。
      </div>
    </div>
  )
}
