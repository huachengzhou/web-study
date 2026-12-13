import type { CalcResult, CalcStat, CalcTable } from './types'

type Values = Record<string, number | string>

const num = (v: unknown, fallback = 0) => {
  const n = Number(v)
  return Number.isFinite(n) ? n : fallback
}
const fmt = (v: number, digits = 2) =>
  v.toLocaleString('zh-CN', { minimumFractionDigits: digits, maximumFractionDigits: digits })
const money = (v: number) => `¥${fmt(v)}`
const stat = (label: string, value: string, tone?: CalcStat['tone']): CalcStat => ({ label, value, tone })
const table = (title: string, columns: string[], rows: (string | number)[][]): CalcTable => ({
  title,
  columns,
  rows,
})

export const computeFns: Record<string, (v: Values) => CalcResult> = {}

/* ===================== 财务计算 ===================== */

// 存款利息：单利 / 复利
computeFns.depositInterest = (v) => {
  const p = num(v.principal)
  const rate = num(v.rate) / 100
  const years = num(v.years)
  const mode = String(v.mode ?? 'single')
  const rows: (string | number)[][] = []
  let interest = 0
  let total = 0
  if (mode === 'compound') {
    total = p * (1 + rate) ** years
    interest = total - p
    for (let year = 1; year <= years; year += 1) {
      const yearTotal = p * (1 + rate) ** year
      rows.push([year, fmt(p), fmt(yearTotal - p), fmt(yearTotal)])
    }
  } else {
    interest = p * rate * years
    total = p + interest
    for (let year = 1; year <= years; year += 1) {
      const yearInterest = p * rate * year
      rows.push([year, fmt(p), fmt(yearInterest), fmt(p + yearInterest)])
    }
  }
  return {
    stats: [
      stat('利息总额', money(interest), 'primary'),
      stat('到期本息', money(total), 'success'),
      stat('实际年化', `${fmt(total > 0 ? ((total / p) ** (1 / Math.max(1, years)) - 1) * 100 : 0)}%`),
    ],
    table: table('逐年明细', ['年份', '本金', '累计利息', '本息合计'], rows),
    lines: [
      mode === 'compound' ? '复利：利息 = 本金 × (1 + 年利率)^年数 - 本金，利息逐年计入本金。' : '单利：利息 = 本金 × 年利率 × 年数，每年利息不重复计息。',
    ],
  }
}

// 复利计算：期初 + 每期定投
computeFns.compound = (v) => {
  const initial = num(v.initial)
  const monthly = num(v.monthly)
  const rate = num(v.rate) / 100 / 12
  const years = num(v.years)
  const months = Math.round(years * 12)
  const rows: (string | number)[][] = []
  let balance = initial
  let contributed = initial
  for (let m = 1; m <= months; m += 1) {
    balance = balance * (1 + rate) + monthly
    contributed += monthly
    if (m % 12 === 0 || m === months) {
      rows.push([m, fmt(contributed), fmt(balance - contributed), fmt(balance)])
    }
  }
  const profit = balance - contributed
  return {
    stats: [
      stat('投入本金', money(contributed)),
      stat('累计收益', money(profit), profit >= 0 ? 'success' : 'warning'),
      stat('期末总资产', money(balance), 'primary'),
    ],
    table: table('按年明细', ['月数', '累计投入', '累计收益', '期末资产'], rows),
    lines: ['每月月末投入，按月复利；收益 = 期末资产 - 累计投入。'],
  }
}

// ROI 投资回报率
computeFns.roi = (v) => {
  const cost = num(v.cost)
  const value = num(v.value)
  const profit = value - cost
  const roi = cost ? (profit / cost) * 100 : 0
  const days = num(v.days)
  const annualized = days > 0 && cost > 0 ? ((value / cost) ** (365 / days) - 1) * 100 : null
  return {
    stats: [
      stat('盈亏金额', `${profit >= 0 ? '+' : ''}${money(profit)}`, profit >= 0 ? 'success' : 'warning'),
      stat('投资回报率 ROI', `${fmt(roi)}%`, 'primary'),
      stat('结论', profit > 0 ? '盈利' : profit < 0 ? '亏损' : '持平', profit > 0 ? 'success' : profit < 0 ? 'warning' : 'default'),
      ...(annualized !== null ? [stat('年化收益率', `${fmt(annualized)}%`)] : []),
    ],
    table: table('计算依据', ['项目', '金额 / 数值'], [
      ['总投入成本', money(cost)],
      ['当前价值 / 回收', money(value)],
      ['持有天数', String(days)],
    ]),
    lines: ['ROI = (回收 - 成本) ÷ 成本 × 100%。', annualized !== null ? '年化 = (1 + ROI)^(365 ÷ 持有天数) - 1。' : '填写持有天数可计算年化收益率。'],
  }
}

// 贷款计算：等额本息 / 等额本金（含 CSV 明细）
computeFns.loan = (v) => {
  const principalWan = num(v.amount)
  const principal = principalWan * 10000
  const years = num(v.years)
  const rate = num(v.rate) / 100 / 12
  const months = Math.round(years * 12)
  const method = String(v.method ?? 'equal')
  const rows: (string | number)[][] = []
  let totalInterest = 0
  let first = 0
  let remaining = principal
  const equalPayment = rate === 0
    ? principal / months
    : (principal * rate * (1 + rate) ** months) / ((1 + rate) ** months - 1)
  const fixedPrincipal = principal / months
  for (let m = 1; m <= months; m += 1) {
    const interest = remaining * rate
    const principalPart = method === 'equal' ? equalPayment - interest : fixedPrincipal
    const payment = method === 'equal' ? equalPayment : fixedPrincipal + interest
    remaining = Math.max(0, remaining - principalPart)
    totalInterest += interest
    if (m === 1) first = payment
    rows.push([m, fmt(payment), fmt(principalPart), fmt(interest), fmt(remaining)])
  }
  return {
    stats: [
      stat('每月月供', money(first), 'primary'),
      stat('支付利息', money(totalInterest)),
      stat('还款总额', money(principal + totalInterest), 'success'),
      stat('还款月数', `${months} 月`),
    ],
    table: table('还款明细', ['期数', '月供', '本金', '利息', '剩余本金'], rows),
    lines: [method === 'equal' ? '等额本息：每月还款额固定，前期利息占比高。' : '等额本金：每月本金固定，月供逐月递减。'],
  }
}

