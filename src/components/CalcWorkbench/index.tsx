import { useMemo, useState } from 'react'
import {
  Alert,
  Button,
  Card,
  Col,
  Descriptions,
  Input,
  InputNumber,
  Row,
  Select,
  Space,
  Statistic,
  Table,
  Tag,
  Typography,
} from 'antd'
import { CopyOutlined, DownloadOutlined, ReloadOutlined, ThunderboltOutlined } from '@ant-design/icons'
import { computeFns } from '@/financeMath/functions'
import type { CalcField, CalcResult, CalcTool } from '@/financeMath/types'
import './index.css'

const { Text, Paragraph } = Typography

const toneColors: Record<string, string> = {
  primary: '#1677ff',
  success: '#52c41a',
  warning: '#fa8c16',
  default: 'inherit',
}

function initialValues(tool: CalcTool): Record<string, number | string> {
  const values: Record<string, number | string> = {}
  tool.fields.forEach((field) => {
    values[field.key] = field.defaultValue ?? (field.type === 'number' ? 0 : '')
  })
  return values
}

function downloadCsv(filename: string, columns: string[], rows: (string | number)[][]) {
  const escape = (cell: string | number) => `"${String(cell).replace(/"/g, '""')}"`
  const csv = [columns, ...rows].map((row) => row.map(escape).join(',')).join('\n')
  const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

export default function CalcWorkbench({ tool }: { tool: CalcTool }) {
  const [values, setValues] = useState<Record<string, number | string>>(() => initialValues(tool))
  const [result, setResult] = useState<CalcResult | null>(null)
  const [activeAction, setActiveAction] = useState('')
  const [copied, setCopied] = useState(false)

  const setValue = (key: string, value: number | string) =>
    setValues((previous) => ({ ...previous, [key]: value }))

  const run = (fn: string, label: string) => {
    setResult(computeFns[fn] ? computeFns[fn](values) : { error: `未找到计算函数：${fn}` })
    setActiveAction(label)
    setCopied(false)
  }

  const reset = () => {
    setValues(initialValues(tool))
    setResult(null)
    setActiveAction('')
  }

  const copyResult = async () => {
    if (!result) return
    const parts: string[] = []
    if (result.stats?.length) parts.push(result.stats.map((s) => `${s.label}: ${s.value}`).join('\n'))
    if (result.formula) parts.push(`公式: ${result.formula}`)
    if (result.table) {
      parts.push(`\n${result.table.title ?? '明细'}`)
      parts.push(result.table.columns.join('\t'))
      result.table.rows.forEach((row) => parts.push(row.join('\t')))
    }
    if (result.lines?.length) parts.push(`\n${result.lines.join('\n')}`)
    await navigator.clipboard?.writeText(parts.join('\n'))
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1600)
  }

  const renderField = (field: CalcField) => {
    const span = field.span ?? 12
    const current = values[field.key]
    let label = field.label
    if (field.labelBy && tool.dependentLabels?.[field.key]) {
      label = tool.dependentLabels[field.key][String(values[field.labelBy])] ?? label
    }
    let options = field.options ?? []
    if (field.optionsBy && tool.dependentOptions?.[field.key]) {
      options = tool.dependentOptions[field.key][String(values[field.optionsBy])] ?? []
    }
    return (
      <Col xs={24} sm={span >= 24 ? 24 : 12} md={span} key={field.key}>
        <div className="calc-field-label">{label}</div>
        {field.type === 'select' ? (
          <Select
            value={String(current)}
            onChange={(value) => setValue(field.key, value)}
            options={options}
            style={{ width: '100%' }}
          />
        ) : field.type === 'textarea' ? (
          <Input.TextArea
            value={String(current)}
            onChange={(event) => setValue(field.key, event.target.value)}
            rows={3}
            placeholder={field.placeholder}
          />
        ) : field.type === 'number' ? (
          <InputNumber
            value={Number(current)}
            onChange={(value) => setValue(field.key, value ?? 0)}
            min={field.min}
            max={field.max}
            step={field.step}
            style={{ width: '100%' }}
            addonAfter={field.suffix}
          />
        ) : (
          <Input
            value={String(current)}
            onChange={(event) => setValue(field.key, event.target.value)}
            placeholder={field.placeholder}
          />
        )}
      </Col>
    )
  }

  const tableColumns = useMemo(() => {
    if (!result?.table) return []
    return result.table.columns.map((title, index) => ({
      title,
      dataIndex: index,
      key: index,
      ellipsis: true,
    }))
  }, [result])

  const tableData = useMemo(
    () => result?.table?.rows.map((row, index) => ({ key: index, ...Object.fromEntries(row.map((cell, i) => [i, cell])) })) ?? [],
    [result],
  )

  return (
    <div>
      <div className="page-header">
        <div>
          <Typography.Title level={3} className="page-title">{tool.title}</Typography.Title>
          <Text className="page-desc">{tool.description}</Text>
        </div>
        <Space wrap>
          <Button icon={<ReloadOutlined />} onClick={reset}>重置</Button>
        </Space>
      </div>

      <Card size="small" title="输入参数">
        <Row gutter={[16, 16]}>{tool.fields.map(renderField)}</Row>
        <div className="calc-actions">
          <Space wrap>
            {tool.actions.map((action, index) => (
              <Button
                key={action.label}
                type={action.primary ?? index === 0 ? 'primary' : 'default'}
                icon={<ThunderboltOutlined />}
                onClick={() => run(action.fn, action.label)}
              >
                {action.label}
              </Button>
            ))}
          </Space>
        </div>
      </Card>

      {result?.error && (
        <Alert type="warning" showIcon message={result.error} style={{ marginTop: 16 }} />
      )}

      {result && !result.error && (
        <>
          {result.stats && result.stats.length > 0 && (
            <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
              {result.stats.map((item) => (
                <Col xs={24} sm={12} lg={6} key={item.label}>
                  <Card size="small" className="calc-stat-card">
                    <Statistic
                      title={item.label}
                      value={item.value}
                      valueStyle={{ color: toneColors[item.tone ?? 'default'], fontSize: 20 }}
                    />
                  </Card>
                </Col>
              ))}
            </Row>
          )}

          {(result.formula || result.lines?.length) && (
            <Card size="small" style={{ marginTop: 16 }}>
              {result.formula && (
                <Descriptions size="small" column={1} bordered>
                  <Descriptions.Item label="公式 / 参考">{result.formula}</Descriptions.Item>
                </Descriptions>
              )}
              {result.lines?.map((line, index) => (
                <Paragraph key={index} style={{ margin: '8px 0 0', fontSize: 13, opacity: 0.8 }}>
                  {line}
                </Paragraph>
              ))}
            </Card>
          )}

          {result.table && (
            <Card
              size="small"
              title={
                <Space>
                  {result.table.title ?? '结果明细'}
                  <Tag color="processing">{activeAction}</Tag>
                </Space>
              }
              extra={
                <Space size="small">
                  <Button
                    size="small"
                    icon={copied ? <CopyOutlined /> : <CopyOutlined />}
                    onClick={() => void copyResult()}
                  >
                    {copied ? '已复制' : '复制'}
                  </Button>
                  <Button
                    size="small"
                    icon={<DownloadOutlined />}
                    onClick={() => result.table && downloadCsv(`${tool.id}.csv`, result.table.columns, result.table.rows)}
                  >
                    CSV
                  </Button>
                </Space>
              }
              style={{ marginTop: 16 }}
            >
              <Table
                columns={tableColumns}
                dataSource={tableData}
                size="small"
                pagination={tableData.length > 12 ? { pageSize: 12, showSizeChanger: false } : false}
                scroll={{ x: 'max-content', y: 420 }}
              />
            </Card>
          )}
        </>
      )}

      {!result && (
        <div className="calc-hint">
          <Text type="secondary">填写参数后点击「{tool.actions[0]?.label ?? '计算'}」查看结果；所有计算在浏览器本地完成。</Text>
        </div>
      )}
    </div>
  )
}
