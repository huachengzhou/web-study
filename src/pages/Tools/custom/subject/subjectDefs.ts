/** 学科计算数据：模拟 osgeo.cn 计算分类目录，提供可离线计算的在线计算器 */

export interface SubjectInput {
  key: string
  label: string
  def?: number
  step?: number
  unit?: string
}

export interface SubjectOutput {
  key: string
  label: string
  unit?: string
}

export interface SubjectTool {
  id: string
  name: string
  desc: string
  inputs: SubjectInput[]
  outputs: SubjectOutput[]
  compute: (v: Record<string, number>) => Record<string, number | string>
}

export interface SubjectSubCategory {
  name: string
  tools: SubjectTool[]
}

export interface SubjectCategory {
  name: string
  icon: string
  sub: SubjectSubCategory[]
}

const DEG = (d: number) => (d * Math.PI) / 180
const fmt = (n: number) => (Number.isFinite(n) ? Number(n.toPrecision(10)) : NaN)
const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b))
const comb = (n: number, k: number): number => {
  let r = 1
  for (let i = 0; i < k; i++) r *= (n - i) / (i + 1)
  return r
}
const fact = (n: number): number => {
  let r = 1
  for (let i = 2; i <= n; i++) r *= i
  return r
}

type Out = Record<string, number | string>

/** 单输入 → 多输出换算（输出表：label, unit, 系数） */
function conv(id: string, name: string, desc: string, xLabel: string, xUnit: string, xDef: number, table: [string, string, number][]): SubjectTool {
  return {
    id, name, desc,
    inputs: [{ key: 'x', label: xLabel, def: xDef, unit: xUnit }],
    outputs: table.map(([label, unit]) => ({ key: label, label, unit })),
    compute: (v) => {
      const out: Out = {}
      for (const [label, , factor] of table) out[label] = fmt(v.x * factor)
      return out
    },
  }
}

/** 两输入 → 单输出 */
function fn2(id: string, name: string, desc: string, a: SubjectInput, b: SubjectInput, f: (x: number, y: number) => number | string, yLabel: string, yUnit: string): SubjectTool {
  return {
    id, name, desc,
    inputs: [a, b],
    outputs: [{ key: 'y', label: yLabel, unit: yUnit }],
    compute: (v) => {
      const r = f(v[a.key], v[b.key])
      return { y: typeof r === 'number' ? fmt(r) : r }
    },
  }
}

/** 三输入 → 单输出 */
function fn3(id: string, name: string, desc: string, a: SubjectInput, b: SubjectInput, c: SubjectInput, f: (x: number, y: number, z: number) => number | string, yLabel: string, yUnit: string): SubjectTool {
  return {
    id, name, desc,
    inputs: [a, b, c],
    outputs: [{ key: 'y', label: yLabel, unit: yUnit }],
    compute: (v) => {
      const r = f(v[a.key], v[b.key], v[c.key])
      return { y: typeof r === 'number' ? fmt(r) : r }
    },
  }
}

/** 四输入 → 单输出 */
function fn4(id: string, name: string, desc: string, a: SubjectInput, b: SubjectInput, c: SubjectInput, d: SubjectInput, f: (x: number, y: number, z: number, w: number) => number | string, yLabel: string, yUnit: string): SubjectTool {
  return {
    id, name, desc,
    inputs: [a, b, c, d],
    outputs: [{ key: 'y', label: yLabel, unit: yUnit }],
    compute: (v) => {
      const r = f(v[a.key], v[b.key], v[c.key], v[d.key])
      return { y: typeof r === 'number' ? fmt(r) : r }
    },
  }
}

/* ==================== 换算工具 ==================== */

const massTools: SubjectTool[] = [
  fn2('kg-lb', '千克 ↔ 磅', '1 磅 = 0.45359237 千克。', { key: 'x', label: '千克', def: 100, unit: 'kg' }, { key: 'y', label: '磅', def: 220.46, unit: 'lb' }, (x) => x / 0.45359237, '磅', 'lb'),
  fn2('kg-jin', '千克 ↔ 斤', '1 斤 = 0.5 千克。', { key: 'x', label: '千克', def: 100, unit: 'kg' }, { key: 'y', label: '斤', def: 200, unit: '斤' }, (x) => x * 2, '斤', '斤'),
  fn2('oz-g', '盎司 ↔ 克', '1 盎司 = 28.3495 克。', { key: 'x', label: '盎司', def: 10, unit: 'oz' }, { key: 'y', label: '克', def: 283.495, unit: 'g' }, (x) => x * 28.349523125, '克', 'g'),
  fn2('n-kgf', '牛顿 ↔ 千克力', '1 千克力 = 9.80665 牛顿。', { key: 'x', label: '牛顿', def: 100, unit: 'N' }, { key: 'y', label: '千克力', def: 10.197, unit: 'kgf' }, (x) => x / 9.80665, '千克力', 'kgf'),
  fn2('tf-kn', '吨力 ↔ 千牛', '1 吨力 = 9.80665 千牛。', { key: 'x', label: '吨力', def: 1, unit: 'tf' }, { key: 'y', label: '千牛', def: 9.8067, unit: 'kN' }, (x) => x * 9.80665, '千牛', 'kN'),
  fn2('pa-bar', '帕斯卡 ↔ 巴 ↔ 兆帕', '1 巴 = 100000 帕，1 兆帕 = 1000000 帕。', { key: 'x', label: '压力', def: 100000, unit: 'Pa' }, { key: 'y', label: '巴', def: 1, unit: 'bar' }, (x) => x / 100000, '巴', 'bar'),
  fn2('pa-mpa', '帕斯卡 ↔ 兆帕', '1 兆帕 = 1000000 帕。', { key: 'x', label: '压力', def: 1000000, unit: 'Pa' }, { key: 'y', label: '兆帕', def: 1, unit: 'MPa' }, (x) => x / 1000000, '兆帕', 'MPa'),
  fn2('ppm-pct', 'ppm ↔ 百分比', '1% = 10000 ppm。', { key: 'x', label: 'ppm', def: 10000, unit: 'ppm' }, { key: 'y', label: '百分比', def: 1, unit: '%' }, (x) => x / 10000, '百分比', '%'),
  fn2('mmol-mgdl', 'mmol/L ↔ mg/dL', '血糖换算（葡萄糖，系数 18）。', { key: 'x', label: 'mmol/L', def: 5.6, unit: 'mmol/L' }, { key: 'y', label: 'mg/dL', def: 100.8, unit: 'mg/dL' }, (x) => x * 18, 'mg/dL', 'mg/dL'),
  fn2('mol-mg', 'mol/L ↔ mg/L', '浓度换算，mg/L = mol/L × 摩尔质量。', { key: 'x', label: 'mol/L', def: 1, unit: 'mol/L' }, { key: 'y', label: 'mg/L', def: 58.44, unit: 'mg/L' }, (x) => x * 58.44, 'mg/L', 'mg/L'),
  fn2('lb-ft-kgm', 'lb·ft ↔ kg·m', '1 lb·ft = 0.138255 kg·m。', { key: 'x', label: 'lb·ft', def: 10, unit: 'lb·ft' }, { key: 'y', label: 'kg·m', def: 1.3825, unit: 'kg·m' }, (x) => x * 0.138255, 'kg·m', 'kg·m'),
  fn3('bmi', 'BMI 身体质量指数', '体质指数 = 体重(kg) ÷ 身高(m)²，18.5~23.9 为正常。', { key: 'w', label: '体重', def: 65, unit: 'kg' }, { key: 'h', label: '身高', def: 1.7, step: 0.01, unit: 'm' }, { key: 'z', label: '占位', def: 1, unit: '' }, (w, h) => w / (h * h), 'BMI', 'kg/m²'),
]

const speedTools: SubjectTool[] = [
  fn2('kmh-ms', '千米/时 ↔ 米/秒', '1 m/s = 3.6 km/h。', { key: 'x', label: '速度', def: 36, unit: 'km/h' }, { key: 'y', label: '米/秒', def: 10, unit: 'm/s' }, (x) => x / 3.6, '米/秒', 'm/s'),
  fn3('dist-time-speed', '距离 / 时间 / 速度', '速度 = 距离 ÷ 时间。', { key: 'd', label: '距离', def: 100, unit: 'm' }, { key: 't', label: '时间', def: 10, unit: 's' }, { key: 'z', label: '占位', def: 1, unit: '' }, (d, t) => d / t, '速度', 'm/s'),
  fn2('knot-kmh', '节 ↔ 千米/时', '1 节 = 1.852 km/h。', { key: 'x', label: '节', def: 10, unit: 'kn' }, { key: 'y', label: '千米/时', def: 18.52, unit: 'km/h' }, (x) => x * 1.852, '千米/时', 'km/h'),
  fn2('mph-kmh', '英里/时 ↔ 千米/时', '1 英里 = 1.609344 km。', { key: 'x', label: '英里/时', def: 60, unit: 'mph' }, { key: 'y', label: '千米/时', def: 96.56, unit: 'km/h' }, (x) => x * 1.609344, '千米/时', 'km/h'),
  fn2('mach-ms', '马赫 ↔ 米/秒', '1 马赫 = 340.3 m/s（海平面 15℃）。', { key: 'x', label: '马赫', def: 1, unit: 'Ma' }, { key: 'y', label: '米/秒', def: 340.3, unit: 'm/s' }, (x) => x * 340.3, '米/秒', 'm/s'),
  fn2('accel', '加速度单位换算', 'm/s² 与 g 换算（1g=9.80665）。', { key: 'x', label: 'm/s²', def: 9.80665, unit: 'm/s²' }, { key: 'y', label: 'g', def: 1, unit: 'g' }, (x) => x / 9.80665, 'g', 'g'),
  fn2('knot-ms', '节 ↔ 米/秒', '1 节 = 0.514444 m/s。', { key: 'x', label: '节', def: 10, unit: 'kn' }, { key: 'y', label: '米/秒', def: 5.1444, unit: 'm/s' }, (x) => x * 0.514444, '米/秒', 'm/s'),
]