// 合同款项：价格分离 + 分期付款计划 + 逾期违约金
computeFns.contract = (v) => {
  const gross = num(v.gross)
  const taxRate = num(v.taxRate) / 100
  const type = String(v.type ?? 'withTax')
  const downPct = num(v.downPct) / 100
  const periods = Math.max(1, Math.round(num(v.periods, 4)))
  const overdue = num(v.overdue)
  const days = num(v.days)
  const dailyRate = num(v.dailyRate) / 10000
  const net = type === 'withTax' ? gross / (1 + taxRate) : gross
  const tax = gross - net
  const fine = overdue * dailyRate * days
  const installments: (string | number)[][] = []
  const down = gross * downPct
  installments.push(['首付款', '签约时', fmt(down)])
  const rest = gross - down
  for (let i = 1; i <= periods; i += 1) {
    installments.push([`第 ${i} 期`, `第 ${i} 期约定日`, fmt(rest / periods)])
  }
  return {
    stats: [
      stat('不含税金额', money(net)),
      stat(`税额（${fmt(taxRate * 100, 0)}%）`, money(tax), 'primary'),
      stat('价税合计', money(gross), 'success'),
      stat('逾期违约金', money(fine), 'warning'),
    ],
    table: table('分期付款计划', ['款额', '节点', '金额'], installments),
    lines: [
      type === 'withTax' ? '不含税金额 = 含税金额 ÷ (1 + 税率)；税额 = 含税金额 - 不含税金额。' : '含税金额 = 不含税金额 × (1 + 税率)。',
      `逾期违约金 = ${fmt(overdue)} × ${fmt(dailyRate * 10000, 2)}‱ × ${fmt(days)} 天 = ${money(fine)}；折合年化约 ${fmt(dailyRate * 365 * 100)}%。`,
    ],
  }
}

// 税率与税金：增值税价税分离 / 附加税费估算
computeFns.tax = (v) => {
  const amount = num(v.amount)
  const rate = num(v.rate) / 100
  const type = String(v.type ?? 'withTax')
  const withSurcharge = String(v.surcharge ?? 'true') === 'true'
  const net = type === 'withTax' ? amount / (1 + rate) : amount
  const vat = net * rate
  const gross = type === 'withTax' ? amount : amount * (1 + rate)
  const surcharge = withSurcharge ? vat * 0.12 : 0
  return {
    stats: [
      stat('不含税金额', money(net)),
      stat(`增值税（${fmt(rate * 100, 0)}%）`, money(vat), 'primary'),
      stat('价税合计', money(gross), 'success'),
      stat('附加税费估算', money(surcharge)),
    ],
    lines: [
      '不含税金额 = 含税金额 ÷ (1 + 税率)；增值税 = 不含税金额 × 税率。',
      '附加税费按增值税的 12% 估算（城建税 7% + 教育费附加 3% + 地方教育附加 2%），仅供参考，以当地政策为准。',
    ],
  }
}

// 个人所得税：累计预扣法
computeFns.incomeTax = (v) => {
  const salary = num(v.salary)
  const insurance = num(v.insurance)
  const special = num(v.special)
  const months = Math.max(1, Math.min(12, Math.round(num(v.months, 12))))
  const brackets: [number, number, number, number][] = [
    [36000, 0.03, 0, 0],
    [144000, 0.1, 2520, 36000],
    [300000, 0.2, 16920, 144000],
    [420000, 0.25, 31920, 300000],
    [660000, 0.3, 52920, 420000],
    [960000, 0.35, 85920, 660000],
    [Infinity, 0.45, 181920, 960000],
  ]
  const taxOf = (taxable: number) => {
    if (taxable <= 0) return 0
    for (const [cap, rate, quick] of brackets) {
      if (taxable <= cap) return taxable * rate - quick
    }
    return 0
  }
  const monthlyDeduction = 5000 + insurance + special
  const rows: (string | number)[][] = []
  let cumulativeTax = 0
  let totalTax = 0
  let netTotal = 0
  for (let m = 1; m <= months; m += 1) {
    const taxable = Math.max(0, salary * m - monthlyDeduction * m)
    const cumulative = Math.max(0, taxOf(taxable))
    const current = Math.max(0, cumulative - cumulativeTax)
    cumulativeTax = cumulative
    totalTax += current
    netTotal += salary - insurance - current
    rows.push([`${m} 月`, fmt(current), fmt(cumulative), money(salary - insurance - current)])
  }
  return {
    stats: [
      stat('每月应预扣', money(num(rows[0]?.[1] as string)), 'primary'),
      stat('全年累计个税', money(totalTax)),
      stat('每月到手', money(salary - insurance - num(rows[0]?.[1] as string)), 'success'),
      stat('月均到手', money(netTotal / months)),
    ],
    table: table('逐月预扣明细', ['月份', '当月预扣个税', '累计个税', '当月到手'], rows),
    lines: ['按累计预扣法：累计应纳税所得额 = 累计收入 - 累计免征额(5000/月) - 累计专项扣除 - 累计专项附加扣除。'],
    formula: '累计个税 = 累计应纳税所得额 × 预扣率 - 速算扣除数；当月预扣 = 本月累计个税 - 上月累计个税。',
  }
}

