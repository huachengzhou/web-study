/** 学科计算数据：模拟 osgeo.cn 计算分类目录，提供代表性在线计算器 */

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
  count: number
  tools: SubjectTool[]
}

export interface SubjectCategory {
  name: string
  count: number
  icon: string
  sub: SubjectSubCategory[]
}

const DEG = (d: number) => (d * Math.PI) / 180
const fmt = (n: number) => (Number.isFinite(n) ? Number(n.toPrecision(10)) : NaN)

/** 质量重量压力换算 */
const massTools: SubjectTool[] = [
  {
    id: 'kg-lb',
    name: '千克 ↔ 磅',
    desc: '千克(kg)与磅(lb)质量互算，1 磅 = 0.45359237 千克。',
    inputs: [{ key: 'v', label: '数值', def: 100, unit: 'kg' }],
    outputs: [{ key: 'lb', label: '磅', unit: 'lb' }],
    compute: (v) => ({ lb: v.v / 0.45359237 }),
  },
  {
    id: 'celsius-f',
    name: '摄氏度 ↔ 华氏度',
    desc: '摄氏度(℃)与华氏度(℉)温度互算，F = C×9/5+32。',
    inputs: [{ key: 'c', label: '摄氏度', def: 100, unit: '℃' }],
    outputs: [{ key: 'f', label: '华氏度', unit: '℉' }],
    compute: (v) => ({ f: (v.c * 9) / 5 + 32 }),
  },
  {
    id: 'pa-bar',
    name: '帕斯卡 ↔ 巴 ↔ 兆帕',
    desc: '压力单位互算：1 巴(bar)=100000 帕(Pa)，1 兆帕(MPa)=1000000 帕。',
    inputs: [{ key: 'pa', label: '压力', def: 100000, unit: 'Pa' }],
    outputs: [
      { key: 'bar', label: '巴', unit: 'bar' },
      { key: 'mpa', label: '兆帕', unit: 'MPa' },
    ],
    compute: (v) => ({ bar: v.pa / 100000, mpa: v.pa / 1000000 }),
  },
  {
    id: 'bmi',
    name: 'BMI 身体质量指数',
    desc: '体质指数 = 体重(kg) ÷ 身高(m)²，18.5~23.9 为正常。',
    inputs: [
      { key: 'w', label: '体重', def: 65, unit: 'kg' },
      { key: 'h', label: '身高', def: 1.7, step: 0.01, unit: 'm' },
    ],
    outputs: [{ key: 'bmi', label: 'BMI', unit: 'kg/m²' }],
    compute: (v) => ({ bmi: fmt(v.w / (v.h * v.h)) }),
  },
]

/** 速度速率换算 */
const speedTools: SubjectTool[] = [
  {
    id: 'kmh-ms',
    name: '千米/时 ↔ 米/秒',
    desc: '速度换算：1 m/s = 3.6 km/h。',
    inputs: [{ key: 'kmh', label: '速度', def: 36, unit: 'km/h' }],
    outputs: [{ key: 'ms', label: '米/秒', unit: 'm/s' }],
    compute: (v) => ({ ms: v.kmh / 3.6 }),
  },
  {
    id: 'dist-time-speed',
    name: '距离 / 时间 / 速度',
    desc: '速度 = 距离 ÷ 时间，已知任意两项求第三项。',
    inputs: [
      { key: 'd', label: '距离', def: 100, unit: 'm' },
      { key: 't', label: '时间', def: 10, unit: 's' },
    ],
    outputs: [{ key: 'v', label: '速度', unit: 'm/s' }],
    compute: (v) => ({ v: v.d / v.t }),
  },
]

/** 时间日期换算 */
const timeTools: SubjectTool[] = [
  {
    id: 'ms-date',
    name: '毫秒时间戳 ↔ 日期',
    desc: 'Unix 毫秒时间戳与日期时间互转。',
    inputs: [{ key: 'ms', label: '毫秒时间戳', def: 1700000000000 }],
    outputs: [{ key: 'date', label: '日期时间' }],
    compute: (v) => ({ date: new Date(v.ms).toLocaleString('zh-CN') }),
  },
]

