import { useEffect, useMemo, useRef, useState } from 'react'
import {
  CopyOutlined,
  FullscreenExitOutlined,
  FullscreenOutlined,
  LeftOutlined,
  ReloadOutlined,
  RightOutlined,
  SearchOutlined,
} from '@ant-design/icons'
import './FunctionCalculator.css'

/**
 * 函数计算器（独立实现，不与其他计算器共用逻辑）
 * 支持高中 / 大学 / 扩展常用函数、DEG / RAD、DEC / HEX / OCT / BIN、SCI、
 * 可搜索与左右滚动的函数大全（一屏 8 个）、点击函数即显示含义、随机示例与历史记录。
 */

type AngleMode = 'DEG' | 'RAD'
type BaseMode = 'DEC' | 'HEX' | 'OCT' | 'BIN'
type FunctionCategory = '高中' | '大学' | '扩展'
type CategoryFilter = '全部' | FunctionCategory

interface FunctionItem {
    name: string
    label: string
    insert: string
    category: FunctionCategory
    syntax: string
    meaning: string
    domain?: string
}

interface FunctionHistoryItem {
    id: number
    expr: string
    result: string
    time: string
}

/** 常用优先：高中 → 大学 → 扩展；每一项都带写法与含义，点击即在底部显示 */
const FUNCTION_LIBRARY: FunctionItem[] = [
    // ===== 高中常用 =====
    { name: 'sin', label: '正弦', insert: 'sin(', category: '高中', syntax: 'sin(30°)', meaning: '单位圆上角 x 对应点的纵坐标；直角三角形中为「对边 / 斜边」，周期 2π，值域 [-1, 1]。', domain: 'x ∈ ℝ（受 DEG / RAD 角度模式影响）' },
    { name: 'cos', label: '余弦', insert: 'cos(', category: '高中', syntax: 'cos(60°)', meaning: '单位圆上角 x 对应点的横坐标；直角三角形中为「邻边 / 斜边」，周期 2π，偶函数。', domain: 'x ∈ ℝ（受 DEG / RAD 角度模式影响）' },
    { name: 'tan', label: '正切', insert: 'tan(', category: '高中', syntax: 'tan(45°)', meaning: 'sin(x) / cos(x)；直角三角形中为「对边 / 邻边」，周期 π。', domain: 'x ≠ kπ + π/2' },
    { name: '√', label: '平方根', insert: '√(', category: '高中', syntax: '√(16 × 9)', meaning: '算术平方根 √x = x^(1/2)，即平方等于 x 的非负数。', domain: 'x ≥ 0' },
    { name: 'x²', label: '平方', insert: '^2', category: '高中', syntax: '12^2', meaning: 'x 自乘一次：x² = x × x，结果恒为非负。', domain: 'x ∈ ℝ' },
    { name: 'ln', label: '自然对数', insert: 'ln(', category: '高中', syntax: 'ln(e^2)', meaning: '以自然常数 e 为底的对数 ln(x) = logₑ(x)，满足 e^(ln x) = x。', domain: 'x > 0' },
    { name: 'lg', label: '常用对数', insert: 'lg(', category: '高中', syntax: 'lg(1000)', meaning: '以 10 为底的对数 lg(x) = log₁₀(x)，满足 10^(lg x) = x。', domain: 'x > 0' },
    { name: 'n!', label: '阶乘', insert: '!', category: '高中', syntax: '5!', meaning: 'n! = 1 × 2 × … × n，规定 0! = 1；表示从 n 个不同元素中取全部元素的排列数。', domain: 'n 为非负整数，n ≤ 170' },
    { name: 'C(n,k)', label: '组合数', insert: 'C(', category: '高中', syntax: 'C(10,3)', meaning: '从 n 个不同元素中任取 k 个（不计顺序）的方案数：C(n,k) = n! / [k!(n−k)!]，又称二项式系数。', domain: 'n ≥ k ≥ 0 且均为整数' },
    { name: 'A(n,k)', label: '排列数', insert: 'A(', category: '高中', syntax: 'A(8,3)', meaning: '从 n 个不同元素中取 k 个并按顺序排列的方案数：A(n,k) = n! / (n−k)!。', domain: 'n ≥ k ≥ 0 且均为整数' },
    { name: '|x|', label: '绝对值', insert: 'abs(', category: '高中', syntax: 'abs(-7.5)', meaning: '数轴上 x 到原点的距离：x ≥ 0 时为 x，x < 0 时为 −x。', domain: 'x ∈ ℝ' },
    { name: 'π', label: '圆周率', insert: 'π', category: '高中', syntax: 'π × 10^2', meaning: '圆周长与直径之比，无理常数 π ≈ 3.14159265358979。', domain: '常量' },
    { name: 'e', label: '自然常数', insert: 'e', category: '高中', syntax: 'ln(e)', meaning: '自然对数的底，e = lim(1 + 1/n)^n ≈ 2.71828182845905。', domain: '常量' },
    { name: 'x^y', label: '乘方', insert: '^(', category: '高中', syntax: '2^(10)', meaning: '幂运算，底数 x 自乘 y 次；右结合，如 2^3^2 = 2^(3^2)。', domain: '实数范围内注意底数与指数取值' },
    { name: 'cot', label: '余切', insert: 'cot(', category: '高中', syntax: 'cot(30°)', meaning: 'cos(x) / sin(x) = 1 / tan(x)；直角三角形中「邻边 / 对边」，周期 π。', domain: 'x ≠ kπ' },
    { name: 'log', label: '常用对数', insert: 'log(', category: '高中', syntax: 'log(100)', meaning: '单参数时等价于 lg(x)，即以 10 为底；传两个参数 log(a, x) 时表示以 a 为底的对数。', domain: 'x > 0，底数 a > 0 且 a ≠ 1' },
    { name: 'logₐ', label: '任意底对数', insert: 'log(', category: '高中', syntax: 'log(2, 8)', meaning: '换底公式 logₐ(x) = ln(x) / ln(a)，求「a 的多少次方等于 x」。', domain: 'x > 0，a > 0 且 a ≠ 1' },
    { name: 'exp', label: '自然指数', insert: 'exp(', category: '高中', syntax: 'exp(1)', meaning: 'e^x，以自然常数 e 为底的指数函数，导数等于自身。', domain: 'x ∈ ℝ' },
    { name: '∛', label: '立方根', insert: '∛(', category: '高中', syntax: '∛(27)', meaning: '立方根 ∛x = x^(1/3)，满足 (∛x)³ = x，允许负数输入。', domain: 'x ∈ ℝ' },
    { name: 'ⁿ√', label: 'n 次根', insert: 'root(', category: '高中', syntax: 'root(32, 5)', meaning: 'x 的 n 次算术根 x^(1/n)；n 为奇数时支持负数。', domain: 'n ≠ 0；n 为偶数时 x ≥ 0' },
    { name: '1/x', label: '倒数', insert: '1/(', category: '高中', syntax: '1/(8)', meaning: '乘法逆元 1/x，满足 x × (1/x) = 1。', domain: 'x ≠ 0' },
    { name: 'x³', label: '立方', insert: '^3', category: '高中', syntax: '4^3', meaning: 'x 自乘两次：x³ = x × x × x，保留负号。', domain: 'x ∈ ℝ' },
    { name: 'floor', label: '向下取整', insert: 'floor(', category: '高中', syntax: 'floor(3.7)', meaning: '高斯函数 ⌊x⌋，不大于 x 的最大整数，如 ⌊−1.2⌋ = −2。', domain: 'x ∈ ℝ' },
    { name: 'ceil', label: '向上取整', insert: 'ceil(', category: '高中', syntax: 'ceil(3.2)', meaning: '不小于 x 的最小整数 ⌈x⌉，如 ⌈−1.2⌉ = −1。', domain: 'x ∈ ℝ' },
    { name: 'round', label: '四舍五入', insert: 'round(', category: '高中', syntax: 'round(3.5)', meaning: '将 x 舍入到最接近的整数，恰 halfway 时远离 0 取整。', domain: 'x ∈ ℝ' },
    { name: 'trunc', label: '截断取整', insert: 'trunc(', category: '高中', syntax: 'trunc(-3.8)', meaning: '直接去掉小数部分向 0 取整，如 trunc(−3.8) = −3。', domain: 'x ∈ ℝ' },
    { name: 'frac', label: '小数部分', insert: 'frac(', category: '高中', syntax: 'frac(7.25)', meaning: '小数部分 frac(x) = x − ⌊x⌋，结果落在 [0, 1)。', domain: 'x ∈ ℝ' },
    { name: 'mod', label: '取模取余', insert: 'mod(', category: '高中', syntax: 'mod(17, 5)', meaning: '带余除法中的余数：a − b·⌊a/b⌋，常用于同余与周期问题。', domain: 'b ≠ 0' },
    { name: 'gcd', label: '最大公约数', insert: 'gcd(', category: '高中', syntax: 'gcd(48, 18)', meaning: '能同时整除 a、b 的最大正整数，用欧几里得算法求解。', domain: 'a、b 为整数' },
    { name: 'lcm', label: '最小公倍数', insert: 'lcm(', category: '高中', syntax: 'lcm(12, 18)', meaning: '能同时被 a、b 整除的最小正整数：lcm(a,b) = |a·b| / gcd(a,b)。', domain: 'a、b 为整数' },
    { name: 'deg', label: '弧度转角', insert: 'deg(', category: '高中', syntax: 'deg(π)', meaning: '弧度转换为角度：x × 180 / π。', domain: 'x ∈ ℝ' },
    { name: 'rad', label: '角度转弧', insert: 'rad(', category: '高中', syntax: 'rad(180)', meaning: '角度转换为弧度：x × π / 180。', domain: 'x ∈ ℝ' },
    { name: '%', label: '百分比', insert: '/100', category: '高中', syntax: '25/100', meaning: '把数值转为百分数对应的小数：x% = x / 100。', domain: 'x ∈ ℝ' },
    { name: 'min', label: '最小值', insert: 'min(', category: '高中', syntax: 'min(3, 8, 5)', meaning: '返回所有参数中最小的一个，支持 2 个及以上参数。', domain: '至少 1 个实数' },
    { name: 'max', label: '最大值', insert: 'max(', category: '高中', syntax: 'max(3, 8, 5)', meaning: '返回所有参数中最大的一个，支持 2 个及以上参数。', domain: '至少 1 个实数' },

    // ===== 大学常用 =====
    { name: 'asin', label: '反正弦', insert: 'asin(', category: '大学', syntax: 'asin(0.5)', meaning: 'sin 的反函数，求满足 sin(y) = x 的主值角；DEG 模式返回角度，RAD 返回弧度。', domain: 'x ∈ [−1, 1]' },
    { name: 'acos', label: '反余弦', insert: 'acos(', category: '大学', syntax: 'acos(0.5)', meaning: 'cos 的反函数，求满足 cos(y) = x 的主值角，主值范围 [0, π]。', domain: 'x ∈ [−1, 1]' },
    { name: 'atan', label: '反正切', insert: 'atan(', category: '大学', syntax: 'atan(1)', meaning: 'tan 的反函数，求满足 tan(y) = x 的主值角，主值范围 (−π/2, π/2)。', domain: 'x ∈ ℝ' },
    { name: 'acot', label: '反余切', insert: 'acot(', category: '大学', syntax: 'acot(1)', meaning: 'cot 的反函数，等价于 atan(1/x) 并按象限调整至 (0, π)。', domain: 'x ∈ ℝ' },
    { name: 'atan2', label: '四象限反正切', insert: 'atan2(', category: '大学', syntax: 'atan2(1, 1)', meaning: '由直角坐标 (x, y) 求极角，能区分四个象限，常用于极坐标与图形学。', domain: '(x, y) ≠ (0, 0)' },
    { name: 'sec', label: '正割', insert: 'sec(', category: '大学', syntax: 'sec(60°)', meaning: 'sec(x) = 1 / cos(x)，余弦的倒数。', domain: 'x ≠ kπ + π/2' },
    { name: 'csc', label: '余割', insert: 'csc(', category: '大学', syntax: 'csc(30°)', meaning: 'csc(x) = 1 / sin(x)，正弦的倒数。', domain: 'x ≠ kπ' },
    { name: 'sinh', label: '双曲正弦', insert: 'sinh(', category: '大学', syntax: 'sinh(1)', meaning: 'sinh(x) = (e^x − e^(−x)) / 2，奇函数，悬链线与相对论中常见。', domain: 'x ∈ ℝ' },
    { name: 'cosh', label: '双曲余弦', insert: 'cosh(', category: '大学', syntax: 'cosh(1)', meaning: 'cosh(x) = (e^x + e^(−x)) / 2，偶函数，满足 cosh²x − sinh²x = 1。', domain: 'x ∈ ℝ' },
    { name: 'tanh', label: '双曲正切', insert: 'tanh(', category: '大学', syntax: 'tanh(1)', meaning: 'tanh(x) = sinh(x) / cosh(x)，值域 (−1, 1)，神经网络常用激活函数。', domain: 'x ∈ ℝ' },
    { name: 'coth', label: '双曲余切', insert: 'coth(', category: '大学', syntax: 'coth(1)', meaning: 'coth(x) = cosh(x) / sinh(x) = 1 / tanh(x)。', domain: 'x ≠ 0' },
    { name: 'sech', label: '双曲正割', insert: 'sech(', category: '大学', syntax: 'sech(1)', meaning: 'sech(x) = 1 / cosh(x)，值域 (0, 1]。', domain: 'x ∈ ℝ' },
    { name: 'csch', label: '双曲余割', insert: 'csch(', category: '大学', syntax: 'csch(1)', meaning: 'csch(x) = 1 / sinh(x)，双曲正弦的倒数。', domain: 'x ≠ 0' },
    { name: 'asinh', label: '反双曲正弦', insert: 'asinh(', category: '大学', syntax: 'asinh(1)', meaning: 'arsinh(x) = ln(x + √(x² + 1))，sinh 的反函数。', domain: 'x ∈ ℝ' },
    { name: 'acosh', label: '反双曲余弦', insert: 'acosh(', category: '大学', syntax: 'acosh(2)', meaning: 'arcosh(x) = ln(x + √(x² − 1))，cosh 的反函数。', domain: 'x ≥ 1' },
    { name: 'atanh', label: '反双曲正切', insert: 'atanh(', category: '大学', syntax: 'atanh(0.5)', meaning: 'artanh(x) = ½ ln[(1 + x) / (1 − x)]，tanh 的反函数。', domain: '|x| < 1' },
    { name: 'sign', label: '符号函数', insert: 'sign(', category: '大学', syntax: 'sign(-5)', meaning: 'sgn(x)：x > 0 取 1，x = 0 取 0，x < 0 取 −1。', domain: 'x ∈ ℝ' },
    { name: 'log₂', label: '以 2 为底对数', insert: 'log2(', category: '大学', syntax: 'log2(1024)', meaning: 'log₂(x) = ln(x) / ln(2)，计算机算法复杂度与信息论中常用。', domain: 'x > 0' },
    { name: 'log1p', label: 'ln(1+x)', insert: 'log1p(', category: '大学', syntax: 'log1p(0.01)', meaning: '精确计算 ln(1 + x)，当 x 接近 0 时比 ln(1+x) 数值更稳定。', domain: 'x > −1' },
    { name: 'expm1', label: 'e^x−1', insert: 'expm1(', category: '大学', syntax: 'expm1(0.01)', meaning: '精确计算 e^x − 1，在 x 接近 0 时避免相消误差。', domain: 'x ∈ ℝ' },
    { name: 'pow', label: '幂函数', insert: 'pow(', category: '大学', syntax: 'pow(2, 10)', meaning: 'pow(x, y) = x^y，与 x^(y) 等价，适合编程风格书写。', domain: '同幂运算' },
    { name: 'hypot', label: '欧氏距离/斜边', insert: 'hypot(', category: '大学', syntax: 'hypot(3, 4)', meaning: '√(x² + y²)，直角三角形斜边长或二维点到原点距离，计算不溢出。', domain: 'x, y ∈ ℝ' },
    { name: 'clamp', label: '区间截断', insert: 'clamp(', category: '大学', syntax: 'clamp(15, 0, 10)', meaning: '把 x 限制在 [lo, hi] 内：小于 lo 取 lo，大于 hi 取 hi。', domain: 'lo ≤ hi' },
    { name: 'roundTo', label: '按位四舍五入', insert: 'roundTo(', category: '大学', syntax: 'roundTo(3.14159, 2)', meaning: '将 x 四舍五入保留 d 位小数，如 roundTo(3.14159, 2) = 3.14。', domain: 'd 为 0 ~ 12 的整数' },
    { name: 'sinc', label: '采样函数', insert: 'sinc(', category: '大学', syntax: 'sinc(0)', meaning: '信号处理中的 sinc(x) = sin(x) / x，且 sinc(0) = 1，x 按弧度计算。', domain: 'x ∈ ℝ' },
    { name: 'fact2', label: '双阶乘', insert: 'fact2(', category: '大学', syntax: 'fact2(7)', meaning: 'n!! = n × (n−2) × (n−4) × …，如 7!! = 105、6!! = 48，0!! = 1!! = 1。', domain: 'n 为非负整数，n ≤ 300' },
    { name: 'fib', label: '斐波那契数', insert: 'fib(', category: '大学', syntax: 'fib(10)', meaning: 'F₀ = 0，F₁ = 1，Fₙ = Fₙ₋₁ + Fₙ₋₂；递推数列与黄金比例相关。', domain: 'n 为非负整数，n ≤ 1476' },
    { name: 'normpdf', label: '正态密度', insert: 'normpdf(', category: '大学', syntax: 'normpdf(0, 0, 1)', meaning: '正态分布 N(μ, σ²) 的概率密度：1/(σ√(2π)) · e^−[(x−μ)²/(2σ²)]。', domain: 'σ > 0' },
    { name: 'normcdf', label: '正态累积', insert: 'normcdf(', category: '大学', syntax: 'normcdf(1.96, 0, 1)', meaning: 'P(X ≤ x) = ½[1 + erf((x−μ)/(σ√2))]，用于求正态分布的左侧概率。', domain: 'σ > 0' },
    { name: 'binompmf', label: '二项分布概率', insert: 'binompmf(', category: '大学', syntax: 'binompmf(10, 0.5, 5)', meaning: '二项分布 B(n,p) 中恰好成功 k 次的概率：C(n,k)·p^k·(1−p)^(n−k)。', domain: '0 ≤ p ≤ 1，0 ≤ k ≤ n' },
    { name: 'poisspmf', label: '泊松分布概率', insert: 'poisspmf(', category: '大学', syntax: 'poisspmf(3, 2)', meaning: '泊松分布 P(λ) 中事件恰好发生 k 次的概率：e^(−λ)·λ^k / k!。', domain: 'λ ≥ 0，k 为非负整数' },
    { name: 'isprime', label: '素数判定', insert: 'isprime(', category: '大学', syntax: 'isprime(97)', meaning: '判断 n 是否为素数：是返回 1，否则返回 0；素数大于 1 且仅有 1 和自身两个因数。', domain: 'n 为整数' },
    { name: 'primepi', label: '素数计数', insert: 'primepi(', category: '大学', syntax: 'primepi(100)', meaning: 'π(n) 表示不超过 n 的素数个数（埃拉托斯特尼筛法）。', domain: 'n ≤ 10⁷' },
    { name: 'phi', label: '欧拉函数', insert: 'phi(', category: '大学', syntax: 'phi(36)', meaning: 'φ(n) 为 1 ~ n 中与 n 互质的整数个数，RSA 加密的核心函数。', domain: 'n 为正整数' },
    { name: 'tau', label: '正因数个数', insert: 'tau(', category: '大学', syntax: 'tau(36)', meaning: 'τ(n) = Σ_{d|n} 1，统计 n 的正因数总个数。', domain: 'n 为正整数' },
    { name: 'sigma', label: '正因数和', insert: 'sigma(', category: '大学', syntax: 'sigma(36)', meaning: 'σ(n) = Σ_{d|n} d，求 n 的所有正因数之和。', domain: 'n 为正整数' },

    // ===== 扩展 / 特殊函数 =====
    { name: 'Γ', label: '伽马函数', insert: 'gamma(', category: '扩展', syntax: 'gamma(5)', meaning: 'Γ(z) = ∫₀^∞ t^(z−1)e^(−t) dt，是阶乘在实数域的推广：Γ(n) = (n−1)!，Γ(1/2) = √π。', domain: 'z > 0（Lanczos 近似）' },
    { name: 'B', label: '贝塔函数', insert: 'beta(', category: '扩展', syntax: 'beta(2, 3)', meaning: 'B(x,y) = Γ(x)Γ(y) / Γ(x+y)，与 Beta 分布、组合积分密切相关。', domain: 'x > 0，y > 0' },
    { name: 'erf', label: '误差函数', insert: 'erf(', category: '扩展', syntax: 'erf(1)', meaning: 'erf(x) = (2/√π)∫₀^x e^(−t²) dt，热传导与正态概率积分中的核心特殊函数。', domain: 'x ∈ ℝ' },
    { name: 'erfc', label: '余误差函数', insert: 'erfc(', category: '扩展', syntax: 'erfc(1)', meaning: 'erfc(x) = 1 − erf(x) = (2/√π)∫_x^∞ e^(−t²) dt，常用于尾部概率。', domain: 'x ∈ ℝ' },
    { name: 'J₀', label: '零阶贝塞尔', insert: 'besselj0(', category: '扩展', syntax: 'besselj0(2)', meaning: '第一类零阶贝塞尔函数，贝塞尔方程 z²w″ + zw′ + z²w = 0 在原点正则的解，见于波动与圆柱问题。', domain: 'x ∈ ℝ（A&S 近似）' },
    { name: 'J₁', label: '一阶贝塞尔', insert: 'besselj1(', category: '扩展', syntax: 'besselj1(2)', meaning: '第一类一阶贝塞尔函数，常见于圆膜振动、电磁场与衍射计算。', domain: 'x ∈ ℝ（A&S 近似）' },
    { name: 'Pₙ', label: '勒让德多项式', insert: 'legendrep(', category: '扩展', syntax: 'legendrep(3, 0.5)', meaning: '解勒让德微分方程 (1−x²)y″ − 2xy′ + n(n+1)y = 0，球坐标位势与高斯积分节点的基础。', domain: 'n 为非负整数，x ∈ [−1, 1]' },
    { name: 'Tₙ', label: '切比雪夫多项式', insert: 'chebyt(', category: '扩展', syntax: 'chebyt(3, 0.5)', meaning: '第一类切比雪夫多项式 Tₙ(cos θ) = cos(nθ)，在函数逼近与滤波器设计中最小化最大误差。', domain: 'n 为非负整数，x ∈ [−1, 1]' },
    { name: 'Hₙ', label: '埃尔米特多项式', insert: 'hermiteh(', category: '扩展', syntax: 'hermiteh(4, 1)', meaning: '物理学家形式 Hₙ(x) = (−1)^n e^(x²) dⁿ/dxⁿ e^(−x²)，用于量子谐振子与高斯正交。', domain: 'n 为非负整数' },
    { name: 'Lₙ', label: '拉盖尔多项式', insert: 'laguerrel(', category: '扩展', syntax: 'laguerrel(3, 1)', meaning: '拉盖尔方程的解，出现在氢原子径向波函数与拉盖尔求积中。', domain: 'n 为非负整数' },
    { name: 'K(k)', label: '完全椭圆积分Ⅰ', insert: 'elliptick(', category: '扩展', syntax: 'elliptick(0.5)', meaning: '第一类完全椭圆积分 K(k) = ∫₀^(π/2) dθ / √(1 − k²sin²θ)，用 AGM 迭代求解。', domain: '0 ≤ |k| < 1' },
    { name: 'E(k)', label: '完全椭圆积分Ⅱ', insert: 'elliptice(', category: '扩展', syntax: 'elliptice(0.5)', meaning: '第二类完全椭圆积分 E(k) = ∫₀^(π/2) √(1 − k²sin²θ) dθ，用于椭圆周长与摆周期。', domain: '0 ≤ |k| < 1' },
    { name: 'Si', label: '正弦积分', insert: 'si(', category: '扩展', syntax: 'si(1)', meaning: 'Si(x) = ∫₀^x (sin t)/t dt，在 x → ∞ 时趋于 π/2，用于信号处理与衍射。', domain: 'x ∈ ℝ' },
    { name: 'ζ', label: '黎曼 ζ 函数', insert: 'zeta(', category: '扩展', syntax: 'zeta(2)', meaning: 'ζ(s) = Σ_{n=1}^∞ n^(−s) (Re s > 1)，经解析延拓后是素数分布的核心；ζ(2) = π²/6。', domain: 's > 0，s ≠ 1' },
    { name: 'sigmoid', label: 'S 型函数', insert: 'sigmoid(', category: '扩展', syntax: 'sigmoid(0)', meaning: '逻辑斯蒂函数 1 / (1 + e^(−x))，把任意实数映射到 (0, 1)，常用于概率与机器学习。', domain: 'x ∈ ℝ' },
    { name: 'relu', label: '线性整流', insert: 'relu(', category: '扩展', syntax: 'relu(-3)', meaning: 'ReLU(x) = max(0, x)，深度学习中最常用的激活函数之一。', domain: 'x ∈ ℝ' },
    { name: 'H(x)', label: '阶跃函数', insert: 'heaviside(', category: '扩展', syntax: 'heaviside(-2)', meaning: '海维赛德阶跃函数：x < 0 取 0，x = 0 取 1/2，x > 0 取 1，用于开关与信号建模。', domain: 'x ∈ ℝ' },
]