// 劳务报酬个税：每次预扣 + 年度汇算
computeFns.laborTax = (v) => {
  const income = num(v.income)
  const annual = num(v.annual)
  const deduction = income <= 4000 ? 800 : income * 0.2
  const taxable = Math.max(0, income - deduction)
  const rate = taxable <= 20000 ? 0.2 : taxable <= 50000 ? 0.3 : 0.4
  const quick = taxable <= 20000 ? 0 : taxable <= 50000 ? 2000 : 7000
  const tax = Math.max(0, taxable * rate - quick)
  const net = income - tax
  const annualTaxable = Math.max(0, annual * 0.8 - 60000)
  const brackets: [number, number, number][] = [
    [36000, 0.03, 0], [144000, 0.1, 2520], [300000, 0.2, 16920],
    [420000, 0.25, 31920], [660000, 0.3, 52920], [960000, 0.35, 85920], [Infinity, 0.45, 181920],
  ]
  let annualTax = 0
  for (const [cap, r, q] of brackets) {
    if (annualTaxable <= cap) { annualTax = Math.max(0, annualTaxable * r - q); break }
  }
  return {
    stats: [
      stat('减除费用后所得', money(taxable)),
      stat('预扣率', `${fmt(rate * 100, 0)}%`),
      stat('应预扣个税', money(tax), 'primary'),
      stat('税后到手', money(net), 'success'),
      ...(annual > 0 ? [stat('年度汇算估算税额', money(annualTax))] : []),
    ],
    table: table('预扣率级距', ['级数', '每次应纳税所得额', '预扣率', '速算扣除数'], [
      [1, '不超过 20,000 元', '20%', '0'],
      [2, '20,000 ~ 50,000 元', '30%', '2,000'],
      [3, '超过 50,000 元', '40%', '7,000'],
    ]),
    lines: [
      '收入不超过 4,000 元减除 800 元，超过 4,000 元减除 20%；余额为应纳税所得额。',
      '年度劳务报酬并入综合所得汇算清缴（按 3%~45% 超额累进），多退少补。',
    ],
  }
}

// 货币汇率换算（使用内置示例汇率，静态站点不请求实时接口）
const currencyRates: Record<string, number> = {
  CNY: 1, USD: 0.1405, EUR: 0.1301, JPY: 21.05, GBP: 0.1101, HKD: 1.096, KRW: 189.6,
}
const currencyNames: Record<string, string> = {
  CNY: '人民币 ¥', USD: '美元 $', EUR: '欧元 €', JPY: '日元 ¥', GBP: '英镑 £', HKD: '港币 HK$', KRW: '韩元 ₩',
}
computeFns.currency = (v) => {
  const amount = num(v.amount)
  const from = String(v.from ?? 'CNY')
  const to = String(v.to ?? 'USD')
  const cny = amount / (currencyRates[from] ?? 1)
  const result = cny * (currencyRates[to] ?? 1)
  const rows = Object.keys(currencyRates)
    .filter((code) => code !== from)
    .map((code) => [code, currencyNames[code], fmt(cny * currencyRates[code], code === 'JPY' || code === 'KRW' ? 2 : 2)])
  return {
    stats: [
      stat('换算结果', `${fmt(result)} ${to}`, 'primary'),
      stat('参考汇率', `1 ${from} ≈ ${fmt((currencyRates[to] ?? 1) / (currencyRates[from] ?? 1), 4)} ${to}`),
    ],
    table: table(`${fmt(amount)} ${from} 兑换一览`, ['币种', '名称', '可兑换'], rows),
    lines: ['汇率为内置示例值，仅用于演示换算逻辑；静态站点不请求实时汇率接口。'],
  }
}

/* ===================== 数学计算 ===================== */

const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b))
const lcm = (a: number, b: number): number => Math.abs(a * b) / gcd(a, b)
const factorialBig = (n: number): bigint => {
  let result = 1n
  for (let i = 2; i <= n; i += 1) result *= BigInt(i)
  return result
}
const permutation = (n: number, m: number): bigint => {
  let result = 1n
  for (let i = n - m + 1; i <= n; i += 1) result *= BigInt(Math.max(1, i))
  return result
}
const combination = (n: number, m: number): bigint => {
  if (m > n || m < 0) return 0n
  return factorialBig(n) / (factorialBig(m) * factorialBig(n - m))
}

// 一元二次方程 ax²+bx+c=0
computeFns.quadratic = (v) => {
  const a = num(v.a, 1)
  const b = num(v.b)
  const c = num(v.c)
  if (a === 0) {
    return { error: 'a 不能为 0（否则不是二次方程）。一次方程 bx + c = 0 的解为 x = ' + fmt(-c / (b || 1)) }
  }
  const delta = b * b - 4 * a * c
  const lines: string[] = [`判别式 Δ = b² - 4ac = ${fmt(delta, 0)}。`]
  const rows: (string | number)[][] = []
  let x1 = ''
  let x2 = ''
  if (delta > 0) {
    x1 = fmt((-b + Math.sqrt(delta)) / (2 * a), 4)
    x2 = fmt((-b - Math.sqrt(delta)) / (2 * a), 4)
    lines.push('Δ > 0：两个不相等的实数根。')
    rows.push(['x₁（取 +）', x1], ['x₂（取 -）', x2])
  } else if (delta === 0) {
    x1 = x2 = fmt(-b / (2 * a), 4)
    lines.push('Δ = 0：两个相等的实数根（重根）。')
    rows.push(['x₁ = x₂', x1])
  } else {
    const real = fmt(-b / (2 * a), 4)
    const imag = fmt(Math.sqrt(-delta) / (2 * Math.abs(a)), 4)
    x1 = `${real} + ${imag}i`
    x2 = `${real} - ${imag}i`
    lines.push('Δ < 0：无实数根，有一对共轭复数根。')
    rows.push(['x₁', x1], ['x₂', x2])
  }
  rows.push(['两根之和 x₁+x₂', fmt(-b / a, 4)], ['两根之积 x₁·x₂', fmt(c / a, 4)])
  return {
    stats: [
      stat('判别式 Δ', fmt(delta, 0), delta > 0 ? 'success' : delta < 0 ? 'warning' : 'default'),
      stat('x₁', x1, 'primary'),
      stat('x₂', x2, 'primary'),
    ],
    table: table('求解结果', ['项目', '值'], rows),
    lines,
    formula: '求根公式：x = (-b ± √(b²-4ac)) ÷ 2a；韦达定理：x₁+x₂ = -b/a，x₁·x₂ = c/a。',
  }
}