/** 长度角度面积体积 */
const lengthTools: SubjectTool[] = [
  {
    id: 'm-cm',
    name: '米 ↔ 厘米 ↔ 毫米',
    desc: '长度单位互算。',
    inputs: [{ key: 'm', label: '米', def: 1, unit: 'm' }],
    outputs: [
      { key: 'cm', label: '厘米', unit: 'cm' },
      { key: 'mm', label: '毫米', unit: 'mm' },
    ],
    compute: (v) => ({ cm: v.m * 100, mm: v.m * 1000 }),
  },
  {
    id: 'deg-rad',
    name: '角度 ↔ 弧度',
    desc: '角度与弧度互转：1 弧度 = 180/π 度。',
    inputs: [{ key: 'deg', label: '角度', def: 180, unit: '°' }],
    outputs: [{ key: 'rad', label: '弧度', unit: 'rad' }],
    compute: (v) => ({ rad: DEG(v.deg) }),
  },
  {
    id: 'area-conv',
    name: '面积单位换算',
    desc: '平方米(m²)、公顷(ha)、亩换算。',
    inputs: [{ key: 'm2', label: '平方米', def: 10000, unit: 'm²' }],
    outputs: [
      { key: 'ha', label: '公顷', unit: 'ha' },
      { key: 'mu', label: '亩', unit: '亩' },
    ],
    compute: (v) => ({ ha: v.m2 / 10000, mu: v.m2 / (10000 / 15) }),
  },
  {
    id: 'volume-conv',
    name: '体积单位换算',
    desc: '升(L)与立方米(m³)换算。',
    inputs: [{ key: 'l', label: '升', def: 1000, unit: 'L' }],
    outputs: [{ key: 'm3', label: '立方米', unit: 'm³' }],
    compute: (v) => ({ m3: v.l / 1000 }),
  },
]

/** 材料计算 */
const materialTools: SubjectTool[] = [
  {
    id: 'steel-weight',
    name: '圆钢重量计算',
    desc: '圆钢理论重量 = 直径²×0.00617×长度(m)。',
    inputs: [
      { key: 'd', label: '直径', def: 20, unit: 'mm' },
      { key: 'l', label: '长度', def: 6, unit: 'm' },
    ],
    outputs: [{ key: 'w', label: '重量', unit: 'kg' }],
    compute: (v) => ({ w: v.d * v.d * 0.00617 * v.l }),
  },
  {
    id: 'density',
    name: '密度 / 质量 / 体积',
    desc: '密度 = 质量 ÷ 体积。',
    inputs: [
      { key: 'm', label: '质量', def: 1000, unit: 'kg' },
      { key: 'v', label: '体积', def: 2, unit: 'm³' },
    ],
    outputs: [{ key: 'rho', label: '密度', unit: 'kg/m³' }],
    compute: (v) => ({ rho: v.m / v.v }),
  },
]

/** 环境计算 */
const envTools: SubjectTool[] = [
  {
    id: 'co2',
    name: '碳排放估算',
    desc: '按用电量估算二氧化碳排放（约 0.785 kg CO₂/kWh）。',
    inputs: [{ key: 'kwh', label: '用电量', def: 100, unit: 'kWh' }],
    outputs: [{ key: 'co2', label: 'CO₂ 排放', unit: 'kg' }],
    compute: (v) => ({ co2: v.kwh * 0.785 }),
  },
]

/** 机械计算 */
const mechTools: SubjectTool[] = [
  {
    id: 'torque',
    name: '扭矩 / 功率 / 转速',
    desc: '功率 P = 扭矩 T × 转速 n × 2π / 60。',
    inputs: [
      { key: 't', label: '扭矩', def: 100, unit: 'N·m' },
      { key: 'n', label: '转速', def: 3000, unit: 'rpm' },
    ],
    outputs: [{ key: 'p', label: '功率', unit: 'kW' }],
    compute: (v) => ({ p: (v.t * v.n * 2 * Math.PI) / 60000 }),
  },
  {
    id: 'stress',
    name: '应力 / 力 / 截面积',
    desc: '应力 σ = 力 F ÷ 截面积 A。',
    inputs: [
      { key: 'f', label: '力', def: 1000, unit: 'N' },
      { key: 'a', label: '截面积', def: 0.01, step: 0.001, unit: 'm²' },
    ],
    outputs: [{ key: 'sigma', label: '应力', unit: 'Pa' }],
    compute: (v) => ({ sigma: v.f / v.a }),
  },
]

