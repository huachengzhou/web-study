import { useEffect, useState } from 'react'
import './NormalCalculator.css'

/**
 * 普通计算器（独立实现，不与其他计算器共用状态或运算逻辑）
 * 布局参考：存储 / 取存 / 退格 / 清屏，累存 / 积存 / 清存 / ÷，数字与四则运算。
 */

type NormalOperator = '+' | '-' | '×' | '÷'
type NormalAction =
    | { type: 'digit'; value: string }
    | { type: 'dot' }
    | { type: 'sign' }
    | { type: 'backspace' }
    | { type: 'clear' }
    | { type: 'operator'; value: NormalOperator }
    | { type: 'equals' }
    | { type: 'ms' }
    | { type: 'mr' }
    | { type: 'mplus' }
    | { type: 'mmul' }
    | { type: 'mc' }

interface NormalState {
    display: string
    accumulator: number | null
    operator: NormalOperator | null
    waiting: boolean
    memory: number
    expression: string
    error: boolean
}

const initialNormalState: NormalState = {
    display: '0',
    accumulator: null,
    operator: null,
    waiting: false,
    memory: 0,
    expression: '',
    error: false,
}

function formatNormalNumber(value: number): string {
    if (!Number.isFinite(value)) return '错误'
    if (value === 0) return '0'
    const abs = Math.abs(value)
    if (abs >= 1e15 || abs < 1e-9) {
        return value.toExponential(8).replace(/\.?0+e/, 'e')
    }
    return String(Number(value.toPrecision(14)))
}

function calculateNormal(a: number, b: number, operator: NormalOperator): number {
    switch (operator) {
        case '+': return a + b
        case '-': return a - b
        case '×': return a * b
        case '÷': return b === 0 ? NaN : a / b
    }
}

function normalReducer(state: NormalState, action: NormalAction): NormalState {
    switch (action.type) {
        case 'digit': {
            if (state.error) return { ...initialNormalState, display: action.value, memory: state.memory }
            if (state.waiting) {
                return { ...state, display: action.value, waiting: false }
            }
            const next = state.display === '0' ? action.value : state.display + action.value
            if (next.replace(/[-.]/g, '').length > 16) return state
            return { ...state, display: next }
        }
        case 'dot': {
            if (state.error) return { ...initialNormalState, display: '0.', memory: state.memory }
            if (state.waiting) return { ...state, display: '0.', waiting: false }
            if (state.display.includes('.')) return state
            return { ...state, display: `${state.display}.` }
        }
        case 'sign': {
            if (state.error || state.display === '0') return state
            return {
                ...state,
                display: state.display.startsWith('-') ? state.display.slice(1) : `-${state.display}`,
            }
        }
        case 'backspace': {
            if (state.error) return { ...initialNormalState, memory: state.memory }
            if (state.waiting) return state
            const next = state.display.slice(0, -1)
            return { ...state, display: next === '' || next === '-' ? '0' : next }
        }
        case 'clear':
            return { ...initialNormalState, memory: state.memory }
        case 'operator': {
            if (state.error) return state
            const current = Number(state.display)
            if (state.accumulator !== null && state.operator && !state.waiting) {
                const result = calculateNormal(state.accumulator, current, state.operator)
                if (!Number.isFinite(result)) {
                    return { ...initialNormalState, display: '错误', expression: '不能除以 0', error: true, memory: state.memory }
                }
                return {
                    ...state,
                    display: formatNormalNumber(result),
                    accumulator: result,
                    operator: action.value,
                    waiting: true,
                    expression: `${formatNormalNumber(result)} ${action.value}`,
                }
            }
            return {
                ...state,
                accumulator: current,
                operator: action.value,
                waiting: true,
                expression: `${formatNormalNumber(current)} ${action.value}`,
            }
        }
        case 'equals': {
            if (state.error || state.accumulator === null || !state.operator) return state
            const current = Number(state.display)
            const result = calculateNormal(state.accumulator, current, state.operator)
            if (!Number.isFinite(result)) {
                return { ...initialNormalState, display: '错误', expression: '不能除以 0', error: true, memory: state.memory }
            }
            return {
                ...state,
                display: formatNormalNumber(result),
                expression: `${formatNormalNumber(state.accumulator)} ${state.operator} ${formatNormalNumber(current)} =`,
                accumulator: null,
                operator: null,
                waiting: true,
            }
        }
        case 'ms':
            return state.error ? state : { ...state, memory: Number(state.display), waiting: true }
        case 'mr':
            return {
                ...state,
                display: formatNormalNumber(state.memory),
                waiting: true,
                error: false,
                accumulator: null,
                operator: null,
            }
        case 'mplus': {
            if (state.error) return state
            return { ...state, memory: state.memory + Number(state.display), waiting: true }
        }
        case 'mmul': {
            if (state.error) return state
            return { ...state, memory: state.memory * Number(state.display), waiting: true }
        }
        case 'mc':
            return { ...state, memory: 0 }
    }
}