// 对数计算
computeFns.logarithm = (v) => {
  const x = num(v.x, 100)
  if (x <= 0) return { error: '真数必须大于 0。' }
  const base = num(v.base, 10)
  const logBase = base > 0 && base !== 1 ? Math.log(x) / Math.log(base) : NaN
  return {
    stats: [
      stat(`log${fmt(base, 0)}(${fmt(x, 0)})`, Number.isFinite(logBase) ? fmt(logBase, 4) : '-', 'primary'),
      stat(`ln(${fmt(x, 0)})`, fmt(Math.log(x), 4)),
      stat(`lg(${fmt(x, 0)})`, fmt(Math.log10(x), 4)),
      stat(`log₂(${fmt(x, 0)})`, fmt(Math.log2(x), 4)),
    ],
    table: table('常用对数值', ['表达式', '值'], [
      ['ln(1)', '0'], ['ln(e)', '1'], ['ln(2)', fmt(Math.log(2), 4)], ['ln(10)', fmt(Math.log(10), 4)],
      ['lg(10)', '1'], ['lg(e)', fmt(Math.log10(Math.E), 4)], ['log₂(8)', '3'],
    ]),
    lines: ['ln 为自然对数（底数 e≈2.71828），lg 为常用对数（底数 10）。', '换底公式：logₐ(b) = ln(b) ÷ ln(a)。'],
  }
}

// 概率计算：至少一次 / 独立事件同时发生 / 经典概率
computeFns.probability = (v) => {
  const p = num(v.p, 50) / 100
  const n = Math.max(0, Math.round(num(v.n, 3)))
  const mode = String(v.mode ?? 'atLeast')
  const rows: (string | number)[][] = []
  let result = 0
  let label = ''
  let line = ''
  if (mode === 'atLeast') {
    result = 1 - (1 - p) ** n
    label = '至少发生一次的概率'
    line = `P = 1 - (1 - p)^n = 1 - (1 - ${fmt(p * 100, 0)}%)^${n}。`
    rows.push(['单次概率', `${fmt(p * 100, 2)}%`], ['试验次数', n], ['至少一次', `${fmt(result * 100, 2)}%`], ['一次都不发生', `${fmt((1 - p) ** n * 100, 2)}%`])
  } else if (mode === 'all') {
    result = p ** n
    label = '全部发生的概率'
    line = `P = p^n = (${fmt(p * 100, 0)}%)^${n}。`
    rows.push(['单次概率', `${fmt(p * 100, 2)}%`], ['连续次数', n], ['全部发生', `${fmt(result * 100, 2)}%`])
  } else {
    const total = Math.max(1, num(v.total, 52))
    const target = Math.max(0, num(v.target, 4))
    const draw = Math.max(1, num(v.draw, 1))
    result = Number(combination(target, Math.min(draw, target)) * combination(total - target, Math.max(0, draw - target))) / Number(combination(total, draw))
    label = '抽中目标概率'
    line = '超几何分布：P = C(目标数, 抽取数) × C(总数-目标数, 抽取数-目标数) ÷ C(总数, 抽取数)。'
    rows.push(['总数', total], ['目标数', target], ['抽取数', draw], ['概率', `${fmt(result * 100, 2)}%`])
  }
  return {
    stats: [stat(label, `${fmt(result * 100, 2)}%`, 'primary')],
    table: table('计算依据', ['项目', '值'], rows),
    lines: [line],
    formula: '独立事件同时发生概率相乘；至少一次 = 1 - 全部不发生。',
  }
}

// 排列组合：A(n,m) / C(n,m) / n!
computeFns.permutation = (v) => {
  const n = Math.max(0, Math.min(170, Math.round(num(v.n, 10))))
  const m = Math.max(0, Math.min(n, Math.round(num(v.m, 3))))
  const a = permutation(n, m)
  const c = combination(n, m)
  const rows = [
    ['排列 A(n,m)', a.toString()],
    ['组合 C(n,m)', c.toString()],
    ['阶乘 n!', factorialBig(n).toString()],
    ['组合占比', m <= n && n > 0 ? `${fmt(Number(c) / Number(a) * 100, 2)}%（C÷A，即 1÷m!）` : '-'],
  ]
  return {
    stats: [
      stat(`A(${n},${m})`, a.toString(), 'primary'),
      stat(`C(${n},${m})`, c.toString(), 'success'),
      stat(`${n}!`, factorialBig(n).toString().length > 18 ? `${factorialBig(n).toString().slice(0, 8)}…（${factorialBig(n).toString().length} 位）` : factorialBig(n).toString()),
    ],
    table: table('计算结果', ['项目', '值'], rows),
    lines: ['排列 A(n,m) 考虑顺序，组合 C(n,m) 不考虑顺序。', '关系：A(n,m) = C(n,m) × m!。'],
    formula: 'A(n,m) = n! ÷ (n-m)!；C(n,m) = n! ÷ (m! × (n-m)!)。',
  }
}

// 阶乘 n!
computeFns.factorial = (v) => {
  const n = Math.max(0, Math.min(170, Math.round(num(v.n, 23))))
  const value = factorialBig(n).toString()
  const zeros = value.replace(/0+$/, '').length
  const trailing = value.length - zeros
  const sci = n > 20 ? `${fmt(Number(value.slice(0, 3)) / 100, 3)}e+${value.length - 1}` : value
  return {
    stats: [
      stat(`${n}!`, value.length > 22 ? sci : value, 'primary'),
      stat('位数', `${value.length} 位`),
      stat('末尾零个数', `${trailing} 个`),
      stat('科学计数', sci),
    ],
    lines: [`阶乘 n! = 1 × 2 × 3 × … × n，规定 0! = 1。`, `计算过程：n! = ${Array.from({ length: Math.min(n, 12) }, (_, i) => i + 1).join('×')}${n > 12 ? '×…×' + n : ''}。`],
  }
}

