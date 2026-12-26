import { useState } from 'react'

interface Props {
    onCommit: (expr: string, result: string) => void
}

type Base = 'HEX' | 'DEC' | 'OCT' | 'BIN'
type WordBits = 64 | 32 | 16 | 8
type BitOp = 'AND' | 'OR' | 'XOR' | 'NOT' | 'NAND' | 'NOR' | 'XNOR' | 'Lsh' | 'Rsh' | 'RoL' | 'RoR' | '+' | '−' | '×' | '÷' | 'mod'

const BASE_RADIX: Record<Base, bigint> = { HEX: 16n, DEC: 10n, OCT: 8n, BIN: 2n }
const DIGIT_CHARS = '0123456789ABCDEF'

function maskOf(bits: WordBits): bigint {
    return (1n << BigInt(bits)) - 1n
}

function toSigned(value: bigint, bits: WordBits): bigint {
    const mask = maskOf(bits)
    const v = value & mask
    const signBit = 1n << BigInt(bits - 1)
    return v & signBit ? v - mask - 1n : v
}

function formatBase(value: bigint, base: Base, bits: WordBits): string {
    const mask = maskOf(bits)
    const raw = value & mask
    if (base === 'DEC') return toSigned(raw, bits).toString(10)
    const radix = Number(BASE_RADIX[base])
    const prefix = base === 'HEX' ? '0x' : base === 'OCT' ? '0o' : '0b'
    return prefix + raw.toString(radix).toUpperCase()
}

function applyOp(left: bigint, right: bigint, op: BitOp, bits: WordBits): bigint {
    const mask = maskOf(bits)
    const width = BigInt(bits)
    const a = left & mask
    const b = right & mask
    let result: bigint
    switch (op) {
        case 'AND': result = a & b; break
        case 'OR': result = a | b; break
        case 'XOR': result = a ^ b; break
        case 'NOT': result = ~a; break
        case 'NAND': result = ~(a & b); break
        case 'NOR': result = ~(a | b); break
        case 'XNOR': result = ~(a ^ b); break
        case 'Lsh': result = b >= width ? 0n : a << b; break
        case 'Rsh': result = b >= width ? 0n : a >> b; break
        case 'RoL': {
            const s = ((b % width) + width) % width
            result = s === 0n ? a : ((a << s) | (a >> (width - s)))
            break
        }
        case 'RoR': {
            const s = ((b % width) + width) % width
            result = s === 0n ? a : ((a >> s) | (a << (width - s)))
            break
        }
        case '+': result = a + b; break
        case '−': result = a - b; break
        case '×': result = a * b; break
        case '÷': result = b === 0n ? 0n : toSigned(a, bits) / toSigned(b, bits); break
        case 'mod': result = b === 0n ? 0n : toSigned(a, bits) % toSigned(b, bits); break
    }
    return result & mask
}

