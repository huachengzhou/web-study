import { useEffect, useRef, useState } from 'react'
import {
  DeleteOutlined,
  FullscreenExitOutlined,
  FullscreenOutlined,
  HistoryOutlined,
  MenuOutlined,
  ScheduleOutlined,
} from '@ant-design/icons'
import StandardScientificPanel, { type AcMemoryAction } from './advanced/StandardScientificPanel'
import ProgrammerPanel from './advanced/ProgrammerPanel'
import DateCalcPanel from './advanced/DateCalcPanel'
import GraphingPanel from './advanced/GraphingPanel'
import ConverterPanel from './advanced/ConverterPanel'
import { acFormatResult } from './advanced/acEvaluator'
import { CONVERTER_CATEGORIES } from './advanced/units'
import './AdvancedCalculator.css'

interface AdvancedHistoryItem {
    id: number
    expr: string
    result: string
    time: string
}

const CALC_MODES = [
    { key: 'standard', label: '标准' },
    { key: 'scientific', label: '科学' },
    { key: 'graphing', label: '绘图' },
    { key: 'programmer', label: '程序员' },
    { key: 'date', label: '日期计算' },
] as const

function getModeLabel(mode: string): string {
    const calc = CALC_MODES.find((m) => m.key === mode)
    if (calc) return calc.label
    const conv = CONVERTER_CATEGORIES.find((c) => c.name === mode)
    return conv ? conv.name : '计算器'
}