// 质因数分解
computeFns.factorization = (v) => {
  let n = Math.max(2, Math.floor(num(v.n, 360)))
  const original = n
  const factors: number[] = []
  const steps: string[] = []
  for (let p = 2; p * p <= n; p += 1) {
    while (n % p === 0) {
      factors.push(p)
      steps.push(`${n} ÷ ${p} = ${n / p}`)
      n /= p
    }
  }
  if (n > 1) factors.push(n)
  const grouped = factors.reduce<Record<string, number>>((acc, f) => {
    acc[f] = (acc[f] ?? 0) + 1
    return acc
  }, {})
  const expression = Object.entries(grouped)
    .map(([base, exp]) => (exp === 1 ? base : `${base}^${exp}`))
    .join(' × ')
  const divisors: number[] = []
  for (let i = 1; i <= Math.sqrt(original); i += 1) {
    if (original % i === 0) {
      divisors.push(i)
      if (i !== original / i) divisors.push(original / i)
    }
  }
  divisors.sort((a, b) => a - b)
  return {
    stats: [
      stat('质因数分解', `${original} = ${expression}`, 'primary'),
      stat('因数个数', `${divisors.length} 个`),
      stat('因数', divisors.join(', ')),
    ],
    table: table('除法的计算过程', ['步骤', '结果'], steps.map((s, i) => [i + 1, s])),
    lines: [`因数个数 = 各质因数指数加一后相乘 = ${Object.values(grouped).map((e) => `(${e}+1)`).join('×')} = ${divisors.length}。`],
  }
}

// 最大公约数 & 最小公倍数
computeFns.gcdLcm = (v) => {
  const text = String(v.numbers ?? '12, 18, 30')
  const numbers = text.split(/[,，\s]+/).map(Number).filter((n) => Number.isFinite(n) && n > 0)
  if (numbers.length < 2) return { error: '请输入至少 2 个正整数，用逗号或空格分隔。' }
  let g = numbers[0]
  let l = numbers[0]
  for (let i = 1; i < numbers.length; i += 1) {
    g = gcd(g, numbers[i])
    l = lcm(l, numbers[i])
  }
  const factorLines = numbers.map((n) => {
    let rest = n
    const fs: number[] = []
    for (let p = 2; p * p <= rest; p += 1) while (rest % p === 0) { fs.push(p); rest /= p }
    if (rest > 1) fs.push(rest)
    return `${n} = ${fs.length ? fs.join(' × ') : n}`
  })
  return {
    stats: [
      stat('最大公约数 GCD', String(g), 'primary'),
      stat('最小公倍数 LCM', String(l), 'success'),
      stat('输入个数', `${numbers.length} 个`),
    ],
    table: table('质因数分解', ['数字', '分解'], factorLines.map((line, i) => [numbers[i], line.split(' = ')[1]])),
    lines: ['GCD 取所有公共质因数的最低次幂相乘；LCM 取所有质因数的最高次幂相乘。', `验证：两数时 a × b = GCD(a,b) × LCM(a,b)。`],
  }
}

// 数列求和
computeFns.sequence = (v) => {
  const mode = String(v.mode ?? 'arithmetic')
  const rows: (string | number)[][] = []
  let sum = 0
  let title = ''
  let formula = ''
  if (mode === 'arithmetic') {
    const a1 = num(v.a1, 1)
    const an = num(v.an, 100)
    const n = Math.max(1, Math.round(num(v.n, 100)))
    sum = (a1 + an) * n / 2
    title = '等差数列'
    formula = 'Sₙ = (首项 + 末项) × 项数 ÷ 2'
    rows.push(['首项', a1], ['末项', an], ['项数', n], ['公差', n > 1 ? fmt((an - a1) / (n - 1)) : '-'], ['求和', fmt(sum)])
  } else if (mode === 'geometric') {
    const a1 = num(v.a1, 1)
    const q = num(v.q, 2)
    const n = Math.max(1, Math.round(num(v.n, 10)))
    sum = q === 1 ? a1 * n : a1 * (1 - q ** n) / (1 - q)
    title = '等比数列'
    formula = 'Sₙ = a₁(1 - qⁿ) ÷ (1 - q)，q≠1'
    rows.push(['首项', a1], ['公比', q], ['项数', n], ['求和', fmt(sum)], ['末项', fmt(a1 * q ** (n - 1))])
  } else if (mode === 'natural') {
    const n = Math.max(1, Math.round(num(v.n, 100)))
    sum = n * (n + 1) / 2
    title = '自然数序列'
    formula = '1+2+…+n = n(n+1)÷2；平方和 = n(n+1)(2n+1)÷6'
    rows.push(['n', n], ['自然数和', fmt(sum)], ['平方和', fmt(n * (n + 1) * (2 * n + 1) / 6)], ['立方和', fmt((n * (n + 1) / 2) ** 2)])
  } else {
    const text = String(v.custom ?? '12.5, 8, 20, 33.3, 15, 7.2')
    const values = text.split(/[,，\s]+/).map(Number).filter((n) => Number.isFinite(n))
    sum = values.reduce((acc, n) => acc + n, 0)
    title = '任意数列'
    formula = '逐项累加求和'
    rows.push(['项数', values.length], ['平均值', fmt(values.length ? sum / values.length : 0)], ['最大值', fmt(Math.max(...values, 0))], ['最小值', fmt(Math.min(...values, 0))], ['求和', fmt(sum)])
  }
  return {
    stats: [stat(`${title}求和`, fmt(sum), 'primary')],
    table: table(title, ['项目', '值'], rows),
    lines: [formula + '。'],
  }
}

