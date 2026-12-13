import { useMemo, useState } from 'react'
import dayjs from 'dayjs'
import 'dayjs/locale/zh-cn'
import {
  Alert,
  Button,
  Card,
  Col,
  DatePicker,
  InputNumber,
  Radio,
  Row,
  Select,
  Space,
  Statistic,
  Table,
  Tabs,
  Tag,
  Typography,
} from 'antd'
import { CopyOutlined } from '@ant-design/icons'
import type { ToolConfig } from '@/tools/registry'
import { calcRentPlan, type RentCycle } from '@/tools/rentCalculator'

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

const cycleOptions: { label: string; value: RentCycle }[] = [
  { label: '每月付', value: 1 },
  { label: '每季度付', value: 3 },
  { label: '每半年付', value: 6 },
  { label: '每年付', value: 12 },
]

export default function LoanTool({ tool }: { tool: ToolConfig }) {
  const [mode, setMode] = useState<Mode>('rent')

  // 贷款 / 借款
  const [amount, setAmount] = useState(1000000)
  const [years, setYears] = useState(30)
  const [rate, setRate] = useState(3.5)
  const [method, setMethod] = useState<'equal' | 'principal'>('equal')

  // 租房
  const [rentMonthly, setRentMonthly] = useState(1400)
  const [rentMisc, setRentMisc] = useState(0)
  //付款周期
  const [rentCycle, setRentCycle] = useState<RentCycle>(3)
  const [rentStart, setRentStart] = useState('2026-01-01')
  const [rentEnd, setRentEnd] = useState('2026-12-31')
  //押金
  const [depositMonths, setDepositMonths] = useState(1)
  //分摊人数
  const [people, setPeople] = useState(1)

  const isLoan = mode === 'commercial' || mode === 'fund'
  const result = useMemo(() => calcLoan(amount, years, rate, method), [amount, years, rate, method])
  const simpleInterest = useMemo(() => (amount * rate * years) / 100, [amount, years, rate])

  const rentPlan = useMemo(
    () =>
      calcRentPlan({
        monthlyRent: rentMonthly,
        monthlyMisc: rentMisc,
        cycleMonths: rentCycle,
        startDate: rentStart,
        endDate: rentEnd,
        depositMonths,
        people,
      }),
    [rentMonthly, rentMisc, rentCycle, rentStart, rentEnd, depositMonths, people],
  )

  const loanColumns = [
    { title: '期数', dataIndex: 'period', key: 'period', width: 80 },
    { title: '月供', dataIndex: 'payment', key: 'payment' },
    { title: '本金', dataIndex: 'principal', key: 'principal' },
    { title: '利息', dataIndex: 'interest', key: 'interest' },
    { title: '剩余本金', dataIndex: 'remaining', key: 'remaining' },
  ]

  const rentColumns = [
    { title: '期', dataIndex: 'period', key: 'period', width: 56 },
    { title: '付款日', dataIndex: 'payDate', key: 'payDate', width: 110 },
    {
      title: '覆盖区间',
      key: 'cover',
      width: 190,
      render: (_: unknown, row: (typeof rentPlan.rows)[number]) => (
        <Space size={4}>
          <span>{row.coverStart}</span>
          <span style={{ opacity: 0.5 }}>~</span>
          <span>{row.coverEnd}</span>
          {row.isPartial && <Tag color="orange">不足整期</Tag>}
        </Space>
      ),
    },
    {
      title: '租金',
      dataIndex: 'rent',
      key: 'rent',
      render: (v: number) => `¥${v.toFixed(2)}`,
    },
    {
      title: '杂费',
      dataIndex: 'misc',
      key: 'misc',
      render: (v: number) => `¥${v.toFixed(2)}`,
    },
    {
      title: '押金',
      dataIndex: 'deposit',
      key: 'deposit',
      render: (v: number) => (v ? `¥${v.toFixed(2)}` : '-'),
    },
    {
      title: '合计',
      dataIndex: 'total',
      key: 'total',
      render: (v: number) => <b>¥{v.toFixed(2)}</b>,
    },
    {
      title: `人均 / ${people}人`,
      dataIndex: 'perPerson',
      key: 'perPerson',
      render: (v: number) => `¥${v.toFixed(2)}`,
    },
    {
      title: '累计',
      dataIndex: 'cumulative',
      key: 'cumulative',
      render: (v: number) => `¥${v.toFixed(2)}`,
    },
  ]

  const copyPlan = () => {
    const header = ['期数', '付款日', '覆盖开始', '覆盖结束', '租金', '杂费', '押金', '合计', '人均', '累计']
    const lines = rentPlan.rows.map((r) =>
      [
        r.period,
        r.payDate,
        r.coverStart,
        r.coverEnd,
        r.rent.toFixed(2),
        r.misc.toFixed(2),
        r.deposit.toFixed(2),
        r.total.toFixed(2),
        r.perPerson.toFixed(2),
        r.cumulative.toFixed(2),
      ].join('\t'),
    )
    void navigator.clipboard?.writeText([header.join('\t'), ...lines].join('\n'))
  }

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

      {mode === 'rent' ? (
        <>
          <Card size="small" title="租赁参数">
            <Row gutter={[16, 16]}>
              <Col xs={24} sm={12} md={6}>
                <div style={{ fontSize: 13, marginBottom: 6 }}>月租金（元）</div>
                <InputNumber
                  min={0}
                  value={rentMonthly}
                  onChange={(v) => setRentMonthly(v ?? 0)}
                  formatter={(v) => `${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                  parser={(v) => Number((v ?? '').replace(/,/g, ''))}
                  style={{ width: '100%' }}
                />
              </Col>
              <Col xs={24} sm={12} md={6}>
                <div style={{ fontSize: 13, marginBottom: 6 }}>每月杂费（元）</div>
                <InputNumber
                  min={0}
                  value={rentMisc}
                  onChange={(v) => setRentMisc(v ?? 0)}
                  style={{ width: '100%' }}
                />
              </Col>
              <Col xs={24} sm={12} md={6}>
                <div style={{ fontSize: 13, marginBottom: 6 }}>
                  付款周期（单位：{rentCycle}月 ）
                </div>
                <Select
                  value={rentCycle}
                  onChange={(v) => setRentCycle(v)}
                  options={cycleOptions}
                  style={{ width: '100%' }}
                />
              </Col>
              <Col xs={24} sm={12} md={6}>
                <div style={{ fontSize: 13, marginBottom: 6 }}>押金（月数）</div>
                <InputNumber
                  min={0}
                  max={24}
                  value={depositMonths}
                  onChange={(v) => setDepositMonths(v ?? 0)}
                  addonAfter="月"
                  style={{ width: '100%' }}
                />
              </Col>
              <Col xs={24} sm={12} md={6}>
                <div style={{ fontSize: 13, marginBottom: 6 }}>起租日期</div>
                <DatePicker
                  value={dayjs(rentStart)}
                  onChange={(d) => setRentStart(d ? d.format('YYYY-MM-DD') : '')}
                  style={{ width: '100%' }}
                  allowClear={false}
                />
              </Col>
              <Col xs={24} sm={12} md={6}>
                <div style={{ fontSize: 13, marginBottom: 6 }}>退租日期</div>
                <DatePicker
                  value={dayjs(rentEnd)}
                  onChange={(d) => setRentEnd(d ? d.format('YYYY-MM-DD') : '')}
                  style={{ width: '100%' }}
                  allowClear={false}
                />
              </Col>
              <Col xs={24} sm={12} md={6}>
                <div style={{ fontSize: 13, marginBottom: 6 }}>分摊人数</div>
                <InputNumber
                  min={1}
                  max={100}
                  value={people}
                  onChange={(v) => setPeople(v ?? 1)}
                  addonAfter="人"
                  style={{ width: '100%' }}
                />
              </Col>
              <Col xs={24} sm={12} md={6}>
                <div style={{ fontSize: 13, marginBottom: 6 }}>常用付款方式</div>
                <Radio.Group
                  value={`${depositMonths}-${rentCycle}`}
                  onChange={(e) => {
                    const [d, c] = (e.target.value as string).split('-').map(Number)
                    setDepositMonths(d)
                    setRentCycle(c as RentCycle)
                  }}
                  style={{ flexWrap: 'wrap' }}
                >
                  <Radio.Button value="1-1">押一付一</Radio.Button>
                  <Radio.Button value="1-3">押一付三</Radio.Button>
                  <Radio.Button value="2-3">押二付三</Radio.Button>
                </Radio.Group>
              </Col>
            </Row>
          </Card>

          {!rentPlan.valid && (
            <Alert
              type="warning"
              showIcon
              message={rentPlan.reason}
              style={{ marginTop: 16 }}
            />
          )}

          {rentPlan.valid && (
            <>
              <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
                <Col xs={24} sm={12} lg={6}>
                  <Card size="small">
                    <Statistic title="付款期数" value={rentPlan.cycleCount} suffix="期" />
                  </Card>
                </Col>
                <Col xs={24} sm={12} lg={6}>
                  <Card size="small">
                    <Statistic title="租期天数" value={rentPlan.totalDays} suffix="天" />
                  </Card>
                </Col>
                <Col xs={24} sm={12} lg={6}>
                  <Card size="small">
                    <Statistic
                      title={`每期合计 / ${people}人`}
                      value={rentPlan.firstPaymentPerPerson}
                      precision={2}
                      prefix="¥"
                    />
                  </Card>
                </Col>
                <Col xs={24} sm={12} lg={6}>
                  <Card size="small">
                    <Statistic
                      title="押金（可退）"
                      value={rentPlan.totalDeposit}
                      precision={2}
                      prefix="¥"
                    />
                  </Card>
                </Col>
                <Col xs={24} sm={12} lg={6}>
                  <Card size="small">
                    <Statistic
                      title="实际居住成本"
                      value={rentPlan.totalCost}
                      precision={2}
                      prefix="¥"
                      suffix="（不含押金）"
                    />
                  </Card>
                </Col>
                <Col xs={24} sm={12} lg={6}>
                  <Card size="small">
                    <Statistic
                      title={`人均成本 / ${people}人`}
                      value={rentPlan.perPersonCost}
                      precision={2}
                      prefix="¥"
                    />
                  </Card>
                </Col>
                <Col xs={24} sm={12} lg={6}>
                  <Card size="small">
                    <Statistic
                      title="首期实付（含押金）"
                      value={rentPlan.firstPayment}
                      precision={2}
                      prefix="¥"
                    />
                  </Card>
                </Col>
                <Col xs={24} sm={12} lg={6}>
                  <Card size="small">
                    <Statistic
                      title="含押金应付总额"
                      value={rentPlan.totalWithDeposit}
                      precision={2}
                      prefix="¥"
                    />
                  </Card>
                </Col>
              </Row>

              <Alert
                type="info"
                showIcon
                style={{ marginTop: 16 }}
                message="计算说明"
                description={
                  <span style={{ fontSize: 12 }}>
                    按付款周期逐期预付，每期在覆盖期开始日付款；末期不足整期按实际天数折算。
                    押金仅在首期收取、退租可退，因此不计入「实际居住成本」；所有金额按分摊人数平均。
                    「人均」列为该时间点总额 ÷ 分摊人数。
                  </span>
                }
              />

              <Card
                size="small"
                title={`各期交费明细（共 ${rentPlan.cycleCount} 期）`}
                extra={
                  <Button size="small" icon={<CopyOutlined />} onClick={copyPlan}>
                    复制明细
                  </Button>
                }
                style={{ marginTop: 16 }}
              >
                <Table
                  columns={rentColumns}
                  dataSource={rentPlan.rows}
                  pagination={{ pageSize: 12, showSizeChanger: false }}
                  size="small"
                  scroll={{ x: 1100, y: 420 }}
                />
              </Card>
            </>
          )}
        </>
      ) : (
        <>
          <Card size="small">
            <Row gutter={[16, 16]}>
              <Col xs={24} sm={12} md={6}>
                <div style={{ fontSize: 13, marginBottom: 6 }}>
                  {mode === 'interest' ? '借款本金（元）' : '贷款金额（元）'}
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
                <div style={{ fontSize: 13, marginBottom: 6 }}>年利率（%）</div>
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
            {mode === 'interest' ? (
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
                columns={loanColumns}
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
        </>
      )}
    </div>
  )
}
