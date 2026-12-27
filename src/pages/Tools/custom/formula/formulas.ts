/** 公式大全数据：按数学分支整理，支持 KaTeX 高清渲染与代入数值即时计算 */

export interface FormulaInput {
  key: string
  label: string
  def?: number
  step?: number
}

export interface FormulaOutput {
  key: string
  label: string
  unit?: string
}

export interface FormulaItem {
  id: string
  name: string
  /** KaTeX LaTeX 源码 */
  latex: string
  desc: string
  tags: string[]
  inputs?: FormulaInput[]
  outputs?: FormulaOutput[]
  /** 代入数值即时计算；输入为各输入字段值，返回输出字段值 */
  compute?: (v: Record<string, number>) => Record<string, number>
}

export interface FormulaCategory {
  name: string
  items: FormulaItem[]
}

const DEG = (deg: number) => (deg * Math.PI) / 180

export const formulaCategories: FormulaCategory[] = [
  {
    name: '代数与整式',
    items: [
      {
        id: 'sq-diff',
        name: '平方差公式',
        latex: '(a+b)(a-b)=a^{2}-b^{2}',
        desc: '两数之和与两数之差的乘积，等于两数平方差。常用于因式分解与简便计算。',
        tags: ['平方差', '因式分解', '整式'],
      },
      {
        id: 'perfect-sq',
        name: '完全平方公式',
        latex: '(a\\pm b)^{2}=a^{2}\\pm 2ab+b^{2}',
        desc: '首平方、尾平方、首尾两倍中间放。注意中间项的符号。',
        tags: ['完全平方', '配方', '整式'],
      },
      {
        id: 'cube-sum',
        name: '立方和公式',
        latex: 'a^{3}+b^{3}=(a+b)(a^{2}-ab+b^{2})',
        desc: '立方和因式分解。',
        tags: ['立方和', '因式分解'],
      },
      {
        id: 'cube-diff',
        name: '立方差公式',
        latex: 'a^{3}-b^{3}=(a-b)(a^{2}+ab+b^{2})',
        desc: '立方差因式分解。',
        tags: ['立方差', '因式分解'],
      },
      {
        id: 'three-sum-sq',
        name: '三数和平方',
        latex: '(a+b+c)^{2}=a^{2}+b^{2}+c^{2}+2ab+2bc+2ca',
        desc: '三数和完全平方。',
        tags: ['三数和', '完全平方'],
      },
      {
        id: 'power-rule',
        name: '幂的运算法则',
        latex: 'a^{m}\\cdot a^{n}=a^{m+n},\\ (a^{m})^{n}=a^{mn},\\ (ab)^{n}=a^{n}b^{n}',
        desc: '同底数幂相乘指数相加；幂的乘方指数相乘；积的乘方各因式分别乘方。',
        tags: ['幂', '指数', '运算', '运算法则'],
      },
      {
        id: 'log-rule',
        name: '对数运算法则',
        latex: '\\log_a(MN)=\\log_a M+\\log_a N,\\ \\log_a\\frac{M}{N}=\\log_a M-\\log_a N,\\ \\log_a M^{n}=n\\log_a M',
        desc: '积的对数等于对数和；商的对数等于对数差；幂的对数等于指数乘对数。',
        tags: ['对数', '运算法则'],
      },
      {
        id: 'log-base',
        name: '换底公式',
        latex: '\\log_a b=\\frac{\\log_c b}{\\log_c a}',
        desc: '任意底数对数可化为同底（通常取自然对数或常用对数）计算。',
        tags: ['对数', '换底'],
      },
    ],
  },
  {
    name: '方程与不等式',
    items: [
      {
        id: 'quad-root',
        name: '一元二次方程求根公式',
        latex: 'x=\\frac{-b\\pm\\sqrt{b^{2}-4ac}}{2a}',
        desc: '前提 a≠0。当 Δ≥0 时有两个实根；Δ<0 时无实根。',
        tags: ['求根公式', '一元二次方程', '二次方程'],
        inputs: [
          { key: 'a', label: 'a', def: 1 },
          { key: 'b', label: 'b', def: -3 },
          { key: 'c', label: 'c', def: 2 },
        ],
        outputs: [
          { key: 'x1', label: 'x₁' },
          { key: 'x2', label: 'x₂' },
        ],
        compute: (v) => {
          const d = v.b * v.b - 4 * v.a * v.c
          const s = Math.sqrt(Math.max(0, d))
          return { x1: (-v.b + s) / (2 * v.a), x2: (-v.b - s) / (2 * v.a) }
        },
      },
      {
        id: 'discriminant',
        name: '判别式',
        latex: '\\Delta=b^{2}-4ac',
        desc: 'Δ>0 两不等实根；Δ=0 两相等实根；Δ<0 无实根。',
        tags: ['判别式', '根的情况', '二次方程'],
        inputs: [
          { key: 'a', label: 'a', def: 1 },
          { key: 'b', label: 'b', def: -3 },
          { key: 'c', label: 'c', def: 2 },
        ],
        outputs: [{ key: 'delta', label: 'Δ 值' }],
        compute: (v) => ({ delta: v.b * v.b - 4 * v.a * v.c }),
      },
      {
        id: 'vieta',
        name: '韦达定理',
        latex: 'x_1+x_2=-\\frac{b}{a},\\quad x_1x_2=\\frac{c}{a}',
        desc: '不解方程而知两根之和与积，常用于求对称式。须满足 a≠0 且 Δ≥0。',
        tags: ['韦达定理', '根与系数', '二次方程'],
      },
      {
        id: 'sym-sq',
        name: '根与系数对称式',
        latex: 'x_1^{2}+x_2^{2}=(x_1+x_2)^{2}-2x_1x_2',
        desc: '对称式均可用两根之和、两根之积表示，例如平方和、倒数和。',
        tags: ['对称式', '韦达定理'],
      },
      {
        id: 'am-gm',
        name: '基本不等式',
        latex: '\\frac{a+b}{2}\\ge\\sqrt{ab}\\quad(a,b>0)',
        desc: '两正数算术平均不小于几何平均，当且仅当 a=b 取等号。常用于求最值。',
        tags: ['均值不等式', '最值'],
      },
      {
        id: 'abs-triangle',
        name: '绝对值三角不等式',
        latex: '|a|-|b|\\le|a\\pm b|\\le|a|+|b|',
        desc: '绝对值三角不等式。',
        tags: ['绝对值', '三角不等式'],
      },
    ],
  },
  {
    name: '平面几何',
    items: [
      {
        id: 'pythagoras',
        name: '勾股定理',
        latex: 'a^{2}+b^{2}=c^{2}',
        desc: '直角三角形两直角边的平方和等于斜边平方。已知两边可求第三边。',
        tags: ['勾股定理', '直角三角形', '斜边'],
        inputs: [
          { key: 'a', label: '直角边 a', def: 3 },
          { key: 'b', label: '直角边 b', def: 4 },
        ],
        outputs: [{ key: 'c', label: '斜边 c' }],
        compute: (v) => ({ c: Math.sqrt(v.a * v.a + v.b * v.b) }),
      },
      {
        id: 'tri-area-base',
        name: '三角形面积（底×高）',
        latex: 'S=\\frac{1}{2}ah',
        desc: '底乘高的一半。已知底与对应高时最直接。',
        tags: ['三角形面积', '底高'],
        inputs: [
          { key: 'a', label: '底 a', def: 6 },
          { key: 'h', label: '高 h', def: 4 },
        ],
        outputs: [{ key: 'S', label: '面积 S', unit: '平方单位' }],
        compute: (v) => ({ S: (v.a * v.h) / 2 }),
      },
      {
        id: 'tri-area-sas',
        name: '三角形面积（两边夹角）',
        latex: 'S=\\frac{1}{2}ab\\sin C',
        desc: '已知两边及其夹角时用。角度 C 以「度」输入。',
        tags: ['三角形面积', '两边夹角', '正弦'],
        inputs: [
          { key: 'a', label: '边 a', def: 5 },
          { key: 'b', label: '边 b', def: 6 },
          { key: 'C', label: '夹角 C (°)', def: 60 },
        ],
        outputs: [{ key: 'S', label: '面积 S', unit: '平方单位' }],
        compute: (v) => ({ S: 0.5 * v.a * v.b * Math.sin(DEG(v.C)) }),
      },
      {
        id: 'sine-rule',
        name: '正弦定理',
        latex: '\\frac{a}{\\sin A}=\\frac{b}{\\sin B}=\\frac{c}{\\sin C}=2R',
        desc: '三角形边长与对角正弦成正比，比例等于外接圆直径。常用于已知两角一边求边。',
        tags: ['正弦定理', '解三角形'],
      },
      {
        id: 'cosine-rule',
        name: '余弦定理',
        latex: 'c^{2}=a^{2}+b^{2}-2ab\\cos C',
        desc: '已知两边及夹角求第三边，或已知三边求角。勾股定理的一般化。',
        tags: ['余弦定理', '解三角形'],
      },
      {
        id: 'parallelogram',
        name: '平行四边形面积',
        latex: 'S=ah',
        desc: '底乘高。',
        tags: ['平行四边形', '面积'],
        inputs: [
          { key: 'a', label: '底 a', def: 6 },
          { key: 'h', label: '高 h', def: 4 },
        ],
        outputs: [{ key: 'S', label: '面积 S', unit: '平方单位' }],
        compute: (v) => ({ S: v.a * v.h }),
      },
      {
        id: 'trapezoid',
        name: '梯形面积',
        latex: 'S=\\frac{1}{2}(a+b)h',
        desc: '上底加下底之和乘高除以二。',
        tags: ['梯形', '面积'],
        inputs: [
          { key: 'a', label: '上底 a', def: 4 },
          { key: 'b', label: '下底 b', def: 6 },
          { key: 'h', label: '高 h', def: 3 },
        ],
        outputs: [{ key: 'S', label: '面积 S', unit: '平方单位' }],
        compute: (v) => ({ S: ((v.a + v.b) * v.h) / 2 }),
      },
      {
        id: 'circle-c',
        name: '圆的周长',
        latex: 'C=2\\pi r',
        desc: '圆周长。',
        tags: ['圆', '周长', 'π'],
        inputs: [{ key: 'r', label: '半径 r', def: 2 }],
        outputs: [{ key: 'C', label: '周长 C', unit: '长度单位' }],
        compute: (v) => ({ C: 2 * Math.PI * v.r }),
      },
      {
        id: 'circle-s',
        name: '圆的面积',
        latex: 'S=\\pi r^{2}',
        desc: '圆面积。',
        tags: ['圆', '面积', 'π'],
        inputs: [{ key: 'r', label: '半径 r', def: 2 }],
        outputs: [{ key: 'S', label: '面积 S', unit: '平方单位' }],
        compute: (v) => ({ S: Math.PI * v.r * v.r }),
      },
      {
        id: 'sector-arc',
        name: '扇形弧长',
        latex: 'l=\\frac{n\\pi r}{180}=\\alpha r',
        desc: 'n 为圆心角度数，α 为弧度。角度以「度」输入。',
        tags: ['扇形', '弧长'],
        inputs: [
          { key: 'r', label: '半径 r', def: 3 },
          { key: 'n', label: '圆心角 n (°)', def: 60 },
        ],
        outputs: [{ key: 'l', label: '弧长 l', unit: '长度单位' }],
        compute: (v) => ({ l: (v.n * Math.PI * v.r) / 180 }),
      },
      {
        id: 'sector-area',
        name: '扇形面积',
        latex: 'S=\\frac{n\\pi r^{2}}{360}=\\frac{1}{2}lr',
        desc: 'n 为圆心角度数。角度以「度」输入。',
        tags: ['扇形', '面积'],
        inputs: [
          { key: 'r', label: '半径 r', def: 3 },
          { key: 'n', label: '圆心角 n (°)', def: 60 },
        ],
        outputs: [{ key: 'S', label: '面积 S', unit: '平方单位' }],
        compute: (v) => ({ S: (v.n * Math.PI * v.r * v.r) / 360 }),
      },
      {
        id: 'dist-2pt',
        name: '两点间距离',
        latex: 'd=\\sqrt{(x_2-x_1)^{2}+(y_2-y_1)^{2}}',
        desc: '平面直角坐标系中两点距离公式。',
        tags: ['两点距离', '坐标系', '距离'],
        inputs: [
          { key: 'x1', label: 'x₁', def: 1 },
          { key: 'y1', label: 'y₁', def: 2 },
          { key: 'x2', label: 'x₂', def: 4 },
          { key: 'y2', label: 'y₂', def: 6 },
        ],
        outputs: [{ key: 'd', label: '距离 d', unit: '长度单位' }],
        compute: (v) => ({ d: Math.sqrt((v.x2 - v.x1) ** 2 + (v.y2 - v.y1) ** 2) }),
      },
      {
        id: 'midpoint',
        name: '线段中点坐标',
        latex: 'M\\left(\\frac{x_1+x_2}{2},\\ \\frac{y_1+y_2}{2}\\right)',
        desc: '中点坐标。',
        tags: ['中点', '坐标'],
      },
    ],
  },
  {
    name: '立体几何',
    items: [
      {
        id: 'cuboid-v',
        name: '长方体体积',
        latex: 'V=abc',
        desc: '长方体体积。',
        tags: ['长方体', '体积'],
        inputs: [
          { key: 'a', label: '长 a', def: 3 },
          { key: 'b', label: '宽 b', def: 4 },
          { key: 'c', label: '高 c', def: 5 },
        ],
        outputs: [{ key: 'V', label: '体积 V', unit: '立方单位' }],
        compute: (v) => ({ V: v.a * v.b * v.c }),
      },
      {
        id: 'cube-s',
        name: '正方体表面积',
        latex: 'S=6a^{2}',
        desc: '正方体表面积。',
        tags: ['正方体', '表面积'],
        inputs: [{ key: 'a', label: '棱长 a', def: 3 }],
        outputs: [{ key: 'S', label: '表面积 S', unit: '平方单位' }],
        compute: (v) => ({ S: 6 * v.a * v.a }),
      },
      {
        id: 'cylinder-v',
        name: '圆柱体积',
        latex: 'V=\\pi r^{2}h',
        desc: '圆柱体积。',
        tags: ['圆柱', '体积'],
        inputs: [
          { key: 'r', label: '底面半径 r', def: 2 },
          { key: 'h', label: '高 h', def: 5 },
        ],
        outputs: [{ key: 'V', label: '体积 V', unit: '立方单位' }],
        compute: (v) => ({ V: Math.PI * v.r * v.r * v.h }),
      },
      {
        id: 'cone-v',
        name: '圆锥体积',
        latex: 'V=\\frac{1}{3}\\pi r^{2}h',
        desc: '圆锥体积。',
        tags: ['圆锥', '体积'],
        inputs: [
          { key: 'r', label: '底面半径 r', def: 2 },
          { key: 'h', label: '高 h', def: 5 },
        ],
        outputs: [{ key: 'V', label: '体积 V', unit: '立方单位' }],
        compute: (v) => ({ V: (Math.PI * v.r * v.r * v.h) / 3 }),
      },
      {
        id: 'sphere-s',
        name: '球表面积',
        latex: 'S=4\\pi r^{2}',
        desc: '球表面积。',
        tags: ['球', '表面积'],
        inputs: [{ key: 'r', label: '半径 r', def: 2 }],
        outputs: [{ key: 'S', label: '表面积 S', unit: '平方单位' }],
        compute: (v) => ({ S: 4 * Math.PI * v.r * v.r }),
      },
      {
        id: 'sphere-v',
        name: '球体积',
        latex: 'V=\\frac{4}{3}\\pi r^{3}',
        desc: '球体积。',
        tags: ['球', '体积'],
        inputs: [{ key: 'r', label: '半径 r', def: 2 }],
        outputs: [{ key: 'V', label: '体积 V', unit: '立方单位' }],
        compute: (v) => ({ V: (4 * Math.PI * v.r * v.r * v.r) / 3 }),
      },
      {
        id: 'pyramid-v',
        name: '棱锥体积',
        latex: 'V=\\frac{1}{3}Sh',
        desc: '底面积乘高除以三，也适用于圆锥。',
        tags: ['棱锥', '体积'],
        inputs: [
          { key: 'S', label: '底面积 S', def: 12 },
          { key: 'h', label: '高 h', def: 5 },
        ],
        outputs: [{ key: 'V', label: '体积 V', unit: '立方单位' }],
        compute: (v) => ({ V: (v.S * v.h) / 3 }),
      },
    ],
  },
  {
    name: '三角函数',
    items: [
      {
        id: 'same-angle',
        name: '同角三角函数关系',
        latex: '\\sin^{2}\\alpha+\\cos^{2}\\alpha=1,\\quad \\tan\\alpha=\\frac{\\sin\\alpha}{\\cos\\alpha}',
        desc: '平方关系与商数关系是恒等变形的基础。',
        tags: ['同角关系', '平方关系', '诱导'],
      },
      {
        id: 'induction',
        name: '诱导公式',
        latex: '\\sin(\\pi-\\alpha)=\\sin\\alpha,\\quad \\cos(\\pi-\\alpha)=-\\cos\\alpha',
        desc: '“奇变偶不变，符号看象限”。常用 π±α、π/2±α 等。',
        tags: ['诱导公式', '三角函数'],
      },
      {
        id: 'sin-add',
        name: '正弦和角公式',
        latex: '\\sin(\\alpha\\pm\\beta)=\\sin\\alpha\\cos\\beta\\pm\\cos\\alpha\\sin\\beta',
        desc: '和角公式（正弦）。',
        tags: ['和角公式', '正弦'],
      },
      {
        id: 'cos-add',
        name: '余弦和角公式',
        latex: '\\cos(\\alpha\\pm\\beta)=\\cos\\alpha\\cos\\beta\\mp\\sin\\alpha\\sin\\beta',
        desc: '和角公式（余弦）。',
        tags: ['和角公式', '余弦'],
      },
      {
        id: 'double-angle',
        name: '二倍角公式',
        latex: '\\sin2\\alpha=2\\sin\\alpha\\cos\\alpha,\\quad \\cos2\\alpha=\\cos^{2}\\alpha-\\sin^{2}\\alpha',
        desc: '余弦二倍角另有 cos2α=2cos²α−1=1−2sin²α。',
        tags: ['二倍角', '三角函数'],
      },
      {
        id: 'tan-add',
        name: '正切和角公式',
        latex: '\\tan(\\alpha+\\beta)=\\frac{\\tan\\alpha+\\tan\\beta}{1-\\tan\\alpha\\tan\\beta}',
        desc: '正切和角公式。',
        tags: ['和角公式', '正切'],
      },
      {
        id: 'aux-angle',
        name: '辅助角公式',
        latex: 'a\\sin x+b\\cos x=\\sqrt{a^{2}+b^{2}}\\sin(x+\\varphi)',
        desc: '将同角正弦余弦线性组合化为一个三角函数。φ 由 tanφ=b/a 确定。',
        tags: ['辅助角', '化一'],
        inputs: [
          { key: 'a', label: 'a', def: 1 },
          { key: 'b', label: 'b', def: 1 },
        ],
        outputs: [{ key: 'A', label: '振幅 A' }],
        compute: (v) => ({ A: Math.sqrt(v.a * v.a + v.b * v.b) }),
      },
    ],
  },
  {
    name: '数列',
    items: [
      {
        id: 'arith-term',
        name: '等差数列通项',
        latex: 'a_n=a_1+(n-1)d',
        desc: '首项加（项数减一）倍公差。',
        tags: ['等差数列', '通项公式'],
        inputs: [
          { key: 'a1', label: '首项 a₁', def: 1 },
          { key: 'd', label: '公差 d', def: 2 },
          { key: 'n', label: '项数 n', def: 15 },
        ],
        outputs: [{ key: 'an', label: 'aₙ' }],
        compute: (v) => ({ an: v.a1 + (v.n - 1) * v.d }),
      },
      {
        id: 'arith-sum',
        name: '等差数列求和',
        latex: 'S_n=\\frac{n(a_1+a_n)}{2}=na_1+\\frac{n(n-1)}{2}d',
        desc: '首末项平均乘项数，或首项乘项数加公差组合。',
        tags: ['等差数列', '求和', '前n项和'],
        inputs: [
          { key: 'a1', label: '首项 a₁', def: 1 },
          { key: 'an', label: '末项 aₙ', def: 29 },
          { key: 'n', label: '项数 n', def: 10 },
        ],
        outputs: [{ key: 'Sn', label: 'Sₙ' }],
        compute: (v) => ({ Sn: (v.n * (v.a1 + v.an)) / 2 }),
      },
      {
        id: 'geo-term',
        name: '等比数列通项',
        latex: 'a_n=a_1 q^{n-1}',
        desc: '首项乘公比的（项数减一）次方。',
        tags: ['等比数列', '通项公式'],
        inputs: [
          { key: 'a1', label: '首项 a₁', def: 2 },
          { key: 'q', label: '公比 q', def: 2 },
          { key: 'n', label: '项数 n', def: 5 },
        ],
        outputs: [{ key: 'an', label: 'aₙ' }],
        compute: (v) => ({ an: v.a1 * Math.pow(v.q, v.n - 1) }),
      },
      {
        id: 'geo-sum',
        name: '等比数列求和',
        latex: 'S_n=\\frac{a_1(1-q^{n})}{1-q}\\quad(q\\neq1)',
        desc: '公比 q=1 时 Sn=na₁。',
        tags: ['等比数列', '求和', '前n项和'],
        inputs: [
          { key: 'a1', label: '首项 a₁', def: 2 },
          { key: 'q', label: '公比 q', def: 2 },
          { key: 'n', label: '项数 n', def: 5 },
        ],
        outputs: [{ key: 'Sn', label: 'Sₙ' }],
        compute: (v) => (Math.abs(v.q - 1) < 1e-12 ? { Sn: v.a1 * v.n } : { Sn: (v.a1 * (1 - Math.pow(v.q, v.n))) / (1 - v.q) }),
      },
      {
        id: 'arith-mid',
        name: '等差中项',
        latex: 'A=\\frac{a+b}{2}',
        desc: '等差中项。',
        tags: ['等差中项', '中项'],
      },
      {
        id: 'geo-mid',
        name: '等比中项',
        latex: 'G=\\pm\\sqrt{ab}',
        desc: '同号两数才有实数等比中项。',
        tags: ['等比中项', '中项'],
      },
    ],
  },
  {
    name: '初等函数',
    items: [
      {
        id: 'exp-rule',
        name: '指数运算法则',
        latex: 'a^{m+n}=a^{m}a^{n},\\ (a^{m})^{n}=a^{mn},\\ (ab)^{n}=a^{n}b^{n}',
        desc: '指数运算法则。',
        tags: ['指数', '运算法则'],
      },
      {
        id: 'log-identity',
        name: '对数恒等式',
        latex: 'a^{\\log_a x}=x,\\quad \\log_a a^{x}=x',
        desc: '指数与对数互为反函数。',
        tags: ['对数恒等式', '反函数'],
      },
      {
        id: 'inverse-fn',
        name: '反函数',
        latex: 'f(f^{-1}(x))=x',
        desc: '互为反函数的两个函数图像关于直线 y=x 对称。',
        tags: ['反函数', '对称'],
      },
      {
        id: 'fn-shift',
        name: '函数平移',
        latex: 'y=f(x+a)\\ \\text{左移}\\ a,\\quad y=f(x)+b\\ \\text{上移}\\ b',
        desc: '左加右减、上加下减。',
        tags: ['平移', '图像变换'],
      },
    ],
  },
  {
    name: '微积分',
    items: [
      {
        id: 'derivative-basic',
        name: '基本导数公式',
        latex: '(x^{n})\'=nx^{n-1},\\ (\\sin x)\'=\\cos x,\\ (e^{x})\'=e^{x},\\ (\\ln x)\'=\\frac{1}{x}',
        desc: '幂、三角、指数、对数函数的导数。',
        tags: ['导数', '基本公式', '微积分'],
      },
      {
        id: 'derivative-4op',
        name: '求导四则运算',
        latex: '(uv)\'=u\'v+uv\',\\ \\left(\\frac{u}{v}\\right)\'=\\frac{u\'v-uv\'}{v^{2}}',
        desc: '导数四则运算（求导法则）。',
        tags: ['导数', '四则运算', '求导法则'],
      },
      {
        id: 'chain-rule',
        name: '复合函数求导',
        latex: '\\frac{d}{dx}f(g(x))=f\'(g(x))\\,g\'(x)',
        desc: '链式法则：由外向内逐层求导相乘。',
        tags: ['链式法则', '复合函数', '导数'],
      },
      {
        id: 'integral-basic',
        name: '基本积分公式',
        latex: '\\int x^{n}dx=\\frac{x^{n+1}}{n+1}+C,\\ \\int e^{x}dx=e^{x}+C,\\ \\int\\frac{1}{x}dx=\\ln|x|+C',
        desc: '求导的逆运算，注意加积分常数 C。',
        tags: ['积分', '不定积分', '微积分'],
      },
      {
        id: 'newton-leibniz',
        name: '牛顿-莱布尼茨公式',
        latex: '\\int_a^{b}f(x)dx=F(b)-F(a)',
        desc: '定积分等于原函数在上、下限函数值之差。',
        tags: ['定积分', '牛顿莱布尼茨'],
      },
    ],
  },
  {
    name: '概率统计',
    items: [
      {
        id: 'classic-prob',
        name: '古典概型',
        latex: 'P(A)=\\frac{m}{n}',
        desc: '等可能试验中，事件包含的基本事件数 m 除以总事件数 n。',
        tags: ['古典概型', '概率'],
      },
      {
        id: 'prob-add',
        name: '概率加法公式',
        latex: 'P(A\\cup B)=P(A)+P(B)-P(AB)',
        desc: '两事件并集的概率，避免交集被重复计算。',
        tags: ['加法公式', '概率'],
      },
      {
        id: 'cond-prob',
        name: '条件概率',
        latex: 'P(B|A)=\\frac{P(AB)}{P(A)}',
        desc: '条件概率。',
        tags: ['条件概率'],
      },
      {
        id: 'prob-mult',
        name: '乘法公式',
        latex: 'P(AB)=P(A)P(B|A)',
        desc: '乘法公式（概率）。',
        tags: ['乘法公式', '概率'],
      },
      {
        id: 'indep',
        name: '独立事件',
        latex: 'P(AB)=P(A)P(B)',
        desc: '两事件独立时，交的概率等于概率之积。',
        tags: ['独立事件', '概率'],
      },
      {
        id: 'binomial',
        name: '二项分布',
        latex: 'P(X=k)=C_n^{k}\\,p^{k}(1-p)^{n-k}',
        desc: 'n 次独立重复试验、每次成功概率 p 时，恰有 k 次成功的概率。',
        tags: ['二项分布', '概率', '组合数'],
        inputs: [
          { key: 'n', label: '试验次数 n', def: 10 },
          { key: 'k', label: '成功次数 k', def: 3 },
          { key: 'p', label: '成功概率 p', def: 0.5, step: 0.01 },
        ],
        outputs: [{ key: 'P', label: '概率 P' }],
        compute: (v) => {
          const comb = (a: number, b: number) => {
            let r = 1
            for (let i = 0; i < b; i++) r *= (a - i) / (i + 1)
            return r
          }
          return { P: comb(v.n, v.k) * Math.pow(v.p, v.k) * Math.pow(1 - v.p, v.n - v.k) }
        },
      },
      {
        id: 'expectation',
        name: '数学期望',
        latex: 'E(X)=\\sum x_i p_i',
        desc: '随机变量取值以其概率为权的加权平均（离散型）。',
        tags: ['期望', '数学期望'],
      },
      {
        id: 'variance',
        name: '方差',
        latex: 'D(X)=E(X^{2})-[E(X)]^{2}',
        desc: '方差刻画离散程度，也常用 D(X)=E[(X−E(X))²]。',
        tags: ['方差', '统计'],
      },
      {
        id: 'mean',
        name: '平均数',
        latex: '\\bar{x}=\\frac{1}{n}\\sum_{i=1}^{n}x_i',
        desc: '平均数（均值）。',
        tags: ['平均数', '均值', '统计'],
      },
      {
        id: 'stddev',
        name: '标准差',
        latex: 's=\\sqrt{\\frac{1}{n}\\sum_{i=1}^{n}(x_i-\\bar{x})^{2}}',
        desc: '方差的算术平方根，与数据同量纲。',
        tags: ['标准差', '统计'],
      },
    ],
  },
  {
    name: '向量与矩阵',
    items: [
      {
        id: 'vec-add',
        name: '向量加减',
        latex: '\\vec{a}\\pm\\vec{b}=(x_1\\pm x_2,\\ y_1\\pm y_2)',
        desc: '向量加减（坐标运算）。',
        tags: ['向量加减'],
      },
      {
        id: 'vec-scale',
        name: '向量数乘',
        latex: '\\lambda\\vec{a}=(\\lambda x,\\ \\lambda y)',
        desc: '向量数乘。',
        tags: ['向量数乘'],
      },
      {
        id: 'dot-product',
        name: '向量数量积（点积）',
        latex: '\\vec{a}\\cdot\\vec{b}=x_1x_2+y_1y_2=|\\vec{a}||\\vec{b}|\\cos\\theta',
        desc: '坐标法或模长夹角法。点积为 0 则两向量垂直。',
        tags: ['点积', '数量积', '向量'],
        inputs: [
          { key: 'ax', label: 'a_x', def: 1 },
          { key: 'ay', label: 'a_y', def: 2 },
          { key: 'bx', label: 'b_x', def: 3 },
          { key: 'by', label: 'b_y', def: 4 },
        ],
        outputs: [{ key: 'dot', label: '点积' }],
        compute: (v) => ({ dot: v.ax * v.bx + v.ay * v.by }),
      },
      {
        id: 'vec-mag',
        name: '向量模长',
        latex: '|\\vec{a}|=\\sqrt{x^{2}+y^{2}}',
        desc: '向量模（模长）。',
        tags: ['向量模', '模长'],
        inputs: [
          { key: 'x', label: 'x', def: 3 },
          { key: 'y', label: 'y', def: 4 },
        ],
        outputs: [{ key: 'mag', label: '模长' }],
        compute: (v) => ({ mag: Math.sqrt(v.x * v.x + v.y * v.y) }),
      },
      {
        id: 'vec-angle',
        name: '向量夹角余弦',
        latex: '\\cos\\theta=\\frac{\\vec{a}\\cdot\\vec{b}}{|\\vec{a}||\\vec{b}|}',
        desc: '向量夹角余弦。',
        tags: ['向量夹角'],
      },
      {
        id: 'vec-parallel',
        name: '平行与垂直条件',
        latex: '\\vec{a}\\parallel\\vec{b}\\Leftrightarrow x_1y_2-x_2y_1=0;\\ \\vec{a}\\perp\\vec{b}\\Leftrightarrow x_1x_2+y_1y_2=0',
        desc: '平行、垂直（向量）。',
        tags: ['平行', '垂直', '向量'],
      },
      {
        id: 'det2',
        name: '二阶行列式',
        latex: '\\begin{vmatrix}a&b\\\\c&d\\end{vmatrix}=ad-bc',
        desc: '主对角线乘积减副对角线乘积。',
        tags: ['行列式', '二阶行列式', '展开'],
        inputs: [
          { key: 'a', label: 'a', def: 1 },
          { key: 'b', label: 'b', def: 2 },
          { key: 'c', label: 'c', def: 3 },
          { key: 'd', label: 'd', def: 4 },
        ],
        outputs: [{ key: 'det', label: '行列式值' }],
        compute: (v) => ({ det: v.a * v.d - v.b * v.c }),
      },
    ],
  },
  {
    name: '复数',
    items: [
      {
        id: 'complex-eq',
        name: '复数相等',
        latex: 'a+bi=c+di\\Leftrightarrow a=c,\\ b=d',
        desc: '复数相等。',
        tags: ['复数相等', '复数'],
      },
      {
        id: 'complex-add',
        name: '复数加减',
        latex: '(a+bi)\\pm(c+di)=(a\\pm c)+(b\\pm d)i',
        desc: '复数加减。',
        tags: ['复数加减'],
      },
      {
        id: 'complex-mul',
        name: '复数乘法',
        latex: '(a+bi)(c+di)=(ac-bd)+(ad+bc)i',
        desc: '复数乘法。',
        tags: ['复数乘法'],
      },
      {
        id: 'conjugate',
        name: '共轭复数',
        latex: '\\overline{a+bi}=a-bi',
        desc: '共轭复数。',
        tags: ['共轭复数'],
      },
      {
        id: 'complex-mod',
        name: '复数的模',
        latex: '|a+bi|=\\sqrt{a^{2}+b^{2}}',
        desc: '复平面上到原点的距离。',
        tags: ['复数模', '模'],
        inputs: [
          { key: 'a', label: '实部 a', def: 3 },
          { key: 'b', label: '虚部 b', def: 4 },
        ],
        outputs: [{ key: 'mod', label: '模 |z|' }],
        compute: (v) => ({ mod: Math.sqrt(v.a * v.a + v.b * v.b) }),
      },
      {
        id: 'complex-div',
        name: '复数除法',
        latex: '\\frac{a+bi}{c+di}=\\frac{ac+bd}{c^{2}+d^{2}}+\\frac{bc-ad}{c^{2}+d^{2}}i',
        desc: '分子分母同乘分母的共轭，化为实部加虚部形式。',
        tags: ['复数除法'],
      },
      {
        id: 'demoivre',
        name: '棣莫弗定理',
        latex: '(\\cos\\theta+i\\sin\\theta)^{n}=\\cos n\\theta+i\\sin n\\theta',
        desc: '用于计算复数的整数次幂。',
        tags: ['棣莫弗', '复数幂'],
      },
    ],
  },
]

/** 所有公式扁平化，便于搜索 */
export const allFormulas = formulaCategories.flatMap((cat) =>
  cat.items.map((item) => ({ ...item, category: cat.name })),
)

/** 分类数量统计 */
export const categoryCounts = formulaCategories.map((cat) => ({
  name: cat.name,
  count: cat.items.length,
}))

/** 公式总数 */
export const formulaTotal = allFormulas.length