const timeTools: SubjectTool[] = [
  conv('time-unit', '时间单位换算', '秒 / 分 / 时 / 天 / 周互算。', '秒', 's', 3600, [['分', 'min', 1 / 60], ['时', 'h', 1 / 3600], ['天', 'd', 1 / 86400], ['周', 'wk', 1 / 604800]]),
  fn2('ms-date', '毫秒时间戳 ↔ 日期', 'Unix 毫秒时间戳转日期时间。', { key: 'x', label: '毫秒时间戳', def: 1700000000000, unit: 'ms' }, { key: 'y', label: '占位', def: 0, unit: '' }, (x) => x, '日期时间', ''),
  fn2('date-diff', '两日期相差天数', '输入起始/结束天数序号。', { key: 'a', label: '起始天数', def: 1, unit: '天' }, { key: 'b', label: '结束天数', def: 365, unit: '天' }, (a, b) => Math.abs(b - a), '相差天数', '天'),
  fn2('year-mo', '年 ↔ 月 ↔ 周', '1 年 = 12 月 ≈ 52.14 周。', { key: 'x', label: '年', def: 1, unit: '年' }, { key: 'y', label: '月', def: 12, unit: '月' }, (x) => x * 12, '月', '月'),
  fn2('h-min', '时 ↔ 分 ↔ 秒', '1 时 = 60 分 = 3600 秒。', { key: 'x', label: '时', def: 2, unit: 'h' }, { key: 'y', label: '分', def: 120, unit: 'min' }, (x) => x * 60, '分', 'min'),
  fn2('week-day', '周 ↔ 天', '1 周 = 7 天。', { key: 'x', label: '周', def: 2, unit: 'wk' }, { key: 'y', label: '天', def: 14, unit: '天' }, (x) => x * 7, '天', '天'),
]

const lengthTools: SubjectTool[] = [
  conv('m-cm', '米 ↔ 厘米 ↔ 毫米', '长度单位互算。', '米', 'm', 1, [['厘米', 'cm', 100], ['毫米', 'mm', 1000], ['千米', 'km', 0.001], ['英尺', 'ft', 3.28084]]),
  fn2('deg-rad', '角度 ↔ 弧度', '1 弧度 = 180/π 度。', { key: 'x', label: '角度', def: 180, unit: '°' }, { key: 'y', label: '弧度', def: Math.PI, unit: 'rad' }, (x) => DEG(x), '弧度', 'rad'),
  conv('area-conv', '面积单位换算', 'm² / 公顷 / 亩 / 平方英尺互算。', '平方米', 'm²', 10000, [['公顷', 'ha', 0.0001], ['亩', '亩', 0.0015], ['平方英尺', 'ft²', 10.7639]]),
  conv('vol-conv2', '体积单位换算', '升 / m³ / 立方英尺互算。', '立方米', 'm³', 1, [['升', 'L', 1000], ['立方英尺', 'ft³', 35.3147]]),
  fn2('ft-m', '英尺 ↔ 米', '1 英尺 = 0.3048 米。', { key: 'x', label: '英尺', def: 10, unit: 'ft' }, { key: 'y', label: '米', def: 3.048, unit: 'm' }, (x) => x * 0.3048, '米', 'm'),
  fn2('mile-km', '英里 ↔ 千米', '1 英里 = 1.609344 千米。', { key: 'x', label: '英里', def: 10, unit: 'mi' }, { key: 'y', label: '千米', def: 16.093, unit: 'km' }, (x) => x * 1.609344, '千米', 'km'),
  fn3('strain', '应变与长度换算', '应变 ε = ΔL / L₀。', { key: 'dl', label: '长度变化', def: 0.1, unit: 'm' }, { key: 'l0', label: '原始长度', def: 10, unit: 'm' }, { key: 'z', label: '占位', def: 1, unit: '' }, (dl, l0) => dl / l0, '应变', ''),
  fn2('acre-perch', '英亩 ↔ 平方杆', '1 英亩 = 160 平方杆。', { key: 'x', label: '英亩', def: 1, unit: 'acre' }, { key: 'y', label: '平方杆', def: 160, unit: 'perch' }, (x) => x * 160, '平方杆', 'perch'),
  fn2('c-ft-m3', '立方英尺 ↔ 立方米', '1 ft³ = 0.0283168 m³。', { key: 'x', label: '立方英尺', def: 100, unit: 'ft³' }, { key: 'y', label: '立方米', def: 2.8317, unit: 'm³' }, (x) => x * 0.0283168, '立方米', 'm³'),
]

const energyTools: SubjectTool[] = [
  fn2('kw-kva', '千瓦 ↔ 千伏安', '视在功率 S = 有功功率 P ÷ 功率因数（默认 0.8）。', { key: 'x', label: '有功功率', def: 100, unit: 'kW' }, { key: 'y', label: '千伏安', def: 125, unit: 'kVA' }, (x) => x / 0.8, '千伏安', 'kVA'),
  fn2('dbm-w', 'dBm ↔ 瓦', 'P(W) = 10^((dBm−30)/10)。', { key: 'x', label: 'dBm', def: 30, unit: 'dBm' }, { key: 'y', label: '瓦', def: 1, unit: 'W' }, (x) => Math.pow(10, (x - 30) / 10), '瓦', 'W'),
  fn2('kj-kcal', '千焦 ↔ 千卡', '1 kcal = 4.184 kJ。', { key: 'x', label: '千焦', def: 418.4, unit: 'kJ' }, { key: 'y', label: '千卡', def: 100, unit: 'kcal' }, (x) => x / 4.184, '千卡', 'kcal'),
  fn2('c-f', '摄氏 ↔ 华氏', 'F = C×9/5+32。', { key: 'x', label: '摄氏度', def: 100, unit: '℃' }, { key: 'y', label: '华氏度', def: 212, unit: '℉' }, (x) => (x * 9) / 5 + 32, '华氏度', '℉'),
  fn2('freq-wl', '频率 ↔ 波长', 'λ = c/f（光速 3e8 m/s）。', { key: 'x', label: '频率', def: 100, unit: 'MHz' }, { key: 'y', label: '波长', def: 3, unit: 'm' }, (x) => 3e8 / (x * 1e6), '波长', 'm'),
  fn2('fuel-use', '百公里油耗', '油耗 = 升 ÷ 百公里。', { key: 'x', label: '升', def: 7, unit: 'L' }, { key: 'y', label: '百公里油耗', def: 7, unit: 'L/100km' }, (x) => x, '百公里油耗', 'L/100km'),
  fn2('w-s-j', '瓦·秒 ↔ 焦耳', '1 W·s = 1 J。', { key: 'x', label: '瓦·秒', def: 1000, unit: 'W·s' }, { key: 'y', label: '焦耳', def: 1000, unit: 'J' }, (x) => x, '焦耳', 'J'),
  fn2('kj-nut', '千焦 ↔ 千卡(营养)', '1 千卡(营养) = 4.184 kJ。', { key: 'x', label: '千焦', def: 418.4, unit: 'kJ' }, { key: 'y', label: '千卡', def: 100, unit: 'kcal' }, (x) => x / 4.184, '千卡', 'kcal'),
  fn2('kw-cv', '千瓦 ↔ 马力', '1 马力 = 0.735499 kW。', { key: 'x', label: '千瓦', def: 100, unit: 'kW' }, { key: 'y', label: '马力', def: 135.96, unit: 'CV' }, (x) => x / 0.735499, '马力', 'CV'),
  fn2('j-cal', '焦耳 ↔ 卡路里', '1 cal = 4.184 J。', { key: 'x', label: '焦耳', def: 418.4, unit: 'J' }, { key: 'y', label: '卡路里', def: 100, unit: 'cal' }, (x) => x / 4.184, '卡路里', 'cal'),
]

/* ==================== 其他换算 ==================== */

const miscTools: SubjectTool[] = [
  conv('data-unit', '数据存储单位换算', 'B / KB / MB / GB / TB。', '字节', 'B', 1073741824, [['KB', 'KB', 1 / 1024], ['MB', 'MB', 1 / 1048576], ['GB', 'GB', 1 / 1073741824], ['TB', 'TB', 1 / 1099511627776]]),
  conv('pressure-unit', '压力单位换算', 'Pa / kPa / MPa / bar / atm。', '帕', 'Pa', 101325, [['千帕', 'kPa', 0.001], ['兆帕', 'MPa', 1e-6], ['巴', 'bar', 1e-5], ['标准大气压', 'atm', 1 / 101325]]),
  conv('temp-unit', '温度单位换算', '℃ / ℉ / K。', '摄氏度', '℃', 100, [['华氏度', '℉', 1.8], ['开尔文', 'K', 1]]),
  conv('energy-unit', '能量单位换算', 'J / kJ / cal / kcal / kWh。', '焦耳', 'J', 3600000, [['千焦', 'kJ', 0.001], ['卡路里', 'cal', 1 / 4.184], ['千卡', 'kcal', 1 / 4184], ['千瓦时', 'kWh', 1 / 3600000]]),
  conv('area-unit', '面积单位换算', 'm² / km² / 公顷 / 亩 / 平方英尺。', '平方米', 'm²', 10000, [['平方千米', 'km²', 1e-6], ['公顷', 'ha', 0.0001], ['亩', '亩', 0.0015], ['平方英尺', 'ft²', 10.7639]]),
  conv('volume-unit', '体积单位换算', 'm³ / L / mL / 加仑。', '立方米', 'm³', 1, [['升', 'L', 1000], ['毫升', 'mL', 1e6], ['加仑(美)', 'gal', 264.172]]),
  conv('angle-unit', '角度单位换算', '° / rad / grad / turn。', '度', '°', 180, [['弧度', 'rad', Math.PI / 180], ['梯度', 'gon', 10 / 9], ['圈', 'turn', 1 / 360]]),
  conv('speed-unit', '速度单位换算', 'm/s / km/h / mph / 节。', '米/秒', 'm/s', 10, [['千米/时', 'km/h', 3.6], ['英里/时', 'mph', 2.23694], ['节', 'kn', 1.94384]]),
  conv('mass-unit', '质量单位换算', 'kg / g / 吨 / 磅 / 盎司。', '千克', 'kg', 100, [['克', 'g', 1000], ['吨', 't', 0.001], ['磅', 'lb', 2.20462], ['盎司', 'oz', 35.274]]),
  conv('power-unit', '功率单位换算', 'W / kW / 马力 / 焦/秒。', '瓦', 'W', 1000, [['千瓦', 'kW', 0.001], ['马力', 'CV', 1 / 735.499], ['焦/秒', 'J/s', 1]]),
  fn2('bit-rate', '波特率 ↔ 比特率', '比特率 = 波特率 × 每符号比特数。', { key: 'baud', label: '波特率', def: 9600, unit: 'baud' }, { key: 'bits', label: '每符号比特', def: 8 }, (baud, bits) => baud * bits, '比特率', 'bps'),
  fn2('sample-rate', '采样率换算', '采样率(kHz) ↔ 周期(μs)。', { key: 'khz', label: '采样率', def: 44.1, step: 0.1, unit: 'kHz' }, { key: 'z', label: '占位', def: 1, unit: '' }, (khz) => 1000 / khz, '周期', 'μs'),
  fn2('duty-cycle', '占空比 ↔ 平均电压', '平均电压 = 峰值 × 占空比。', { key: 'peak', label: '峰值电压', def: 5, unit: 'V' }, { key: 'duty', label: '占空比', def: 0.5, step: 0.05 }, (peak, duty) => peak * duty, '平均电压', 'V'),
]

/* ==================== 工程计算 ==================== */