const CATEGORIES: CategoryFilter[] = ['全部', '高中', '大学', '扩展']

/** 示例池：点击「试试」每次随机抽取不同示例并刷新展示 */
export const EXAMPLES = [
    'sin(30°) + 2^3',
    '√(16 × 9)',
    'π × 10^2',
    'C(10,3)',
    'A(8,3)',
    'log(2, 8) + log2(16)',
    'sin(30°)^2 + cos(30°)^2',
    'tan(45°) × cot(45°)',
    '5! + fact2(7)',
    'gcd(48, 18) + lcm(12, 18)',
    'floor(3.7) + ceil(3.2) + round(3.5)',
    'asin(0.5)',
    'sinh(1) + cosh(1) − exp(1)',
    'root(32, 5) + ∛(64)',
    'hypot(3, 4)',
    'gamma(5) + beta(2, 3)',
    'erf(1) + erfc(1)',
    'elliptick(0.5) + elliptice(0.5)',
    'normcdf(1.96, 0, 1)',
    'binompmf(10, 0.5, 5)',
    'poisspmf(3, 2)',
    'frac(7.25) + trunc(-3.8)',
    'deg(π) + rad(180°)',
    'fib(10) + phi(36)',
    'zeta(2)',
    'legendrep(3, 0.5) + chebyt(3, 0.5)',
    'sigmoid(0) + relu(-3)',
    'atan2(1, 1) + sign(-5)',
]

