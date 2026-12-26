import { useEffect, useRef, useState } from 'react'
import { FullscreenExitOutlined, FullscreenOutlined, MenuOutlined } from '@ant-design/icons'
import { okEvaluate, okFormat } from './okcalcEvaluator'
import './NormalCalculator.css'

/**
 * 「计算器」—— 模拟 okcalc.com/zh/（Web 2.0 scientific calculator 小组件）页面：
 * 深灰 OKCALC 顶栏 + 右侧菜单切换、深色显示区、7 列科学按键、下方「计算器」与
 * 「如何使用计算器」说明表。完全独立实现，不与 Windows 计算器 / 函数计算器复用。
 */

type TabKey = 'normal' | 'advanced' | 'function'

interface Example {
    keys: string[]
    expr: string
    result: string
}

interface GuideRow {
    keys: string[]
    text: string
    examples?: Example[]
    more?: { label: string; target: TabKey }[]
}

const GUIDE_ROWS: GuideRow[] = [
    { keys: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'], text: '输入数字' },
    {
        keys: ['+', '−', '×', '÷'],
        text: '执行基本数学运算（加法、减法、乘法、除法）:',
        examples: [{ keys: ['2', '+', '3', '=', '5'], expr: '2+3', result: '5' }],
    },
    { keys: ['='], text: '获取计算结果' },
    { keys: ['C'], text: '清除计算器屏幕' },
    {
        keys: ['←'],
        text: '删除最后输入的符号:',
        examples: [{ keys: ['1', '2', '3', '4', '←', '123'], expr: '1234', result: '1234（退格后 123）' }],
    },
    {
        keys: ['±'],
        text: '更改数字的符号，从正数变为负数，反之亦然:',
        examples: [{ keys: ['3', '±', '−3'], expr: '-3', result: '−3' }],
    },
    {
        keys: ['(', ')'],
        text: '输入圆括号:',
        examples: [{ keys: ['(', '2', '+', '2', ')', '×', '2', '=', '8'], expr: '(2+2)×2', result: '8' }],
    },
    {
        keys: ['.'],
        text: '在十进制小数中分隔小数部分:',
        examples: [{ keys: ['0', '.', '1', '+', '0', '.', '2', '=', '0.3'], expr: '0.1+0.2', result: '0.3' }],
        more: [{ label: '分数', target: 'function' }],
    },
    {
        keys: ['÷'],
        text: '在分数中分隔分子和分母:',
        examples: [{ keys: ['5', '÷', '8', '−', '1', '÷', '4', '=', '3/8'], expr: '5÷8−1÷4', result: '3/8（0.375）' }],
        more: [{ label: '分数', target: 'function' }],
    },
    {
        keys: ['1/x'],
        text: '计算倒数:',
        examples: [{ keys: ['5', '1/x', '=', '0.2'], expr: '5⁻¹', result: '0.2' }],
    },
    {
        keys: ['x²', 'x³', 'xʸ', '10ˣ'],
        text: '求幂:',
        examples: [
            { keys: ['3', 'x²', '=', '9'], expr: '3²', result: '9' },
            { keys: ['2', 'xʸ', '4', '=', '16'], expr: '2^4', result: '16' },
            { keys: ['5', '10ˣ', '=', '100 000'], expr: '10^(5)', result: '100 000' },
        ],
        more: [{ label: '乘方', target: 'function' }],
    },
    {
        keys: ['√x', '³√x', 'ʸ√x'],
        text: '找到数字的平方根:',
        examples: [
            { keys: ['1', '2', '5', '³√x', '=', '5'], expr: '³√(125)', result: '5' },
            { keys: ['1', '6', 'ʸ√x', '4', '=', '2'], expr: '16^(1/4)', result: '2' },
        ],
        more: [{ label: '数的平方根', target: 'function' }],
    },
    {
        keys: [','],
        text: '分隔函数参数:',
        examples: [{ keys: ['log', '9', ',', '3', '=', '2'], expr: 'log(9,3)', result: '2' }],
    },
    {
        keys: ['log'],
        text: '计算对数:',
        examples: [{ keys: ['log', '1', '6', ',', '2', '=', '4'], expr: 'log(16,2)', result: '4' }],
        more: [{ label: '对数', target: 'function' }],
    },
    {
        keys: ['e'],
        text: '输入数学常数 e:',
        examples: [{ keys: ['log', '1', ',', 'e', '=', '0'], expr: 'log(1,e)', result: '0' }],
    },
]

const NAV_GROUPS = [
    {
        title: '简易计算器',
        target: 'normal' as TabKey,
        items: [
            { label: '分数', expr: '5÷8−1÷4' },
            { label: '百分比', expr: '50%' },
            { label: '乘方', expr: '2^10' },
            { label: '数的平方根', expr: '√144' },
            { label: '对数', expr: 'log(16,2)' },
        ],
    },
    {
        title: '科学计算器',
        target: 'advanced' as TabKey,
        items: [
            { label: '導數', expr: 'sin(30)' },
            { label: '积分', expr: '2^10' },
            { label: '方程式', expr: '(2+2)×2' },
            { label: '矩阵', expr: 'log(9,3)' },
        ],
    },
]

interface KeyDef {
    label: string
    insert?: string
    action?: 'clear' | 'back' | 'cursor' | 'equals' | 'sign' | 'reciprocal' | 'pow2' | 'pow3' | 'sqrt' | 'cbrt' | 'yroot' | 'log' | 'pow10'
    sec?: string
    secInsert?: string
    title?: string
    kind?: 'fn' | 'op' | 'num' | 'eq'
    rowSpan?: number
}

const KEYS: KeyDef[] = [
    // 第 1 行（7 个）
    { label: '1/x', action: 'reciprocal', sec: '%', secInsert: '%', kind: 'fn', title: '倒数（右上 % 取模 / 百分比）' },
    { label: 'e', insert: 'e', sec: 'i', secInsert: 'i', kind: 'fn', title: '欧拉常数 e' },
    { label: '(', insert: '(', sec: '[', secInsert: '[', kind: 'fn' },
    { label: ',', insert: ',', kind: 'fn', title: '分隔函数参数' },
    { label: ')', insert: ')', sec: ']', secInsert: ']', kind: 'fn' },
    { label: '⇄', action: 'cursor', kind: 'fn', title: '移动光标：点击左移，右键右移' },
    { label: '⌫', action: 'back', kind: 'fn', title: '删除最后输入的符号' },
    // 第 2 行
    { label: 'ʸ√x', action: 'yroot', kind: 'fn', title: 'y 次根，如 16 ʸ√x 4 = 2' },
    { label: 'xʸ', insert: '^', kind: 'fn', title: '乘方' },
    { label: '7', insert: '7', kind: 'num' },
    { label: '8', insert: '8', kind: 'num' },
    { label: '9', insert: '9', kind: 'num' },
    { label: '÷', insert: '÷', sec: 'mod', secInsert: 'mod', kind: 'op', title: '除法（右上 mod 取模）' },
    { label: 'C', action: 'clear', kind: 'op', title: '清除计算器屏幕' },
    // 第 3 行
    { label: '³√x', action: 'cbrt', kind: 'fn', title: '立方根' },
    { label: 'x³', action: 'pow3', kind: 'fn', title: '立方' },
    { label: '4', insert: '4', kind: 'num' },
    { label: '5', insert: '5', kind: 'num' },
    { label: '6', insert: '6', kind: 'num' },
    { label: '×', insert: '×', sec: '#', secInsert: '#', kind: 'op' },
    { label: '=', action: 'equals', kind: 'eq', rowSpan: 3 },
    // 第 4 行
    { label: '√x', action: 'sqrt', kind: 'fn', title: '平方根' },
    { label: 'x²', action: 'pow2', kind: 'fn', title: '平方' },
    { label: '1', insert: '1', kind: 'num' },
    { label: '2', insert: '2', kind: 'num' },
    { label: '3', insert: '3', kind: 'num' },
    { label: '−', insert: '-', kind: 'op' },
    // 第 5 行
    { label: 'log', action: 'log', kind: 'fn', title: '对数，log(数) 或 log(数, 底)' },
    { label: '10ˣ', action: 'pow10', kind: 'fn', title: '10 的 x 次方' },
    { label: '0', insert: '0', kind: 'num' },
    { label: '±', action: 'sign', kind: 'fn', title: '正负号' },
    { label: '.', insert: '.', kind: 'num' },
    { label: '+', insert: '+', kind: 'op' },
]

export default function NormalCalculator({ onSwitchTab }: { onSwitchTab?: (key: TabKey) => void }) {
    const [expr, setExpr] = useState('')
    const [menuOpen, setMenuOpen] = useState(false)
    const [lastExpr, setLastExpr] = useState('')
    const [nativeFull, setNativeFull] = useState(false)
    const [pseudoFull, setPseudoFull] = useState(false)
    const inputRef = useRef<HTMLInputElement>(null)
    const widgetRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        const onFullChange = () => setNativeFull(document.fullscreenElement === widgetRef.current)
        document.addEventListener('fullscreenchange', onFullChange)
        return () => document.removeEventListener('fullscreenchange', onFullChange)
    }, [])

    const toggleFullscreen = async () => {
        const el = widgetRef.current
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

    const result = expr ? okEvaluate(expr) : 0
    const display = Number.isFinite(result) ? okFormat(result) : (expr ? '—' : '0')

    const focusInput = () => inputRef.current?.focus()

    const insertAtCursor = (text: string, caretOffset = text.length) => {
        const input = inputRef.current
        const start = input?.selectionStart ?? expr.length
        const end = input?.selectionEnd ?? expr.length
        const next = expr.slice(0, start) + text + expr.slice(end)
        setExpr(next)
        requestAnimationFrame(() => {
            input?.focus()
            input?.setSelectionRange(start + caretOffset, start + caretOffset)
        })
    }

    const applyKey = (key: KeyDef, secondary = false) => {
        const input = inputRef.current
        const caret = input?.selectionStart ?? expr.length
        const text = secondary ? key.secInsert : key.insert
        if (text) {
            insertAtCursor(text)
            return
        }
        switch (key.action) {
            case 'clear':
                setExpr('')
                setLastExpr('')
                focusInput()
                break
            case 'back': {
                const start = input?.selectionStart ?? expr.length
                const end = input?.selectionEnd ?? expr.length
                if (start !== end) {
                    setExpr(expr.slice(0, start) + expr.slice(end))
                    requestAnimationFrame(() => input?.setSelectionRange(start, start))
                } else if (start > 0) {
                    setExpr(expr.slice(0, start - 1) + expr.slice(start))
                    requestAnimationFrame(() => input?.setSelectionRange(start - 1, start - 1))
                }
                focusInput()
                break
            }
            case 'cursor': {
                // 默认左移一位；shift 或右键右移一位
                const next = Math.max(0, Math.min(expr.length, caret - 1))
                requestAnimationFrame(() => {
                    input?.focus()
                    input?.setSelectionRange(next, next)
                })
                break
            }
            case 'equals': {
                const value = okEvaluate(expr)
                if (Number.isFinite(value) && expr.trim()) {
                    setLastExpr(`${expr} =`)
                    setExpr(okFormat(value))
                } else if (expr.trim()) {
                    setLastExpr(`${expr} = 无法计算`)
                }
                requestAnimationFrame(() => {
                    input?.focus()
                    input?.setSelectionRange(0, 0)
                })
                break
            }
            case 'sign': {
                // 切换光标左侧最近一段数字的符号
                const before = expr.slice(0, caret)
                const match = before.match(/-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?$/)
                if (!match) break
                const num = match[0]
                const start = caret - num.length
                const flipped = num.startsWith('-') ? num.slice(1) : `-${num}`
                const next = expr.slice(0, start) + flipped + expr.slice(caret)
                setExpr(next)
                requestAnimationFrame(() => input?.setSelectionRange(start + flipped.length, start + flipped.length))
                break
            }
            case 'reciprocal':
                insertAtCursor('⁻¹')
                break
            case 'pow2':
                insertAtCursor('²')
                break
            case 'pow3':
                insertAtCursor('³')
                break
            case 'sqrt':
                insertAtCursor('√(')
                break
            case 'cbrt':
                insertAtCursor('³√(')
                break
            case 'yroot':
                insertAtCursor('^(1/')
                break
            case 'log':
                insertAtCursor('log(')
                break
            case 'pow10':
                insertAtCursor('10^(')
                break
        }
    }

    const runExample = (example: Example) => {
        setExpr(example.expr)
        setLastExpr(`${example.expr} = ${example.result}`)
        focusInput()
    }

    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Enter') {
                event.preventDefault()
                applyKey(KEYS.find((k) => k.action === 'equals')!)
            } else if (event.key === 'Escape') {
                event.preventDefault()
                setExpr('')
                setLastExpr('')
            }
        }
        window.addEventListener('keydown', onKeyDown)
        return () => window.removeEventListener('keydown', onKeyDown)
    })

    return (
        <div className="okcalc-page">
            <div
                ref={widgetRef}
                className={`okcalc-widget${pseudoFull ? ' is-pseudo-fullscreen' : ''}`}
            >
                <div className="okcalc-header">
                    <div className="okcalc-brand"><span className="okcalc-brand-ok">OK</span>CALC</div>
                    <div className="okcalc-header-actions">
                        <button
                            type="button"
                            className="okcalc-fullscreen-btn"
                            title={nativeFull || pseudoFull ? '退出全屏' : '全屏'}
                            aria-label={nativeFull || pseudoFull ? '退出全屏' : '全屏'}
                            onClick={() => void toggleFullscreen()}
                        >
                            {nativeFull || pseudoFull ? <FullscreenExitOutlined /> : <FullscreenOutlined />}
                        </button>
                        <button
                            type="button"
                            className={`okcalc-menu-btn${menuOpen ? ' is-open' : ''}`}
                            aria-label="切换计算器"
                            title="切换计算器"
                            onClick={() => setMenuOpen((v) => !v)}
                        >
                            <MenuOutlined />
                        </button>
                    </div>
                </div>

                {menuOpen && (
                    <div className="okcalc-nav">
                        <div className="okcalc-nav-inner">
                            {NAV_GROUPS.map((group) => (
                                <ul key={group.title}>
                                    <li>
                                        <button
                                            type="button"
                                            className="okcalc-nav-main"
                                            onClick={() => {
                                                setMenuOpen(false)
                                                if (group.target === 'normal') {
                                                    setExpr('')
                                                    focusInput()
                                                } else {
                                                    onSwitchTab?.(group.target)
                                                }
                                            }}
                                        >
                                            {group.title}
                                        </button>
                                    </li>
                                    {group.items.map((item) => (
                                        <li key={item.label}>
                                            <button
                                                type="button"
                                                className="okcalc-nav-sub"
                                                onClick={() => {
                                                    setMenuOpen(false)
                                                    setExpr(item.expr)
                                                    setLastExpr('')
                                                    focusInput()
                                                }}
                                            >
                                                - {item.label}
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                            ))}
                        </div>
                    </div>
                )}

                <div className="okcalc-screen">
                    <div className="okcalc-screen-result" title={display}>{display}</div>
                </div>

                <div className="okcalc-input-row">
                    {lastExpr && <span className="okcalc-last-expr">{lastExpr}</span>}
                    <input
                        ref={inputRef}
                        className="okcalc-input"
                        value={expr}
                        onChange={(e) => setExpr(e.target.value)}
                        onFocus={(e) => e.currentTarget.setSelectionRange(e.currentTarget.value.length, e.currentTarget.value.length)}
                        placeholder=""
                        aria-label="计算表达式"
                        spellCheck={false}
                        autoComplete="off"
                    />
                </div>

                <div className="okcalc-keys">
                    {KEYS.map((key, index) => (
                        <button
                            type="button"
                            key={`${key.label}-${index}`}
                            className={`okcalc-key okcalc-key--${key.kind ?? 'fn'}${key.rowSpan ? ' okcalc-key--eq' : ''}`}
                            style={key.rowSpan ? { gridRow: `span ${key.rowSpan}` } : undefined}
                            title={key.title ?? key.label}
                            onClick={(event) => {
                                if (key.sec && key.action === 'cursor') {
                                    const rect = event.currentTarget.getBoundingClientRect()
                                    const rightHalf = event.clientX - rect.left > rect.width / 2
                                    const input = inputRef.current
                                    const next = Math.max(0, Math.min(expr.length, (input?.selectionStart ?? expr.length) + (rightHalf ? 1 : -1)))
                                    requestAnimationFrame(() => {
                                        input?.focus()
                                        input?.setSelectionRange(next, next)
                                    })
                                    return
                                }
                                applyKey(key)
                            }}
                            onContextMenu={(event) => {
                                if (key.secInsert) {
                                    event.preventDefault()
                                    applyKey(key, true)
                                } else if (key.action === 'cursor') {
                                    event.preventDefault()
                                    const input = inputRef.current
                                    const next = Math.min(expr.length, (input?.selectionStart ?? expr.length) + 1)
                                    requestAnimationFrame(() => {
                                        input?.focus()
                                        input?.setSelectionRange(next, next)
                                    })
                                }
                            }}
                        >
                            <span className="okcalc-key-main">{key.label}</span>
                            {key.sec && (
                                <span
                                    className="okcalc-key-sec"
                                    title={`次功能：${key.sec}（也可右键按键）`}
                                    onClick={(event) => {
                                        event.stopPropagation()
                                        if (key.secInsert) applyKey(key, true)
                                    }}
                                >
                                    {key.sec}
                                </span>
                            )}
                        </button>
                    ))}
                </div>
                <div className="okcalc-footnote">Web 2.0 scientific calculator</div>
            </div>

            <article className="okcalc-article">
                <h1>计算器</h1>
                <p>
                    该计算器执行您在日常生活中可能需要的所有基本数学运算。我们提供了所有可能操作的示例。如果您需要更多功能，请使用科学计算器。 <i>了解更多:{' '}
                    <button type="button" className="okcalc-link" onClick={() => onSwitchTab?.('advanced')}>科学计算器</button></i>
                </p>

                <h2>如何使用计算器</h2>
                <div className="okcalc-table-wrap">
                    <table className="okcalc-table">
                        <thead>
                            <tr><th>按钮</th><th>用法</th></tr>
                        </thead>
                        <tbody>
                            {GUIDE_ROWS.map((row, index) => (
                                <tr key={index}>
                                    <td className="okcalc-guide-keys">
                                        {row.keys.map((k, i) => <em key={`${k}-${i}`}>{k}</em>)}
                                    </td>
                                    <td>
                                        <div>{row.text}</div>
                                        {row.examples?.map((example, i) => (
                                            <div className="okcalc-guide-example" key={i}>
                                                {example.keys.map((k, j) => (
                                                    <em key={`${k}-${j}`} className="okcalc-guide-example-key">{k}</em>
                                                ))}
                                                <button
                                                    type="button"
                                                    className="okcalc-try-btn"
                                                    title={`在上方计算器中运行：${example.expr}`}
                                                    onClick={() => runExample(example)}
                                                >
                                                    试算
                                                </button>
                                            </div>
                                        ))}
                                        {row.more && (
                                            <i>
                                                了解更多:{' '}
                                                {row.more.map((m, i) => (
                                                    <button
                                                        type="button"
                                                        className="okcalc-link"
                                                        key={i}
                                                        onClick={() => onSwitchTab?.(m.target)}
                                                    >
                                                        {m.label}
                                                    </button>
                                                ))}
                                            </i>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </article>
        </div>
    )
}