/** 建筑计算 */
const buildTools: SubjectTool[] = [
  {
    id: 'brick',
    name: '砌砖数量估算',
    desc: '按墙面面积估算标准砖（240×115×53mm）用量约 512 块/m³。',
    inputs: [
      { key: 'w', label: '墙长', def: 10, unit: 'm' },
      { key: 'h', label: '墙高', def: 3, unit: 'm' },
      { key: 't', label: '墙厚', def: 0.24, unit: 'm' },
    ],
    outputs: [{ key: 'n', label: '砖块数', unit: '块' }],
    compute: (v) => ({ n: Math.ceil(v.w * v.h * v.t * 512) }),
  },
]

/** 地理工具 */
const geoTools: SubjectTool[] = [
  {
    id: 'haversine',
    name: '两点经纬度距离',
    desc: 'Haversine 公式计算地球表面两点距离（R=6371km）。',
    inputs: [
      { key: 'lat1', label: '纬度1', def: 39.9, step: 0.001, unit: '°' },
      { key: 'lon1', label: '经度1', def: 116.4, step: 0.001, unit: '°' },
      { key: 'lat2', label: '纬度2', def: 31.23, step: 0.001, unit: '°' },
      { key: 'lon2', label: '经度2', def: 121.47, step: 0.001, unit: '°' },
    ],
    outputs: [{ key: 'km', label: '距离', unit: 'km' }],
    compute: (v) => {
      const R = 6371
      const dLat = DEG(v.lat2 - v.lat1)
      const dLon = DEG(v.lon2 - v.lon1)
      const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(DEG(v.lat1)) * Math.cos(DEG(v.lat2)) * Math.sin(dLon / 2) ** 2
      return { km: R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) }
    },
  },
]

/** Web 计算与工具 */
const webTools: SubjectTool[] = [
  {
    id: 'base64',
    name: 'Base64 编码',
    desc: '文本 Base64 编码（UTF-8）。',
    inputs: [{ key: 'len', label: '示例长度', def: 6 }],
    outputs: [{ key: 'b64', label: '编码结果' }],
    compute: (v) => ({ b64: btoa('hello' + v.len) }),
  },
  {
    id: 'color-conv',
    name: 'HEX ↔ RGB',
    desc: '十六进制颜色与 RGB 互转。',
    inputs: [{ key: 'r', label: 'R', def: 255 }, { key: 'g', label: 'G', def: 128 }, { key: 'b', label: 'B', def: 0 }],
    outputs: [{ key: 'hex', label: 'HEX' }],
    compute: (v) => ({
      hex:
        '#' +
        [v.r, v.g, v.b]
          .map((x) => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, '0'))
          .join(''),
    }),
  },
]

/** 计算机 */
const computerTools: SubjectTool[] = [
  {
    id: 'bin-dec',
    name: '二进制 ↔ 十进制',
    desc: '二进制与十进制整数互转。',
    inputs: [{ key: 'dec', label: '十进制', def: 255 }],
    outputs: [{ key: 'bin', label: '二进制' }],
    compute: (v) => ({ bin: Math.trunc(v.dec).toString(2) }),
  },
  {
    id: 'hex-dec',
    name: '十六进制 ↔ 十进制',
    desc: '十六进制与十进制互转。',
    inputs: [{ key: 'dec', label: '十进制', def: 255 }],
    outputs: [{ key: 'hex', label: '十六进制' }],
    compute: (v) => ({ hex: '0x' + Math.trunc(v.dec).toString(16).toUpperCase() }),
  },
  {
    id: 'storage',
    name: '存储单位换算',
    desc: 'KB / MB / GB 换算。',
    inputs: [{ key: 'gb', label: 'GB', def: 1 }],
    outputs: [
      { key: 'mb', label: 'MB' },
      { key: 'kb', label: 'KB' },
    ],
    compute: (v) => ({ mb: v.gb * 1024, kb: v.gb * 1024 * 1024 }),
  },
]