export default function NormalCalculator() {
    const [state, dispatch] = useState<NormalState>(initialNormalState)
    const send = (action: NormalAction) => dispatch((prev) => normalReducer(prev, action))

    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            const target = event.target as HTMLElement | null
            if (target && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)) return
            const key = event.key
            if (/^[0-9]$/.test(key)) {
                send({ type: 'digit', value: key })
            } else if (key === '.') {
                send({ type: 'dot' })
            } else if (key === '+' || key === '-' || key === '*' || key === '/') {
                event.preventDefault()
                const map: Record<string, NormalOperator> = { '+': '+', '-': '-', '*': '×', '/': '÷' }
                send({ type: 'operator', value: map[key] })
            } else if (key === 'Enter' || key === '=') {
                event.preventDefault()
                send({ type: 'equals' })
            } else if (key === 'Backspace') {
                event.preventDefault()
                send({ type: 'backspace' })
            } else if (key === 'Escape' || key === 'Delete') {
                send({ type: 'clear' })
            }
        }
        window.addEventListener('keydown', onKeyDown)
        return () => window.removeEventListener('keydown', onKeyDown)
    }, [])

    return (
        <div className="nc-calc">
            <div className="nc-display">
                <div className="nc-display-meta">
                    {state.memory !== 0 && <span className="nc-memory-flag">M</span>}
                    <span className="nc-expression">{state.expression}</span>
                </div>
                <div className={`nc-display-value${state.error ? ' nc-display-value--error' : ''}`}>
                    {state.display}
                </div>
            </div>

            <div className="nc-keys">
                <button type="button" className="nc-key" title="存储当前值 (MS)" onClick={() => send({ type: 'ms' })}>存储</button>
                <button type="button" className="nc-key" title="读取存储值 (MR)" onClick={() => send({ type: 'mr' })}>取存</button>
                <button type="button" className="nc-key nc-key--action" title="退格" onClick={() => send({ type: 'backspace' })}>退格</button>
                <button type="button" className="nc-key nc-key--action" title="清屏 (C)" onClick={() => send({ type: 'clear' })}>清屏</button>

                <button type="button" className="nc-key" title="累存：当前值加到存储器 (M+)" onClick={() => send({ type: 'mplus' })}>累存</button>
                <button type="button" className="nc-key" title="积存：当前值乘存储器 (M×)" onClick={() => send({ type: 'mmul' })}>积存</button>
                <button type="button" className="nc-key" title="清存 (MC)" onClick={() => send({ type: 'mc' })}>清存</button>
                <button type="button" className="nc-key nc-key--op" onClick={() => send({ type: 'operator', value: '÷' })}>÷</button>

                <button type="button" className="nc-key nc-key--num" onClick={() => send({ type: 'digit', value: '7' })}>7</button>
                <button type="button" className="nc-key nc-key--num" onClick={() => send({ type: 'digit', value: '8' })}>8</button>
                <button type="button" className="nc-key nc-key--num" onClick={() => send({ type: 'digit', value: '9' })}>9</button>
                <button type="button" className="nc-key nc-key--op" onClick={() => send({ type: 'operator', value: '×' })}>×</button>

                <button type="button" className="nc-key nc-key--num" onClick={() => send({ type: 'digit', value: '4' })}>4</button>
                <button type="button" className="nc-key nc-key--num" onClick={() => send({ type: 'digit', value: '5' })}>5</button>
                <button type="button" className="nc-key nc-key--num" onClick={() => send({ type: 'digit', value: '6' })}>6</button>
                <button type="button" className="nc-key nc-key--op" onClick={() => send({ type: 'operator', value: '-' })}>−</button>

                <button type="button" className="nc-key nc-key--num" onClick={() => send({ type: 'digit', value: '1' })}>1</button>
                <button type="button" className="nc-key nc-key--num" onClick={() => send({ type: 'digit', value: '2' })}>2</button>
                <button type="button" className="nc-key nc-key--num" onClick={() => send({ type: 'digit', value: '3' })}>3</button>
                <button type="button" className="nc-key nc-key--op" onClick={() => send({ type: 'operator', value: '+' })}>+</button>

                <button type="button" className="nc-key nc-key--num" onClick={() => send({ type: 'digit', value: '0' })}>0</button>
                <button type="button" className="nc-key nc-key--num" onClick={() => send({ type: 'dot' })}>.</button>
                <button type="button" className="nc-key" onClick={() => send({ type: 'sign' })}>+/−</button>
                <button type="button" className="nc-key nc-key--eq" onClick={() => send({ type: 'equals' })}>=</button>
            </div>
        </div>
    )
}
