import type { CalcGroup, CalcTool } from './types'

/** 计算工具二级分组 */
export const calcGroups: CalcGroup[] = [
  { name: '财务计算', key: 'finance', description: '利息、复利、投资回报、贷款、合同、税务' },
  { name: '数学计算', key: 'math', description: '方程、概率、排列组合、因数、数列、统计' },
  { name: '单位换算', key: 'unit', description: '存储、距离、功率、体积、角度' },
  { name: '几何与物理', key: 'geometry', description: '几何图形、三角函数、欧姆定律' },
]

const unitOptions = (units: { label: string; value: string }[]) => units

const storageOpts = unitOptions([
  { label: 'bit（位）', value: 'bit' }, { label: '字节（B）', value: 'byte' },
  { label: 'KB', value: 'KB' }, { label: 'MB', value: 'MB' }, { label: 'GB', value: 'GB' },
  { label: 'TB', value: 'TB' }, { label: 'PB', value: 'PB' },
])
const distanceOpts = unitOptions([
  { label: '米(m)', value: 'm' }, { label: '千米(km)', value: 'km' }, { label: '厘米(cm)', value: 'cm' },
  { label: '毫米(mm)', value: 'mm' }, { label: '英寸(in)', value: 'in' }, { label: '英尺(ft)', value: 'ft' },
  { label: '码(yd)', value: 'yd' }, { label: '英里(mi)', value: 'mi' }, { label: '海里(nmi)', value: 'nmi' },
])
const powerOpts = unitOptions([
  { label: '瓦特(W)', value: 'W' }, { label: '千瓦(kW)', value: 'kW' }, { label: '兆瓦(MW)', value: 'MW' },
  { label: '马力(hp)', value: 'hp' }, { label: '公制马力(PS)', value: 'PS' }, { label: 'BTU/小时', value: 'BTUh' },
  { label: '焦耳/秒(J/s)', value: 'Js' },
])
const volumeOpts = unitOptions([
  { label: '立方厘米(cm³)', value: 'cm3' }, { label: '升(L)', value: 'L' }, { label: '立方米(m³)', value: 'm3' },
  { label: '毫升(mL)', value: 'mL' }, { label: '加仑(美)', value: 'gal' }, { label: '立方英尺(ft³)', value: 'ft3' },
])