/** 高级计算器：Windows 10 计算器完整模拟（标准/科学/绘图/程序员/日期计算 + 13 类单位转换） */
export default function AdvancedCalculator() {
    const [mode, setMode] = useState<string>('scientific')
    const [memory, setMemory] = useState(0)
    const [history, setHistory] = useState<AdvancedHistoryItem[]>([])
    const [rightPanel, setRightPanel] = useState<'history' | 'memory' | null>(
        () => (typeof window !== 'undefined' && window.innerWidth >= 1280 ? 'history' : null),
    )
    const [sideOpen, setSideOpen] = useState(true)
    const [hint, setHint] = useState('')
    const [nativeFull, setNativeFull] = useState(false)
    const [pseudoFull, setPseudoFull] = useState(false)
    const windowRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        const onFullChange = () => setNativeFull(document.fullscreenElement === windowRef.current)
        document.addEventListener('fullscreenchange', onFullChange)
        return () => document.removeEventListener('fullscreenchange', onFullChange)
    }, [])

    const toggleFullscreen = async () => {
        const el = windowRef.current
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

    const addHistory = (expression: string, result: string) => {
        const now = new Date()
        const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`
        setHistory((prev) => [{ id: Date.now() + Math.random(), expr: expression, result, time }, ...prev].slice(0, 80))
    }

    const handleMemory = (action: AcMemoryAction, value: number) => {
        setHint('')
        if (action === 'mc') setMemory(0)
        else if (action === 'ms') setMemory(value)
        else if (action === 'mplus') setMemory((prev) => prev + value)
        else if (action === 'mminus') setMemory((prev) => prev - value)
    }

    const openPanel = (panel: 'history' | 'memory') => {
        setRightPanel((prev) => (prev === panel ? null : panel))
    }

    const renderMain = () => {
        if (mode === 'standard' || mode === 'scientific') {
            return (
                <StandardScientificPanel
                    key={mode}
                    mode={mode}
                    memory={memory}
                    onMemory={handleMemory}
                    onCommit={addHistory}
                />
            )
        }
        if (mode === 'programmer') return <ProgrammerPanel onCommit={addHistory} />
        if (mode === 'date') return <DateCalcPanel />
        if (mode === 'graphing') return <GraphingPanel />
        return <ConverterPanel key={mode} categoryName={mode} />
    }

    return (
        <div ref={windowRef} className={`ac-window${pseudoFull ? ' is-pseudo-fullscreen' : ''}`}>
            <div className="ac-titlebar">
                <button type="button" className="ac-icon-btn" title="切换侧边栏" onClick={() => setSideOpen((v) => !v)}>
                    <MenuOutlined />
                </button>
                <span className="ac-title">计算器 · {getModeLabel(mode)}</span>
                <div className="ac-titlebar-actions">
                    <button type="button" className={`ac-tab-link${rightPanel === 'history' ? ' is-active' : ''}`} onClick={() => openPanel('history')}>
                        <HistoryOutlined /> 历史记录
                    </button>
                    <button type="button" className={`ac-tab-link${rightPanel === 'memory' ? ' is-active' : ''}`} onClick={() => openPanel('memory')}>
                        记忆
                    </button>
                    <button
                        type="button"
                        className="ac-fullscreen-btn"
                        title={nativeFull || pseudoFull ? '退出全屏' : '全屏'}
                        aria-label={nativeFull || pseudoFull ? '退出全屏' : '全屏'}
                        onClick={() => void toggleFullscreen()}
                    >
                        {nativeFull || pseudoFull ? <FullscreenExitOutlined /> : <FullscreenOutlined />}
                    </button>
                </div>
            </div>

            <div className="ac-body">
                {sideOpen && (
                    <aside className="ac-sidebar">
                        <div className="ac-sidebar-group">
                            <div className="ac-sidebar-group-title">计算器</div>
                            {CALC_MODES.map((m) => (
                                <button
                                    type="button"
                                    key={m.key}
                                    className={`ac-sidebar-item${mode === m.key ? ' is-active' : ''}`}
                                    onClick={() => { setMode(m.key); setHint('') }}
                                >
                                    {m.label}
                                </button>
                            ))}
                        </div>
                        <div className="ac-sidebar-group">
                            <div className="ac-sidebar-group-title">转换器</div>
                            {CONVERTER_CATEGORIES.map((c) => (
                                <button
                                    type="button"
                                    key={c.name}
                                    className={`ac-sidebar-item${mode === c.name ? ' is-active' : ''}`}
                                    onClick={() => { setMode(c.name); setHint('') }}
                                >
                                    {c.name}
                                </button>
                            ))}
                        </div>
                        <div className="ac-sidebar-footer">设置</div>
                    </aside>
                )}

                <div className={`ac-main${rightPanel ? ' ac-main--with-panel' : ''}`}>
                    <div className="ac-primary">
                        {renderMain()}
                        {hint && <div className="ac-display-hint ac-main-hint">{hint}</div>}
                    </div>

                    {rightPanel && (
                        <div className="ac-panel">
                            <div className="ac-panel-head">
                                <span>{rightPanel === 'history' ? '历史记录' : '记忆'}</span>
                                {rightPanel === 'history' && history.length > 0 && (
                                    <button type="button" className="ac-panel-clear" onClick={() => setHistory([])}>
                                        <DeleteOutlined /> 清空
                                    </button>
                                )}
                            </div>
                            <div className="ac-panel-content">
                                {rightPanel === 'memory' ? (
                                    <div className="ac-memory-detail">
                                        <span>当前记忆值</span>
                                        <strong>{acFormatResult(memory)}</strong>
                                    </div>
                                ) : history.length === 0 ? (
                                    <div className="ac-panel-empty"><ScheduleOutlined /> 尚无历史记录。</div>
                                ) : (
                                    history.map((item) => (
                                        <button
                                            type="button"
                                            className="ac-history-item"
                                            key={item.id}
                                            onClick={() => {
                                                void navigator.clipboard?.writeText(item.result).catch(() => undefined)
                                                setHint(`已复制历史结果：${item.result}`)
                                            }}
                                        >
                                            <span className="ac-history-expr">{item.expr} =</span>
                                            <span className="ac-history-result">{item.result}</span>
                                            <span className="ac-history-time">{item.time}</span>
                                        </button>
                                    ))
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
