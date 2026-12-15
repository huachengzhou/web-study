import { useMemo, useState } from 'react'
import {
  Alert,
  Button,
  Card,
  Checkbox,
  Col,
  Input,
  Row,
  Space,
  Statistic,
  Tabs,
  Tag,
  Tooltip,
  Typography,
} from 'antd'
import {
  CheckCircleOutlined,
  CopyOutlined,
  DownloadOutlined,
  ExperimentOutlined,
  ReloadOutlined,
  SwapOutlined,
} from '@ant-design/icons'
import type { ToolConfig } from '@/tools/registry'
import {
  CLEAN_OPTIONS,
  cleanText,
  createCleanOptions,
  diffText,
  diffToText,
  type CleanOptions,
  type DiffResult,
} from '@/tools/textDiff'
import { copyText, downloadText } from '@/utils/jsonTools'
import './TextDiffTool.css'

const { Text, Title } = Typography

const SAMPLE_A = `第一章 项目概述
本项目旨在构建静态站点模板 1024
技术栈：React 19、TypeScript、Ant Design
第一章 项目概述

<p>备注：联系人 张三，电话 138-0000-0000</p>
Ⅰ. 背景说明
Ⅱ. 目标范围
版本号 v1.2.3`

const SAMPLE_B = `第一章 项目概述
本项目旨在构建静态站点模板 2048
技术栈：React 19、Vue 3、Ant Design
第一章 项目概述

<p>备注：联系人 李四，电话 139-0000-0000</p>
Ⅰ. 背景说明
Ⅲ. 交付计划
版本号 v2.0.0`

const enabledKeys = (options: CleanOptions) =>
  CLEAN_OPTIONS.filter((option) => options[option.key]).map((option) => option.key)

const linesOf = (rows: DiffResult['rows'], type: DiffResult['rows'][number]['type']) =>
  rows.filter((row) => row.type === type).map((row) => row.text).join('\n')

