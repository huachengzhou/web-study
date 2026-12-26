import { useMemo, useState } from 'react'
import { acEvaluate, type AcAngleMode } from './acEvaluator'

const PRESETS = [
    { label: 'sin(x)', expr: 'sin(x)' },
    { label: 'cos(x)', expr: 'cos(x)' },
    { label: 'x² − 2', expr: 'x^2 - 2' },
    { label: 'eˣ', expr: 'exp(x)' },
    { label: 'ln(x)', expr: 'ln(x)' },
    { label: 'tan(x)', expr: 'tan(x)' },
    { label: '1/x', expr: '1/x' },
    { label: '|x|', expr: 'abs(x)' },
]

const W = 720
const H = 460
const PAD = 32

function evalAt(expr: string, x: number, angle: AcAngleMode): number {
    const substituted = expr.replace(/(?<![A-Za-z0-9_.])x(?![A-Za-z0-9_])/g, `(${x})`)
    return acEvaluate(substituted, angle)
}

/** 绘图模式：绘制 y = f(x) 函数曲线，支持范围缩放与采样点查看 */
export default function GraphingPanel() {
    const [expr, setExpr] = useState('sin(x)')
    const [angle, setAngle] = useState<AcAngleMode>('RAD')
    const [xMin, setXMin] = useState(-10)
    const [xMax, setXMax] = useState(10)
    const [yMin, setYMin] = useState(-6)
    const [yMax, setYMax] = useState(6)

    const plot = useMemo(() => {
        const sx = (x: number) => PAD + ((x - xMin) / (xMax - xMin)) * (W - 2 * PAD)
        const sy = (y: number) => H - PAD - ((y - yMin) / (yMax - yMin)) * (H - 2 * PAD)
        const segments: string[] = []
        let current: string[] = []
        const samples = 600
        for (let i = 0; i <= samples; i += 1) {
            const x = xMin + ((xMax - xMin) * i) / samples
            const y = evalAt(expr, x, angle)
            if (Number.isFinite(y) && Math.abs(y) < 1e5 && y >= yMin - (yMax - yMin) && y <= yMax + (yMax - yMin)) {
                current.push(`${current.length === 0 ? 'M' : 'L'}${sx(x).toFixed(2)} ${sy(y).toFixed(2)}`)
            } else if (current.length > 0) {
                segments.push(current.join(' '))
                current = []
            }
        }
        if (current.length > 0) segments.push(current.join(' '))
        const xTicks = Array.from({ length: 11 }, (_, i) => xMin + ((xMax - xMin) * i) / 10)
        const yTicks = Array.from({ length: 9 }, (_, i) => yMin + ((yMax - yMin) * i) / 8)
        const samplePoints = [-4, -2, -1, 0, 1, 2, 4].filter((x) => x >= xMin && x <= xMax).map((x) => ({ x, y: evalAt(expr, x, angle) }))
        return { sx, sy, segments, xTicks, yTicks, samplePoints }
    }, [expr, angle, xMin, xMax, yMin, yMax])

    const zoom = (factor: number) => {
        const xc = (xMin + xMax) / 2
        const yc = (yMin + yMax) / 2
        const xr = ((xMax - xMin) * factor) / 2
        const yr = ((yMax - yMin) * factor) / 2
        setXMin(xc - xr); setXMax(xc + xr); setYMin(yc - yr); setYMax(yc + yr)
    }

    const resetView = () => { setXMin(-10); setXMax(10); setYMin(-6); setYMax(6) }

    return (
        <div className="ac-graph">
            <div className="ac-graph-input-row">
                <span className="ac-graph-fx">y = f(x) =</span>
                <input type="text" value={expr} onChange={(e) => setExpr(e.target.value)} placeholder="输入含 x 的表达式，如 sin(x) + x/2" aria-label="函数表达式" />
                <div className="ac-angle-switch">
                    <button type="button" className={angle === 'RAD' ? 'is-active' : ''} onClick={() => setAngle('RAD')}>RAD</button>
                    <button type="button" className={angle === 'DEG' ? 'is-active' : ''} onClick={() => setAngle('DEG')}>DEG</button>
                </div>
            </div>
            <div className="ac-graph-presets">
                {PRESETS.map((p) => (
                    <button type="button" key={p.label} className={expr === p.expr ? 'is-active' : ''} onClick={() => setExpr(p.expr)}>{p.label}</button>
                ))}
                <button type="button" onClick={() => zoom(0.7)}>放大 +</button>
                <button type="button" onClick={() => zoom(1.4)}>缩小 −</button>
                <button type="button" onClick={resetView}>重置视图</button>
            </div>
            <div className="ac-graph-content">
                <div className="ac-graph-canvas">
                    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid meet" role="img" aria-label={`函数 ${expr} 图像`}>
                        <rect x="0" y="0" width={W} height={H} fill="#fafbff" />
                        {plot.xTicks.map((t, i) => (
                            <g key={`x-${i}`}>
                                <line x1={plot.sx(t)} y1={PAD} x2={plot.sx(t)} y2={H - PAD} stroke={Math.abs(t) < 1e-9 ? '#9aa3c7' : '#e8ebf5'} strokeWidth={Math.abs(t) < 1e-9 ? 1.5 : 1} />
                                <text x={plot.sx(t)} y={H - 10} textAnchor="middle" fontSize="10" fill="#8a90b4">{Number(t.toPrecision(4))}</text>
                            </g>
                        ))}
                        {plot.yTicks.map((t, i) => (
                            <g key={`y-${i}`}>
                                <line x1={PAD} y1={plot.sy(t)} x2={W - PAD} y2={plot.sy(t)} stroke={Math.abs(t) < 1e-9 ? '#9aa3c7' : '#e8ebf5'} strokeWidth={Math.abs(t) < 1e-9 ? 1.5 : 1} />
                                <text x={22} y={plot.sy(t) + 3} textAnchor="end" fontSize="10" fill="#8a90b4">{Number(t.toPrecision(4))}</text>
                            </g>
                        ))}
                        {plot.segments.map((d, i) => (
                            <path key={i} d={d} fill="none" stroke="#0078d4" strokeWidth="2.4" strokeLinejoin="round" />
                        ))}
                    </svg>
                </div>
                <div className="ac-graph-samples">
                    <div className="ac-graph-samples-head">采样点（x, f(x)）</div>
                    {plot.samplePoints.map((p) => (
                        <div key={p.x} className="ac-graph-sample-row">
                            <span>x = {p.x}</span>
                            <strong>{Number.isFinite(p.y) ? Number(p.y.toPrecision(8)) : '无定义'}</strong>
                        </div>
                    ))}
                    <div className="ac-graph-range">
                        <label>X 范围<input type="number" value={xMin} onChange={(e) => setXMin(Number(e.target.value))} /> ~ <input type="number" value={xMax} onChange={(e) => setXMax(Number(e.target.value))} /></label>
                        <label>Y 范围<input type="number" value={yMin} onChange={(e) => setYMin(Number(e.target.value))} /> ~ <input type="number" value={yMax} onChange={(e) => setYMax(Number(e.target.value))} /></label>
                    </div>
                </div>
            </div>
        </div>
    )
}