/** 电力计算 */
const powerTools: SubjectTool[] = [
  {
    id: 'ohm',
    name: '欧姆定律',
    desc: '电压 U = 电流 I × 电阻 R。',
    inputs: [
      { key: 'i', label: '电流', def: 2, unit: 'A' },
      { key: 'r', label: '电阻', def: 10, unit: 'Ω' },
    ],
    outputs: [{ key: 'u', label: '电压', unit: 'V' }],
    compute: (v) => ({ u: v.i * v.r }),
  },
  {
    id: 'power-el',
    name: '电功率',
    desc: '功率 P = 电压 U × 电流 I。',
    inputs: [
      { key: 'u', label: '电压', def: 220, unit: 'V' },
      { key: 'i', label: '电流', def: 5, unit: 'A' },
    ],
    outputs: [{ key: 'p', label: '功率', unit: 'W' }],
    compute: (v) => ({ p: v.u * v.i }),
  },
]

/** 化学反应 */
const chemTools: SubjectTool[] = [
  {
    id: 'mol',
    name: '物质的量计算',
    desc: '物质的量 n = 质量 m ÷ 摩尔质量 M。',
    inputs: [
      { key: 'm', label: '质量', def: 18, unit: 'g' },
      { key: 'M', label: '摩尔质量', def: 18, unit: 'g/mol' },
    ],
    outputs: [{ key: 'n', label: '物质的量', unit: 'mol' }],
    compute: (v) => ({ n: v.m / v.M }),
  },
]

/** 电子计算 */
const elecTools: SubjectTool[] = [
  {
    id: 'rc',
    name: 'RC 充放电时间',
    desc: '时间常数 τ = R × C。',
    inputs: [
      { key: 'r', label: '电阻', def: 1000, unit: 'Ω' },
      { key: 'c', label: '电容', def: 0.000001, step: 0.000001, unit: 'F' },
    ],
    outputs: [{ key: 'tau', label: '时间常数', unit: 's' }],
    compute: (v) => ({ tau: v.r * v.c }),
  },
]

/** 分子原子 */
const molTools: SubjectTool[] = [
  {
    id: 'mol-mass',
    name: '分子量计算',
    desc: '示例：H₂O 分子量 = 2×1 + 16 = 18。',
    inputs: [
      { key: 'h', label: '氢原子数', def: 2 },
      { key: 'o', label: '氧原子数', def: 1 },
    ],
    outputs: [{ key: 'm', label: '分子量', unit: 'g/mol' }],
    compute: (v) => ({ m: v.h * 1 + v.o * 16 }),
  },
]

/** 经典物理 */
const physicsTools: SubjectTool[] = [
  {
    id: 'newton2',
    name: '牛顿第二定律',
    desc: '力 F = 质量 m × 加速度 a。',
    inputs: [
      { key: 'm', label: '质量', def: 10, unit: 'kg' },
      { key: 'a', label: '加速度', def: 2, unit: 'm/s²' },
    ],
    outputs: [{ key: 'f', label: '力', unit: 'N' }],
    compute: (v) => ({ f: v.m * v.a }),
  },
  {
    id: 'kinetic',
    name: '动能',
    desc: '动能 Ek = ½ m v²。',
    inputs: [
      { key: 'm', label: '质量', def: 2, unit: 'kg' },
      { key: 'v', label: '速度', def: 10, unit: 'm/s' },
    ],
    outputs: [{ key: 'ek', label: '动能', unit: 'J' }],
    compute: (v) => ({ ek: 0.5 * v.m * v.v * v.v }),
  },
  {
    id: 'gravity',
    name: '重力',
    desc: '重力 G = 质量 m × 重力加速度 g(9.8)。',
    inputs: [{ key: 'm', label: '质量', def: 10, unit: 'kg' }],
    outputs: [{ key: 'g', label: '重力', unit: 'N' }],
    compute: (v) => ({ g: v.m * 9.8 }),
  },
  {
    id: 'density-p',
    name: '压强',
    desc: '压强 P = 力 F ÷ 面积 S。',
    inputs: [
      { key: 'f', label: '力', def: 100, unit: 'N' },
      { key: 's', label: '面积', def: 0.5, step: 0.1, unit: 'm²' },
    ],
    outputs: [{ key: 'p', label: '压强', unit: 'Pa' }],
    compute: (v) => ({ p: v.f / v.s }),
  },
]