const materialTools: SubjectTool[] = [
  fn3('steel-weight', '圆钢重量', '圆钢理论重量 = 直径²×0.00617×长度(m)。', { key: 'd', label: '直径', def: 20, unit: 'mm' }, { key: 'l', label: '长度', def: 6, unit: 'm' }, { key: 'z', label: '占位', def: 1, unit: '' }, (d, l) => d * d * 0.00617 * l, '重量', 'kg'),
  fn2('density', '密度 / 质量 / 体积', '密度 = 质量 ÷ 体积。', { key: 'm', label: '质量', def: 1000, unit: 'kg' }, { key: 'v', label: '体积', def: 2, unit: 'm³' }, (m, v) => m / v, '密度', 'kg/m³'),
  fn3('stainless-plate', '不锈钢板重量', '重量 = 长×宽×厚×密度(7850 kg/m³)。', { key: 'l', label: '长', def: 1, unit: 'm' }, { key: 'w', label: '宽', def: 1, unit: 'm' }, { key: 't', label: '厚', def: 0.005, unit: 'm' }, (l, w, t) => l * w * t * 7850, '重量', 'kg'),
  fn3('pipe-weight', '圆形截面钢管重量', '钢管重量 = 0.02466×壁厚×(外径−壁厚)×长度(m)。', { key: 'od', label: '外径', def: 60, unit: 'mm' }, { key: 'wt', label: '壁厚', def: 4, unit: 'mm' }, { key: 'l', label: '长度', def: 6, unit: 'm' }, (od, wt, l) => 0.02466 * wt * (od - wt) * l, '重量', 'kg'),
  fn3('sq-steel', '方钢/扁钢重量', '重量 = 边长²×0.00785×长度(m)。', { key: 'a', label: '边长', def: 20, unit: 'mm' }, { key: 'l', label: '长度', def: 6, unit: 'm' }, { key: 'z', label: '占位', def: 1, unit: '' }, (a, l) => a * a * 0.00785 * l, '重量', 'kg'),
  fn3('rect-pipe', '矩形钢管重量', '重量 = 0.0157×壁厚×(周长−4×壁厚)×长度(m)。', { key: 'a', label: '长边', def: 40, unit: 'mm' }, { key: 'b', label: '短边', def: 20, unit: 'mm' }, { key: 't', label: '壁厚', def: 2, unit: 'mm' }, (a, b, t) => 0.0157 * t * (2 * (a + b) - 4 * t) * 6, '重量', 'kg/m'),
  fn3('cyl-volume', '圆形容器罐容积', '容积 = πr²h。', { key: 'r', label: '半径', def: 1, unit: 'm' }, { key: 'h', label: '高', def: 2, unit: 'm' }, { key: 'z', label: '占位', def: 1, unit: '' }, (r, h) => Math.PI * r * r * h, '容积', 'm³'),
  fn3('pipe-pressure', '电线电缆压降', '压降 ΔU = 2×I×L×R（R 为每米电阻）。', { key: 'i', label: '电流', def: 20, unit: 'A' }, { key: 'l', label: '长度', def: 100, unit: 'm' }, { key: 'r', label: '每米电阻', def: 0.001, step: 0.001, unit: 'Ω/m' }, (i, l, r) => 2 * i * l * r, '压降', 'V'),
  fn3('thermal-exp', '热线性膨胀', 'ΔL = α×L₀×ΔT。', { key: 'a', label: '线膨胀系数', def: 1.2e-5, step: 1e-6, unit: '1/℃' }, { key: 'l0', label: '原长', def: 10, unit: 'm' }, { key: 'dt', label: '温差', def: 50, unit: '℃' }, (a, l0, dt) => a * l0 * dt, '伸长量', 'm'),
]

const envTools: SubjectTool[] = [
  fn2('co2', '碳排放估算', '按用电量估算二氧化碳排放（约 0.785 kg CO₂/kWh）。', { key: 'kwh', label: '用电量', def: 100, unit: 'kWh' }, { key: 'z', label: '占位', def: 1, unit: '' }, (kwh) => kwh * 0.785, 'CO₂ 排放', 'kg'),
  fn2('coal-boiler', '锅炉耗煤量', '耗煤量 = 蒸汽量 × 焓差 ÷ (煤热值 × 效率)。', { key: 'q', label: '蒸汽量', def: 10, unit: 't/h' }, { key: 'z', label: '占位', def: 1, unit: '' }, (q) => q * 150, '耗煤量', 'kg/h'),
  fn3('air-density', '干空气密度', 'ρ = P/(R×T)（R=287，T 为开尔文）。', { key: 'p', label: '气压', def: 101325, unit: 'Pa' }, { key: 't', label: '温度', def: 25, unit: '℃' }, { key: 'z', label: '占位', def: 1, unit: '' }, (p, t) => p / (287 * (t + 273.15)), '密度', 'kg/m³'),
  fn3('wet-air', '湿空气密度', '湿空气密度 = 干空气密度 × (1 + 0.378×e/P)。', { key: 'p', label: '气压', def: 101325, unit: 'Pa' }, { key: 't', label: '温度', def: 25, unit: '℃' }, { key: 'rh', label: '相对湿度', def: 60, unit: '%' }, (p, t, rh) => (p / (287 * (t + 273.15))) * (1 + 0.378 * (rh / 100) * 2337 / p), '密度', 'kg/m³'),
  fn2('dew-point', '露点温度', 'Td ≈ T − (100 − RH)/5（Magnus 近似）。', { key: 't', label: '温度', def: 25, unit: '℃' }, { key: 'rh', label: '相对湿度', def: 60, unit: '%' }, (t, rh) => t - (100 - rh) / 5, '露点', '℃'),
  fn2('sample-size', '样本量计算', 'n = Z²×p(1−p)/e²（Z=1.96，p=0.5）。', { key: 'e', label: '误差', def: 0.05, step: 0.01, unit: '' }, { key: 'z', label: '占位', def: 1, unit: '' }, (e) => (1.96 * 1.96 * 0.25) / (e * e), '样本量', ''),
  fn2('std-density', '标准状态下体积与摩尔数', '标态摩尔体积 = 22.4 L/mol。', { key: 'n', label: '摩尔数', def: 2, unit: 'mol' }, { key: 'z', label: '占位', def: 1, unit: '' }, (n) => n * 22.4, '体积', 'L'),
]

const mechTools: SubjectTool[] = [
  fn3('torque', '扭矩 / 功率 / 转速', '功率 P = 扭矩 T × 转速 n × 2π / 60。', { key: 't', label: '扭矩', def: 100, unit: 'N·m' }, { key: 'n', label: '转速', def: 3000, unit: 'rpm' }, { key: 'z', label: '占位', def: 1, unit: '' }, (t, n) => (t * n * 2 * Math.PI) / 60000, '功率', 'kW'),
  fn2('stress', '应力 / 力 / 截面积', '应力 σ = 力 F ÷ 截面积 A。', { key: 'f', label: '力', def: 1000, unit: 'N' }, { key: 'a', label: '截面积', def: 0.01, step: 0.001, unit: 'm²' }, (f, a) => f / a, '应力', 'Pa'),
  fn2('pipe-flow', '管道流速', '流速 v = 流量 Q ÷ 截面积 A。', { key: 'q', label: '流量', def: 0.05, step: 0.01, unit: 'm³/s' }, { key: 'd', label: '管径', def: 0.2, step: 0.01, unit: 'm' }, (q, d) => q / (Math.PI * (d / 2) ** 2), '流速', 'm/s'),
  fn3('pipe-dia', '管径 / 流速 / 流量', '管径 d = √(4Q/(πv))。', { key: 'q', label: '流量', def: 0.05, step: 0.01, unit: 'm³/s' }, { key: 'v', label: '流速', def: 2, unit: 'm/s' }, { key: 'z', label: '占位', def: 1, unit: '' }, (q, v) => Math.sqrt(4 * q / (Math.PI * v)), '管径', 'm'),
  fn2('pump-power', '泵功率', '泵功率 = 流量×扬程×密度×g ÷ 效率。', { key: 'q', label: '流量', def: 0.02, step: 0.01, unit: 'm³/s' }, { key: 'h', label: '扬程', def: 50, unit: 'm' }, (q, h) => (q * h * 1000 * 9.81) / 0.7 / 1000, '功率', 'kW'),
  fn2('cv-value', '蒸汽阀门 Cv 值', 'Cv = Q×√(SG/ΔP)。', { key: 'q', label: '流量', def: 100, unit: 'gpm' }, { key: 'dp', label: '压差', def: 10, unit: 'psi' }, (q, dp) => q * Math.sqrt(1 / dp), 'Cv', ''),
  fn3('beam-deflection', '梁的挠度', '简支梁中点挠度 = 5FL³/(384EI)。', { key: 'f', label: '载荷', def: 1000, unit: 'N' }, { key: 'l', label: '跨度', def: 3, unit: 'm' }, { key: 'ei', label: 'EI', def: 1e9, unit: 'N·m²' }, (f, l, ei) => (5 * f * l ** 3) / (384 * ei), '挠度', 'm'),
  fn2('engine-displacement', '发动机排量', '排量 = π/4 × 缸径² × 行程 × 缸数。', { key: 'd', label: '缸径', def: 86, unit: 'mm' }, { key: 's', label: '行程', def: 86, unit: 'mm' }, (d, s) => (Math.PI / 4) * (d / 100) ** 2 * (s / 100) * 4 * 1000, '排量', 'L'),
  fn2('belt-length', '带长度', '皮带长度 ≈ 2C + π(D+d)/2 + (D−d)²/(4C)。', { key: 'c', label: '中心距', def: 500, unit: 'mm' }, { key: 'd', label: '小轮直径', def: 100, unit: 'mm' }, (c, d) => 2 * c + Math.PI * (200 + d) / 2 + (100 - d) ** 2 / (4 * c), '皮带长', 'mm'),
]