// 方差 / 标准差 / 离散程度
computeFns.variance = (v) => {
  const text = String(v.data ?? '85, 92, 78, 90, 66, 95, 88, 73, 100, 81, 84, 90, 79, 33')
  const values = text.split(/[,，\s]+/).map(Number).filter((n) => Number.isFinite(n))
  if (values.length < 2) return { error: '请输入至少 2 个数据（逗号 / 空格 / 换行分隔）。' }
  const n = values.length
  const mean = values.reduce((a, b) => a + b, 0) / n
  const sumSq = values.reduce((acc, x) => acc + (x - mean) ** 2, 0)
  const popVar = sumSq / n
  const sampleVar = sumSq / (n - 1)
  const popStd = Math.sqrt(popVar)
  const sampleStd = Math.sqrt(sampleVar)
  const cv = mean !== 0 ? (popStd / Math.abs(mean)) * 100 : 0
  const level = cv < 10 ? '离散程度低，波动很小' : cv < 20 ? '离散程度中等，波动正常' : cv < 40 ? '离散程度较高，波动偏大' : '离散程度很高，波动剧烈'
  return {
    stats: [
      stat('标准差 σ（总体）', fmt(popStd, 4), 'primary'),
      stat('总体方差 σ²', fmt(popVar, 4)),
      stat('平均值', fmt(mean, 2)),
      stat('样本标准差 S', fmt(sampleStd, 4)),
      stat('样本方差 S²', fmt(sampleVar, 4)),
      stat('变异系数 CV', `${fmt(cv, 2)}%`),
    ],
    table: table('数据概览', ['项目', '值'], [
      ['数据个数', n], ['平均值', fmt(mean, 2)], ['离差平方和 Σ(x-μ)²', fmt(sumSq, 2)], ['最小值', fmt(Math.min(...values), 2)], ['最大值', fmt(Math.max(...values), 2)],
    ]),
    lines: [`共 ${n} 个数据，均值 ${fmt(mean, 2)}；${level}（变异系数 ${fmt(cv, 2)}%）。`],
    formula: '总体方差 σ² = Σ(x-μ)² ÷ n；样本方差 S² = Σ(x-μ)² ÷ (n-1)；变异系数 CV = σ ÷ |μ| × 100%。',
  }
}

// 比例计算：解比例 / 化简比 / 比例尺 / 黄金比例
computeFns.ratio = (v) => {
  const mode = String(v.mode ?? 'solve')
  const rows: (string | number)[][] = []
  let result = ''
  let line = ''
  if (mode === 'solve') {
    const a = num(v.a, 3); const b = num(v.b, 4); const c = num(v.c, 6)
    const x = b === 0 ? NaN : (c * b) / a
    result = Number.isFinite(x) ? fmt(x, 4) : '-'
    line = `由比例性质 ad = bc，x = c × b ÷ a = ${fmt(c)} × ${fmt(b)} ÷ ${fmt(a)}。`
    rows.push(['比例式', `${fmt(a)} : ${fmt(b)} = ${fmt(c)} : x`], ['未知数 x', result])
  } else if (mode === 'simplify') {
    const a = Math.round(num(v.a, 24)); const b = Math.round(num(v.b, 36))
    const g = gcd(a, b) || 1
    result = `${a / g} : ${b / g}`
    line = `最大公约数 = ${g}，前后项同时除以 ${g}。`
    rows.push(['原始比', `${a} : ${b}`], ['最大公约数', g], ['化简结果', result])
  } else if (mode === 'scale') {
    const denominator = num(v.denominator, 100000)
    const cm = num(v.cm, 5)
    const meters = cm * denominator / 100
    result = `${fmt(meters)} 米（${fmt(meters / 1000, 3)} 公里）`
    line = '比例尺 1 : N 表示图上 1cm = 实际 N cm。'
    rows.push(['比例尺', `1 : ${fmt(denominator, 0)}`], ['图上距离', `${cm} cm`], ['实际距离', result])
  } else {
    const side = num(v.side, 100)
    const kind = String(v.kind ?? 'short')
    const other = kind === 'short' ? side * 1.618 : side / 1.618
    result = fmt(other, 2)
    line = '黄金比例 φ ≈ 1.618，长边 = 短边 × φ。'
    rows.push([kind === 'short' ? '已知短边' : '已知长边', fmt(side, 2)], [kind === 'short' ? '长边' : '短边', result])
  }
  return {
    stats: [stat('计算结果', result, 'primary')],
    table: table('计算依据', ['项目', '值'], rows),
    lines: [line],
    formula: '解比例：内项之积 = 外项之积（ad = bc）。',
  }
}

/* ===================== 单位换算 ===================== */

interface UnitDef { label: string; toBase: number }

const convertUnit = (value: number, defs: Record<string, UnitDef>, from: string, to: string) => {
  const base = value * (defs[from]?.toBase ?? 1)
  return base / (defs[to]?.toBase ?? 1)
}

// 存储单位换算
const storageUnits: Record<string, UnitDef> = {
  bit: { label: 'bit（位）', toBase: 1 / 8 },
  byte: { label: '字节（B）', toBase: 1 },
  KB: { label: 'KB（千字节）', toBase: 1024 },
  MB: { label: 'MB（兆字节）', toBase: 1024 ** 2 },
  GB: { label: 'GB（吉字节）', toBase: 1024 ** 3 },
  TB: { label: 'TB（太字节）', toBase: 1024 ** 4 },
  PB: { label: 'PB（拍字节）', toBase: 1024 ** 5 },
}
computeFns.storageUnit = (v) => {
  const value = num(v.value, 1)
  const from = String(v.from ?? 'byte')
  const to = String(v.to ?? 'MB')
  const result = convertUnit(value, storageUnits, from, to)
  const rows = Object.entries(storageUnits).map(([key, def]) => [
    `${key}（${def.label.split('（')[0]}）`,
    fmt(convertUnit(value, storageUnits, from, key), 6),
    key === from ? '← 输入单位' : key === to ? '← 目标单位' : '',
  ])
  return {
    stats: [
      stat('换算结果', `${fmt(result, 6)} ${to}`, 'primary'),
      stat('换算关系', `1 ${from} = ${fmt(convertUnit(1, storageUnits, from, to), 8)} ${to}`),
    ],
    table: table('全部单位换算', ['单位', `数值（${value} ${from}）`, '备注'], rows),
    lines: ['按二进制换算：1KB = 1024B，1MB = 1024KB，依此类推。', '硬盘厂商常按十进制（1KB=1000B）标称，因此系统显示容量会略小于标称值。'],
  }
}