function fcFormat(value: number): string {
    if (!Number.isFinite(value)) return '错误'
    if (value === 0) return '0'
    const abs = Math.abs(value)
    if (abs >= 1e12 || abs < 1e-9) {
        return value.toExponential(10).replace(/\.?0+e/, 'e')
    }
    return String(Number(value.toPrecision(14)))
}

function fcFactorial(n: number): number {
    if (!Number.isInteger(n) || n < 0 || n > 170) return NaN
    let result = 1
    for (let i = 2; i <= n; i += 1) result *= i
    return result
}

function fcFactDouble(n: number): number {
    if (!Number.isInteger(n) || n < 0 || n > 300) return NaN
    let result = 1
    for (let i = n; i > 1; i -= 2) result *= i
    return result
}

function fcComb(n: number, k: number): number {
    if (!Number.isInteger(n) || !Number.isInteger(k) || n < 0 || k < 0 || k > n) return NaN
    const m = Math.min(k, n - k)
    let result = 1
    for (let i = 1; i <= m; i += 1) result = (result * (n - m + i)) / i
    return Math.round(result)
}

function fcPerm(n: number, k: number): number {
    if (!Number.isInteger(n) || !Number.isInteger(k) || n < 0 || k < 0 || k > n) return NaN
    let result = 1
    for (let i = 0; i < k; i += 1) result *= n - i
    return result
}

