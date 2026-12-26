import { useMemo, useState } from 'react'
import { SwapOutlined } from '@ant-design/icons'
import { CONVERTER_CATEGORIES, type UnitDef } from './units'

interface Props {
    categoryName: string
}

function formatNumber(value: number): string {
    if (!Number.isFinite(value)) return '—'
    if (value === 0) return '0'
    const abs = Math.abs(value)
    if (abs >= 1e15 || abs < 1e-9) return value.toExponential(8).replace(/\.?0+e/, 'e')
    return String(Number(value.toPrecision(12)))
}

function convert(value: number, from: UnitDef, to: UnitDef): number {
    const base = from.toBase ? from.toBase(value) : value * (from.factor ?? 1)
    return to.fromBase ? to.fromBase(base) : base / (to.factor ?? 1)
}

/** Windows 10 单位转换器：双输入即时换算、单位互换 */
export default function ConverterPanel({ categoryName }: Props) {
    const category = useMemo(
        () => CONVERTER_CATEGORIES.find((c) => c.name === categoryName) ?? CONVERTER_CATEGORIES[0],
        [categoryName],
    )
    const [fromName, setFromName] = useState(category.units[0].name)
    const [toName, setToName] = useState(category.units[1]?.name ?? category.units[0].name)
    const [fromValue, setFromValue] = useState('1')
    const [toValue, setToValue] = useState('')

    const fromUnit = category.units.find((u) => u.name === fromName) ?? category.units[0]
    const toUnit = category.units.find((u) => u.name === toName) ?? category.units[1] ?? category.units[0]

    const factorText = formatNumber(convert(1, fromUnit, toUnit))

    const changeFrom = (raw: string) => {
        setFromValue(raw)
        const num = Number(raw)
        setToValue(raw.trim() === '' || !Number.isFinite(num) ? '' : formatNumber(convert(num, fromUnit, toUnit)))
    }

    const changeTo = (raw: string) => {
        setToValue(raw)
        const num = Number(raw)
        setFromValue(raw.trim() === '' || !Number.isFinite(num) ? '' : formatNumber(convert(num, toUnit, fromUnit)))
    }

    const chooseFrom = (name: string) => {
        setFromName(name)
        const num = Number(fromValue)
        if (fromValue.trim() !== '' && Number.isFinite(num)) {
            const nextTo = category.units.find((u) => u.name === name) ?? category.units[0]
            setToValue(formatNumber(convert(num, nextTo, toUnit)))
        }
    }

    const chooseTo = (name: string) => {
        setToName(name)
        const num = Number(fromValue)
        if (fromValue.trim() !== '' && Number.isFinite(num)) {
            const nextTo = category.units.find((u) => u.name === name) ?? category.units[0]
            setToValue(formatNumber(convert(num, fromUnit, nextTo)))
        }
    }

    const swap = () => {
        setFromName(toUnit.name)
        setToName(fromUnit.name)
        setFromValue(toValue || '0')
        setToValue(fromValue || '0')
    }

    return (
        <div className="ac-conv">
            <div className="ac-conv-head">
                <span className="ac-conv-title">{category.name}</span>
                {category.note && <span className="ac-conv-note">{category.note}</span>}
            </div>
            <div className="ac-conv-grid">
                <div className="ac-conv-card">
                    <label>从</label>
                    <select value={fromUnit.name} onChange={(e) => chooseFrom(e.target.value)} aria-label="源单位">
                        {category.units.map((u) => <option key={u.name} value={u.name}>{u.name}{u.symbol ? ` (${u.symbol})` : ''}</option>)}
                    </select>
                    <input type="text" inputMode="decimal" value={fromValue} onChange={(e) => changeFrom(e.target.value)} placeholder="输入数值" aria-label="源数值" />
                </div>
                <button type="button" className="ac-conv-swap" title="互换单位" onClick={swap}><SwapOutlined /></button>
                <div className="ac-conv-card">
                    <label>转换为</label>
                    <select value={toUnit.name} onChange={(e) => chooseTo(e.target.value)} aria-label="目标单位">
                        {category.units.map((u) => <option key={u.name} value={u.name}>{u.name}{u.symbol ? ` (${u.symbol})` : ''}</option>)}
                    </select>
                    <input type="text" inputMode="decimal" value={toValue} onChange={(e) => changeTo(e.target.value)} placeholder="换算结果" aria-label="目标数值" />
                </div>
            </div>
            <div className="ac-conv-rate">
                1 {fromUnit.name} ≈ {factorText} {toUnit.name}
                <span className="ac-conv-units">共支持 {category.units.length} 个单位</span>
            </div>
        </div>
    )
}