/** Windows 10 程序员模式：HEX/DEC/OCT/BIN、QWORD/DWORD/WORD/BYTE、逐位翻转与位运算 */
export default function ProgrammerPanel({ onCommit }: Props) {
    const [base, setBase] = useState<Base>('DEC')
    const [bits, setBits] = useState<WordBits>(64)
    const [value, setValue] = useState<bigint>(0n)
    const [accumulator, setAccumulator] = useState<bigint | null>(null)
    const [operator, setOperator] = useState<BitOp | null>(null)
    const [entering, setEntering] = useState(false)
    const [hint, setHint] = useState('')

    const mask = maskOf(bits)
    const radix = Number(BASE_RADIX[base])
    const maxDigit = radix - 1

    const reset = () => {
        setValue(0n); setAccumulator(null); setOperator(null); setEntering(false); setHint('')
    }

    const inputDigit = (char: string) => {
        const digit = BigInt(parseInt(char, 16))
        if (digit > BigInt(maxDigit)) return
        setHint('')
        setValue((prev) => ((entering ? prev : 0n) * BASE_RADIX[base] + digit) & mask)
        setEntering(true)
    }

    const applyBinary = (op: BitOp) => {
        setHint('')
        if (accumulator !== null && operator && !entering) {
            setOperator(op)
            return
        }
        if (accumulator !== null && operator) {
            const next = applyOp(accumulator, value, operator, bits)
            onCommit(`${formatBase(accumulator, base, bits)} ${operator} ${formatBase(value, base, bits)}`, formatBase(next, base, bits))
            setAccumulator(next)
            setValue(next)
            setOperator(op)
        } else {
            setAccumulator(value)
            setOperator(op)
        }
        setEntering(false)
    }

    const evaluate = () => {
        if (accumulator === null || !operator) return
        const next = applyOp(accumulator, value, operator, bits)
        onCommit(`${formatBase(accumulator, base, bits)} ${operator} ${formatBase(value, base, bits)}`, formatBase(next, base, bits))
        setValue(next)
        setAccumulator(null)
        setOperator(null)
        setEntering(false)
        setHint('')
    }

    const backspace = () => {
        setHint('')
        setValue((prev) => {
            if (base === 'DEC') {
                const s = toSigned(prev, bits).toString(10)
                const next = s.length <= 1 || (s.length === 2 && s.startsWith('-')) ? '0' : s.slice(0, -1)
                return BigInt(next) & mask
            }
            const s = (prev & mask).toString(radix)
            return (s.length <= 1 ? 0n : BigInt(parseInt(s.slice(0, -1), radix))) & mask
        })
        setEntering(false)
    }

    const toggleBit = (index: number) => {
        setHint('')
        setValue((prev) => (prev ^ (1n << BigInt(index))) & mask)
        setEntering(false)
    }

    const bitRows: number[][] = []
    for (let row = Math.ceil(bits / 16) - 1; row >= 0; row -= 1) {
        const group: number[] = []
        for (let i = row * 16; i < Math.min((row + 1) * 16, bits); i += 1) group.push(i)
        bitRows.push(group)
    }

    const digitKeys = DIGIT_CHARS.split('')
    const bitOps: BitOp[] = ['AND', 'OR', 'XOR', 'NOT', 'NAND', 'NOR', 'XNOR', 'Lsh', 'Rsh', 'RoL', 'RoR', 'mod']

    return (
        <div className="ac-prog">
            <div className="ac-prog-toolbar">
                <div className="ac-prog-seg">
                    {(['HEX', 'DEC', 'OCT', 'BIN'] as Base[]).map((b) => (
                        <button type="button" key={b} className={base === b ? 'is-active' : ''} onClick={() => { setBase(b); setEntering(false) }}>{b}</button>
                    ))}
                </div>
                <div className="ac-prog-seg">
                    {([64, 32, 16, 8] as WordBits[]).map((w) => (
                        <button type="button" key={w} className={bits === w ? 'is-active' : ''} onClick={() => { setBits(w); setValue((v) => v & maskOf(w)); setAccumulator(null); setOperator(null) }}>
                            {w === 64 ? 'QWORD' : w === 32 ? 'DWORD' : w === 16 ? 'WORD' : 'BYTE'}
                        </button>
                    ))}
                </div>
            </div>

            <div className="ac-prog-display">
                <div className="ac-prog-expr">
                    {accumulator !== null && operator ? `${formatBase(accumulator, base, bits)} ${operator}` : ''}
                </div>
                <div className="ac-prog-value" title={formatBase(value, base, bits)}>{formatBase(value, base, bits)}</div>
                {hint && <div className="ac-display-hint">{hint}</div>}
            </div>

            <div className="ac-prog-bases">
                {(['HEX', 'DEC', 'OCT', 'BIN'] as Base[]).map((b) => (
                    <button type="button" key={b} className={base === b ? 'is-active' : ''} onClick={() => setBase(b)}>
                        <span>{b}</span>
                        <strong>{formatBase(value, b, bits)}</strong>
                    </button>
                ))}
            </div>

            <div className="ac-prog-bits">
                {bitRows.map((row, rIdx) => (
                    <div className="ac-prog-bit-row" key={rIdx}>
                        {row.map((bit) => (
                            <button
                                type="button"
                                key={bit}
                                className={`ac-prog-bit${(value >> BigInt(bit)) & 1n ? ' is-on' : ''}`}
                                title={`位 ${bit}（点击翻转）`}
                                onClick={() => toggleBit(bit)}
                            >
                                {(value >> BigInt(bit)) & 1n ? '1' : '0'}
                            </button>
                        ))}
                    </div>
                ))}
            </div>

            <div className="ac-prog-ops">
                {bitOps.map((op) => (
                    <button type="button" key={op} className={operator === op && !entering ? 'is-active' : ''} onClick={() => (op === 'NOT' ? (setValue((v) => ~v & mask), setEntering(false)) : applyBinary(op))}>
                        {op}
                    </button>
                ))}
            </div>

            <div className="ac-prog-keypad">
                {digitKeys.map((char, idx) => (
                    <button
                        type="button"
                        key={char}
                        disabled={idx > maxDigit}
                        onClick={() => inputDigit(char)}
                    >
                        {char}
                    </button>
                ))}
                <button type="button" onClick={() => { setValue((v) => ((-toSigned(v, bits)) & mask)); setEntering(false) }}>±</button>
                <button type="button" onClick={backspace}>⌫</button>
                <button type="button" onClick={reset}>C</button>
                <button type="button" className="ac-prog-op" onClick={() => applyBinary('÷')}>÷</button>
                <button type="button" className="ac-prog-op" onClick={() => applyBinary('×')}>×</button>
                <button type="button" className="ac-prog-op" onClick={() => applyBinary('−')}>−</button>
                <button type="button" className="ac-prog-op" onClick={() => applyBinary('+')}>+</button>
                <button type="button" className="ac-prog-eq" onClick={evaluate}>=</button>
            </div>
        </div>
    )
}