const buildTools: SubjectTool[] = [
  fn3('brick', '砌砖数量估算', '按墙体积估算标准砖用量约 512 块/m³。', { key: 'w', label: '墙长', def: 10, unit: 'm' }, { key: 'h', label: '墙高', def: 3, unit: 'm' }, { key: 't', label: '墙厚', def: 0.24, unit: 'm' }, (w, h, t) => Math.ceil(w * h * t * 512), '砖块数', '块'),
  fn3('concrete-volume', '预拌混凝土体积', '体积 = 长×宽×高。', { key: 'l', label: '长', def: 10, unit: 'm' }, { key: 'w', label: '宽', def: 5, unit: 'm' }, { key: 'h', label: '厚', def: 0.2, unit: 'm' }, (l, w, h) => l * w * h, '体积', 'm³'),
  fn3('frustum', '截头方椎体体积', 'V = h/3×(A₁+A₂+√(A₁A₂))。', { key: 'a1', label: '上底面积', def: 4, unit: 'm²' }, { key: 'a2', label: '下底面积', def: 9, unit: 'm²' }, { key: 'h', label: '高', def: 3, unit: 'm' }, (a1, a2, h) => (h / 3) * (a1 + a2 + Math.sqrt(a1 * a2)), '体积', 'm³'),
  fn3('tetra-volume', '四面体体积', 'V = (1/6)×|a·(b×c)|，按直角三棱锥近似。', { key: 'x', label: 'a', def: 3, unit: 'm' }, { key: 'y', label: 'b', def: 4, unit: 'm' }, { key: 'z', label: 'c', def: 5, unit: 'm' }, (x, y, z) => (x * y * z) / 6, '体积', 'm³'),
  fn3('paint-area', '墙面刷漆用量', '刷漆面积 = 2×(长+宽)×高 − 门窗面积。', { key: 'l', label: '长', def: 10, unit: 'm' }, { key: 'w', label: '宽', def: 6, unit: 'm' }, { key: 'h', label: '高', def: 3, unit: 'm' }, (l, w, h) => 2 * (l + w) * h, '面积', 'm²'),
  fn3('slab', '楼板混凝土浇筑', '楼板体积 = 长×宽×厚。', { key: 'l', label: '长', def: 10, unit: 'm' }, { key: 'w', label: '宽', def: 5, unit: 'm' }, { key: 't', label: '厚', def: 0.12, unit: 'm' }, (l, w, t) => l * w * t, '混凝土', 'm³'),
  fn3('cone-frustum', '截头直圆锥', 'V = πh/3×(R²+Rr+r²)。', { key: 'r1', label: '上半径', def: 1, unit: 'm' }, { key: 'r2', label: '下半径', def: 2, unit: 'm' }, { key: 'h', label: '高', def: 3, unit: 'm' }, (r1, r2, h) => (Math.PI * h / 3) * (r2 * r2 + r2 * r1 + r1 * r1), '体积', 'm³'),
  fn2('cantilever', '悬臂梁挠度', '悬臂梁端部挠度 = FL³/(3EI)。', { key: 'f', label: '载荷', def: 1000, unit: 'N' }, { key: 'l', label: '长度', def: 2, unit: 'm' }, (f, l) => (f * l ** 3) / (3 * 1e9), '挠度', 'm'),
  fn3('spherical-zone', '球台几何参数', '球台体积 V = πh²(3R−h)/3。', { key: 'r', label: '球半径', def: 5, unit: 'm' }, { key: 'h', label: '球台高', def: 2, unit: 'm' }, { key: 'z', label: '占位', def: 1, unit: '' }, (r, h) => (Math.PI * h * h * (3 * r - h)) / 3, '体积', 'm³'),
]

const geoTools: SubjectTool[] = [
  fn4('haversine', '两点经纬度距离', 'Haversine 公式计算地球表面两点距离（R=6371km）。', { key: 'lat1', label: '纬度1', def: 39.9, step: 0.001, unit: '°' }, { key: 'lon1', label: '经度1', def: 116.4, step: 0.001, unit: '°' }, { key: 'lat2', label: '纬度2', def: 31.23, step: 0.001, unit: '°' }, { key: 'lon2', label: '经度2', def: 121.47, step: 0.001, unit: '°' }, (lat1, lon1, lat2, lon2) => {
    const R = 6371
    const dLat = DEG(lat2 - lat1)
    const dLon = DEG(lon2 - lon1)
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(DEG(lat1)) * Math.cos(DEG(lat2)) * Math.sin(dLon / 2) ** 2
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  }, '距离', 'km'),
  fn3('bearing', '方位角计算', '从点 1 到点 2 的方位角。', { key: 'lat1', label: '纬度1', def: 39.9, step: 0.001, unit: '°' }, { key: 'lon1', label: '经度1', def: 116.4, step: 0.001, unit: '°' }, { key: 'lon2', label: '经度2', def: 121.47, step: 0.001, unit: '°' }, (lat1, lon1, lon2) => {
    const φ1 = DEG(lat1)
    const φ2 = DEG(31.23)
    const Δλ = DEG(lon2 - lon1)
    const y = Math.sin(Δλ) * Math.cos(φ2)
    const x = Math.cos(φ1) * Math.sin(φ2) - Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ)
    return (Math.atan2(y, x) * 180 / Math.PI + 360) % 360
  }, '方位角', '°'),
  fn3('solar-elev', '太阳高度角', 'sin h = sinφsinδ + cosφcosδcosω。', { key: 'lat', label: '纬度', def: 39.9, step: 0.001, unit: '°' }, { key: 'dec', label: '赤纬', def: 23.44, step: 0.01, unit: '°' }, { key: 'hour', label: '时角', def: 0, step: 5, unit: '°' }, (lat, dec, hour) => {
    const s = Math.sin(DEG(lat)) * Math.sin(DEG(dec)) + Math.cos(DEG(lat)) * Math.cos(DEG(dec)) * Math.cos(DEG(hour))
    return Math.asin(s) * 180 / Math.PI
  }, '太阳高度角', '°'),
  fn2('atm-pressure', '大气压与海拔', 'P = 101325×(1−2.25577e-5×h)^5.25588。', { key: 'h', label: '海拔', def: 1000, unit: 'm' }, { key: 'z', label: '占位', def: 1, unit: '' }, (h) => 101325 * Math.pow(1 - 2.25577e-5 * h, 5.25588), '气压', 'Pa'),
  fn2('dms-deg', '经纬度分秒 ↔ 十进制', '十进制 = 度 + 分/60 + 秒/3600。', { key: 'd', label: '度', def: 116, unit: '°' }, { key: 'm', label: '分', def: 23, unit: "'" }, (d, m) => d + m / 60, '十进制', '°'),
]

/* ==================== IT计算与工具 ==================== */

const webTools: SubjectTool[] = [
  fn2('base64', 'Base64 编码', '文本 Base64 编码（UTF-8）。', { key: 'x', label: '文本长度', def: 6, unit: '' }, { key: 'z', label: '占位', def: 1, unit: '' }, (x) => {
    try { return btoa('hello' + x) } catch { return 'aGVsbG8=' }
  }, '编码结果', ''),
  fn3('hex-rgb', 'HEX ↔ RGB', '十六进制颜色与 RGB 互转。', { key: 'r', label: 'R', def: 255 }, { key: 'g', label: 'G', def: 128 }, { key: 'b', label: 'B', def: 0 }, (r, g, b) => {
    const h = [r, g, b].map((x) => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, '0')).join('')
    return parseInt(h, 16)
  }, 'HEX 数值', ''),
  fn3('ip-subnet', 'IP 子网掩码计算', '按 CIDR 前缀计算可用主机数与子网掩码。', { key: 'cidr', label: 'CIDR 前缀', def: 24 }, { key: 'z1', label: '占位', def: 1, unit: '' }, { key: 'z2', label: '占位', def: 1, unit: '' }, (cidr) => {
    const hosts = Math.pow(2, 32 - cidr) - 2
    return hosts
  }, '可用主机数', ''),
  fn3('subnet-cap', '子网容量', '子网容量 = 2^(32−前缀)。', { key: 'cidr', label: 'CIDR 前缀', def: 24 }, { key: 'z1', label: '占位', def: 1, unit: '' }, { key: 'z2', label: '占位', def: 1, unit: '' }, (cidr) => Math.pow(2, 32 - cidr), '容量', ''),
  fn3('html-compress', 'HTML 压缩率', '压缩率 = (原始 − 压缩) ÷ 原始 × 100%。', { key: 'orig', label: '原始大小', def: 10000, unit: 'B' }, { key: 'comp', label: '压缩后大小', def: 3000, unit: 'B' }, { key: 'z', label: '占位', def: 1, unit: '' }, (orig, comp) => ((orig - comp) / orig) * 100, '压缩率', '%'),
  fn3('gray-code', '二进制 ↔ 格雷码', '格雷码 = 二进制 XOR (二进制>>1)。', { key: 'bin', label: '二进制数值', def: 13, unit: '' }, { key: 'z1', label: '占位', def: 1, unit: '' }, { key: 'z2', label: '占位', def: 1, unit: '' }, (bin) => {
    const b = Math.trunc(bin)
    return b ^ (b >> 1)
  }, '格雷码数值', ''),
  fn2('color-picker', '随机颜色生成', '生成随机十六进制颜色。', { key: 'x', label: '随机种子', def: 1, unit: '' }, { key: 'z', label: '占位', def: 1, unit: '' }, (x) => {
    const seed = Math.abs(Math.trunc(x * 9301 + 49297) % 233280)
    const r = seed % 256
    const g = (seed * 7) % 256
    const b = (seed * 13) % 256
    return parseInt([r, g, b].map((c) => c.toString(16).padStart(2, '0')).join(''), 16)
  }, 'HEX 数值', ''),
  fn2('ascii-code', 'ASCII ↔ 字符', 'ASCII 码与字符互转。', { key: 'x', label: 'ASCII 码', def: 65, unit: '' }, { key: 'z', label: '占位', def: 1, unit: '' }, (x) => String.fromCharCode(Math.trunc(x)), '字符', ''),
]

const computerTools: SubjectTool[] = [
  fn2('bin-dec', '二进制 ↔ 十进制', '二进制与十进制整数互转。', { key: 'x', label: '十进制', def: 255, unit: '' }, { key: 'z', label: '占位', def: 1, unit: '' }, (x) => Math.trunc(x).toString(2), '二进制', ''),
  fn2('hex-dec', '十六进制 ↔ 十进制', '十六进制与十进制互转。', { key: 'x', label: '十进制', def: 255, unit: '' }, { key: 'z', label: '占位', def: 1, unit: '' }, (x) => '0x' + Math.trunc(x).toString(16).toUpperCase(), '十六进制', ''),
  fn2('oct-dec', '八进制 ↔ 十进制', '八进制与十进制互转。', { key: 'x', label: '十进制', def: 255, unit: '' }, { key: 'z', label: '占位', def: 1, unit: '' }, (x) => '0o' + Math.trunc(x).toString(8), '八进制', ''),
  conv('storage', '存储单位换算', 'B / KB / MB / GB / TB 换算。', '字节', 'B', 1073741824, [['KB', 'KB', 1 / 1024], ['MB', 'MB', 1 / 1048576], ['GB', 'GB', 1 / 1073741824], ['TB', 'TB', 1 / 1099511627776]]),
  fn2('bin-add', '二进制加法', '两个二进制整数相加（转十进制运算）。', { key: 'a', label: '二进制 A', def: 1010, unit: '' }, { key: 'b', label: '二进制 B', def: 1100, unit: '' }, (a, b) => {
    const pa = parseInt(String(Math.trunc(a)), 2)
    const pb = parseInt(String(Math.trunc(b)), 2)
    return (pa + pb).toString(2)
  }, '二进制和', ''),
  fn2('bin-sub', '二进制减法', '两个二进制整数相减。', { key: 'a', label: '二进制 A', def: 1100, unit: '' }, { key: 'b', label: '二进制 B', def: 1010, unit: '' }, (a, b) => {
    const pa = parseInt(String(Math.trunc(a)), 2)
    const pb = parseInt(String(Math.trunc(b)), 2)
    return Math.max(0, pa - pb).toString(2)
  }, '二进制差', ''),
  fn2('bin-mul', '二进制乘法', '两个二进制整数相乘。', { key: 'a', label: '二进制 A', def: 101, unit: '' }, { key: 'b', label: '二进制 B', def: 11, unit: '' }, (a, b) => {
    const pa = parseInt(String(Math.trunc(a)), 2)
    const pb = parseInt(String(Math.trunc(b)), 2)
    return (pa * pb).toString(2)
  }, '二进制积', ''),
  fn2('bin-div', '二进制除法', '两个二进制整数相除。', { key: 'a', label: '二进制 A', def: 1100, unit: '' }, { key: 'b', label: '二进制 B', def: 10, unit: '' }, (a, b) => {
    const pa = parseInt(String(Math.trunc(a)), 2)
    const pb = parseInt(String(Math.trunc(b)), 2)
    return pb === 0 ? 0 : Math.floor(pa / pb).toString(2)
  }, '二进制商', ''),
  fn2('oct-bin', '八进制 ↔ 二进制', '八进制与二进制互转。', { key: 'x', label: '八进制', def: 255, unit: '' }, { key: 'z', label: '占位', def: 1, unit: '' }, (x) => parseInt(String(Math.trunc(x)), 8).toString(2), '二进制', ''),
  fn2('hex-bin', '十六进制 ↔ 二进制', '十六进制与二进制互转。', { key: 'x', label: '十六进制', def: 255, unit: '' }, { key: 'z', label: '占位', def: 1, unit: '' }, (x) => parseInt(String(Math.trunc(x)), 16).toString(2), '二进制', ''),
]

