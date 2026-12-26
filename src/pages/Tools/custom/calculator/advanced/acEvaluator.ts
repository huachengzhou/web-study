/** 高级计算器（Windows 10 风格）独立表达式求值器，不与其他计算器共用 */

export type AcAngleMode = 'DEG' | 'RAD' | 'GRAD'

const VALUE_END = /^(?:\d+(?:\.\d+)?(?:[eE][+-]?\d+)?|π|e|\)|\||²|³|⁻¹|!|%|°)$/
const VALUE_START = /^(?:\d|π|e|\(|\||√|∛|[A-Za-z_])/

function acFactorial(n: number): number {
    if (!Number.isInteger(n) || n < 0 || n > 170) return NaN
    let result = 1
    for (let i = 2; i <= n; i += 1) result *= i
    return result
}

function acGcd(a: number, b: number): number {
    let x = Math.abs(Math.trunc(a))
    let y = Math.abs(Math.trunc(b))
    while (y) { const t = x % y; x = y; y = t }
    return x
}

export function acFormatResult(value: number, scientific = false): string {
    if (!Number.isFinite(value)) return '错误'
    if (value === 0) return '0'
    if (scientific || Math.abs(value) >= 1e12 || Math.abs(value) < 1e-9) {
        return value.toExponential(10).replace(/\.?0+e/, 'e')
    }
    const rounded = Number(value.toPrecision(14))
    return String(rounded)
}

/** 把 Win10 风格表达式求值；支持 Inv/HYP 映射后的函数名、隐式乘法、后缀平方/立方/倒数/百分号/阶乘 */
export function acEvaluate(raw: string, angleMode: AcAngleMode): number {
    const source = raw.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').replace(/\s+/g, '')
    if (!source) return NaN

    const pattern = /\d+(?:\.\d+)?(?:[eE][+-]?\d+)?|mod|[A-Za-z_][A-Za-z0-9_]*|√|∛|π|²|³|⁻¹|°|%|[+\-*/^!(),|]/g
    const rawTokens: string[] = []
    let pos = 0
    for (const match of source.matchAll(pattern)) {
        if (match.index !== pos) return NaN
        rawTokens.push(match[0])
        pos = match.index + match[0].length
    }
    if (pos !== source.length || !rawTokens.length) return NaN

    const tokens: string[] = []
    for (const token of rawTokens) {
        const prev = tokens[tokens.length - 1]
        if (prev && token !== 'mod' && VALUE_END.test(prev) && VALUE_START.test(token)) tokens.push('*')
        tokens.push(token)
    }

    let index = 0
    const peek = () => tokens[index]
    const consume = () => tokens[index++]
    const toRad = (v: number) => {
        if (angleMode === 'DEG') return (v * Math.PI) / 180
        if (angleMode === 'GRAD') return (v * Math.PI) / 200
        return v
    }
    const fromRad = (v: number) => {
        if (angleMode === 'DEG') return (v * 180) / Math.PI
        if (angleMode === 'GRAD') return (v * 200) / Math.PI
        return v
    }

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
        while (peek() === '*' || peek() === '/' || peek() === 'mod') {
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
        while (['²', '³', '⁻¹', '!', '%', '°'].includes(peek() ?? '')) {
            const op = consume()
            if (op === '²') value *= value
            else if (op === '³') value = value * value * value
            else if (op === '⁻¹') value = 1 / value
            else if (op === '!') value = acFactorial(value)
            else if (op === '%') value /= 100
            else if (op === '°') {
                if (angleMode === 'RAD') value = (value * Math.PI) / 180
                else if (angleMode === 'GRAD') value = (value * 200) / 180
            }
        }
        return value
    }

    const callFunction = (rawName: string, args: number[]): number => {
        const name = rawName.toLowerCase()
        const a = args[0] ?? NaN
        const b = args[1] ?? NaN
        switch (name) {
            case 'sin': return Math.sin(toRad(a))
            case 'cos': return Math.cos(toRad(a))
            case 'tan': return Math.tan(toRad(a))
            case 'cot': return 1 / Math.tan(toRad(a))
            case 'asin':
            case 'sin⁻¹': return fromRad(Math.asin(a))
            case 'acos':
            case 'cos⁻¹': return fromRad(Math.acos(a))
            case 'atan':
            case 'tan⁻¹': return fromRad(Math.atan(a))
            case 'sinh': return Math.sinh(a)
            case 'cosh': return Math.cosh(a)
            case 'tanh': return Math.tanh(a)
            case 'asinh':
            case 'sinh⁻¹': return Math.asinh(a)
            case 'acosh':
            case 'cosh⁻¹': return Math.acosh(a)
            case 'atanh':
            case 'tanh⁻¹': return Math.atanh(a)
            case 'ln': return Math.log(a)
            case 'log': return Math.log10(a)
            case 'log2': return Math.log2(a)
            case 'exp': return Math.exp(a)
            case 'sqrt': return Math.sqrt(a)
            case 'cbrt': return Math.cbrt(a)
            case 'yroot': return a === 0 ? NaN : (b < 0 && Math.trunc(a) % 2 === 0 ? NaN : (b < 0 ? -Math.pow(-b, 1 / a) : Math.pow(b, 1 / a)))
            case 'abs': return Math.abs(a)
            case 'floor': return Math.floor(a)
            case 'ceil': return Math.ceil(a)
            case 'round': return Math.round(a)
            case 'trunc': return Math.trunc(a)
            case 'int': return Math.trunc(a)
            case 'sign': return Math.sign(a)
            case 'fact': return acFactorial(a)
            case 'gcd': return args.length >= 2 ? acGcd(a, b) : NaN
            case 'lcm': return args.length >= 2 && (a !== 0 || b !== 0) ? Math.abs(a * b) / acGcd(a, b) : 0
            case 'comb': return Number.isInteger(a) && Number.isInteger(b) && b >= 0 && b <= a ? (() => { let r = 1; const m = Math.min(b, a - b); for (let i = 1; i <= m; i += 1) r = (r * (a - m + i)) / i; return Math.round(r) })() : NaN
            case 'perm': return Number.isInteger(a) && Number.isInteger(b) && b >= 0 && b <= a ? (() => { let r = 1; for (let i = 0; i < b; i += 1) r *= a - i; return r })() : NaN
            case 'pow': return Math.pow(a, b)
            case 'hypot': return args.length >= 2 ? Math.hypot(...args) : Math.abs(a)
            case 'mod': return a % b
            case 'recip': return 1 / a
            case 'dms': {
                const sign = a < 0 ? -1 : 1
                const abs = Math.abs(a)
                const d = Math.floor(abs)
                const mLong = (abs - d) * 60
                const m = Math.floor(mLong)
                const s = (mLong - m) * 60
                return sign * (d + m / 100 + s / 10000)
            }
            default: return NaN
        }
    }

    const parseAtom = (): number => {
        const token = consume()
        if (token === undefined) return NaN
        if (token === 'π') return Math.PI
        if (token === 'e' && peek() !== '(') return Math.E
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
        if (/^[A-Za-z_√∛]$/.test(token) || /^[A-Za-z_][A-Za-z0-9⁻¹]*$/.test(token)) {
            const fnName = token === '√' ? 'sqrt' : token === '∛' ? 'cbrt' : token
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
        return NaN
    }

    const result = parseExpression()
    return index === tokens.length ? result : NaN
}

/** 只计算当前输入中的「当前数字」，用于 Win10 的 ± 与 CE 行为 */
export function acToggleLastSign(expr: string): string {
    const match = expr.match(/^(.*?)(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)$/)
    if (!match) return expr
    const [, prefix, num] = match
    return prefix + (num.startsWith('-') ? num.slice(1) : `-${num}`)
}
