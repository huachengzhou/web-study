import { useMemo, useState } from 'react'
import { Card, Col, InputNumber, Radio, Row, Statistic, Table, Tabs, Typography } from 'antd'
import type { ToolConfig } from '@/tools/registry'

type Mode = 'commercial' | 'fund' | 'rent' | 'interest'

interface ScheduleRow {
  key: number
  period: number
  payment: string
  principal: string
  interest: string
  remaining: string
}

function calcLoan(principal: number, years: number, rate: number, method: 'equal' | 'principal') {
  const months = years * 12
  const monthlyRate = rate / 100 / 12
  const rows: ScheduleRow[] = []
  let totalInterest = 0
  let firstPayment = 0
  let lastPayment = 0

  if (method === 'equal') {
    const payment =
      monthlyRate === 0
        ? principal / months
        : (principal * monthlyRate * (1 + monthlyRate) ** months) /
          ((1 + monthlyRate) ** months - 1)
    firstPayment = payment
    lastPayment = payment
    let remaining = principal
    for (let month = 1; month <= months; month += 1) {
      const interest = remaining * monthlyRate
      const partPrincipal = payment - interest
      remaining = Math.max(0, remaining - partPrincipal)
      totalInterest += interest
      rows.push({
        key: month,
        period: month,
        payment: payment.toFixed(2),
        principal: partPrincipal.toFixed(2),
        interest: interest.toFixed(2),
        remaining: remaining.toFixed(2),
      })
    }
  } else {
    const fixedPrincipal = principal / months
    let remaining = principal
    for (let month = 1; month <= months; month += 1) {
      const interest = remaining * monthlyRate
      const payment = fixedPrincipal + interest
      if (month === 1) firstPayment = payment
      lastPayment = payment
      remaining = Math.max(0, remaining - fixedPrincipal)
      totalInterest += interest
      rows.push({
        key: month,
        period: month,
        payment: payment.toFixed(2),
        principal: fixedPrincipal.toFixed(2),
        interest: interest.toFixed(2),
        remaining: remaining.toFixed(2),
      })
    }
  }

  return {
    rows,
    totalInterest,
    totalPayment: principal + totalInterest,
    firstPayment,
    lastPayment,
    months,
  }
}