function fcGcd(a: number, b: number): number {
    let x = Math.abs(Math.trunc(a))
    let y = Math.abs(Math.trunc(b))
    while (y) { const t = x % y; x = y; y = t }
    return x
}

function fcGamma(z: number): number {
    if (!Number.isFinite(z)) return NaN
    if (z < 0.5) {
        const sin = Math.sin(Math.PI * z)
        if (Math.abs(sin) < 1e-14) return NaN
        return Math.PI / (sin * fcGamma(1 - z))
    }
    const p = [
        0.99999999999980993, 676.5203681218851, -1259.1392167224028,
        771.32342877765313, -176.61502916214059, 12.507343278686905,
        -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7,
    ]
    const zm = z - 1
    let x = p[0]
    for (let i = 1; i < p.length; i += 1) x += p[i] / (zm + i)
    const t = zm + 7.5
    return Math.sqrt(2 * Math.PI) * Math.pow(t, zm + 0.5) * Math.exp(-t) * x
}

function fcErf(x: number): number {
    const sign = x < 0 ? -1 : 1
    const ax = Math.abs(x)
    const t = 1 / (1 + 0.3275911 * ax)
    const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-ax * ax)
    return sign * y
}

function fcLegendreP(n: number, x: number): number {
    if (!Number.isInteger(n) || n < 0 || n > 100 || x < -1 || x > 1) return NaN
    let p0 = 1
    let p1 = x
    if (n === 0) return p0
    for (let k = 1; k < n; k += 1) {
        const next = ((2 * k + 1) * x * p1 - k * p0) / (k + 1)
        p0 = p1
        p1 = next
    }
    return p1
}

function fcChebyshevT(n: number, x: number): number {
    if (!Number.isInteger(n) || n < 0 || n > 100 || x < -1 || x > 1) return NaN
    let t0 = 1
    let t1 = x
    if (n === 0) return t0
    for (let k = 1; k < n; k += 1) {
        const next = 2 * x * t1 - t0
        t0 = t1
        t1 = next
    }
    return t1
}

function fcHermiteH(n: number, x: number): number {
    if (!Number.isInteger(n) || n < 0 || n > 100) return NaN
    let h0 = 1
    let h1 = 2 * x
    if (n === 0) return h0
    for (let k = 1; k < n; k += 1) {
        const next = 2 * x * h1 - 2 * k * h0
        h0 = h1
        h1 = next
    }
    return h1
}

function fcLaguerreL(n: number, x: number): number {
    if (!Number.isInteger(n) || n < 0 || n > 100) return NaN
    let l0 = 1
    let l1 = 1 - x
    if (n === 0) return l0
    for (let k = 1; k < n; k += 1) {
        const next = ((2 * k + 1 - x) * l1 - k * l0) / (k + 1)
        l0 = l1
        l1 = next
    }
    return l1
}