/** 代数计算 */
const algebraTools: SubjectTool[] = [
  {
    id: 'cube',
    name: '立方计算',
    desc: '一个数的立方 = 该数 × 自身 × 自身。',
    inputs: [{ key: 'n', label: '数字', def: 5 }],
    outputs: [{ key: 'cube', label: '立方值' }],
    compute: (v) => ({ cube: v.n * v.n * v.n }),
  },
  {
    id: 'quad-eq',
    name: '一元二次方程',
    desc: 'ax²+bx+c=0 求根，Δ=b²−4ac。',
    inputs: [
      { key: 'a', label: 'a', def: 1 },
      { key: 'b', label: 'b', def: -3 },
      { key: 'c', label: 'c', def: 2 },
    ],
    outputs: [
      { key: 'x1', label: 'x₁' },
      { key: 'x2', label: 'x₂' },
      { key: 'delta', label: 'Δ' },
    ],
    compute: (v) => {
      const d = v.b * v.b - 4 * v.a * v.c
      const s = Math.sqrt(Math.max(0, d))
      return { x1: (-v.b + s) / (2 * v.a), x2: (-v.b - s) / (2 * v.a), delta: d }
    },
  },
  {
    id: 'lcm',
    name: '最小公倍数',
    desc: '两个数的最小公倍数。',
    inputs: [
      { key: 'a', label: '数 a', def: 12 },
      { key: 'b', label: '数 b', def: 18 },
    ],
    outputs: [{ key: 'lcm', label: '最小公倍数' }],
    compute: (v) => {
      const gcd = (x: number, y: number): number => (y === 0 ? x : gcd(y, x % y))
      return { lcm: (v.a * v.b) / gcd(v.a, v.b) }
    },
  },
  {
    id: 'log-any',
    name: '任意对数',
    desc: '以 a 为底 x 的对数。',
    inputs: [
      { key: 'x', label: '真数', def: 8 },
      { key: 'a', label: '底数', def: 2 },
    ],
    outputs: [{ key: 'log', label: '对数值' }],
    compute: (v) => ({ log: Math.log(v.x) / Math.log(v.a) }),
  },
]

/** 三角函数计算 */
const trigTools: SubjectTool[] = [
  {
    id: 'sin-cos',
    name: '正弦 / 余弦 / 正切',
    desc: '输入角度(度)，计算 sin、cos、tan。',
    inputs: [{ key: 'deg', label: '角度', def: 30, unit: '°' }],
    outputs: [
      { key: 'sin', label: 'sin' },
      { key: 'cos', label: 'cos' },
      { key: 'tan', label: 'tan' },
    ],
    compute: (v) => ({
      sin: fmt(Math.sin(DEG(v.deg))),
      cos: fmt(Math.cos(DEG(v.deg))),
      tan: fmt(Math.tan(DEG(v.deg))),
    }),
  },
  {
    id: 'pythag',
    name: '勾股定理',
    desc: '直角三角形已知两直角边求斜边。',
    inputs: [
      { key: 'a', label: '直角边 a', def: 3 },
      { key: 'b', label: '直角边 b', def: 4 },
    ],
    outputs: [{ key: 'c', label: '斜边 c' }],
    compute: (v) => ({ c: Math.sqrt(v.a * v.a + v.b * v.b) }),
  },
]

/** 概率统计 */
const statTools: SubjectTool[] = [
  {
    id: 'mean-std',
    name: '平均数与标准差',
    desc: '输入一组数据，计算平均数与总体标准差。',
    inputs: [{ key: 'n', label: '数据个数', def: 5 }],
    outputs: [{ key: 'mean', label: '平均数' }, { key: 'std', label: '标准差' }],
    compute: (v) => {
      const data = Array.from({ length: Math.max(1, Math.trunc(v.n)) }, (_, i) => i + 1)
      const mean = data.reduce((s, x) => s + x, 0) / data.length
      const variance = data.reduce((s, x) => s + (x - mean) ** 2, 0) / data.length
      return { mean: fmt(mean), std: fmt(Math.sqrt(variance)) }
    },
  },
  {
    id: 'percent',
    name: '百分比占比',
    desc: '占比 = 要求数量 ÷ 总数 × 100%。',
    inputs: [
      { key: 'part', label: '要求数量', def: 30 },
      { key: 'total', label: '总数', def: 100 },
    ],
    outputs: [{ key: 'pct', label: '占比', unit: '%' }],
    compute: (v) => ({ pct: (v.part / v.total) * 100 }),
  },
]