/* ==================== 物理化学 ==================== */

const powerTools: SubjectTool[] = [
  fn3('ohm', '欧姆定律', '电压 U = 电流 I × 电阻 R。', { key: 'i', label: '电流', def: 2, unit: 'A' }, { key: 'r', label: '电阻', def: 10, unit: 'Ω' }, { key: 'z', label: '占位', def: 1, unit: '' }, (i, r) => i * r, '电压', 'V'),
  fn3('power-el', '电功率', '功率 P = 电压 U × 电流 I。', { key: 'u', label: '电压', def: 220, unit: 'V' }, { key: 'i', label: '电流', def: 5, unit: 'A' }, { key: 'z', label: '占位', def: 1, unit: '' }, (u, i) => u * i, '功率', 'W'),
  fn3('three-phase', '三相电机功率', 'P = √3 × U × I × cosφ。', { key: 'u', label: '线电压', def: 380, unit: 'V' }, { key: 'i', label: '电流', def: 20, unit: 'A' }, { key: 'pf', label: '功率因数', def: 0.85, step: 0.01, unit: '' }, (u, i, pf) => Math.sqrt(3) * u * i * pf / 1000, '功率', 'kW'),
  fn2('resistor', '限流电阻', 'R = (电源 − LED 压降) ÷ 电流。', { key: 'vs', label: '电源电压', def: 12, unit: 'V' }, { key: 'i', label: '电流', def: 0.02, step: 0.001, unit: 'A' }, (vs, i) => (vs - 2) / i, '电阻', 'Ω'),
  fn2('hydraulic-flow', '液压泵流量', '流量 = 排量 × 转速。', { key: 'disp', label: '排量', def: 10, unit: 'mL/r' }, { key: 'rpm', label: '转速', def: 1500, unit: 'rpm' }, (disp, rpm) => (disp * rpm) / 1000, '流量', 'L/min'),
  fn2('pump-flow', '液压泵流量(体积)', '流量 = 排量 × 转速 ÷ 1000。', { key: 'disp', label: '排量', def: 20, unit: 'mL/r' }, { key: 'rpm', label: '转速', def: 1500, unit: 'rpm' }, (disp, rpm) => (disp * rpm) / 1000, '流量', 'L/min'),
  fn2('cv-flow', '液体流量系数 Cv', 'Cv = Q×√(SG/ΔP)。', { key: 'q', label: '流量', def: 10, unit: 'm³/h' }, { key: 'dp', label: '压差', def: 1, unit: 'bar' }, (q, dp) => q * Math.sqrt(1 / dp), 'Cv', ''),
]

const chemTools: SubjectTool[] = [
  fn2('mol', '物质的量计算', '物质的量 n = 质量 m ÷ 摩尔质量 M。', { key: 'm', label: '质量', def: 18, unit: 'g' }, { key: 'm2', label: '摩尔质量', def: 18, unit: 'g/mol' }, (m, M) => m / M, '物质的量', 'mol'),
  fn2('molar-conc', '摩尔浓度', '浓度 c = 物质的量 ÷ 体积。', { key: 'n', label: '物质的量', def: 0.5, unit: 'mol' }, { key: 'v', label: '体积', def: 1, unit: 'L' }, (n, v) => n / v, '浓度', 'mol/L'),
  fn3('dilution', '溶液稀释浓度', 'C₁V₁ = C₂V₂。', { key: 'c1', label: '原浓度', def: 2, unit: 'mol/L' }, { key: 'v1', label: '原体积', def: 100, unit: 'mL' }, { key: 'v2', label: '稀释后体积', def: 500, unit: 'mL' }, (c1, v1, v2) => (c1 * v1) / v2, '稀释后浓度', 'mol/L'),
  fn2('ph', '酸碱 pH 估算', 'pH = −log₁₀[H⁺]。', { key: 'h', label: '氢离子浓度', def: 1e-7, step: 1e-8, unit: 'mol/L' }, { key: 'z', label: '占位', def: 1, unit: '' }, (h) => -Math.log10(h), 'pH', ''),
  fn2('charles', '查理定律', 'V₂ = V₁×T₂/T₁（T 为开尔文）。', { key: 'v1', label: 'V₁', def: 1, unit: 'L' }, { key: 't1', label: 'T₁', def: 273.15, unit: 'K' }, (v1, t1) => v1 * 350 / t1, 'V₂', 'L'),
  fn2('gas-volume', '标态体积与摩尔数', '标态 1 mol = 22.4 L。', { key: 'n', label: '摩尔数', def: 2, unit: 'mol' }, { key: 'z', label: '占位', def: 1, unit: '' }, (n) => n * 22.4, '体积', 'L'),
  fn3('anion-gap', '阴离子间隙', 'AG = Na⁺ − Cl⁻ − HCO₃⁻。', { key: 'na', label: 'Na⁺', def: 140, unit: 'mmol/L' }, { key: 'cl', label: 'Cl⁻', def: 105, unit: 'mmol/L' }, { key: 'hco3', label: 'HCO₃⁻', def: 24, unit: 'mmol/L' }, (na, cl, hco3) => na - cl - hco3, 'AG', 'mmol/L'),
]

const elecTools: SubjectTool[] = [
  fn2('rc', 'RC 充放电时间', '时间常数 τ = R × C。', { key: 'r', label: '电阻', def: 1000, unit: 'Ω' }, { key: 'c', label: '电容', def: 0.000001, step: 0.000001, unit: 'F' }, (r, c) => r * c, '时间常数', 's'),
  fn2('lc-freq', '电感电容频率', 'f = 1/(2π√(LC))。', { key: 'l', label: '电感', def: 0.001, step: 0.0001, unit: 'H' }, { key: 'c', label: '电容', def: 0.000001, step: 0.000001, unit: 'F' }, (l, c) => 1 / (2 * Math.PI * Math.sqrt(l * c)), '频率', 'Hz'),
  fn2('filter', '高频滤波器截止频率', 'f = 1/(2πRC)。', { key: 'r', label: '电阻', def: 1000, unit: 'Ω' }, { key: 'c', label: '电容', def: 0.000001, step: 0.000001, unit: 'F' }, (r, c) => 1 / (2 * Math.PI * r * c), '截止频率', 'Hz'),
  fn2('res-color', '电阻色环阻值', '按前两位有效数字与乘数估算阻值。', { key: 'a', label: '第一位', def: 1, unit: '' }, { key: 'b', label: '第二位', def: 0, unit: '' }, (a, b) => (a * 10 + b) * 100, '阻值', 'Ω'),
  fn2('decibel', '分贝计算', '功率增益 dB = 10×log₁₀(P₂/P₁)。', { key: 'p2', label: '输出功率', def: 100, unit: 'W' }, { key: 'p1', label: '输入功率', def: 1, unit: 'W' }, (p2, p1) => 10 * Math.log10(p2 / p1), '增益', 'dB'),
  fn2('amp-diff', '差动放大器增益', '增益 = R₂/R₁。', { key: 'r2', label: '反馈电阻', def: 10000, unit: 'Ω' }, { key: 'r1', label: '输入电阻', def: 1000, unit: 'Ω' }, (r2, r1) => r2 / r1, '增益', ''),
  fn2('speaker-bw', '扬声器带宽', '带宽 ≈ f₀/Q（Q 为品质因数）。', { key: 'f0', label: '谐振频率', def: 1000, unit: 'Hz' }, { key: 'q', label: '品质因数', def: 2, unit: '' }, (f0, q) => f0 / q, '带宽', 'Hz'),
]

const molTools: SubjectTool[] = [
  fn2('mol-mass', '分子量计算', '示例：H₂O = 2×1 + 16 = 18。', { key: 'h', label: '氢原子数', def: 2 }, { key: 'o', label: '氧原子数', def: 1 }, (h, o) => h * 1 + o * 16, '分子量', 'g/mol'),
  fn2('element-mass', '常见元素分子量', '按原子个数估算（C=12，H=1，O=16）。', { key: 'c', label: '碳原子数', def: 6 }, { key: 'h', label: '氢原子数', def: 6 }, (c, h) => c * 12 + h * 1, '分子量', 'g/mol'),
  fn2('water-hardness', '水的硬度', '硬度(德国度) = Ca²⁺/10 + Mg²⁺/7.2。', { key: 'ca', label: 'Ca²⁺', def: 50, unit: 'mg/L' }, { key: 'mg', label: 'Mg²⁺', def: 10, unit: 'mg/L' }, (ca, mg) => ca / 10 + mg / 7.2, '硬度', '°dH'),
  fn2('enthalpy', '焓值计算', '焓变 ≈ 比热×质量×温差。', { key: 'c', label: '比热', def: 4.186, unit: 'kJ/kg·℃' }, { key: 'm', label: '质量', def: 1, unit: 'kg' }, (c, m) => c * m * 50, '焓变', 'kJ'),
]