function fcElliptic(k: number): [number, number] {
    const m = k * k
    if (m < 0 || m >= 1) return [NaN, NaN]
    let a = 1
    let b = Math.sqrt(1 - m)
    let c = Math.abs(k)
    let sum = (c * c) / 2
    for (let n = 0; n < 24; n += 1) {
        const nextA = (a + b) / 2
        const nextB = Math.sqrt(a * b)
        c = (a - b) / 2
        sum += Math.pow(2, n) * c * c
        a = nextA
        b = nextB
    }
    const K = Math.PI / (2 * a)
    return [K, K * (1 - sum)]
}

function fcBesselJ0(x: number): number {
    const ax = Math.abs(x)
    if (ax < 8) {
        const y = x * x
        const p = [57568490574, -13362590354, 651619640.7, -11214424.18, 77392.33017, -184.9052456]
        const q = [57568490411, 1029532985, 9494680.718, 59272.64853, 267.8532712, 1]
        let num = 0
        let den = 0
        for (let i = 0; i < p.length; i += 1) { num += p[i] * Math.pow(y, i); den += q[i] * Math.pow(y, i) }
        return num / den
    }
    const z = 8 / ax
    const y = z * z
    const xx = ax - Math.PI / 4
    const p = [1, -0.1098628627e-2, 0.2734510407e-4, -0.2073370639e-5, 0.2093887211e-6]
    const q = [-0.1562499995e-1, 0.1430488765e-3, -0.6911147651e-5, 0.7621095161e-6, -0.934935152e-7]
    let num = 0
    let den = 0
    for (let i = 0; i < p.length; i += 1) { num += p[i] * Math.pow(y, i); den += q[i] * Math.pow(y, i) }
    return Math.sqrt(0.636619772 / ax) * (Math.cos(xx) * num - z * Math.sin(xx) * den)
}

function fcBesselJ1(x: number): number {
    const ax = Math.abs(x)
    let value: number
    if (ax < 8) {
        const y = x * x
        const p = [72362614232, -7895059235, 242396853.1, -2972611.439, 15704.48260, -30.16036606]
        const q = [144725228442, 2300535178, 18583304.74, 99447.43394, 376.9991397, 1]
        let num = 0
        let den = 0
        for (let i = 0; i < p.length; i += 1) { num += p[i] * Math.pow(y, i); den += q[i] * Math.pow(y, i) }
        value = (x * num) / den
    } else {
        const z = 8 / ax
        const y = z * z
        const xx = ax - 3 * Math.PI / 4
        const p = [1, 0.183105e-2, -0.3516396496e-4, 0.2457520174e-5, -0.240337019e-6]
        const q = [0.04687499995, -0.2002690873e-3, 0.8449199096e-5, -0.88228987e-6, 0.105787412e-6]
        let num = 0
        let den = 0
        for (let i = 0; i < p.length; i += 1) { num += p[i] * Math.pow(y, i); den += q[i] * Math.pow(y, i) }
        value = Math.sqrt(0.636619772 / ax) * (Math.cos(xx) * num - z * Math.sin(xx) * den)
    }
    return x < 0 ? -value : value
}

function fcSi(x: number): number {
    if (x === 0) return 0
    const ax = Math.abs(x)
    if (ax <= 12) {
        let term = x
        let sum = x
        for (let n = 1; n <= 80; n += 1) {
            term *= (-x * x * (2 * n - 1)) / (2 * n * (2 * n + 1) * (2 * n + 1))
            sum += term
            if (Math.abs(term) < 1e-14) break
        }
        return sum
    }
    // 大 x 用渐近展开
    let series1 = 1
    let series2 = 1 / x
    let t1 = 1
    let t2 = 1 / x
    for (let k = 1; k <= 8; k += 1) {
        t1 *= -(2 * k) * (2 * k - 1) / (x * x)
        t2 *= -(2 * k + 1) * (2 * k) / (x * x)
        series1 += t1
        series2 += t2
    }
    const sign = x < 0 ? -1 : 1
    return sign * (Math.PI / 2 - (Math.cos(ax) / ax) * series1 - (Math.sin(ax) / (ax * ax)) * series2)
}

function fcZeta(s: number): number {
    if (s <= 0 || Math.abs(s - 1) < 1e-8) return NaN
    // Dirichlet eta 的欧拉变换，适用于 s > 0
    let eta = 0
    for (let k = 0; k < 60; k += 1) {
        let inner = 0
        for (let j = 0; j <= k; j += 1) {
            let logFactK = 0
            let logFactJ = 0
            let logFactKJ = 0
            for (let i = 2; i <= k; i += 1) logFactK += Math.log(i)
            for (let i = 2; i <= j; i += 1) logFactJ += Math.log(i)
            for (let i = 2; i <= k - j; i += 1) logFactKJ += Math.log(i)
            const logBinom = logFactK - logFactJ - logFactKJ
            inner += (j % 2 === 0 ? 1 : -1) * Math.exp(logBinom - s * Math.log(j + 1))
        }
        const term = inner / Math.pow(2, k + 1)
        eta += term
        if (k > 4 && Math.abs(term) < 1e-13) break
    }
    return eta / (1 - Math.pow(2, 1 - s))
}

function fcFibonacci(n: number): number {
    if (!Number.isInteger(n) || n < 0 || n > 1476) return NaN
    let a = 0
    let b = 1
    for (let i = 0; i < n; i += 1) {
        const next = a + b
        a = b
        b = next
    }
    return a
}

function fcIsPrime(n: number): number {
    if (!Number.isInteger(n) || n < 2) return 0
    if (n % 2 === 0) return n === 2 ? 1 : 0
    for (let i = 3; i * i <= n; i += 2) if (n % i === 0) return 0
    return 1
}

function fcPrimePi(n: number): number {
    const limit = Math.trunc(n)
    if (!Number.isFinite(limit) || limit < 2 || limit > 1e7) return NaN
    const sieve = new Uint8Array(limit + 1)
    let count = 0
    for (let i = 2; i <= limit; i += 1) {
        if (!sieve[i]) {
            count += 1
            if (i * i <= limit) for (let j = i * i; j <= limit; j += i) sieve[j] = 1
        }
    }
    return count
}

function fcEulerPhi(n: number): number {
    const num = Math.trunc(n)
    if (!Number.isFinite(num) || num <= 0 || num > 1e9) return NaN
    let result = num
    let x = num
    for (let p = 2; p * p <= x; p += 1) {
        if (x % p === 0) {
            while (x % p === 0) x /= p
            result -= result / p
        }
    }
    if (x > 1) result -= result / x
    return result
}

function fcDivisors(n: number): [number, number] {
    const num = Math.trunc(n)
    if (!Number.isFinite(num) || num <= 0 || num > 1e9) return [NaN, NaN]
    let count = 0
    let sum = 0
    for (let d = 1; d * d <= num; d += 1) {
        if (num % d === 0) {
            count += 1
            sum += d
            if (d * d !== num) { count += 1; sum += num / d }
        }
    }
    return [count, sum]
}