export const calcTools: CalcTool[] = [
  /* ---------- 财务计算 ---------- */
  {
    id: 'deposit', title: '存款利息计算', group: 'finance',
    description: '计算单利 / 复利存款的利息总额、到期本息与实际年化收益。',
    fields: [
      { key: 'principal', label: '存款本金（元）', type: 'number', defaultValue: 100000, min: 0, span: 12 },
      { key: 'rate', label: '年利率（%）', type: 'number', defaultValue: 2, min: 0, step: 0.01, span: 12 },
      { key: 'years', label: '存期（年）', type: 'number', defaultValue: 3, min: 1, span: 12 },
      { key: 'mode', label: '计息方式', type: 'select', defaultValue: 'single', span: 12, options: [{ label: '单利', value: 'single' }, { label: '复利', value: 'compound' }] },
    ],
    actions: [{ label: '计算', fn: 'depositInterest', primary: true }],
  },
  {
    id: 'compound', title: '复利计算', group: 'finance',
    description: '期初本金 + 每月定投，按月复利计算期末总资产与逐年收益。',
    fields: [
      { key: 'initial', label: '初始本金（元）', type: 'number', defaultValue: 10000, min: 0, span: 12 },
      { key: 'monthly', label: '每月定投（元）', type: 'number', defaultValue: 1000, min: 0, span: 12 },
      { key: 'rate', label: '年化收益率（%）', type: 'number', defaultValue: 8, min: 0, step: 0.1, span: 12 },
      { key: 'years', label: '投资年限（年）', type: 'number', defaultValue: 10, min: 1, span: 12 },
    ],
    actions: [{ label: '计算', fn: 'compound', primary: true }],
  },
  {
    id: 'roi', title: 'ROI 投资回报率', group: 'finance',
    description: '计算投资盈亏、ROI、结论与年化收益率。',
    fields: [
      { key: 'cost', label: '总投入成本（元）', type: 'number', defaultValue: 10000, min: 0, span: 12 },
      { key: 'value', label: '当前价值 / 回收（元）', type: 'number', defaultValue: 12500, min: 0, span: 12 },
      { key: 'days', label: '持有天数（可选，用于年化）', type: 'number', defaultValue: 365, min: 0, span: 24 },
    ],
    actions: [{ label: '计算', fn: 'roi', primary: true }],
  },
  {
    id: 'loan', title: '贷款计算', group: 'finance',
    description: '等额本息 / 等额本金月供计算，输出完整还款明细。',
    fields: [
      { key: 'amount', label: '贷款金额（万元）', type: 'number', defaultValue: 100, min: 0, span: 12 },
      { key: 'years', label: '贷款期限（年）', type: 'number', defaultValue: 30, min: 1, span: 12 },
      { key: 'rate', label: '年利率（%）', type: 'number', defaultValue: 3.6, min: 0, step: 0.01, span: 12 },
      { key: 'method', label: '还款方式', type: 'select', defaultValue: 'equal', span: 12, options: [{ label: '等额本息', value: 'equal' }, { label: '等额本金', value: 'principal' }] },
    ],
    actions: [{ label: '计算', fn: 'loan', primary: true }],
  },
  {
    id: 'contract', title: '合同款项计算', group: 'finance',
    description: '含税 / 不含税价格分离、分期付款计划与逾期违约金计算。',
    fields: [
      { key: 'gross', label: '合同金额（元）', type: 'number', defaultValue: 1130000, min: 0, span: 24 },
      { key: 'taxRate', label: '税率（%）', type: 'number', defaultValue: 13, min: 0, span: 12 },
      { key: 'type', label: '金额类型', type: 'select', defaultValue: 'withTax', span: 12, options: [{ label: '含税金额', value: 'withTax' }, { label: '不含税金额', value: 'withoutTax' }] },
      { key: 'downPct', label: '首付比例（%）', type: 'number', defaultValue: 30, min: 0, span: 12 },
      { key: 'periods', label: '分期期数', type: 'number', defaultValue: 4, min: 1, span: 12 },
      { key: 'overdue', label: '逾期金额（元）', type: 'number', defaultValue: 10000, min: 0, span: 12 },
      { key: 'days', label: '逾期天数', type: 'number', defaultValue: 30, min: 0, span: 12 },
      { key: 'dailyRate', label: '日违约金率（‱）', type: 'number', defaultValue: 5, min: 0, span: 24 },
    ],
    actions: [{ label: '计算', fn: 'contract', primary: true }],
  },
  {
    id: 'tax', title: '税率与税金', group: 'finance',
    description: '增值税价税分离，可选估算城建税与教育费附加。',
    fields: [
      { key: 'amount', label: '金额（元）', type: 'number', defaultValue: 11300, min: 0, span: 12 },
      { key: 'rate', label: '税率', type: 'select', defaultValue: '13', span: 12, options: [{ label: '13%（一般货物）', value: '13' }, { label: '9%（运输/建筑）', value: '9' }, { label: '6%（服务）', value: '6' }, { label: '3%（小规模）', value: '3' }] },
      { key: 'type', label: '输入类型', type: 'select', defaultValue: 'withTax', span: 12, options: [{ label: '含税金额', value: 'withTax' }, { label: '不含税金额', value: 'withoutTax' }] },
      { key: 'surcharge', label: '附加税费', type: 'select', defaultValue: 'true', span: 12, options: [{ label: '估算（增值税×12%）', value: 'true' }, { label: '不估算', value: 'false' }] },
    ],
    actions: [{ label: '计算', fn: 'tax', primary: true }],
  },
  {
    id: 'incomeTax', title: '个人所得税', group: 'finance',
    description: '工资薪金累计预扣法，逐月计算个税与到手工资。',
    fields: [
      { key: 'salary', label: '每月工资（元）', type: 'number', defaultValue: 15000, min: 0, span: 12 },
      { key: 'insurance', label: '五险一金（每月，元）', type: 'number', defaultValue: 2500, min: 0, span: 12 },
      { key: 'special', label: '专项附加扣除（每月，元）', type: 'number', defaultValue: 1000, min: 0, span: 12 },
      { key: 'months', label: '计算月数', type: 'number', defaultValue: 12, min: 1, span: 12 },
    ],
    actions: [{ label: '计算', fn: 'incomeTax', primary: true }],
  },
  {
    id: 'laborTax', title: '劳务报酬个税', group: 'finance',
    description: '单次劳务报酬预扣个税，支持年度汇算估算。',
    fields: [
      { key: 'income', label: '单次劳务报酬（元）', type: 'number', defaultValue: 8000, min: 0, span: 12 },
      { key: 'annual', label: '年度累计劳务报酬（元，可选）', type: 'number', defaultValue: 0, min: 0, span: 12 },
    ],
    actions: [{ label: '计算', fn: 'laborTax', primary: true }],
  },
  {
    id: 'currency', title: '货币汇率换算', group: 'finance',
    description: '多币种快速换算，内置示例汇率（静态站点不请求实时接口）。',
    fields: [
      { key: 'amount', label: '金额', type: 'number', defaultValue: 100, min: 0, span: 24 },
      { key: 'from', label: '从', type: 'select', defaultValue: 'CNY', span: 12, options: [{ label: 'CNY 人民币', value: 'CNY' }, { label: 'USD 美元', value: 'USD' }, { label: 'EUR 欧元', value: 'EUR' }, { label: 'JPY 日元', value: 'JPY' }, { label: 'GBP 英镑', value: 'GBP' }, { label: 'HKD 港币', value: 'HKD' }, { label: 'KRW 韩元', value: 'KRW' }] },
      { key: 'to', label: '到', type: 'select', defaultValue: 'USD', span: 12, options: [{ label: 'USD 美元', value: 'USD' }, { label: 'CNY 人民币', value: 'CNY' }, { label: 'EUR 欧元', value: 'EUR' }, { label: 'JPY 日元', value: 'JPY' }, { label: 'GBP 英镑', value: 'GBP' }, { label: 'HKD 港币', value: 'HKD' }, { label: 'KRW 韩元', value: 'KRW' }] },
    ],
    actions: [{ label: '换算', fn: 'currency', primary: true }],
  },

  /* ---------- 数学计算 ---------- */
  {
    id: 'quadratic', title: '一元二次方程', group: 'math',
    description: '求解 ax²+bx+c=0，输出判别式、根与韦达定理。',
    fields: [
      { key: 'a', label: 'a', type: 'number', defaultValue: 1, span: 8 },
      { key: 'b', label: 'b', type: 'number', defaultValue: -5, span: 8 },
      { key: 'c', label: 'c', type: 'number', defaultValue: 6, span: 8 },
    ],
    actions: [{ label: '求解', fn: 'quadratic', primary: true }],
  },
  {
    id: 'logarithm', title: '对数计算', group: 'math',
    description: '计算自然对数、常用对数、二进制对数与任意底对数。',
    fields: [
      { key: 'x', label: '真数 x（>0）', type: 'number', defaultValue: 100, min: 0, span: 12 },
      { key: 'base', label: '自定义底数', type: 'number', defaultValue: 10, min: 0, span: 12 },
    ],
    actions: [{ label: '计算', fn: 'logarithm', primary: true }],
  },
  {
    id: 'probability', title: '概率计算', group: 'math',
    description: '至少发生一次、独立事件同时发生与抽中目标概率。',
    fields: [
      { key: 'mode', label: '类型', type: 'select', defaultValue: 'atLeast', span: 24, options: [{ label: '抽 n 次至少中 1 次', value: 'atLeast' }, { label: '独立事件同时发生', value: 'all' }, { label: '经典概率（不放回抽样）', value: 'classic' }] },
      { key: 'p', label: '单次概率（%）', type: 'number', defaultValue: 2, min: 0, max: 100, span: 12 },
      { key: 'n', label: '试验次数', type: 'number', defaultValue: 50, min: 1, span: 12 },
      { key: 'total', label: '总数（经典概率用）', type: 'number', defaultValue: 52, min: 1, span: 8 },
      { key: 'target', label: '目标数（经典概率用）', type: 'number', defaultValue: 4, min: 1, span: 8 },
      { key: 'draw', label: '抽取数（经典概率用）', type: 'number', defaultValue: 1, min: 1, span: 8 },
    ],
    actions: [{ label: '计算', fn: 'probability', primary: true }],
  },
  {
    id: 'permutation', title: '排列组合', group: 'math',
    description: '计算排列数 A(n,m)、组合数 C(n,m) 与阶乘。',
    fields: [
      { key: 'n', label: '总元素数 n', type: 'number', defaultValue: 10, min: 1, max: 170, span: 12 },
      { key: 'm', label: '选取数 m', type: 'number', defaultValue: 3, min: 0, span: 12 },
    ],
    actions: [{ label: '计算', fn: 'permutation', primary: true }],
  },
  {
    id: 'factorial', title: '阶乘计算', group: 'math',
    description: '计算 n! 的精确值、位数、末尾零与科学计数表示。',
    fields: [{ key: 'n', label: 'n（0~170）', type: 'number', defaultValue: 23, min: 0, max: 170, span: 24 }],
    actions: [{ label: '计算', fn: 'factorial', primary: true }],
  },
  {
    id: 'factorization', title: '因数分解', group: 'math',
    description: '分解质因数，列出全部因数并计算因数个数。',
    fields: [{ key: 'n', label: '正整数', type: 'number', defaultValue: 360, min: 2, span: 24 }],
    actions: [{ label: '分解', fn: 'factorization', primary: true }],
  },
  {
    id: 'gcdLcm', title: '最大公约数与最小公倍数', group: 'math',
    description: '多个整数的 GCD / LCM 计算，附质因数分解过程。',
    fields: [{ key: 'numbers', label: '整数（逗号或空格分隔，至少 2 个）', type: 'text', defaultValue: '12, 18, 30', span: 24 }],
    actions: [{ label: '计算', fn: 'gcdLcm', primary: true }],
  },
  {
    id: 'sequence', title: '数列求和', group: 'math',
    description: '等差数列、等比数列、自然数序列与任意数列求和。',
    fields: [
      { key: 'mode', label: '数列类型', type: 'select', defaultValue: 'arithmetic', span: 24, options: [{ label: '等差数列', value: 'arithmetic' }, { label: '等比数列', value: 'geometric' }, { label: '自然数 / 平方 / 立方和', value: 'natural' }, { label: '任意数列', value: 'custom' }] },
      { key: 'a1', label: '首项 a₁', type: 'number', defaultValue: 1, span: 8 },
      { key: 'an', label: '末项 aₙ', type: 'number', defaultValue: 100, span: 8 },
      { key: 'n', label: '项数 n', type: 'number', defaultValue: 100, min: 1, span: 8 },
      { key: 'q', label: '公比 q（等比数列）', type: 'number', defaultValue: 2, span: 12 },
      { key: 'custom', label: '自定义数列（逗号分隔）', type: 'text', defaultValue: '12.5, 8, 20, 33.3, 15, 7.2', span: 12 },
    ],
    actions: [{ label: '求和', fn: 'sequence', primary: true }],
  },
  {
    id: 'variance', title: '方差与标准差', group: 'math',
    description: '总体 / 样本方差、标准差与变异系数，分析离散程度。',
    fields: [{ key: 'data', label: '数据（逗号 / 空格 / 换行分隔）', type: 'textarea', defaultValue: '85, 92, 78, 90, 66, 95, 88, 73, 100, 81, 84, 90, 79, 33', span: 24 }],
    actions: [{ label: '计算', fn: 'variance', primary: true }],
  },
  {
    id: 'ratio', title: '比例计算', group: 'math',
    description: '解比例、化简整数比、比例尺换算与黄金比例。',
    fields: [
      { key: 'mode', label: '类型', type: 'select', defaultValue: 'solve', span: 24, options: [{ label: '解比例 a:b=c:x', value: 'solve' }, { label: '化简整数比', value: 'simplify' }, { label: '比例尺换算', value: 'scale' }, { label: '黄金比例', value: 'golden' }] },
      { key: 'a', label: 'a / 比例前项', type: 'number', defaultValue: 3, span: 8 },
      { key: 'b', label: 'b / 比例后项', type: 'number', defaultValue: 4, span: 8 },
      { key: 'c', label: 'c（解比例用）', type: 'number', defaultValue: 6, span: 8 },
      { key: 'denominator', label: '比例尺分母 N（1:N）', type: 'number', defaultValue: 100000, min: 1, span: 12 },
      { key: 'cm', label: '图上距离（cm）', type: 'number', defaultValue: 5, min: 0, span: 12 },
      { key: 'side', label: '已知边长', type: 'number', defaultValue: 100, min: 0, span: 12 },
      { key: 'kind', label: '黄金比例已知', type: 'select', defaultValue: 'short', span: 12, options: [{ label: '短边（求长边）', value: 'short' }, { label: '长边（求短边）', value: 'long' }] },
    ],
    actions: [{ label: '计算', fn: 'ratio', primary: true }],
  },

  /* ---------- 单位换算 ---------- */
  {
    id: 'storageUnit', title: '存储单位换算', group: 'unit',
    description: 'bit / 字节 / KB / MB / GB / TB / PB 互转，附全部单位对照。',
    fields: [
      { key: 'value', label: '输入数值', type: 'number', defaultValue: 1, span: 8 },
      { key: 'from', label: '从', type: 'select', defaultValue: 'byte', span: 8, options: storageOpts },
      { key: 'to', label: '到', type: 'select', defaultValue: 'MB', span: 8, options: storageOpts },
    ],
    actions: [{ label: '换算', fn: 'storageUnit', primary: true }],
  },
  {
    id: 'distanceUnit', title: '距离单位换算', group: 'unit',
    description: '米、千米、厘米、英寸、英尺、码、英里、海里互转。',
    fields: [
      { key: 'value', label: '输入数值', type: 'number', defaultValue: 1, span: 8 },
      { key: 'from', label: '从', type: 'select', defaultValue: 'm', span: 8, options: distanceOpts },
      { key: 'to', label: '到', type: 'select', defaultValue: 'km', span: 8, options: distanceOpts },
    ],
    actions: [{ label: '换算', fn: 'distanceUnit', primary: true }],
  },
  {
    id: 'powerUnit', title: '功率单位换算', group: 'unit',
    description: '瓦特、千瓦、兆瓦、马力、BTU/小时等功率单位互转。',
    fields: [
      { key: 'value', label: '输入数值', type: 'number', defaultValue: 1, span: 8 },
      { key: 'from', label: '从', type: 'select', defaultValue: 'W', span: 8, options: powerOpts },
      { key: 'to', label: '到', type: 'select', defaultValue: 'kW', span: 8, options: powerOpts },
    ],
    actions: [{ label: '换算', fn: 'powerUnit', primary: true }],
  },
  {
    id: 'volumeUnit', title: '体积单位换算', group: 'unit',
    description: '立方厘米、升、立方米、毫升、加仑、立方英尺互转。',
    fields: [
      { key: 'value', label: '输入数值', type: 'number', defaultValue: 1, span: 8 },
      { key: 'from', label: '从', type: 'select', defaultValue: 'm3', span: 8, options: volumeOpts },
      { key: 'to', label: '到', type: 'select', defaultValue: 'L', span: 8, options: volumeOpts },
    ],
    actions: [{ label: '换算', fn: 'volumeUnit', primary: true }],
  },
  {
    id: 'angleUnit', title: '角度单位换算', group: 'unit',
    description: '角度、弧度、百分度、度分秒互转，附三角函数值。',
    fields: [
      { key: 'value', label: '输入数值', type: 'number', defaultValue: 45, span: 12 },
      { key: 'from', label: '输入单位', type: 'select', defaultValue: 'deg', span: 12, options: [{ label: '度 °', value: 'deg' }, { label: '弧度 rad', value: 'rad' }, { label: '百分度 gon', value: 'gon' }] },
    ],
    actions: [{ label: '换算', fn: 'angleUnit', primary: true }],
  },

  /* ---------- 几何与物理 ---------- */
  {
    id: 'geometry', title: '几何图形计算', group: 'geometry',
    description: '长方形、正方形、三角形、圆、长方体、球、圆柱、圆锥的周长 / 面积 / 体积。',
    fields: [
      { key: 'shape', label: '图形', type: 'select', defaultValue: 'rectangle', span: 24, options: [
        { label: '长方形', value: 'rectangle' }, { label: '正方形', value: 'square' }, { label: '三角形（底高）', value: 'triangle' },
        { label: '圆', value: 'circle' }, { label: '长方体', value: 'cuboid' }, { label: '球体', value: 'sphere' },
        { label: '圆柱', value: 'cylinder' }, { label: '圆锥', value: 'cone' },
      ] },
      { key: 'a', label: '边长 a / 长', type: 'number', defaultValue: 3, min: 0, span: 8 },
      { key: 'b', label: '边长 b / 宽', type: 'number', defaultValue: 4, min: 0, span: 8 },
      { key: 'h', label: '高 h', type: 'number', defaultValue: 5, min: 0, span: 8 },
      { key: 'r', label: '半径 r', type: 'number', defaultValue: 2, min: 0, span: 8 },
      { key: 'c', label: '第三边 c（三角形）', type: 'number', defaultValue: 5, min: 0, span: 8 },
    ],
    actions: [{ label: '计算', fn: 'geometry', primary: true }],
  },
  {
    id: 'angleCalc', title: '角度计算（三角函数）', group: 'geometry',
    description: '计算任意角的 sin / cos / tan，附特殊角速查表。',
    fields: [
      { key: 'value', label: '角度值', type: 'number', defaultValue: 45, span: 12 },
      { key: 'unit', label: '单位', type: 'select', defaultValue: 'deg', span: 12, options: [{ label: '度 °', value: 'deg' }, { label: '弧度 rad', value: 'rad' }] },
    ],
    actions: [{ label: '计算', fn: 'angleCalc', primary: true }],
  },
  {
    id: 'ohm', title: '欧姆定律与电阻', group: 'geometry',
    description: '电压 / 电流 / 电阻三者互求，串并联等效电阻计算。',
    fields: [
      { key: 'U', label: '电压 U（V，留空求此项）', type: 'text', defaultValue: '220', span: 8 },
      { key: 'I', label: '电流 I（A，留空求此项）', type: 'text', defaultValue: '2', span: 8 },
      { key: 'R', label: '电阻 R（Ω，留空求此项）', type: 'text', defaultValue: '', span: 8, placeholder: '留空则求电阻' },
      { key: 'series', label: '串联电阻（逗号分隔）', type: 'text', defaultValue: '100, 220, 330', span: 12 },
      { key: 'parallel', label: '并联电阻（逗号分隔）', type: 'text', defaultValue: '100, 100', span: 12 },
    ],
    actions: [{ label: '计算', fn: 'ohm', primary: true }],
  },
]

export function getCalcTool(id: string | undefined): CalcTool | undefined {
  return calcTools.find((tool) => tool.id === id)
}