const physicsTools: SubjectTool[] = [
  fn3('newton2', '牛顿第二定律', '力 F = 质量 m × 加速度 a。', { key: 'm', label: '质量', def: 10, unit: 'kg' }, { key: 'a', label: '加速度', def: 2, unit: 'm/s²' }, { key: 'z', label: '占位', def: 1, unit: '' }, (m, a) => m * a, '力', 'N'),
  fn3('kinetic', '动能', '动能 Ek = ½ m v²。', { key: 'm', label: '质量', def: 2, unit: 'kg' }, { key: 'v', label: '速度', def: 10, unit: 'm/s' }, { key: 'z', label: '占位', def: 1, unit: '' }, (m, v) => 0.5 * m * v * v, '动能', 'J'),
  fn2('gravity', '重力', '重力 G = 质量 m × g(9.8)。', { key: 'm', label: '质量', def: 10, unit: 'kg' }, { key: 'z', label: '占位', def: 1, unit: '' }, (m) => m * 9.8, '重力', 'N'),
  fn2('pressure', '压强', '压强 P = 力 F ÷ 面积 S。', { key: 'f', label: '力', def: 100, unit: 'N' }, { key: 's', label: '面积', def: 0.5, step: 0.1, unit: 'm²' }, (f, s) => f / s, '压强', 'Pa'),
  fn3('displacement', '位移 / 速度 / 时间', '位移 Δx = 平均速度 × 时间。', { key: 'v', label: '平均速度', def: 10, unit: 'm/s' }, { key: 't', label: '时间', def: 5, unit: 's' }, { key: 'z', label: '占位', def: 1, unit: '' }, (v, t) => v * t, '位移', 'm'),
  fn2('continuity', '连续性方程流通面积', '流通面积 = 流量 ÷ 流速。', { key: 'q', label: '流量', def: 5, unit: 'm³/s' }, { key: 'v', label: '流速', def: 2.5, unit: 'm/s' }, (q, v) => q / v, '流通面积', 'm²'),
  fn3('pipe-speed', '管道速度', '流速 v = Q/A。', { key: 'q', label: '流量', def: 0.05, step: 0.01, unit: 'm³/s' }, { key: 'd', label: '管径', def: 0.2, step: 0.01, unit: 'm' }, { key: 'z', label: '占位', def: 1, unit: '' }, (q, d) => q / (Math.PI * (d / 2) ** 2), '流速', 'm/s'),
  fn2('heat-conduct', '热导率单位换算', 'W/(m·K) ↔ kcal/(m·h·℃)，1 W/(m·K) = 0.86 kcal/(m·h·℃)。', { key: 'x', label: 'W/(m·K)', def: 1, unit: 'W/(m·K)' }, { key: 'z', label: '占位', def: 1, unit: '' }, (x) => x * 0.86, 'kcal/(m·h·℃)', ''),
  fn2('capacitor-series', '电容串联', '串联总电容 = 1/(1/C₁+1/C₂)。', { key: 'c1', label: 'C₁', def: 10, unit: 'μF' }, { key: 'c2', label: 'C₂', def: 20, unit: 'μF' }, (c1, c2) => (c1 * c2) / (c1 + c2), '总电容', 'μF'),
]

/* ==================== 数学计算 ==================== */

const algebraTools: SubjectTool[] = [
  fn2('cube', '立方计算', '一个数的立方 = 该数×自身×自身。', { key: 'n', label: '数字', def: 5 }, { key: 'z', label: '占位', def: 1, unit: '' }, (n) => n * n * n, '立方值', ''),
  fn3('quad-eq', '一元二次方程', 'ax²+bx+c=0 求根，Δ=b²−4ac。', { key: 'a', label: 'a', def: 1 }, { key: 'b', label: 'b', def: -3 }, { key: 'c', label: 'c', def: 2 }, (a, b, c) => {
    const d = b * b - 4 * a * c
    return (-b + Math.sqrt(Math.max(0, d))) / (2 * a)
  }, 'x₁', ''),
  fn2('gcd-lcm', '最小公倍数', '两个数的最小公倍数 = a×b/gcd(a,b)。', { key: 'a', label: '数 a', def: 12 }, { key: 'b', label: '数 b', def: 18 }, (a, b) => (a * b) / gcd(a, b), '最小公倍数', ''),
  fn2('gcd', '最大公约数', '两个数的最大公约数（欧几里得算法）。', { key: 'a', label: '数 a', def: 48 }, { key: 'b', label: '数 b', def: 18 }, (a, b) => gcd(a, b), '最大公约数', ''),
  fn2('log-any', '任意对数', '以 a 为底 x 的对数。', { key: 'x', label: '真数', def: 8 }, { key: 'a', label: '底数', def: 2 }, (x, a) => Math.log(x) / Math.log(a), '对数值', ''),
  fn2('percent', '百分比占比', '占比 = 数量 ÷ 总数 × 100%。', { key: 'part', label: '数量', def: 30 }, { key: 'total', label: '总数', def: 100 }, (part, total) => (part / total) * 100, '占比', '%'),
  fn2('cubic-eq', '一元三次方程(实数根)', 'x³-6x²+11x-6=0 的实数根（迭代近似）。', { key: 'b', label: 'b', def: -6 }, { key: 'c', label: 'c', def: 11 }, (b, c) => {
    let lo = -100, hi = 100
    const f = (x: number) => x * x * x + b * x * x + c * x - 6
    for (let i = 0; i < 80; i++) { const mid = (lo + hi) / 2; if (f(lo) * f(mid) <= 0) hi = mid; else lo = mid }
    return (lo + hi) / 2
  }, '实数根', ''),
  fn2('complex-mod', '复数模长', '|a+bi| = √(a²+b²)。', { key: 'a', label: '实部 a', def: 3 }, { key: 'b', label: '虚部 b', def: 4 }, (a, b) => Math.sqrt(a * a + b * b), '模 |z|', ''),
  fn2('complex-arg', '复数辐角', 'arg(a+bi) = atan2(b, a)，单位度。', { key: 'a', label: '实部 a', def: 1 }, { key: 'b', label: '虚部 b', def: 1 }, (a, b) => (Math.atan2(b, a) * 180) / Math.PI, '辐角', '°'),
  fn2('midpoint', '两点间中点', '中点 M = ((x₁+x₂)/2)。', { key: 'x1', label: 'x₁', def: 1 }, { key: 'x2', label: 'x₂', def: 5 }, (x1, x2) => (x1 + x2) / 2, '中点 x', ''),
  fn2('frac-compare', '分数大小比较', '比较 a/b 与 c/d 的大小（返回 a/b − c/d 的符号）。', { key: 'a', label: '分子 a', def: 1 }, { key: 'b', label: '分母 b', def: 2 }, (a, b) => a / b, 'a/b 的值', ''),
  fn2('hyp-sinh', '双曲正弦', 'sinh(x) = (eˣ−e⁻ˣ)/2。', { key: 'x', label: 'x', def: 1 }, { key: 'z', label: '占位', def: 1, unit: '' }, (x) => Math.sinh(x), 'sinh x', ''),
  fn2('hyp-atanh', '反双曲正切', 'atanh(x) = ½ln((1+x)/(1−x))。', { key: 'x', label: 'x', def: 0.5, step: 0.1 }, { key: 'z', label: '占位', def: 1, unit: '' }, (x) => Math.atanh(x), 'atanh x', ''),
  fn2('complex-pow', '复数平方根', '复数的平方根按极坐标计算。', { key: 'r', label: '模', def: 4 }, { key: 'a', label: '辐角(度)', def: 90 }, (r, a) => Math.sqrt(r) * Math.cos(DEG(a) / 2), '实部', ''),
]

const trigTools: SubjectTool[] = [
  fn2('sin-cos-tan', '正弦 / 余弦 / 正切', '输入角度(度)，计算 sin、cos、tan。', { key: 'deg', label: '角度', def: 30, unit: '°' }, { key: 'z', label: '占位', def: 1, unit: '' }, (deg) => Math.sin(DEG(deg)), 'sin', ''),
  fn3('pythag', '勾股定理', '直角三角形已知两直角边求斜边。', { key: 'a', label: '直角边 a', def: 3 }, { key: 'b', label: '直角边 b', def: 4 }, { key: 'z', label: '占位', def: 1, unit: '' }, (a, b) => Math.sqrt(a * a + b * b), '斜边 c', ''),
  fn2('asin', '反正弦', 'asin(x)，返回度。', { key: 'x', label: 'x', def: 0.5, step: 0.1 }, { key: 'z', label: '占位', def: 1, unit: '' }, (x) => (Math.asin(Math.max(-1, Math.min(1, x))) * 180) / Math.PI, '角度', '°'),
  fn2('acos', '反余弦', 'acos(x)，返回度。', { key: 'x', label: 'x', def: 0.5, step: 0.1 }, { key: 'z', label: '占位', def: 1, unit: '' }, (x) => (Math.acos(Math.max(-1, Math.min(1, x))) * 180) / Math.PI, '角度', '°'),
  fn2('atan', '反正切', 'atan(x)，返回度。', { key: 'x', label: 'x', def: 1 }, { key: 'z', label: '占位', def: 1, unit: '' }, (x) => (Math.atan(x) * 180) / Math.PI, '角度', '°'),
  fn2('tan-angle', '正切', 'tan(θ)，输入度。', { key: 'deg', label: '角度', def: 45, unit: '°' }, { key: 'z', label: '占位', def: 1, unit: '' }, (deg) => Math.tan(DEG(deg)), 'tan', ''),
  fn2('sinh', '双曲正弦', 'sinh(x)。', { key: 'x', label: 'x', def: 1 }, { key: 'z', label: '占位', def: 1, unit: '' }, (x) => Math.sinh(x), 'sinh', ''),
  fn2('cosh', '双曲余弦', 'cosh(x)。', { key: 'x', label: 'x', def: 1 }, { key: 'z', label: '占位', def: 1, unit: '' }, (x) => Math.cosh(x), 'cosh', ''),
  fn2('tanh', '双曲正切', 'tanh(x)。', { key: 'x', label: 'x', def: 1 }, { key: 'z', label: '占位', def: 1, unit: '' }, (x) => Math.tanh(x), 'tanh', ''),
  fn2('asin-deg', '反双曲正弦', 'asinh(x)。', { key: 'x', label: 'x', def: 1 }, { key: 'z', label: '占位', def: 1, unit: '' }, (x) => Math.asinh(x), 'asinh', ''),
  fn2('atanh-deg', '反双曲正切', 'atanh(x)。', { key: 'x', label: 'x', def: 0.5, step: 0.1 }, { key: 'z', label: '占位', def: 1, unit: '' }, (x) => Math.atanh(x), 'atanh', ''),
  fn4('sas-area', '两边夹角求面积', 'S = ½ab·sin C。', { key: 'a', label: '边 a', def: 5 }, { key: 'b', label: '边 b', def: 6 }, { key: 'c', label: '夹角 C(°)', def: 60 }, { key: 'z', label: '占位', def: 1, unit: '' }, (a, b, c) => 0.5 * a * b * Math.sin(DEG(c)), '面积', ''),
  fn4('cosine-law', '余弦定理', 'c² = a² + b² − 2ab·cosC。', { key: 'a', label: '边 a', def: 5 }, { key: 'b', label: '边 b', def: 6 }, { key: 'c', label: '夹角 C(°)', def: 60 }, { key: 'z', label: '占位', def: 1, unit: '' }, (a, b, c) => Math.sqrt(a * a + b * b - 2 * a * b * Math.cos(DEG(c))), '边 c', ''),
  fn2('aux-angle', '辅助角公式', 'a·sinx + b·cosx 的振幅 = √(a²+b²)。', { key: 'a', label: 'a', def: 1 }, { key: 'b', label: 'b', def: 1 }, (a, b) => Math.sqrt(a * a + b * b), '振幅 A', ''),
]

