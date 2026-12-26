import { useEffect, useState } from 'react'
import { acEvaluate, acFormatResult, acToggleLastSign, type AcAngleMode } from './acEvaluator'

export type AcMemoryAction = 'mc' | 'mr' | 'mplus' | 'mminus' | 'ms'

interface Props {
    mode: 'standard' | 'scientific'
    memory: number
    onMemory: (action: AcMemoryAction, value: number) => void
    onCommit: (expr: string, result: string) => void
}

interface SciKey {
    label: string
    insert: string
    kind?: 'fn' | 'op' | 'eq'
    title?: string
}

/** 标准/科学模式面板：Win10 按键布局，支持 Inv / HYP / DEG-RAD-GRAD / F-E / 内存 / 连续表达式 */
export default function StandardScientificPanel({ mode, memory, onMemory, onCommit }: Props) {
    const [expr, setExpr] = useState('')
    const [evaluated, setEvaluated] = useState(false)
    const [angleMode, setAngleMode] = useState<AcAngleMode>('DEG')
    const [inv, setInv] = useState(false)
    const [hyp, setHyp] = useState(false)
    const [scientificView, setScientificView] = useState(false)
    const [hint, setHint] = useState('')

    const isSci = mode === 'scientific'
    const displayExpr = expr
        .replace(/\*/g, '×').replace(/\//g, '÷').replace(/-/g, '−')
        .replace(/sqrt\(/g, '√(').replace(/cbrt\(/g, '∛(')

    const currentValue = (() => {
        if (!expr) return 0
        const v = acEvaluate(expr, angleMode)
        return Number.isFinite(v) ? v : 0
    })()

    const preview = (() => {
        if (!expr || evaluated) return ''
        const v = acEvaluate(expr, angleMode)
        return Number.isFinite(v) ? acFormatResult(v, scientificView) : ''
    })()

    const inputToken = (token: string) => {
        setHint('')
        setExpr((prev) => (evaluated ? token : prev + token))
        setEvaluated(false)
    }

    const inputOperator = (op: string) => {
        setHint('')
        setExpr((prev) => {
            const base = evaluated ? prev : prev
            if (!base && op === '-') return '-'
            if (!base) return ''
            if (/[+\-*/^]$/.test(base)) return `${base.slice(0, -1)}${op}`
            if (base.endsWith('mod')) return `${base.slice(0, -3)}${op}`
            return base + op
        })
        setEvaluated(false)
    }

    const appendPostfix = (addition: string) => {
        setHint('')
        setExpr((prev) => {
            const base = evaluated ? prev : prev
            if (!base || /[+\-*/^(,.]$/.test(base) || base.endsWith('mod')) return base
            return base + addition
        })
        setEvaluated(false)
    }

    const clearAll = () => { setExpr(''); setEvaluated(false); setHint('') }
    const clearEntry = () => {
        setHint('')
        setExpr((prev) => prev.replace(/[+\-*/^]*$/, '').replace(/[^+\-*/^(]*$/, ''))
        setEvaluated(false)
    }
    const backspace = () => {
        setHint('')
        setExpr((prev) => (prev.endsWith('mod') ? prev.slice(0, -3) : prev.slice(0, -1)))
        setEvaluated(false)
    }
    const toggleSign = () => {
        setHint('')
        setExpr((prev) => acToggleLastSign(prev))
        setEvaluated(false)
    }

    const evaluateNow = () => {
        if (!expr) return
        const value = acEvaluate(expr, angleMode)
        if (!Number.isFinite(value)) {
            setHint('表达式无效或不能除以 0')
            return
        }
        const formatted = acFormatResult(value, scientificView)
        onCommit(displayExpr, formatted)
        setExpr(formatted)
        setEvaluated(true)
        setHint('')
    }

    const doMemory = (action: AcMemoryAction) => {
        setHint('')
        const value = expr ? currentValue : 0
        if (action === 'mr') {
            setExpr(acFormatResult(memory, scientificView))
            setEvaluated(true)
            return
        }
        onMemory(action, value)
    }

    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            const target = event.target as HTMLElement | null
            if (target && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)) return
            const key = event.key
            if (/^[0-9.]$/.test(key)) inputToken(key)
            else if (key === '+' || key === '-' || key === '*' || key === '/') { event.preventDefault(); inputOperator(key) }
            else if (key === 'Enter' || key === '=') { event.preventDefault(); evaluateNow() }
            else if (key === 'Backspace') { event.preventDefault(); backspace() }
            else if (key === 'Delete') { event.preventDefault(); clearEntry() }
            else if (key === 'Escape') { event.preventDefault(); clearAll() }
            else if (key === '%') appendPostfix('%')
            else if (key === '!') appendPostfix('!')
            else if (isSci && key.toLowerCase() === 'p') inputToken('π')
            else if (isSci && key.toLowerCase() === 's') inputToken('sin(')
            else if (isSci && key.toLowerCase() === 'o') inputToken('cos(')
            else if (isSci && key.toLowerCase() === 't') inputToken('tan(')
            else if (isSci && key.toLowerCase() === 'l') inputToken('log(')
            else if (isSci && key.toLowerCase() === 'n') inputToken('ln(')
        }
        window.addEventListener('keydown', onKeyDown)
        return () => window.removeEventListener('keydown', onKeyDown)
    })

    // Inv / HYP 动态组合：模拟 Windows 10 的 Inv、HYP 覆盖规则
    const trig = (base: 'sin' | 'cos' | 'tan', hyperbolic: boolean): SciKey => {
        const fn = hyperbolic ? `${base}h` : base
        const label = inv ? `${fn}⁻¹` : fn
        const insert = inv ? `a${fn}(` : `${fn}(`
        return { label, insert, kind: 'fn', title: `${label}（${angleMode}）` }
    }
    const invHyperbolic = (base: 'sin' | 'cos' | 'tan'): SciKey => ({
        label: inv ? `${base}h` : `${base}h⁻¹`,
        insert: inv ? `${base}h(` : `a${base}h(`,
        kind: 'fn',
        title: `${inv ? `${base}h` : `${base}h⁻¹`}（双曲${inv ? '' : '反'}函数）`,
    })

    const sciKeys: SciKey[] = [
        { label: 'π', insert: 'π', kind: 'fn' },
        { label: 'e', insert: 'e', kind: 'fn' },
        { label: 'n!', insert: '!', kind: 'fn', title: '阶乘' },
        inv ? { label: '√', insert: '√(', kind: 'fn', title: '平方根（Inv x²）' } : { label: 'x²', insert: '²', kind: 'fn', title: '平方' },
        inv ? { label: 'ʸ√x', insert: 'yroot(', kind: 'fn', title: 'y 次根（Inv xʸ）' } : { label: 'xʸ', insert: '^', kind: 'op', title: '乘方' },
        { label: '¹/ₓ', insert: '⁻¹', kind: 'fn', title: '倒数' },
        { label: '√', insert: '√(', kind: 'fn', title: '平方根' },
        { label: '∛', insert: 'cbrt(', kind: 'fn', title: '立方根' },
        { label: '|x|', insert: 'abs(', kind: 'fn', title: '绝对值' },
        inv ? { label: 'log', insert: 'log(', kind: 'fn', title: '常用对数（Inv 10ˣ）' } : { label: '10ˣ', insert: '10^(', kind: 'fn', title: '10 的 x 次方' },
        inv ? { label: 'eˣ', insert: 'exp(', kind: 'fn', title: 'e 的 x 次方（Inv ln）' } : { label: 'ln', insert: 'ln(', kind: 'fn', title: '自然对数' },
        inv ? { label: '10ˣ', insert: '10^(', kind: 'fn', title: '10 的 x 次方（Inv log）' } : { label: 'log', insert: 'log(', kind: 'fn', title: '常用对数' },
        trig('sin', hyp),
        trig('cos', hyp),
        trig('tan', hyp),
        invHyperbolic('sin'),
        invHyperbolic('cos'),
        invHyperbolic('tan'),
        { label: 'mod', insert: 'mod', kind: 'op', title: '取余，如 17 mod 5' },
        { label: 'Exp', insert: 'E', kind: 'fn', title: '科学计数法指数，如 1.5E3' },
        { label: 'dms', insert: 'dms(', kind: 'fn', title: '度分秒转换' },
        { label: '(', insert: '(', kind: 'fn' },
        { label: ')', insert: ')', kind: 'fn' },
        { label: '%', insert: '%', kind: 'fn', title: '百分比（÷100）' },
    ]

    const stdKeys: Array<SciKey & { action?: 'clear' | 'ce' | 'back' | 'neg' | 'eq' | 'op' | 'postfix' | 'fe'; op?: string }> = [
        { label: 'CE', insert: '', action: 'ce', title: '清除当前输入' },
        { label: 'C', insert: '', action: 'clear', title: '全部清除' },
        { label: '⌫', insert: '', action: 'back', title: '退格' },
        { label: '÷', insert: '/', action: 'op', op: '/', kind: 'op' },
        { label: '7', insert: '7' }, { label: '8', insert: '8' }, { label: '9', insert: '9' },
        { label: '×', insert: '*', action: 'op', op: '*', kind: 'op' },
        { label: '4', insert: '4' }, { label: '5', insert: '5' }, { label: '6', insert: '6' },
        { label: '−', insert: '-', action: 'op', op: '-', kind: 'op' },
        { label: '1', insert: '1' }, { label: '2', insert: '2' }, { label: '3', insert: '3' },
        { label: '+', insert: '+', action: 'op', op: '+', kind: 'op' },
        { label: '+/−', insert: '', action: 'neg', title: '正负号' },
        { label: '0', insert: '0' }, { label: '.', insert: '.' },
        { label: '=', insert: '', action: 'eq', kind: 'eq' },
        ...(!isSci ? [
            { label: '%', insert: '%', action: 'postfix' as const, kind: 'fn' as const, title: '百分比（÷100）' },
            { label: '√', insert: '√(', kind: 'fn' as const, title: '平方根' },
            { label: 'x²', insert: '²', action: 'postfix' as const, kind: 'fn' as const, title: '平方' },
            { label: '¹/ₓ', insert: '⁻¹', action: 'postfix' as const, kind: 'fn' as const, title: '倒数' },
        ] : []),
    ]

    const pressKey = (key: (typeof stdKeys)[number]) => {
        if (key.action === 'clear') return clearAll()
        if (key.action === 'ce') return clearEntry()
        if (key.action === 'back') return backspace()
        if (key.action === 'neg') return toggleSign()
        if (key.action === 'eq') return evaluateNow()
        if (key.action === 'fe') { setScientificView((v) => !v); return }
        if (key.action === 'op' && key.op) return inputOperator(key.op)
        if (key.action === 'postfix') return appendPostfix(key.insert)
        return inputToken(key.insert)
    }

    const pressSciKey = (key: SciKey) => {
        if (key.insert === 'mod' || key.insert === '^') return inputOperator(key.insert)
        if (key.insert === '!' || key.insert === '²' || key.insert === '⁻¹') return appendPostfix(key.insert)
        return inputToken(key.insert)
    }

    return (
        <div className={`ac-calc-body${isSci ? ' ac-calc-body--sci' : ''}`}>
            <div className="ac-display-area">
                <div className={`ac-display-value${displayExpr.length > 18 ? ' ac-display-value--small' : ''}`} title={displayExpr}>
                    {displayExpr || '0'}
                </div>
                {preview && <div className="ac-display-preview">= {preview}</div>}
                {hint && <div className="ac-display-hint">{hint}</div>}
            </div>

            {isSci && (
                <div className="ac-sci-toolbar">
                    <div className="ac-angle-switch">
                        {(['DEG', 'RAD', 'GRAD'] as AcAngleMode[]).map((m) => (
                            <button type="button" key={m} className={angleMode === m ? 'is-active' : ''} onClick={() => { setAngleMode(m); setHint('') }}>{m}</button>
                        ))}
                    </div>
                    <div className="ac-sci-toggles">
                        <button type="button" className={inv ? 'is-active' : ''} onClick={() => setInv((v) => !v)} title="切换反函数">Inv</button>
                        <button type="button" className={hyp ? 'is-active' : ''} onClick={() => setHyp((v) => !v)} title="切换双曲函数">HYP</button>
                        <button type="button" className={scientificView ? 'is-active' : ''} onClick={() => setScientificView((v) => !v)} title="科学计数法显示">F-E</button>
                    </div>
                </div>
            )}

            <div className="ac-memory-row">
                <button type="button" onClick={() => doMemory('mc')} title="清除记忆">MC</button>
                <button type="button" onClick={() => doMemory('mr')} title="读取记忆">MR</button>
                <button type="button" onClick={() => doMemory('mplus')} title="记忆加">M+</button>
                <button type="button" onClick={() => doMemory('mminus')} title="记忆减">M−</button>
                <button type="button" onClick={() => doMemory('ms')} title="存储到记忆">MS</button>
                {memory !== 0 && <span className="ac-memory-value">记忆：{acFormatResult(memory, scientificView)}</span>}
            </div>

            <div className={`ac-keypad${isSci ? ' ac-keypad--sci' : ' ac-keypad--std'}`}>
                {isSci && (
                    <div className="ac-keypad-fn">
                        {sciKeys.map((key, idx) => (
                            <button
                                type="button"
                                key={`${key.label}-${idx}`}
                                className={`ac-key ac-key--fn${key.kind === 'op' ? ' ac-key--sciop' : ''}`}
                                title={key.title ?? key.label}
                                onClick={() => pressSciKey(key)}
                            >
                                {key.label}
                            </button>
                        ))}
                    </div>
                )}
                <div className="ac-keypad-std">
                    {stdKeys.map((key, idx) => (
                        <button
                            type="button"
                            key={`${key.label}-${idx}`}
                            className={`ac-key${key.kind === 'op' ? ' ac-key--op' : ''}${key.kind === 'fn' ? ' ac-key--sci' : ''}${key.kind === 'eq' ? ' ac-key--eq' : ''}`}
                            title={key.title ?? key.label}
                            onClick={() => pressKey(key)}
                        >
                            {key.label}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    )
}