// 距离单位换算
const distanceUnits: Record<string, UnitDef> = {
  m: { label: '米(m)', toBase: 1 },
  km: { label: '千米(km)', toBase: 1000 },
  cm: { label: '厘米(cm)', toBase: 0.01 },
  mm: { label: '毫米(mm)', toBase: 0.001 },
  in: { label: '英寸(in)', toBase: 0.0254 },
  ft: { label: '英尺(ft)', toBase: 0.3048 },
  yd: { label: '码(yd)', toBase: 0.9144 },
  mi: { label: '英里(mi)', toBase: 1609.344 },
  nmi: { label: '海里(nmi)', toBase: 1852 },
}
computeFns.distanceUnit = (v) => {
  const value = num(v.value, 1)
  const from = String(v.from ?? 'm')
  const to = String(v.to ?? 'km')
  const result = convertUnit(value, distanceUnits, from, to)
  const rows = Object.entries(distanceUnits).map(([key, def]) => [def.label, fmt(convertUnit(value, distanceUnits, from, key), 6), key === to ? '← 目标' : ''])
  return {
    stats: [stat('换算结果', `${fmt(result, 6)} ${to}`, 'primary'), stat('换算关系', `1 ${from} = ${fmt(convertUnit(1, distanceUnits, from, to), 6)} ${to}`)],
    table: table('全部单位换算', ['单位', '数值', '备注'], rows),
    lines: ['以米为基准单位换算；1 英寸 = 2.54 厘米，1 海里 = 1852 米。'],
  }
}

// 功率单位换算
const powerUnits: Record<string, UnitDef> = {
  W: { label: '瓦特(W)', toBase: 1 },
  kW: { label: '千瓦(kW)', toBase: 1000 },
  MW: { label: '兆瓦(MW)', toBase: 1e6 },
  hp: { label: '马力(hp)', toBase: 745.7 },
  PS: { label: '公制马力(PS)', toBase: 735.5 },
  BTUh: { label: 'BTU/小时', toBase: 0.293071 },
  Js: { label: '焦耳/秒(J/s)', toBase: 1 },
}
computeFns.powerUnit = (v) => {
  const value = num(v.value, 1)
  const from = String(v.from ?? 'W')
  const to = String(v.to ?? 'kW')
  const result = convertUnit(value, powerUnits, from, to)
  const rows = Object.entries(powerUnits).map(([key, def]) => [def.label, fmt(convertUnit(value, powerUnits, from, key), 6), key === to ? '← 目标' : ''])
  return {
    stats: [stat('换算结果', `${fmt(result, 6)} ${to}`, 'primary'), stat('换算关系', `1 ${from} = ${fmt(convertUnit(1, powerUnits, from, to), 6)} ${to}`)],
    table: table('功率换算表', ['单位', '数值', '备注'], rows),
    lines: ['以瓦特(W)为基准；1kW = 1000W，1 公制马力(PS) ≈ 735.5W。'],
  }
}

// 体积单位换算
const volumeUnits: Record<string, UnitDef> = {
  cm3: { label: '立方厘米(cm³)', toBase: 0.001 },
  L: { label: '升(L)', toBase: 1 },
  m3: { label: '立方米(m³)', toBase: 1000 },
  mL: { label: '毫升(mL)', toBase: 0.001 },
  gal: { label: '加仑(美,gal)', toBase: 3.78541 },
  ft3: { label: '立方英尺(ft³)', toBase: 28.3168 },
}
computeFns.volumeUnit = (v) => {
  const value = num(v.value, 1)
  const from = String(v.from ?? 'm3')
  const to = String(v.to ?? 'L')
  const result = convertUnit(value, volumeUnits, from, to)
  const rows = Object.entries(volumeUnits).map(([key, def]) => [def.label, fmt(convertUnit(value, volumeUnits, from, key), 6), key === to ? '← 目标' : ''])
  return {
    stats: [stat('换算结果', `${fmt(result, 6)} ${to}`, 'primary'), stat('换算关系', `1 ${from} = ${fmt(convertUnit(1, volumeUnits, from, to), 6)} ${to}`)],
    table: table('体积换算表', ['单位', '数值', '备注'], rows),
    lines: ['以升(L)为基准；1 立方米 = 1000 升 = 1,000,000 立方厘米。'],
  }
}

// 角度单位换算（含三角函数）
computeFns.angleUnit = (v) => {
  const value = num(v.value, 45)
  const from = String(v.from ?? 'deg')
  let deg = value
  if (from === 'rad') deg = value * 180 / Math.PI
  if (from === 'gon') deg = value * 0.9
  if (from === 'dms') deg = value
  const rad = deg * Math.PI / 180
  const dms = `${Math.floor(deg)}° ${Math.floor((deg % 1) * 60)}′ ${fmt(((deg * 60) % 1) * 60, 2)}″`
  return {
    stats: [
      stat('角度 °', `${fmt(deg, 4)}°`, 'primary'),
      stat('弧度 rad', `${fmt(rad, 6)} rad`),
      stat('百分度 gon', `${fmt(deg / 0.9, 4)} gon`),
      stat('度分秒 DMS', dms),
    ],
    table: table('三角函数值', ['函数', '值'], [
      ['sin(角度)', fmt(Math.sin(rad), 6)], ['cos(角度)', fmt(Math.cos(rad), 6)], ['tan(角度)', fmt(Math.tan(rad), 6)],
    ]),
    lines: ['弧度 = 角度 × π ÷ 180；百分度把直角分为 100 份。', '三角函数按角度制计算（输入值先转为弧度）。'],
  }
}

// 通用角度计算（三角函数）
computeFns.angleCalc = (v) => {
  const value = num(v.value, 45)
  const unit = String(v.unit ?? 'deg')
  const rad = unit === 'rad' ? value : value * Math.PI / 180
  const rows = [0, 30, 45, 60, 90, 180, 270, 360].map((d) => {
    const r = d * Math.PI / 180
    const sinVal = Math.abs(Math.sin(r)) < 1e-10 ? '0' : fmt(Math.sin(r), 4)
    const cosVal = Math.abs(Math.cos(r)) < 1e-10 ? '0' : fmt(Math.cos(r), 4)
    const tanVal = d === 90 || d === 270 ? '不存在' : fmt(Math.tan(r), 4)
    return [`${d}°`, `${fmt(r, 4)}`, sinVal, cosVal, tanVal]
  })
  return {
    stats: [
      stat(`sin(${value}${unit === 'deg' ? '°' : ''})`, fmt(Math.sin(rad), 6), 'primary'),
      stat('cos', fmt(Math.cos(rad), 6)),
      stat('tan', Math.abs(Math.cos(rad)) < 1e-10 ? '不存在' : fmt(Math.tan(rad), 6)),
    ],
    table: table('特殊角三角函数值', ['角度', '弧度', 'sin', 'cos', 'tan'], rows),
    lines: ['三角函数以弧度为参数；角度制需先乘以 π/180 转为弧度。'],
  }
}