/** 独立的函数表达式求值器（支持三角、对数、双曲、数论、统计、特殊函数等） */
export function fcEvaluate(raw: string, angleMode: AngleMode): number {
    const source = raw.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').replace(/\s+/g, '')
    if (!source) return NaN

    const tokens: string[] = []
    const pattern = /\d+(?:\.\d+)?(?:[eE][+-]?\d+)?|[A-Za-z_][A-Za-z0-9_]*|√|∛|π|°|[+\-*/^%!(),|]/g
    let pos = 0
    for (const match of source.matchAll(pattern)) {
        if (match.index !== pos) return NaN
        tokens.push(match[0])
        pos = match.index + match[0].length
    }
    if (pos !== source.length || !tokens.length) return NaN

    let index = 0
    const peek = () => tokens[index]
    const consume = () => tokens[index++]
    const toRad = (v: number) => (angleMode === 'DEG' ? (v * Math.PI) / 180 : v)
    const fromRad = (v: number) => (angleMode === 'DEG' ? (v * 180) / Math.PI : v)

    const parseExpression = (): number => {
        let value = parseTerm()
        while (peek() === '+' || peek() === '-') {
            const op = consume()
            const right = parseTerm()
            value = op === '+' ? value + right : value - right
        }
        return value
    }

    const parseTerm = (): number => {
        let value = parsePower()
        while (peek() === '*' || peek() === '/' || peek() === '%') {
            const op = consume()
            const right = parsePower()
            if (op === '*') value *= right
            else if (op === '/') value /= right
            else value %= right
        }
        return value
    }

    const parsePower = (): number => {
        const base = parseUnary()
        if (peek() === '^') {
            consume()
            return Math.pow(base, parsePower())
        }
        return base
    }

    const parseUnary = (): number => {
        if (peek() === '+') { consume(); return parseUnary() }
        if (peek() === '-') { consume(); return -parseUnary() }
        return parsePostfix()
    }

    const parsePostfix = (): number => {
        let value = parseAtom()
        while (peek() === '!' || peek() === '°') {
            const op = consume()
            if (op === '!') value = fcFactorial(value)
            else if (angleMode === 'RAD') value = (value * Math.PI) / 180
        }
        return value
    }

    const callFunction = (rawName: string, args: number[]): number => {
        const name = rawName.toLowerCase()
        const a = args[0] ?? NaN
        const b = args[1] ?? NaN
        const c = args[2] ?? NaN
        switch (name) {
            // 三角与反三角
            case 'sin': return Math.sin(toRad(a))
            case 'cos': return Math.cos(toRad(a))
            case 'tan': return Math.tan(toRad(a))
            case 'cot': return 1 / Math.tan(toRad(a))
            case 'sec': return 1 / Math.cos(toRad(a))
            case 'csc': return 1 / Math.sin(toRad(a))
            case 'asin': return fromRad(Math.asin(a))
            case 'acos': return fromRad(Math.acos(a))
            case 'atan': return fromRad(Math.atan(a))
            case 'acot': return fromRad(a === 0 ? Math.PI / 2 : a > 0 ? Math.atan(1 / a) : Math.atan(1 / a) + Math.PI)
            case 'atan2': return fromRad(Math.atan2(a, b))
            // 双曲与反双曲
            case 'sinh': return Math.sinh(a)
            case 'cosh': return Math.cosh(a)
            case 'tanh': return Math.tanh(a)
            case 'coth': return 1 / Math.tanh(a)
            case 'sech': return 1 / Math.cosh(a)
            case 'csch': return 1 / Math.sinh(a)
            case 'asinh': return Math.asinh(a)
            case 'acosh': return Math.acosh(a)
            case 'atanh': return Math.atanh(a)
            // 指数、对数、幂与根
            case 'ln': return Math.log(a)
            case 'log':
            case 'lg':
            case 'log10': return args.length >= 2 ? Math.log(b) / Math.log(a) : Math.log10(a)
            case 'log2': return Math.log2(a)
            case 'log1p': return Math.log1p(a)
            case 'exp': return Math.exp(a)
            case 'expm1': return Math.expm1(a)
            case 'sqrt': return Math.sqrt(a)
            case 'cbrt': return Math.cbrt(a)
            case 'root': return a < 0 && Math.trunc(b) % 2 === 0 ? NaN : (a < 0 ? -Math.pow(-a, 1 / b) : Math.pow(a, 1 / b))
            case 'pow': return Math.pow(a, b)
            case 'hypot': return args.length >= 2 ? Math.hypot(...args) : Math.abs(a)
            // 取整与常用运算
            case 'abs': return Math.abs(a)
            case 'floor': return Math.floor(a)
            case 'ceil': return Math.ceil(a)
            case 'round': return Math.round(a)
            case 'trunc': return Math.trunc(a)
            case 'frac': return a - Math.floor(a)
            case 'sign': return Math.sign(a)
            case 'deg': return (a * 180) / Math.PI
            case 'rad': return (a * Math.PI) / 180
            case 'mod': return a % b
            case 'clamp': return Math.min(Math.max(a, b), c)
            case 'roundto': {
                const digits = Math.trunc(b)
                if (digits < 0 || digits > 12 || !Number.isInteger(b)) return NaN
                return Number(a.toFixed(digits))
            }
            case 'sinc': return Math.abs(a) < 1e-12 ? 1 : Math.sin(a) / a
            case 'min': return Math.min(...args)
            case 'max': return Math.max(...args)
            // 组合、数论
            case 'fact':
            case 'factorial': return fcFactorial(a)
            case 'fact2': return fcFactDouble(a)
            case 'comb':
            case 'c': return fcComb(a, b)
            case 'perm':
            case 'a': return fcPerm(a, b)
            case 'gcd': return args.length >= 2 ? fcGcd(a, b) : NaN
            case 'lcm': return args.length >= 2 && (a !== 0 || b !== 0) ? Math.abs(a * b) / fcGcd(a, b) : 0
            case 'fib': return fcFibonacci(a)
            case 'isprime': return fcIsPrime(a)
            case 'primepi': return fcPrimePi(a)
            case 'phi': return fcEulerPhi(a)
            case 'tau': return fcDivisors(a)[0]
            case 'sigma': return fcDivisors(a)[1]
            // 统计与概率
            case 'normpdf': {
                const sigma = args.length >= 3 ? c : 1
                return sigma > 0 ? Math.exp(-0.5 * Math.pow((a - b) / sigma, 2)) / (sigma * Math.sqrt(2 * Math.PI)) : NaN
            }
            case 'normcdf': {
                const sigma = args.length >= 3 ? c : 1
                return sigma > 0 ? 0.5 * (1 + fcErf((a - b) / (sigma * Math.SQRT2))) : NaN
            }
            case 'binompmf': return fcComb(a, c) * Math.pow(b, c) * Math.pow(1 - b, a - c)
            case 'poisspmf': return Math.exp(-a) * Math.pow(a, b) / fcFactorial(b)
            // 特殊函数
            case 'gamma': return fcGamma(a)
            case 'beta': return fcGamma(a) * fcGamma(b) / fcGamma(a + b)
            case 'erf': return fcErf(a)
            case 'erfc': return 1 - fcErf(a)
            case 'besselj0': return fcBesselJ0(a)
            case 'besselj1': return fcBesselJ1(a)
            case 'legendrep': return fcLegendreP(a, b)
            case 'chebyt': return fcChebyshevT(a, b)
            case 'hermiteh': return fcHermiteH(a, b)
            case 'laguerrel': return fcLaguerreL(a, b)
            case 'elliptick': return fcElliptic(a)[0]
            case 'elliptice': return fcElliptic(a)[1]
            case 'si': return fcSi(a)
            case 'zeta': return fcZeta(a)
            case 'sigmoid': return 1 / (1 + Math.exp(-a))
            case 'relu': return Math.max(0, a)
            case 'heaviside': return a < 0 ? 0 : a === 0 ? 0.5 : 1
            default: return NaN
        }
    }

    const parseAtom = (): number => {
        const token = consume()
        if (token === undefined) return NaN
        if (token === 'π') return Math.PI
        if (/^\d/.test(token)) return Number(token)
        if (token === '(') {
            const value = parseExpression()
            if (peek() !== ')') return NaN
            consume()
            return value
        }
        if (token === '|') {
            const value = parseExpression()
            if (peek() !== '|') return NaN
            consume()
            return Math.abs(value)
        }
        if (/^[A-Za-z_√∛]$/.test(token) || /^[A-Za-z_][A-Za-z0-9_]*$/.test(token)) {
            const fnName = token === '√' ? 'sqrt' : token === '∛' ? 'cbrt' : token
            const isConstant = fnName === 'e'
            if (!isConstant) {
                if (peek() !== '(') return NaN
                consume()
                const args: number[] = []
                if (peek() !== ')') {
                    args.push(parseExpression())
                    while (peek() === ',') {
                        consume()
                        args.push(parseExpression())
                    }
                }
                if (peek() !== ')') return NaN
                consume()
                return callFunction(fnName, args)
            }
            return Math.E
        }
        return NaN
    }

    const result = parseExpression()
    return index === tokens.length ? result : NaN
}

