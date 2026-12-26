import { useMemo, useState } from 'react'
import dayjs from 'dayjs'

type DateCalcMode = 'diff' | 'add'

const today = dayjs().format('YYYY-MM-DD')

function formatCn(date: dayjs.Dayjs): string {
    const week = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'][date.day()]
    return `${date.format('YYYY年M月D日')} ${week}`
}

/** Windows 10 日期计算：日期之间的差异 / 加上或减去的天数 */
export default function DateCalcPanel() {
    const [mode, setMode] = useState<DateCalcMode>('diff')
    const [from, setFrom] = useState(today)
    const [to, setTo] = useState(dayjs().add(100, 'day').format('YYYY-MM-DD'))
    const [start, setStart] = useState(today)
    const [direction, setDirection] = useState<'add' | 'subtract'>('add')
    const [years, setYears] = useState(0)
    const [months, setMonths] = useState(0)
    const [weeks, setWeeks] = useState(0)
    const [days, setDays] = useState(0)

    const diffResult = useMemo(() => {
        const a = dayjs(from)
        const b = dayjs(to)
        if (!a.isValid() || !b.isValid()) return null
        const negative = b.isBefore(a, 'day')
        const early = negative ? b : a
        const late = negative ? a : b
        const totalDays = late.diff(early, 'day')
        let cursor = early.clone()
        let y = 0
        let m = 0
        while (!cursor.add(1, 'year').isAfter(late, 'day')) { cursor = cursor.add(1, 'year'); y += 1 }
        while (!cursor.add(1, 'month').isAfter(late, 'day')) { cursor = cursor.add(1, 'month'); m += 1 }
        const remDays = late.diff(cursor, 'day')
        return { negative, totalDays, years: y, months: m, weeks: Math.floor(remDays / 7), remDays: remDays % 7 }
    }, [from, to])

    const addResult = useMemo(() => {
        const base = dayjs(start)
        if (!base.isValid()) return null
        const sign = direction === 'add' ? 1 : -1
        return base
            .add(sign * (Number(years) || 0), 'year')
            .add(sign * (Number(months) || 0), 'month')
            .add(sign * (Number(weeks) * 7 + (Number(days) || 0)), 'day')
    }, [start, direction, years, months, weeks, days])

    return (
        <div className="ac-date">
            <div className="ac-date-tabs">
                <button type="button" className={mode === 'diff' ? 'is-active' : ''} onClick={() => setMode('diff')}>日期之间的差异</button>
                <button type="button" className={mode === 'add' ? 'is-active' : ''} onClick={() => setMode('add')}>加上或减去的天数</button>
            </div>

            {mode === 'diff' ? (
                <div className="ac-date-body">
                    <div className="ac-date-fields">
                        <label>从<input type="date" value={from} onChange={(e) => setFrom(e.target.value)} /></label>
                        <label>至<input type="date" value={to} onChange={(e) => setTo(e.target.value)} /></label>
                    </div>
                    <div className="ac-date-result">
                        {diffResult ? (
                            <>
                                <div className="ac-date-result-big">{diffResult.negative ? '−' : ''}{diffResult.totalDays} 天</div>
                                <div className="ac-date-result-sub">
                                    {diffResult.years} 年 {diffResult.months} 月 · {diffResult.weeks} 周 {diffResult.remDays} 天
                                </div>
                                <div className="ac-date-result-note">
                                    {formatCn(dayjs(from))} → {formatCn(dayjs(to))}
                                </div>
                            </>
                        ) : <div className="ac-date-result-sub">请选择有效日期</div>}
                    </div>
                </div>
            ) : (
                <div className="ac-date-body">
                    <div className="ac-date-fields">
                        <label>起始日期<input type="date" value={start} onChange={(e) => setStart(e.target.value)} /></label>
                        <div className="ac-date-dir">
                            <button type="button" className={direction === 'add' ? 'is-active' : ''} onClick={() => setDirection('add')}>添加</button>
                            <button type="button" className={direction === 'subtract' ? 'is-active' : ''} onClick={() => setDirection('subtract')}>减去</button>
                        </div>
                    </div>
                    <div className="ac-date-numbers">
                        <label>年<input type="number" min={0} value={years} onChange={(e) => setYears(Number(e.target.value))} /></label>
                        <label>月<input type="number" min={0} value={months} onChange={(e) => setMonths(Number(e.target.value))} /></label>
                        <label>周<input type="number" min={0} value={weeks} onChange={(e) => setWeeks(Number(e.target.value))} /></label>
                        <label>天<input type="number" min={0} value={days} onChange={(e) => setDays(Number(e.target.value))} /></label>
                    </div>
                    <div className="ac-date-result">
                        {addResult ? (
                            <>
                                <div className="ac-date-result-big">{formatCn(addResult)}</div>
                                <div className="ac-date-result-note">{direction === 'add' ? '添加' : '减去'} {years} 年 {months} 月 {weeks} 周 {days} 天后的日期</div>
                            </>
                        ) : <div className="ac-date-result-sub">请选择有效日期</div>}
                    </div>
                </div>
            )}
        </div>
    )
}