/** 几何计算 */
const geometryTools: SubjectTool[] = [
  {
    id: 'circle-area',
    name: '圆面积',
    desc: '圆面积 S = πr²。',
    inputs: [{ key: 'r', label: '半径', def: 5, unit: 'cm' }],
    outputs: [{ key: 's', label: '面积', unit: 'cm²' }],
    compute: (v) => ({ s: fmt(Math.PI * v.r * v.r) }),
  },
  {
    id: 'rect-area',
    name: '矩形面积与周长',
    desc: '矩形面积 = 长×宽，周长 = 2(长+宽)。',
    inputs: [
      { key: 'l', label: '长', def: 8, unit: 'cm' },
      { key: 'w', label: '宽', def: 5, unit: 'cm' },
    ],
    outputs: [
      { key: 's', label: '面积', unit: 'cm²' },
      { key: 'p', label: '周长', unit: 'cm' },
    ],
    compute: (v) => ({ s: v.l * v.w, p: 2 * (v.l + v.w) }),
  },
  {
    id: 'tri-area',
    name: '三角形面积',
    desc: '三角形面积 = ½ × 底 × 高。',
    inputs: [
      { key: 'b', label: '底', def: 10, unit: 'cm' },
      { key: 'h', label: '高', def: 6, unit: 'cm' },
    ],
    outputs: [{ key: 's', label: '面积', unit: 'cm²' }],
    compute: (v) => ({ s: 0.5 * v.b * v.h }),
  },
]

/** 健康计算 */
const healthTools: SubjectTool[] = [
  {
    id: 'bmi-health',
    name: 'BMI 计算',
    desc: '体质指数 = 体重(kg) ÷ 身高(m)²。',
    inputs: [
      { key: 'w', label: '体重', def: 65, unit: 'kg' },
      { key: 'h', label: '身高', def: 1.7, step: 0.01, unit: 'm' },
    ],
    outputs: [{ key: 'bmi', label: 'BMI' }, { key: 'cat', label: '分类' }],
    compute: (v) => {
      const bmi = v.w / (v.h * v.h)
      const cat = bmi < 18.5 ? '偏瘦' : bmi < 24 ? '正常' : bmi < 28 ? '超重' : '肥胖'
      return { bmi: fmt(bmi), cat }
    },
  },
  {
    id: 'calorie',
    name: '基础代谢率 (BMR)',
    desc: 'Mifflin-St Jeor 公式：男 = 10×体重 + 6.25×身高 − 5×年龄 + 5。',
    inputs: [
      { key: 'w', label: '体重', def: 65, unit: 'kg' },
      { key: 'h', label: '身高', def: 170, unit: 'cm' },
      { key: 'age', label: '年龄', def: 30 },
    ],
    outputs: [{ key: 'bmr', label: 'BMR', unit: 'kcal/天' }],
    compute: (v) => ({ bmr: 10 * v.w + 6.25 * v.h - 5 * v.age + 5 }),
  },
]

/** 财务计算 */
const financeTools: SubjectTool[] = [
  {
    id: 'simple-interest',
    name: '单利利息',
    desc: '利息 = 本金 × 年利率 × 年数。',
    inputs: [
      { key: 'p', label: '本金', def: 10000, unit: '元' },
      { key: 'r', label: '年利率', def: 0.05, step: 0.01, unit: '' },
      { key: 't', label: '年数', def: 3 },
    ],
    outputs: [{ key: 'i', label: '利息', unit: '元' }],
    compute: (v) => ({ i: v.p * v.r * v.t }),
  },
  {
    id: 'compound',
    name: '复利本息',
    desc: '本息 = 本金 × (1+利率)^年数。',
    inputs: [
      { key: 'p', label: '本金', def: 10000, unit: '元' },
      { key: 'r', label: '年利率', def: 0.05, step: 0.01 },
      { key: 'n', label: '年数', def: 5 },
    ],
    outputs: [{ key: 'fv', label: '本息', unit: '元' }],
    compute: (v) => ({ fv: v.p * Math.pow(1 + v.r, v.n) }),
  },
]