export default function TextDiffTool({ tool }: { tool: ToolConfig }) {
  const [textA, setTextA] = useState(SAMPLE_A)
  const [textB, setTextB] = useState(SAMPLE_B)
  const [optionsA, setOptionsA] = useState<CleanOptions>(() => createCleanOptions())
  const [optionsB, setOptionsB] = useState<CleanOptions>(() => createCleanOptions())
  const [ignoreCase, setIgnoreCase] = useState(false)
  const [ignoreWhitespace, setIgnoreWhitespace] = useState(false)
  const [result, setResult] = useState<DiffResult | null>(null)
  const [activeTab, setActiveTab] = useState('diff')
  const [copied, setCopied] = useState(false)

  const cleanedA = useMemo(() => cleanText(textA, optionsA), [textA, optionsA])
  const cleanedB = useMemo(() => cleanText(textB, optionsB), [textB, optionsB])

  const countA = cleanedA ? cleanedA.split('\n').length : 0
  const countB = cleanedB ? cleanedB.split('\n').length : 0

  const compare = () => {
    setResult(diffText(cleanedA, cleanedB, { ignoreCase, ignoreWhitespace }))
    setActiveTab('diff')
    setCopied(false)
  }

  const swap = () => {
    setTextA(textB)
    setTextB(textA)
    setOptionsA(optionsB)
    setOptionsB(optionsA)
    setResult(null)
  }

  const reset = () => {
    setTextA('')
    setTextB('')
    setOptionsA(createCleanOptions())
    setOptionsB(createCleanOptions())
    setResult(null)
  }

  const loadSample = () => {
    setTextA(SAMPLE_A)
    setTextB(SAMPLE_B)
    setOptionsA(createCleanOptions())
    setOptionsB(createCleanOptions())
    setResult(null)
  }

  const exportText = useMemo(() => {
    if (!result) return ''
    switch (activeTab) {
      case 'onlyA':
        return linesOf(result.rows, 'remove')
      case 'onlyB':
        return linesOf(result.rows, 'add')
      case 'same':
        return linesOf(result.rows, 'equal')
      case 'cleanA':
        return cleanedA
      case 'cleanB':
        return cleanedB
      default:
        return diffToText(result.rows)
    }
  }, [result, activeTab, cleanedA, cleanedB])

  const doCopy = async () => {
    if (!exportText) return
    await copyText(exportText)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1600)
  }

  const renderOptions = (
    side: 'a' | 'b',
    options: CleanOptions,
    setOptions: (next: CleanOptions) => void,
  ) => (
    <div className="diff-options">
      <div className="diff-options-head">
        <Text type="secondary">清理选项（仅作用于文本 {side.toUpperCase()}）</Text>
        <Tag color={enabledKeys(options).length ? 'processing' : 'default'}>
          已选 {enabledKeys(options).length} 项
        </Tag>
      </div>
      <div className="diff-options-grid">
        {CLEAN_OPTIONS.map((option) => (
          <Tooltip key={option.key} title={option.tip} placement="top">
            <Checkbox
              checked={options[option.key]}
              onChange={(event) => setOptions({ ...options, [option.key]: event.target.checked })}
            >
              {option.label}
            </Checkbox>
          </Tooltip>
        ))}
      </div>
    </div>
  )

  return (
    <div className="diff-page">
      <div className="page-header">
        <div>
          <Title level={3} className="page-title">
            {tool.title}
          </Title>
          <Text className="page-desc">{tool.description}</Text>
        </div>
        <Space wrap>
          <Button icon={<ExperimentOutlined />} onClick={loadSample}>
            示例
          </Button>
          <Button icon={<ReloadOutlined />} onClick={reset}>
            清空
          </Button>
        </Space>
      </div>

      <Row gutter={16}>
        <Col xs={24} lg={12}>
          <Card
            size="small"
            title={
              <Space>
                文本 A
                <Tag bordered={false}>{countA} 行 / {cleanedA.length} 字符</Tag>
              </Space>
            }
            extra={
              <Button type="link" size="small" onClick={() => setTextA(textB)}>
                复制到 B
              </Button>
            }
          >
            {renderOptions('a', optionsA, setOptionsA)}
            <Input.TextArea
              className="mono diff-textarea"
              value={textA}
              onChange={(event) => setTextA(event.target.value)}
              rows={10}
              placeholder="请输入第一段文本"
            />
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card
            size="small"
            title={
              <Space>
                文本 B
                <Tag bordered={false}>{countB} 行 / {cleanedB.length} 字符</Tag>
              </Space>
            }
            extra={
              <Button type="link" size="small" onClick={() => setTextB(textA)}>
                复制到 A
              </Button>
            }
          >
            {renderOptions('b', optionsB, setOptionsB)}
            <Input.TextArea
              className="mono diff-textarea"
              value={textB}
              onChange={(event) => setTextB(event.target.value)}
              rows={10}
              placeholder="请输入第二段文本"
            />
          </Card>
        </Col>
      </Row>

      <Card size="small" className="diff-action-card">
        <Space wrap size="middle">
          <Button type="primary" onClick={compare}>
            开始对比
          </Button>
          <Checkbox checked={ignoreCase} onChange={(event) => setIgnoreCase(event.target.checked)}>
            忽略大小写
          </Checkbox>
          <Checkbox
            checked={ignoreWhitespace}
            onChange={(event) => setIgnoreWhitespace(event.target.checked)}
          >
            忽略空白差异
          </Checkbox>
          <Button icon={<SwapOutlined />} onClick={swap}>
            交换 A / B
          </Button>
        </Space>
        <div className="diff-hint">
          清理选项两侧独立生效，修改文本或选项后点击「开始对比」刷新结果；悬停选项可查看具体规则。
        </div>
      </Card>

      {result && (
        <>
          <Row gutter={16} className="diff-stats">
            <Col xs={12} md={6}>
              <Card size="small">
                <Statistic title="相似度" value={result.similarity} suffix="%" valueStyle={{ color: '#1677ff' }} />
              </Card>
            </Col>
            <Col xs={12} md={6}>
              <Card size="small">
                <Statistic title="仅文本 A" value={result.removedCount} valueStyle={{ color: '#ff4d4f' }} />
              </Card>
            </Col>
            <Col xs={12} md={6}>
              <Card size="small">
                <Statistic title="仅文本 B" value={result.addedCount} valueStyle={{ color: '#52c41a' }} />
              </Card>
            </Col>
            <Col xs={12} md={6}>
              <Card size="small">
                <Statistic title="相同行" value={result.sameCount} />
              </Card>
            </Col>
          </Row>

          {result.approximate && (
            <Alert
              type="warning"
              showIcon
              className="diff-alert"
              message="文本较大，已使用快速比对模式（按内容集合匹配，不保证严格顺序）。"
            />
          )}

          <Card
            size="small"
            className="diff-result-card"
            title="对比结果"
            extra={
              <Space size="small">
                <Button
                  size="small"
                  icon={copied ? <CheckCircleOutlined /> : <CopyOutlined />}
                  onClick={() => void doCopy()}
                  disabled={!exportText}
                >
                  {copied ? '已复制' : '复制当前'}
                </Button>
                <Button
                  size="small"
                  icon={<DownloadOutlined />}
                  onClick={() => downloadText('text-diff-result.txt', exportText)}
                  disabled={!exportText}
                >
                  下载
                </Button>
              </Space>
            }
          >
            <Tabs
              activeKey={activeTab}
              onChange={(key) => {
                setActiveTab(key)
                setCopied(false)
              }}
              items={[
                {
                  key: 'diff',
                  label: '差异视图',
                  children: (
                    <div className="diff-lines">
                      {result.rows.map((row, index) => (
                        <div key={index} className={`diff-line diff-line-${row.type}`}>
                          <span className="diff-line-no" title="文本 A 行号">{row.aLine ?? ''}</span>
                          <span className="diff-line-no" title="文本 B 行号">{row.bLine ?? ''}</span>
                          <span className="diff-line-sign">
                            {row.type === 'add' ? '+' : row.type === 'remove' ? '-' : ' '}
                          </span>
                          <span className="diff-line-text">{row.text || '\u00a0'}</span>
                        </div>
                      ))}
                    </div>
                  ),
                },
                { key: 'onlyA', label: `仅文本 A (${result.removedCount})`, children: <pre className="diff-plain">{linesOf(result.rows, 'remove')}</pre> },
                { key: 'onlyB', label: `仅文本 B (${result.addedCount})`, children: <pre className="diff-plain">{linesOf(result.rows, 'add')}</pre> },
                { key: 'same', label: `相同行 (${result.sameCount})`, children: <pre className="diff-plain">{linesOf(result.rows, 'equal')}</pre> },
                { key: 'cleanA', label: '清理后 A', children: <pre className="diff-plain">{cleanedA}</pre> },
                { key: 'cleanB', label: '清理后 B', children: <pre className="diff-plain">{cleanedB}</pre> },
              ]}
            />
          </Card>
        </>
      )}
    </div>
  )
}