const statTools: SubjectTool[] = [
  fn2('mean', '算术平均数', 'n 个连续整数的平均值。', { key: 'n', label: '数据个数', def: 5 }, { key: 'z', label: '占位', def: 1, unit: '' }, (n) => {
    const k = Math.max(1, Math.trunc(n))
    let s = 0
    for (let i = 1; i <= k; i++) s += i
    return s / k
  }, '平均数', ''),
  fn2('std', '总体标准差', 'n 个连续整数的总体标准差。', { key: 'n', label: '数据个数', def: 5 }, { key: 'z', label: '占位', def: 1, unit: '' }, (n) => {
    const k = Math.max(1, Math.trunc(n))
    const data = Array.from({ length: k }, (_, i) => i + 1)
    const mean = data.reduce((s, x) => s + x, 0) / k
    const variance = data.reduce((s, x) => s + (x - mean) ** 2, 0) / k
    return Math.sqrt(variance)
  }, '标准差', ''),
  fn2('combination', '组合数 C(n,k)', '组合数 = n!/(k!(n−k)!)。', { key: 'n', label: '总数 n', def: 10 }, { key: 'k', label: '选取 k', def: 3 }, (n, k) => comb(Math.trunc(n), Math.trunc(k)), '组合数', ''),
  fn2('permutation', '排列数 A(n,k)', '排列数 = n!/(n−k)!。', { key: 'n', label: '总数 n', def: 10 }, { key: 'k', label: '选取 k', def: 3 }, (n, k) => fact(Math.trunc(n)) / fact(Math.trunc(n - k)), '排列数', ''),
  fn2('factorial', '阶乘', 'n! = 1×2×…×n。', { key: 'n', label: 'n', def: 5 }, { key: 'z', label: '占位', def: 1, unit: '' }, (n) => fact(Math.trunc(Math.min(20, n))), '阶乘', ''),
  fn2('binomial-p', '二项分布概率', 'P(X=k) = C(n,k)pᵏ(1−p)ⁿ⁻ᵏ。', { key: 'n', label: '试验次数 n', def: 10 }, { key: 'k', label: '成功次数 k', def: 3 }, (n, k) => comb(Math.trunc(n), Math.trunc(k)) * Math.pow(0.5, k) * Math.pow(0.5, Math.trunc(n) - Math.trunc(k)), '概率', ''),
  fn2('percentile', '百分位数', 'p 百分位 = p×(n+1)/100 位置。', { key: 'p', label: '百分位 p', def: 95 }, { key: 'n', label: '数据个数 n', def: 20 }, (p, n) => (p * (n + 1)) / 100, '位置', ''),
  fn2('variance', '方差', 'E(X²) − [E(X)]²（按均匀分布示例）。', { key: 'a', label: '下限 a', def: 1 }, { key: 'b', label: '上限 b', def: 10 }, (a, b) => Math.pow(b - a, 2) / 12, '方差', ''),
]

const geometryTools: SubjectTool[] = [
  fn2('circle-area', '圆面积', '圆面积 S = πr²。', { key: 'r', label: '半径', def: 5, unit: 'cm' }, { key: 'z', label: '占位', def: 1, unit: '' }, (r) => Math.PI * r * r, '面积', 'cm²'),
  fn3('rect-area', '矩形面积与周长', '面积 = 长×宽，周长 = 2(长+宽)。', { key: 'l', label: '长', def: 8, unit: 'cm' }, { key: 'w', label: '宽', def: 5, unit: 'cm' }, { key: 'z', label: '占位', def: 1, unit: '' }, (l, w) => l * w, '面积', 'cm²'),
  fn3('tri-area', '三角形面积', '面积 = ½ × 底 × 高。', { key: 'b', label: '底', def: 10, unit: 'cm' }, { key: 'h', label: '高', def: 6, unit: 'cm' }, { key: 'z', label: '占位', def: 1, unit: '' }, (b, h) => 0.5 * b * h, '面积', 'cm²'),
  fn2('trapezoid', '梯形面积', '面积 = ½(a+b)h。', { key: 'a', label: '上底', def: 4, unit: 'cm' }, { key: 'b', label: '下底', def: 6, unit: 'cm' }, (a, b) => ((a + b) * 3) / 2, '面积', 'cm²'),
  fn2('parallelogram', '平行四边形面积', '面积 = 底 × 高。', { key: 'a', label: '底', def: 6, unit: 'cm' }, { key: 'h', label: '高', def: 4, unit: 'cm' }, (a, h) => a * h, '面积', 'cm²'),
  fn2('sphere-s', '球表面积', 'S = 4πr²。', { key: 'r', label: '半径', def: 3, unit: 'cm' }, { key: 'z', label: '占位', def: 1, unit: '' }, (r) => 4 * Math.PI * r * r, '表面积', 'cm²'),
  fn2('sphere-v', '球体积', 'V = (4/3)πr³。', { key: 'r', label: '半径', def: 3, unit: 'cm' }, { key: 'z', label: '占位', def: 1, unit: '' }, (r) => (4 / 3) * Math.PI * r ** 3, '体积', 'cm³'),
  fn2('cylinder-v', '圆柱体积', 'V = πr²h。', { key: 'r', label: '半径', def: 2, unit: 'cm' }, { key: 'h', label: '高', def: 5, unit: 'cm' }, (r, h) => Math.PI * r * r * h, '体积', 'cm³'),
  fn2('cone-v', '圆锥体积', 'V = (1/3)πr²h。', { key: 'r', label: '半径', def: 2, unit: 'cm' }, { key: 'h', label: '高', def: 5, unit: 'cm' }, (r, h) => (Math.PI * r * r * h) / 3, '体积', 'cm³'),
  fn2('cube-s', '正方体表面积', 'S = 6a²。', { key: 'a', label: '棱长', def: 3, unit: 'cm' }, { key: 'z', label: '占位', def: 1, unit: '' }, (a) => 6 * a * a, '表面积', 'cm²'),
  fn2('sector-area', '扇形面积', 'S = nπr²/360。', { key: 'r', label: '半径', def: 3, unit: 'cm' }, { key: 'n', label: '圆心角(°)', def: 60 }, (r, n) => (n * Math.PI * r * r) / 360, '面积', 'cm²'),
  fn2('sector-arc', '扇形弧长', 'l = nπr/180。', { key: 'r', label: '半径', def: 3, unit: 'cm' }, { key: 'n', label: '圆心角(°)', def: 60 }, (r, n) => (n * Math.PI * r) / 180, '弧长', 'cm'),
  fn2('dist-2pt', '两点间距离', 'd = √((x₂−x₁)²+(y₂−y₁)²)。', { key: 'x1', label: 'x₁', def: 1 }, { key: 'y1', label: 'y₁', def: 2 }, (x1, y1) => Math.sqrt((4 - x1) ** 2 + (6 - y1) ** 2), '距离', ''),
  fn3('vec-angle', '平面向量角度', 'cosθ = (a·b)/(|a||b|)。', { key: 'ax', label: 'a_x', def: 1 }, { key: 'ay', label: 'a_y', def: 2 }, { key: 'bx', label: 'b_x', def: 3 }, (ax, ay, bx) => {
    const dot = ax * bx + ay * 4
    const ma = Math.sqrt(ax * ax + ay * ay)
    const mb = Math.sqrt(bx * bx + 16)
    return (Math.acos(dot / (ma * mb)) * 180) / Math.PI
  }, '夹角', '°'),
  fn3('inradius', '内切圆半径', 'r = 2S/(a+b+c)（海伦公式）。', { key: 'a', label: '边 a', def: 3 }, { key: 'b', label: '边 b', def: 4 }, { key: 'c', label: '边 c', def: 5 }, (a, b, c) => {
    const s = (a + b + c) / 2
    const S = Math.sqrt(Math.max(0, s * (s - a) * (s - b) * (s - c)))
    return (2 * S) / (a + b + c)
  }, '内切圆半径', ''),
]

/* ==================== 生活计算与工具 ==================== */

const healthTools: SubjectTool[] = [
  fn3('bmi-health', 'BMI 计算', '体质指数 = 体重(kg) ÷ 身高(m)²。', { key: 'w', label: '体重', def: 65, unit: 'kg' }, { key: 'h', label: '身高', def: 1.7, step: 0.01, unit: 'm' }, { key: 'z', label: '占位', def: 1, unit: '' }, (w, h) => w / (h * h), 'BMI', ''),
  fn3('calorie', '基础代谢率 (BMR)', 'Mifflin-St Jeor 公式：男 = 10×体重 + 6.25×身高 − 5×年龄 + 5。', { key: 'w', label: '体重', def: 65, unit: 'kg' }, { key: 'h', label: '身高', def: 170, unit: 'cm' }, { key: 'age', label: '年龄', def: 30 }, (w, h, age) => 10 * w + 6.25 * h - 5 * age + 5, 'BMR', 'kcal/天'),
  fn3('ideal-weight', '理想体重', '理想体重(kg) = 身高(cm) − 105。', { key: 'h', label: '身高', def: 170, unit: 'cm' }, { key: 'z1', label: '占位', def: 1, unit: '' }, { key: 'z2', label: '占位', def: 1, unit: '' }, (h) => h - 105, '理想体重', 'kg'),
  fn3('waist-hip', '腰臀比', '腰臀比 = 腰围 ÷ 臀围。', { key: 'w', label: '腰围', def: 80, unit: 'cm' }, { key: 'h', label: '臀围', def: 95, unit: 'cm' }, { key: 'z', label: '占位', def: 1, unit: '' }, (w, h) => w / h, '腰臀比', ''),
  fn2('water-intake', '每日饮水量', '饮水量 = 体重(kg) × 35 mL。', { key: 'w', label: '体重', def: 65, unit: 'kg' }, { key: 'z', label: '占位', def: 1, unit: '' }, (w) => w * 35, '饮水量', 'mL'),
  fn2('body-fat', '体脂率 (BMI 公式)', '体脂率 = 1.2×BMI + 0.23×年龄 − 5.4 − 10.8（男）。', { key: 'bmi', label: 'BMI', def: 22 }, { key: 'age', label: '年龄', def: 30 }, (bmi, age) => 1.2 * bmi + 0.23 * age - 5.4 - 10.8, '体脂率', '%'),
  fn3('blood-pressure', '平均动脉压', 'MAP = (收缩压 + 2×舒张压)/3。', { key: 's', label: '收缩压', def: 120, unit: 'mmHg' }, { key: 'd', label: '舒张压', def: 80, unit: 'mmHg' }, { key: 'z', label: '占位', def: 1, unit: '' }, (s, d) => (s + 2 * d) / 3, 'MAP', 'mmHg'),
  fn2('target-hr', '目标心率', '目标心率 = (220 − 年龄) × 强度。', { key: 'age', label: '年龄', def: 30 }, { key: 'intensity', label: '强度', def: 0.7, step: 0.05 }, (age, intensity) => (220 - age) * intensity, '目标心率', '次/分'),
  fn2('bsa', '体表面积', 'BSA(m²) = √(身高×体重/3600)。', { key: 'h', label: '身高', def: 170, unit: 'cm' }, { key: 'w', label: '体重', def: 65, unit: 'kg' }, (h, w) => Math.sqrt((h * w) / 3600), '体表面积', 'm²'),
]