function fcBaseRepresentations(value: number): Record<BaseMode, string> {
    const safe = Number.isFinite(value) ? value : 0
    const integer = Math.trunc(safe)
    const dec = fcFormat(safe)
    return {
        DEC: dec,
        HEX: `${integer < 0 ? '-' : ''}0x${Math.abs(integer).toString(16).toUpperCase()}`,
        OCT: `${integer < 0 ? '-' : ''}0${Math.abs(integer).toString(8)}`,
        BIN: `${integer < 0 ? '-' : ''}0b${Math.abs(integer).toString(2)}`,
    }
}

function pickRandom<T>(items: T[], exclude?: T): T {
    const pool = items.length > 1 && exclude !== undefined ? items.filter((item) => item !== exclude) : items
    return pool[Math.floor(Math.random() * pool.length)]
}

export default function FunctionCalculator() {
    const [expression, setExpression] = useState('√(16 × 9)')
    const [angleMode, setAngleMode] = useState<AngleMode>('DEG')
    const [baseMode, setBaseMode] = useState<BaseMode>('DEC')
    const [scientific, setScientific] = useState(false)
    const [showLibrary, setShowLibrary] = useState(true)
    const [search, setSearch] = useState('')
    const [activeCategory, setActiveCategory] = useState<CategoryFilter>('全部')
    const [activeFunction, setActiveFunction] = useState<FunctionItem>(FUNCTION_LIBRARY[0])
    const [visibleExamples, setVisibleExamples] = useState<string[]>(EXAMPLES.slice(0, 4))
    const [history, setHistory] = useState<FunctionHistoryItem[]>([])
    const [copied, setCopied] = useState(false)
    const [nativeFull, setNativeFull] = useState(false)
    const [pseudoFull, setPseudoFull] = useState(false)
    const trackRef = useRef<HTMLDivElement | null>(null)
    const pageRef = useRef<HTMLDivElement | null>(null)

    useEffect(() => {
        const onFullChange = () => setNativeFull(document.fullscreenElement === pageRef.current)
        document.addEventListener('fullscreenchange', onFullChange)
        return () => document.removeEventListener('fullscreenchange', onFullChange)
    }, [])

    const toggleFullscreen = async () => {
        const el = pageRef.current
        if (!el) return
        if (nativeFull || pseudoFull) {
            if (document.fullscreenElement === el) await document.exitFullscreen().catch(() => {})
            setNativeFull(false)
            setPseudoFull(false)
            return
        }
        try {
            if (!el.requestFullscreen) throw new Error('Fullscreen API unavailable')
            await el.requestFullscreen()
        } catch {
            setPseudoFull(true)
        }
    }

    const result = useMemo(() => fcEvaluate(expression, angleMode), [expression, angleMode])
    const valid = Number.isFinite(result)
    const bases = useMemo(() => fcBaseRepresentations(result), [result])
    const mainResult = !valid ? '—' : scientific ? result.toExponential(6) : bases[baseMode]

    const filteredFunctions = useMemo(() => {
        const keyword = search.trim().toLowerCase()
        return FUNCTION_LIBRARY.filter((item) => (
            (activeCategory === '全部' || item.category === activeCategory)
            && (!keyword
                || item.name.toLowerCase().includes(keyword)
                || item.label.toLowerCase().includes(keyword)
                || item.syntax.toLowerCase().includes(keyword)
                || item.meaning.toLowerCase().includes(keyword)
                || item.category.includes(keyword))
        ))
    }, [search, activeCategory])

    const append = (text: string) => {
        setExpression((prev) => prev + text)
    }

    const insertItem = (item: FunctionItem) => {
        append(item.insert)
        setActiveFunction(item)
    }

    const recordHistory = (expr: string, value: string) => {
        if (!expr.trim()) return
        const now = new Date()
        const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`
        setHistory((prev) => [{ id: Date.now() + Math.random(), expr, result: value, time }, ...prev].slice(0, 50))
    }

    const commit = () => {
        if (!valid) return
        recordHistory(expression, fcFormat(result))
    }

    const applyExample = (example: string) => {
        setExpression(example)
        const value = fcEvaluate(example, angleMode)
        if (Number.isFinite(value)) recordHistory(example, fcFormat(value))
    }

    const rollExamples = () => {
        const next = pickRandom(EXAMPLES, expression)
        const rest = EXAMPLES.filter((item) => item !== next)
            .sort(() => Math.random() - 0.5)
            .slice(0, 3)
        setVisibleExamples([next, ...rest])
        applyExample(next)
    }

    const scrollLibrary = (direction: -1 | 1) => {
        const track = trackRef.current
        if (!track) return
        const step = track.clientWidth / 8
        track.scrollBy({ left: direction * step, behavior: 'smooth' })
    }

    const copyExpression = async () => {
        try {
            await navigator.clipboard.writeText(expression)
            setCopied(true)
            setTimeout(() => setCopied(false), 1200)
        } catch {
            setCopied(false)
        }
    }

    const libraryByName = useMemo(() => {
        const map = new Map<string, FunctionItem>()
        for (const item of FUNCTION_LIBRARY) if (!map.has(item.name)) map.set(item.name, item)
        return map
    }, [])

    const keypadFunction = (name: string, text: string, variant: 'fn' | 'op' = 'fn') => (
        <button
            type="button"
            className={`fc-key fc-key--${variant}`}
            onClick={() => {
                append(text)
                const found = libraryByName.get(name)
                if (found) setActiveFunction(found)
            }}
        >
            {name}
        </button>
    )

    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            const target = event.target as HTMLElement | null
            if (target && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)) return
            const key = event.key
            if (/^[0-9.]$/.test(key)) append(key)
            else if (key === '+' || key === '-' || key === '*' || key === '/') {
                event.preventDefault()
                append(key === '*' ? '×' : key === '/' ? '÷' : key)
            } else if (key === '(' || key === ')' || key === ',') append(key)
            else if (key === '^') append('^')
            else if (key === 'Enter' || key === '=') { event.preventDefault(); commit() }
            else if (key === 'Backspace') {
                event.preventDefault()
                setExpression((prev) => prev.slice(0, -1))
            } else if (key === 'Escape') setExpression('')
        }
        window.addEventListener('keydown', onKeyDown)
        return () => window.removeEventListener('keydown', onKeyDown)
    })

    return (
        <div ref={pageRef} className={`fc-page${pseudoFull ? ' is-pseudo-fullscreen' : ''}`}>
            <div className="fc-examples">
                <button type="button" className="fc-examples-roll" title="随机换一个示例" onClick={rollExamples}>
                    <ReloadOutlined /> 试试：
                </button>
                {visibleExamples.map((example) => (
                    <button type="button" className="fc-example-pill" key={example} onClick={() => applyExample(example)}>
                        {example}
                    </button>
                ))}
                <button
                    type="button"
                    className="fc-fullscreen-btn"
                    title={nativeFull || pseudoFull ? '退出全屏' : '全屏'}
                    aria-label={nativeFull || pseudoFull ? '退出全屏' : '全屏'}
                    onClick={() => void toggleFullscreen()}
                >
                    {nativeFull || pseudoFull ? <FullscreenExitOutlined /> : <FullscreenOutlined />}
                </button>
            </div>

            <div className="fc-grid">
                <div className="fc-calculator">
                    <div className="fc-screen">
                        <div className="fc-screen-top">
                            <span>表达式</span>
                            <button type="button" className="fc-copy-btn" title="复制表达式" onClick={() => void copyExpression()}>
                                <CopyOutlined /> {copied ? '已复制' : ''}
                            </button>
                        </div>
                        <div className="fc-screen-expr" title={expression}>{expression || '0'}</div>
                        <div className="fc-screen-mid">
                            <div className="fc-base-switch">
                                {(['DEC', 'HEX', 'OCT', 'BIN'] as BaseMode[]).map((base) => (
                                    <button
                                        type="button"
                                        key={base}
                                        className={`fc-base-btn${baseMode === base ? ' is-active' : ''}`}
                                        onClick={() => setBaseMode(base)}
                                    >
                                        {base}
                                    </button>
                                ))}
                            </div>
                            <button type="button" className={`fc-sci-btn${scientific ? ' is-active' : ''}`} onClick={() => setScientific((v) => !v)}>
                                SCI
                            </button>
                        </div>
                        <div className="fc-screen-bottom">
                            <div className="fc-base-summary">
                                <span>DEC {bases.DEC}</span>
                                <span>HEX {bases.HEX}</span>
                                <span>OCT {bases.OCT}</span>
                                <span>BIN {bases.BIN}</span>
                            </div>
                            <div className="fc-result">{mainResult}</div>
                        </div>
                    </div>

                    <div className="fc-controls">
                        <div className="fc-angle-switch">
                            <button type="button" className={angleMode === 'DEG' ? 'is-active' : ''} onClick={() => setAngleMode('DEG')}>DEG</button>
                            <button type="button" className={angleMode === 'RAD' ? 'is-active' : ''} onClick={() => setAngleMode('RAD')}>RAD</button>
                        </div>
                        <button type="button" className="fc-more-btn" onClick={() => setShowLibrary((v) => !v)}>
                            更多函数 {showLibrary ? '⌃' : '⌄'}
                        </button>
                    </div>

                    <input
                        className="fc-input"
                        value={expression}
                        onChange={(event) => setExpression(event.target.value)}
                        onKeyDown={(event) => {
                            if (event.key === 'Enter') {
                                event.preventDefault()
                                commit()
                            }
                        }}
                        placeholder="输入表达式，如 sin(30°) + 2^3"
                        aria-label="函数表达式"
                    />

                    <div className="fc-keypad">
                        <button type="button" className="fc-key fc-key--fn" onClick={() => setExpression('')}>AC</button>
                        <button type="button" className="fc-key" onClick={() => append('(')}>(</button>
                        <button type="button" className="fc-key" onClick={() => append(')')}>)</button>
                        <button type="button" className="fc-key" title="退格" onClick={() => setExpression((prev) => prev.slice(0, -1))}>⌫</button>
                        <button type="button" className="fc-key fc-key--op" onClick={() => append(' ÷ ')}>÷</button>

                        {keypadFunction('sin', 'sin(')}
                        {keypadFunction('cos', 'cos(')}
                        {keypadFunction('tan', 'tan(')}
                        {keypadFunction('ln', 'ln(')}
                        <button type="button" className="fc-key fc-key--op" onClick={() => append(' × ')}>×</button>

                        {keypadFunction('√', '√(')}
                        {keypadFunction('x²', '^2')}
                        {keypadFunction('x^y', '^(')}
                        {keypadFunction('π', 'π')}
                        <button type="button" className="fc-key fc-key--op" onClick={() => append(' − ')}>−</button>

                        <button type="button" className="fc-key" onClick={() => append('7')}>7</button>
                        <button type="button" className="fc-key" onClick={() => append('8')}>8</button>
                        <button type="button" className="fc-key" onClick={() => append('9')}>9</button>
                        {keypadFunction('e', 'e')}
                        <button type="button" className="fc-key fc-key--op" onClick={() => append(' + ')}>+</button>

                        <button type="button" className="fc-key" onClick={() => append('4')}>4</button>
                        <button type="button" className="fc-key" onClick={() => append('5')}>5</button>
                        <button type="button" className="fc-key" onClick={() => append('6')}>6</button>
                        {keypadFunction('lg', 'lg(')}
                        <button type="button" className="fc-key fc-key--eq" onClick={commit}>=</button>

                        <button type="button" className="fc-key" onClick={() => append('1')}>1</button>
                        <button type="button" className="fc-key" onClick={() => append('2')}>2</button>
                        <button type="button" className="fc-key" onClick={() => append('3')}>3</button>
                        {keypadFunction('C(n,k)', 'C(')}

                        <button type="button" className="fc-key" onClick={() => append('0')}>0</button>
                        <button type="button" className="fc-key" onClick={() => append('.')}>.</button>
                        <button type="button" className="fc-key" onClick={() => append('°')}>°</button>
                        {keypadFunction('n!', '!')}
                        {keypadFunction('exp', 'exp(')}
                    </div>
                </div>

                <div className="fc-history">
                    <div className="fc-history-head">
                        <span>历史记录</span>
                        {history.length > 0 && (
                            <button type="button" onClick={() => setHistory([])}>清空</button>
                        )}
                    </div>
                    <div className="fc-history-list">
                        {history.length === 0 ? (
                            <div className="fc-history-empty">按 = 或回车后将记录计算过程</div>
                        ) : history.map((item) => (
                            <button
                                type="button"
                                className="fc-history-item"
                                key={item.id}
                                onClick={() => setExpression(item.expr)}
                            >
                                <div className="fc-history-expr">{item.expr} =</div>
                                <div className="fc-history-meta">
                                    <span className="fc-history-result">{item.result}</span>
                                    <span className="fc-history-time">{item.time}</span>
                                </div>
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {showLibrary && (
                <div className="fc-library">
                    <div className="fc-library-head">
                        <div className="fc-library-search">
                            <SearchOutlined />
                            <input
                                value={search}
                                onChange={(event) => setSearch(event.target.value)}
                                placeholder="搜索函数名称、含义或分类（如 sin / 阶乘 / 概率 / 大学）"
                                aria-label="搜索函数"
                            />
                        </div>
                        <div className="fc-library-tabs">
                            {CATEGORIES.map((category) => (
                                <button
                                    type="button"
                                    key={category}
                                    className={activeCategory === category ? 'is-active' : ''}
                                    onClick={() => setActiveCategory(category)}
                                >
                                    {category}
                                </button>
                            ))}
                        </div>
                        <div className="fc-library-nav">
                            <button type="button" title="向左" onClick={() => scrollLibrary(-1)}><LeftOutlined /></button>
                            <button type="button" title="向右" onClick={() => scrollLibrary(1)}><RightOutlined /></button>
                        </div>
                    </div>
                    <div className="fc-library-count">
                        常用函数优先（高中 → 大学 → 扩展）· 共 {FUNCTION_LIBRARY.length} 个函数，当前显示 {filteredFunctions.length} 个 · 一屏 8 个 · 点击函数插入并查看含义
                    </div>
                    <div className="fc-library-track" ref={trackRef}>
                        {filteredFunctions.length === 0 ? (
                            <div className="fc-library-empty">没有找到匹配函数</div>
                        ) : filteredFunctions.map((item) => (
                            <button
                                type="button"
                                className={`fc-lib-key${activeFunction.name === item.name ? ' is-active' : ''}`}
                                key={`${item.category}-${item.name}`}
                                title={`${item.category} · ${item.label}：${item.meaning}`}
                                onClick={() => insertItem(item)}
                            >
                                <span className="fc-lib-name">{item.name}</span>
                                <span className="fc-lib-label">{item.label}</span>
                            </button>
                        ))}
                    </div>
                    <div className="fc-function-detail">
                        <div className="fc-fd-head">
                            <span className="fc-fd-name">{activeFunction.name}</span>
                            <span className="fc-fd-label">{activeFunction.label}</span>
                            <span className="fc-fd-tag">{activeFunction.category}</span>
                            <span className="fc-fd-syntax">写法 <code>{activeFunction.syntax}</code></span>
                        </div>
                        <div className="fc-fd-meaning">{activeFunction.meaning}</div>
                        {activeFunction.domain && <div className="fc-fd-domain">定义域 / 说明：{activeFunction.domain}</div>}
                    </div>
                </div>
            )}
        </div>
    )
}
