/**
 * okcalc 风格计算器独立求值器（不与其他计算器复用）
 * 支持：四则、括号、逗号参数、^ 乘方、后缀 ² ³ ⁻¹ % ! °、隐式乘法、
 * log(x) / log(x, 底)、√() / ³√() / root(y, x)、π / e / mod。
 */

const TOKEN_RE = /\d+(?:\.\d+)?(?:[eE][+-]?\d+)?|[A-Za-z_][A-Za-z0-9_]*|³√|√|∛|π|²|³|⁻¹|°|%|[+\-−^(),[\]!×÷*/]/g

function factorial(n: number): number {
  if (!Number.isInteger(n) || n < 0 || n > 170) return NaN
  let result = 1
  for (let i = 2; i <= n; i += 1) result *= i
  return result
}

function logBase(x: number, base: number): number {
  if (x <= 0 || base <= 0 || base === 1) return NaN
  return Math.log(x) / Math.log(base)
}

export function tokenize(raw: string): string[] {
  const compact = raw.replace(/\s+/g, '').replace(/mod/gi, ' mod ')
  const tokens = compact.match(TOKEN_RE) ?? []
  const result: string[] = []
  const valueEnd = /^(?:\d|π|e|\)|\]|²|³|⁻¹|!|%|°|\.\d)/
  const valueStart = /^(?:\d|π|e|\(|\[|³√|√|∛|log|root|sqrt|cbrt|abs|sin|cos|tan|asin|acos|atan|10\^)/
  for (const token of tokens) {
    const prev = result[result.length - 1]
    if (prev && prev !== '³√' && valueEnd.test(prev) && valueStart.test(token)) result.push('×')
    result.push(token)
  }
  return result
}

class OkParser {
    private tokens: string[]
    private pos = 0

    constructor(tokens: string[]) {
        this.tokens = tokens
    }

    private peek(): string | undefined {
        return this.tokens[this.pos]
    }

    private take(): string {
        return this.tokens[this.pos++] ?? ''
    }

    private match(token: string): boolean {
        if (this.peek() === token) {
            this.pos += 1
            return true
        }
        return false
    }

    parse(): number {
        if (this.tokens.length === 0) return NaN
        const value = this.parseAddSub()
        if (this.pos < this.tokens.length) return NaN
        return value
    }

    private parseAddSub(): number {
        let left = this.parseMulDiv()
        while (this.peek() === '+' || this.peek() === '-' || this.peek() === '−') {
            const op = this.take()
            const right = this.parseMulDiv()
            left = op === '+' ? left + right : left - right
        }
        return left
    }

    private parseMulDiv(): number {
        let left = this.parsePower()
        while (this.peek() === '×' || this.peek() === '*' || this.peek() === '÷' ||
            this.peek() === '/' || this.peek() === 'mod' || this.peek() === '%') {
            const op = this.take()
            const right = this.parsePower()
            if (op === '×' || op === '*') left *= right
            else if (op === '÷' || op === '/') left /= right
            else if (op === 'mod') left %= right
            else left %= right
        }
        return left
    }

    private parsePower(): number {
        const base = this.parseUnary()
        if (this.match('^')) {
            // 右结合：2^3^2 = 2^(3^2)
            const exponent = this.parsePower()
            return Math.pow(base, exponent)
        }
        return base
    }

    private parseUnary(): number {
        if (this.match('+')) return this.parseUnary()
        if (this.match('-') || this.match('−')) return -this.parseUnary()
        return this.parsePostfix()
    }

    private parsePostfix(): number {
        let value = this.parsePrimary()
        while (true) {
            const token = this.peek()
            if (token === '²') { this.take(); value *= value }
            else if (token === '³') { this.take(); value = value * value * value }
            else if (token === '⁻¹') { this.take(); value = 1 / value }
            else if (token === '!') { this.take(); value = factorial(value) }
            else if (token === '°') { this.take(); value = (value * Math.PI) / 180 }
            else if (token === '%') {
                // 后缀 % 表示 ÷100；web2.0calc 中 5 % 作为百分号
                this.take()
                value = value / 100
            } else break
        }
        return value
    }

    private parsePrimary(): number {
        const token = this.take()
        if (!token) return NaN

        if (/^\d/.test(token)) return Number(token)
        if (token === 'π') return Math.PI
        if (token === 'e') return Math.E

        if (token === '(' || token === '[') {
            const value = this.parseAddSub()
            if (!this.match(token === '(' ? ')' : ']')) return NaN
            return value
        }

        if (token === '√' || token === '³√' || token === '∛') {
            const value = this.parseUnary()
            return token === '√' ? Math.sqrt(value) : Math.cbrt(value)
        }

        if (/^[A-Za-z_]/.test(token)) {
            const fn = token.toLowerCase()
            if (!this.match('(')) return NaN
            const args: number[] = [this.parseAddSub()]
            while (this.match(',')) args.push(this.parseAddSub())
            if (!this.match(')')) return NaN
            switch (fn) {
                case 'log': return args.length === 1 ? Math.log10(args[0]) : logBase(args[0], args[1])
                case 'sqrt': return Math.sqrt(args[0])
                case 'cbrt': return Math.cbrt(args[0])
                // web2.0calc root(x, y) 表示 y 次根号 x
                case 'root': return args.length === 1 ? Math.sqrt(args[0]) : Math.pow(args[0], 1 / args[1])
                case 'abs': return Math.abs(args[0])
                // okcalc 默认 DEG 角度模式
                case 'sin': return Math.sin((args[0] * Math.PI) / 180)
                case 'cos': return Math.cos((args[0] * Math.PI) / 180)
                case 'tan': return Math.tan((args[0] * Math.PI) / 180)
                case 'asin': return (Math.asin(args[0]) * 180) / Math.PI
                case 'acos': return (Math.acos(args[0]) * 180) / Math.PI
                case 'atan': return (Math.atan(args[0]) * 180) / Math.PI
                default: return NaN
            }
        }
        return NaN
    }
}

export function okEvaluate(expression: string): number {
    try {
        return new OkParser(tokenize(expression)).parse()
    } catch {
        return NaN
    }
}

export function okFormat(value: number): string {
    if (!Number.isFinite(value)) return '错误'
    if (Object.is(value, -0) || value === 0) return '0'
    const abs = Math.abs(value)
    if (abs >= 1e12 || abs < 1e-9) {
        return value.toExponential(8).replace(/\.?0+e/, 'e')
    }
    return String(Number(value.toPrecision(14)))
}