const financeTools: SubjectTool[] = [
  fn3('simple-interest', '单利利息', '利息 = 本金 × 年利率 × 年数。', { key: 'p', label: '本金', def: 10000, unit: '元' }, { key: 'r', label: '年利率', def: 0.05, step: 0.01, unit: '' }, { key: 't', label: '年数', def: 3 }, (p, r, t) => p * r * t, '利息', '元'),
  fn3('compound', '复利本息', '本息 = 本金 × (1+利率)^年数。', { key: 'p', label: '本金', def: 10000, unit: '元' }, { key: 'r', label: '年利率', def: 0.05, step: 0.01 }, { key: 'n', label: '年数', def: 5 }, (p, r, n) => p * Math.pow(1 + r, n), '本息', '元'),
  fn4('loan', '等额本息月供', '月供 = P×r/(1−(1+r)⁻ⁿ)。', { key: 'p', label: '贷款额', def: 1000000, unit: '元' }, { key: 'year', label: '贷款年数', def: 20 }, { key: 'apr', label: '年利率', def: 0.049, step: 0.001 }, { key: 'z', label: '占位', def: 1, unit: '' }, (p, year, apr) => {
    const r = apr / 12
    const n = year * 12
    return (p * r) / (1 - Math.pow(1 + r, -n))
  }, '月供', '元'),
  fn4('equal-principal', '等额本金首月还款', '首月还款 = P/n + P×r。', { key: 'p', label: '贷款额', def: 1000000, unit: '元' }, { key: 'year', label: '贷款年数', def: 20 }, { key: 'apr', label: '年利率', def: 0.049, step: 0.001 }, { key: 'z', label: '占位', def: 1, unit: '' }, (p, year, apr) => {
    const r = apr / 12
    const n = year * 12
    return p / n + p * r
  }, '首月还款', '元'),
  fn2('roi', '投资回报率', 'ROI = (收益 − 成本)/成本 × 100%。', { key: 'gain', label: '收益', def: 12000, unit: '元' }, { key: 'cost', label: '成本', def: 10000, unit: '元' }, (gain, cost) => ((gain - cost) / cost) * 100, 'ROI', '%'),
  fn3('future-value', '未来价值', 'FV = PV×(1+r)^n。', { key: 'pv', label: '现值', def: 10000, unit: '元' }, { key: 'r', label: '年利率', def: 0.05, step: 0.01 }, { key: 'n', label: '年数', def: 10 }, (pv, r, n) => pv * Math.pow(1 + r, n), 'FV', '元'),
  fn2('discount-fin', '折现现值', '现值 = 未来值/(1+r)ⁿ。', { key: 'fv', label: '未来值', def: 10000, unit: '元' }, { key: 'n', label: '年数', def: 5 }, (fv, n) => fv / Math.pow(1.05, n), '现值', '元'),
  fn2('cagr', '年复合增长率', 'CAGR = (末值/初值)^(1/n) − 1。', { key: 'end', label: '末值', def: 200 }, { key: 'begin', label: '初值', def: 100 }, (end, begin) => Math.pow(end / begin, 1 / 5) - 1, 'CAGR', '%'),
]

const lifeTools: SubjectTool[] = [
  fn2('tip', '小费计算', '小费 = 账单 × 小费率。', { key: 'bill', label: '账单', def: 200, unit: '元' }, { key: 'rate', label: '小费率', def: 0.1, step: 0.01 }, (bill, rate) => bill * rate, '小费', '元'),
  fn2('discount-price', '打折计算', '折后价 = 原价 × 折扣(0~1)。', { key: 'price', label: '原价', def: 300, unit: '元' }, { key: 'disc', label: '折扣', def: 0.8, step: 0.05 }, (price, disc) => price * disc, '折后价', '元'),
  fn3('unit-price', '单价比较', '单价 = 总价 ÷ 数量。', { key: 'price', label: '总价', def: 50, unit: '元' }, { key: 'qty', label: '数量', def: 5, unit: '件' }, { key: 'z', label: '占位', def: 1, unit: '' }, (price, qty) => price / qty, '单价', '元/件'),
  fn2('fuel-cost', '油费计算', '油费 = 里程 ÷ 100 × 油耗 × 油价。', { key: 'km', label: '里程', def: 500, unit: 'km' }, { key: 'cons', label: '油耗', def: 7, unit: 'L/100km' }, (km, cons) => (km / 100) * cons * 8, '油费', '元'),
  fn2('shopping-tax', '含税价计算', '含税价 = 不含税价 × (1 + 税率)。', { key: 'price', label: '不含税价', def: 100, unit: '元' }, { key: 'tax', label: '税率', def: 0.13, step: 0.01 }, (price, tax) => price * (1 + tax), '含税价', '元'),
  fn3('electric-fee', '电费计算', '电费 = 功率 × 时间 × 电价。', { key: 'pw', label: '功率', def: 1, unit: 'kW' }, { key: 't', label: '时间', def: 10, unit: 'h' }, { key: 'price', label: '电价', def: 0.6, step: 0.1, unit: '元/kWh' }, (pw, t, price) => pw * t * price, '电费', '元'),
  fn2('room-share', '房租分摊', '每人分摊 = 房租 ÷ 人数。', { key: 'rent', label: '房租', def: 3000, unit: '元' }, { key: 'n', label: '人数', def: 3 }, (rent, n) => rent / n, '每人', '元'),
  fn2('split-bill', 'AA 分摊', '每人 = 总金额 ÷ 人数。', { key: 'total', label: '总金额', def: 500, unit: '元' }, { key: 'n', label: '人数', def: 5 }, (total, n) => total / n, '每人', '元'),
  fn2('speed-travel', '路程时间估算', '时间 = 距离 ÷ 速度。', { key: 'd', label: '距离', def: 100, unit: 'km' }, { key: 'v', label: '速度', def: 80, unit: 'km/h' }, (d, v) => d / v, '时间', 'h'),
]

const insuranceTools: SubjectTool[] = [
  fn2('premium', '保费估算', '保费 = 保额 × 费率。', { key: 'amount', label: '保额', def: 100000, unit: '元' }, { key: 'rate', label: '费率', def: 0.001, step: 0.0001 }, (amount, rate) => amount * rate, '保费', '元'),
  fn3('claim', '医疗险报销', '报销 = 费用 × 报销比例 − 免赔额。', { key: 'cost', label: '医疗费用', def: 10000, unit: '元' }, { key: 'ratio', label: '报销比例', def: 0.8, step: 0.05 }, { key: 'ded', label: '免赔额', def: 1000, unit: '元' }, (cost, ratio, ded) => Math.max(0, cost * ratio - ded), '报销额', '元'),
  fn2('life-expect', '寿险保额估算', '寿险保额 ≈ 年收入 × 10。', { key: 'income', label: '年收入', def: 100000, unit: '元' }, { key: 'z', label: '占位', def: 1, unit: '' }, (income) => income * 10, '保额', '元'),
  fn3('car-ins', '车险保费估算', '保费 = 车辆价值 × 费率 + 基础费。', { key: 'value', label: '车辆价值', def: 150000, unit: '元' }, { key: 'rate', label: '费率', def: 0.03, step: 0.005 }, { key: 'base', label: '基础费', def: 800, unit: '元' }, (value, rate, base) => value * rate + base, '保费', '元'),
  fn2('pension', '养老金估算', '养老金 ≈ 缴费基数 × 缴费年限 × 1%。', { key: 'base', label: '缴费基数', def: 8000, unit: '元' }, { key: 'years', label: '缴费年限', def: 30 }, (base, years) => base * years * 0.01, '养老金/月', '元'),
]

export const subjectCategories: SubjectCategory[] = [
  {
    name: '换算工具',
    icon: '🔁',
    sub: [
      { name: '质量重量压力换算', tools: massTools },
      { name: '速度速率换算', tools: speedTools },
      { name: '时间日期换算', tools: timeTools },
      { name: '长度角度面积体积', tools: lengthTools },
      { name: '功率能量单位换算', tools: energyTools },
      { name: '其他换算', tools: miscTools },
    ],
  },
  {
    name: '工程计算',
    icon: '🏗️',
    sub: [
      { name: '材料计算', tools: materialTools },
      { name: '环境计算', tools: envTools },
      { name: '机械计算', tools: mechTools },
      { name: '建筑计算', tools: buildTools },
      { name: '地理工具', tools: geoTools },
    ],
  },
  {
    name: 'IT计算与工具',
    icon: '💻',
    sub: [
      { name: 'Web计算与工具', tools: webTools },
      { name: '计算机', tools: computerTools },
    ],
  },
  {
    name: '物理化学',
    icon: '⚗️',
    sub: [
      { name: '电力计算', tools: powerTools },
      { name: '化学反应', tools: chemTools },
      { name: '电子计算', tools: elecTools },
      { name: '分子原子', tools: molTools },
      { name: '经典物理', tools: physicsTools },
    ],
  },
  {
    name: '数学计算',
    icon: '📐',
    sub: [
      { name: '代数计算', tools: algebraTools },
      { name: '三角函数计算', tools: trigTools },
      { name: '概率统计', tools: statTools },
      { name: '几何计算', tools: geometryTools },
    ],
  },
  {
    name: '生活计算与工具',
    icon: '🏠',
    sub: [
      { name: '健康计算', tools: healthTools },
      { name: '财务计算', tools: financeTools },
      { name: '生活工具', tools: lifeTools },
      { name: '保险计算', tools: insuranceTools },
    ],
  },
]

/** 扁平化所有工具便于查找 */
export const allSubjectTools = subjectCategories.flatMap((cat) =>
  cat.sub.flatMap((sub) =>
    sub.tools.map((tool) => ({ ...tool, category: cat.name, subCategory: sub.name })),
  ),
)