export default function LoanTool({ tool }: { tool: ToolConfig }) {
  const [mode, setMode] = useState<Mode>('commercial')
  const [amount, setAmount] = useState(1000000)
  const [years, setYears] = useState(30)
  const [rate, setRate] = useState(3.5)
  const [method, setMethod] = useState<'equal' | 'principal'>('equal')

  const isLoan = mode === 'commercial' || mode === 'fund'
  const result = useMemo(
    () =>
      isLoan
        ? calcLoan(amount, years, rate, method)
        : calcLoan(amount, years, rate, method),
    [amount, years, rate, method, isLoan],
  )

  const rentMonthly = useMemo(() => (amount / Math.max(1, years)) / 12, [amount, years])
  const simpleInterest = useMemo(() => (amount * rate * years) / 100, [amount, years, rate])

  const columns = [
    { title: '期数', dataIndex: 'period', key: 'period', width: 80 },
    { title: '月供', dataIndex: 'payment', key: 'payment' },
    { title: '本金', dataIndex: 'principal', key: 'principal' },
    { title: '利息', dataIndex: 'interest', key: 'interest' },
    { title: '剩余本金', dataIndex: 'remaining', key: 'remaining' },
  ]

  return (
    <div>
      <div className="page-header">
        <div>
          <Typography.Title level={3} className="page-title">
            {tool.title}
          </Typography.Title>
          <Typography.Text className="page-desc">{tool.description}</Typography.Text>
        </div>
      </div>

      <Tabs
        activeKey={mode}
        onChange={(key) => setMode(key as Mode)}
        items={[
          { key: 'commercial', label: '商业贷款' },
          { key: 'fund', label: '公积金贷款' },
          { key: 'rent', label: '租金计算' },
          { key: 'interest', label: '借款利息' },
        ]}
      />

      <Card size="small">
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12} md={6}>
            <div style={{ fontSize: 13, marginBottom: 6 }}>
              {mode === 'rent' ? '年租金（元）' : mode === 'interest' ? '借款本金（元）' : '贷款金额（元）'}
            </div>
            <InputNumber
              min={0}
              value={amount}
              onChange={(value) => setAmount(value ?? 0)}
              formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
              parser={(value) => Number((value ?? '').replace(/,/g, ''))}
              style={{ width: '100%' }}
            />
          </Col>
          <Col xs={24} sm={12} md={6}>
            <div style={{ fontSize: 13, marginBottom: 6 }}>
              {mode === 'interest' ? '借款年限' : '期限（年）'}
            </div>
            <InputNumber
              min={1}
              max={50}
              value={years}
              onChange={(value) => setYears(value ?? 1)}
              style={{ width: '100%' }}
            />
          </Col>
          <Col xs={24} sm={12} md={6}>
            <div style={{ fontSize: 13, marginBottom: 6 }}>
              年利率（%）{mode === 'rent' && ' · 租金模式可忽略'}
            </div>
            <InputNumber
              min={0}
              max={100}
              step={0.01}
              value={rate}
              onChange={(value) => setRate(value ?? 0)}
              style={{ width: '100%' }}
            />
          </Col>
          {isLoan && (
            <Col xs={24} sm={12} md={6}>
              <div style={{ fontSize: 13, marginBottom: 6 }}>还款方式</div>
              <Radio.Group
                value={method}
                onChange={(event) => setMethod(event.target.value)}
              >
                <Radio.Button value="equal">等额本息</Radio.Button>
                <Radio.Button value="principal">等额本金</Radio.Button>
              </Radio.Group>
            </Col>
          )}
        </Row>
      </Card>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        {mode === 'rent' ? (
          <>
            <Col xs={24} sm={12}>
              <Card size="small">
                <Statistic title="月租金" value={rentMonthly} precision={2} prefix="¥" />
              </Card>
            </Col>
            <Col xs={24} sm={12}>
              <Card size="small">
                <Statistic title="年租金" value={amount} precision={2} prefix="¥" />
              </Card>
            </Col>
          </>
        ) : mode === 'interest' ? (
          <>
            <Col xs={24} sm={12}>
              <Card size="small">
                <Statistic title="利息总额" value={simpleInterest} precision={2} prefix="¥" />
              </Card>
            </Col>
            <Col xs={24} sm={12}>
              <Card size="small">
                <Statistic
                  title="本息合计"
                  value={amount + simpleInterest}
                  precision={2}
                  prefix="¥"
                />
              </Card>
            </Col>
          </>
        ) : (
          <>
            <Col xs={24} sm={12} lg={6}>
              <Card size="small">
                <Statistic
                  title={method === 'equal' ? '每月月供' : '首月月供'}
                  value={result.firstPayment}
                  precision={2}
                  prefix="¥"
                />
              </Card>
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <Card size="small">
                <Statistic title="支付利息" value={result.totalInterest} precision={2} prefix="¥" />
              </Card>
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <Card size="small">
                <Statistic title="本息合计" value={result.totalPayment} precision={2} prefix="¥" />
              </Card>
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <Card size="small">
                <Statistic title="还款月数" value={result.months} suffix="月" />
              </Card>
            </Col>
          </>
        )}
      </Row>

      {isLoan && (
        <Card size="small" title="还款明细" style={{ marginTop: 16 }}>
          <Table
            columns={columns}
            dataSource={result.rows.slice(0, 24)}
            pagination={{ pageSize: 12, showSizeChanger: false }}
            size="small"
            scroll={{ y: 360 }}
          />
          <div style={{ marginTop: 8, fontSize: 12, opacity: 0.6 }}>
            表格展示前 24 期，统计结果基于全部 {result.months} 期计算。
          </div>
        </Card>
      )}
    </div>
  )
}