/* ===================== 几何与物理 ===================== */

// 几何图形计算
computeFns.geometry = (v) => {
  const shape = String(v.shape ?? 'rectangle')
  const a = num(v.a, 3)
  const b = num(v.b, 4)
  const h = num(v.h, 5)
  const r = num(v.r, 2)
  const rows: (string | number)[][] = []
  let perimeter = ''
  let area = ''
  let formula = ''
  if (shape === 'rectangle') {
    perimeter = fmt(2 * (a + b)); area = fmt(a * b); formula = '周长 = 2(a+b)；面积 = a×b'
    rows.push(['长 a', a], ['宽 b', b], ['周长', perimeter], ['面积', area])
  } else if (shape === 'square') {
    perimeter = fmt(4 * a); area = fmt(a * a); formula = '周长 = 4a；面积 = a²'
    rows.push(['边长 a', a], ['周长', perimeter], ['面积', area])
  } else if (shape === 'triangle') {
    perimeter = fmt(a + b + num(v.c, 5)); area = fmt(a * h / 2); formula = '周长 = a+b+c；面积 = 底×高÷2'
    rows.push(['底 a', a], ['高 h', h], ['周长', perimeter], ['面积', area])
  } else if (shape === 'circle') {
    perimeter = `${fmt(2 * Math.PI * r)}（周长）`; area = fmt(Math.PI * r * r); formula = '周长 = 2πr；面积 = πr²'
    rows.push(['半径 r', r], ['周长', perimeter], ['面积', area])
  } else if (shape === 'cuboid') {
    perimeter = `${fmt(4 * (a + b + h))}（棱长总和）`; area = `${fmt(2 * (a * b + a * h + b * h))}（表面积）`
    rows.push(['表面积', area], ['体积', fmt(a * b * h)], ['棱长总和', perimeter]); formula = '表面积 = 2(ab+ah+bh)；体积 = a×b×h'
  } else if (shape === 'sphere') {
    area = `${fmt(4 * Math.PI * r * r)}（表面积）`
    rows.push(['半径 r', r], ['表面积', area], ['体积', fmt(4 / 3 * Math.PI * r ** 3)]); formula = '表面积 = 4πr²；体积 = 4/3·πr³'
  } else if (shape === 'cylinder') {
    area = `${fmt(2 * Math.PI * r * r + 2 * Math.PI * r * h)}（表面积）`
    rows.push(['半径 r', r], ['高 h', h], ['表面积', area], ['体积', fmt(Math.PI * r * r * h)]); formula = '表面积 = 2πr²+2πrh；体积 = πr²h'
  } else {
    area = `${fmt(Math.PI * r * Math.sqrt(r * r + h * h) + Math.PI * r * r)}（表面积）`
    rows.push(['半径 r', r], ['高 h', h], ['表面积', area], ['体积', fmt(Math.PI * r * r * h / 3)]); formula = '表面积 = πr²+πrl（l=√(r²+h²)）；体积 = 1/3·πr²h'
  }
  return {
    stats: [
      stat('周长 / 棱长和', perimeter, 'primary'),
      stat('面积 / 表面积', area, 'success'),
      ...(rows.some((row) => row[0] === '体积') ? [stat('体积', String(rows.find((row) => row[0] === '体积')?.[1] ?? ''))] : []),
    ],
    table: table('计算结果', ['项目', '值'], rows),
    lines: [`当前图形公式：${formula}。`],
  }
}

// 欧姆定律 + 串并联电阻
computeFns.ohm = (v) => {
  const U = num(v.U)
  const I = num(v.I)
  const R = num(v.R)
  const rows: (string | number)[][] = []
  let result = ''
  if (v.U === '' || v.U === undefined) {
    const current = I || 1
    result = `${fmt(current * R)} V`; rows.push(['电压 U = I × R', result])
  } else if (v.I === '' || v.I === undefined) {
    const resistance = R || 1
    result = `${fmt(U / resistance, 4)} A`; rows.push(['电流 I = U ÷ R', result])
  } else {
    const current = I || 1
    result = `${fmt(U / current, 4)} Ω`; rows.push(['电阻 R = U ÷ I', result])
  }
  const series = String(v.series ?? '100, 220, 330').split(/[,，\s]+/).map(Number).filter((n) => Number.isFinite(n))
  const parallel = String(v.parallel ?? '100, 100').split(/[,，\s]+/).map(Number).filter((n) => Number.isFinite(n))
  const seriesSum = series.reduce((a, b) => a + b, 0)
  const parallelSum = parallel.length ? 1 / parallel.reduce((acc, r) => acc + 1 / r, 0) : 0
  rows.push(['串联总电阻', `${fmt(seriesSum)} Ω（${series.join(' + ')}）`])
  rows.push(['并联总电阻', `${fmt(parallelSum, 4)} Ω（${parallel.join(' ∥ ')}）`])
  rows.push(['参考 · 手机充电器', '10~20W ≈ 0.05A'], ['参考 · 笔记本电源', '60~100W ≈ 0.3~0.5A'])
  rows.push(['参考 · 电冰箱', '100~150W ≈ 0.5~0.7A'], ['参考 · 电热水器', '1500~2000W ≈ 7~9A'])
  rows.push(['参考 · 家用空调', '2000~3000W ≈ 9~14A'])
  return {
    stats: [
      stat('所求量', result, 'primary'),
      stat('串联总电阻', `${fmt(seriesSum)} Ω`),
      stat('并联总电阻', `${fmt(parallelSum, 4)} Ω`),
    ],
    table: table('欧姆定律与电阻计算（含 220V 常见家电参考）', ['项目', '结果'], rows),
    lines: ['U = I × R；串联电阻相加，并联电阻取倒数之和的倒数。'],
  }
}