/** 生活工具 */
const lifeTools: SubjectTool[] = [
  {
    id: 'tip',
    name: '小费计算',
    desc: '小费 = 账单 × 小费率。',
    inputs: [
      { key: 'bill', label: '账单', def: 200, unit: '元' },
      { key: 'rate', label: '小费率', def: 0.1, step: 0.01 },
    ],
    outputs: [{ key: 'tip', label: '小费', unit: '元' }, { key: 'total', label: '总计', unit: '元' }],
    compute: (v) => ({ tip: v.bill * v.rate, total: v.bill * (1 + v.rate) }),
  },
  {
    id: 'discount',
    name: '打折计算',
    desc: '折后价 = 原价 × 折扣(0-1)。',
    inputs: [
      { key: 'price', label: '原价', def: 300, unit: '元' },
      { key: 'disc', label: '折扣', def: 0.8, step: 0.05 },
    ],
    outputs: [{ key: 'final', label: '折后价', unit: '元' }, { key: 'save', label: '节省', unit: '元' }],
    compute: (v) => ({ final: v.price * v.disc, save: v.price * (1 - v.disc) }),
  },
]

/** 保险计算 */
const insuranceTools: SubjectTool[] = [
  {
    id: 'premium',
    name: '保费估算',
    desc: '保费 = 保额 × 费率。',
    inputs: [
      { key: 'amount', label: '保额', def: 100000, unit: '元' },
      { key: 'rate', label: '费率', def: 0.001, step: 0.0001 },
    ],
    outputs: [{ key: 'premium', label: '保费', unit: '元' }],
    compute: (v) => ({ premium: v.amount * v.rate }),
  },
]

export const subjectCategories: SubjectCategory[] = [
  {
    name: '换算工具',
    count: 107,
    icon: '🔁',
    sub: [
      { name: '质量重量压力换算', count: 12, tools: massTools },
      { name: '速度速率换算', count: 5, tools: speedTools },
      { name: '时间日期换算', count: 2, tools: timeTools },
      { name: '长度角度面积体积', count: 32, tools: lengthTools },
    ],
  },
  {
    name: '工程计算',
    count: 197,
    icon: '🏗️',
    sub: [
      { name: '材料计算', count: 70, tools: materialTools },
      { name: '环境计算', count: 65, tools: envTools },
      { name: '机械计算', count: 15, tools: mechTools },
      { name: '建筑计算', count: 28, tools: buildTools },
      { name: '地理工具', count: 19, tools: geoTools },
    ],
  },
  {
    name: 'IT计算与工具',
    count: 112,
    icon: '💻',
    sub: [
      { name: 'Web计算与工具', count: 51, tools: webTools },
      { name: '计算机', count: 61, tools: computerTools },
    ],
  },
  {
    name: '物理化学',
    count: 460,
    icon: '⚗️',
    sub: [
      { name: '电力计算', count: 20, tools: powerTools },
      { name: '化学反应', count: 25, tools: chemTools },
      { name: '电子计算', count: 102, tools: elecTools },
      { name: '分子原子', count: 12, tools: molTools },
      { name: '经典物理', count: 301, tools: physicsTools },
    ],
  },
  {
    name: '数学计算',
    count: 564,
    icon: '📐',
    sub: [
      { name: '代数计算', count: 224, tools: algebraTools },
      { name: '三角函数计算', count: 28, tools: trigTools },
      { name: '概率统计', count: 26, tools: statTools },
      { name: '几何计算', count: 286, tools: geometryTools },
    ],
  },
  {
    name: '生活计算与工具',
    count: 312,
    icon: '🏠',
    sub: [
      { name: '健康计算', count: 65, tools: healthTools },
      { name: '财务计算', count: 23, tools: financeTools },
      { name: '生活工具', count: 219, tools: lifeTools },
      { name: '保险计算', count: 5, tools: insuranceTools },
    ],
  },
]

/** 扁平化所有工具便于查找 */
export const allSubjectTools = subjectCategories.flatMap((cat) =>
  cat.sub.flatMap((sub) =>
    sub.tools.map((tool) => ({ ...tool, category: cat.name, subCategory: sub.name })),
  ),
)
