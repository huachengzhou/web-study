import {useEffect, useState} from 'react'
import {
    Button,
    Card,
    DatePicker,
    Input,
    InputNumber,
    Radio,
    Select,
    Statistic,
    Tabs,
    Typography,
} from 'antd'
import {CopyOutlined, PauseCircleOutlined} from '@ant-design/icons'
import dayjs from 'dayjs'
import type {ToolConfig} from '@/tools/registry'
import {copyText} from '@/utils/jsonTools'

const ZONES = [
    {label: '本地时区', value: 'local'},
    {label: 'Asia/Shanghai', value: 'Asia/Shanghai'},
    {label: 'UTC', value: 'UTC'},
    {label: 'America/New_York', value: 'America/New_York'},
]

function formatDate(date: Date, zone: string) {
    if (zone === 'local') return date.toLocaleString('zh-CN', {hour12: false})
    return new Intl.DateTimeFormat('zh-CN', {
        timeZone: zone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
    }).format(date)
}

export default function TimestampTool({tool}: { tool: ToolConfig }) {
    const [now, setNow] = useState(Date.now())
    const [paused, setPaused] = useState(false)
    const [unit, setUnit] = useState<'s' | 'ms'>('s')
    const [zone, setZone] = useState('Asia/Shanghai')
    const [timestamp, setTimestamp] = useState(String(Math.floor(Date.now() / 1000)))
    const [dateValue, setDateValue] = useState(dayjs())
    const [result, setResult] = useState('')
    const [dateResult, setDateResult] = useState('')
    const [batch, setBatch] = useState('')

    useEffect(() => {
        if (paused) return
        const timer = window.setInterval(() => setNow(Date.now()), 1000)
        return () => window.clearInterval(timer)
    }, [paused])

    const current = unit === 's' ? Math.floor(now / 1000) : now

    const toDate = () => {
        const value = Number(timestamp)
        if (!Number.isFinite(value)) {
            setResult('请输入有效时间戳')
            return
        }
        const ms = unit === 's' ? value * 1000 : value
        setResult(formatDate(new Date(ms), zone))
    }

    const toTimestamp = () => {
        if (!dateValue) return
        const ms = dateValue.valueOf()
        setDateResult(String(unit === 's' ? Math.floor(ms / 1000) : ms))
    }

    const batchConvert = () => {
        const lines = batch.split('\n').map((line) => line.trim()).filter(Boolean)
        setBatch(
            lines
                .map((line) => {
                    const value = Number(line)
                    if (!Number.isFinite(value)) return `${line} => 无效时间戳`
                    const ms = unit === 's' ? value * 1000 : value
                    return `${line} => ${formatDate(new Date(ms), zone)}`
                })
                .join('\n'),
        )
    }

    return (
        <div>
            <div className="page-header">
                <div>
                    <Typography.Title level={3} className="page-title">
                        {tool.title}
                    </Typography.Title>
                    <Typography.Text className="page-desc">{tool.description}</Typography.Text>
                </div>
            </div>

            <Card size="small" style={{marginBottom: 16}}>
                <div style={{display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap'}}>
                    <Statistic title="当前时间戳" value={current}/>
                    <Radio.Group value={unit} onChange={(event) => setUnit(event.target.value)}>
                        <Radio.Button value="s">秒</Radio.Button>
                        <Radio.Button value="ms">毫秒</Radio.Button>
                    </Radio.Group>
                    <Button icon={<CopyOutlined/>} onClick={() => void copyText(String(current))}>
                        复制
                    </Button>
                    <Button
                        icon={<PauseCircleOutlined/>}
                        onClick={() => setPaused((value) => !value)}>
                        {paused ? '继续' : '暂停'}
                    </Button>
                </div>
            </Card>

            <Tabs
                items={[
                    {
                        key: 'calc',
                        label: '时间计算',
                        children: <TimeCalc/>
                    },
                    {
                        key: 'single',
                        label: '单个转换',
                        children: (
                            <Card size="small">
                                <Typography.Title level={5}>时间戳转日期时间</Typography.Title>
                                <div className="tool-field">
                                    <label>时间戳</label>
                                    <Input
                                        value={timestamp}
                                        onChange={(event) => setTimestamp(event.target.value)}
                                        style={{maxWidth: 280}}
                                    />
                                    <Select value={zone} onChange={setZone} options={ZONES} style={{width: 180}}/>
                                    <Button
                                        onClick={() => setTimestamp(String(unit === 's' ? Math.floor(Date.now() / 1000) : Date.now()))}
                                    >
                                        填入当前
                                    </Button>
                                    <Button type="primary" onClick={toDate}>
                                        转换
                                    </Button>
                                </div>
                                <div className="tool-result-box">{result || '转换结果将显示在这里'}</div>

                                <Typography.Title level={5} style={{marginTop: 20}}>
                                    日期时间转时间戳
                                </Typography.Title>
                                <div className="tool-field">
                                    <label>日期时间</label>
                                    <DatePicker
                                        showTime
                                        value={dateValue}
                                        onChange={(value) => setDateValue(value)}
                                    />
                                    <Button type="primary" onClick={toTimestamp}>
                                        转换
                                    </Button>
                                </div>
                                <div className="tool-result-box">{dateResult || '转换结果将显示在这里'}</div>
                            </Card>
                        ),
                    },
                    {
                        key: 'batch',
                        label: '批量转换',
                        children: (
                            <Card size="small">
                                <div className="tool-field">
                                    <label>每行一个</label>
                                    <Input.TextArea
                                        value={batch}
                                        onChange={(event) => setBatch(event.target.value)}
                                        rows={8}
                                        placeholder={'1797080532\n1797080540'}
                                    />
                                </div>
                                <SpaceButtons
                                    onConvert={batchConvert}
                                    onClear={() => setBatch('')}
                                    onFill={() =>
                                        setBatch(
                                            Array.from({length: 5}, (_, index) =>
                                                String(Math.floor(Date.now() / 1000) - index * 60),
                                            ).join('\n'),
                                        )
                                    }
                                />
                            </Card>
                        ),
                    }
                ]}
            />
        </div>
    )
}

function SpaceButtons({
                          onConvert,
                          onClear,
                          onFill,
                      }: {
    onConvert: () => void
    onClear: () => void
    onFill: () => void
}) {
    return (
        <div style={{display: 'flex', gap: 8, marginTop: 10}}>
            <Button type="primary" onClick={onConvert}>
                转换
            </Button>
            <Button onClick={onFill}>填入示例</Button>
            <Button onClick={onClear}>清空</Button>
        </div>
    )
}

function TimeCalc() {
    const [start, setStart] = useState(dayjs())
    const [end, setEnd] = useState(dayjs().add(7, 'day'))
    const [days, setDays] = useState(7)
    const diffDays = end.diff(start, 'day')
    const workDays = (() => {
        let count = 0
        let cursor = start.startOf('day')
        const target = end.startOf('day')
        while (cursor.isBefore(target) || cursor.isSame(target)) {
            if (cursor.day() !== 0 && cursor.day() !== 6) count += 1
            cursor = cursor.add(1, 'day')
        }
        return count
    })()
    const afterWorkdays = (() => {
        let cursor = start.startOf('day')
        let remaining = days
        while (remaining > 0) {
            cursor = cursor.add(1, 'day')
            if (cursor.day() !== 0 && cursor.day() !== 6) remaining -= 1
        }
        return cursor
    })()

    return (
        <Card size="small">
            <Typography.Title level={5}>日期间隔</Typography.Title>
            <div className="tool-field">
                <label>开始日期</label>
                <DatePicker value={start} onChange={(value) => setStart(value)}/>
                <label>结束日期</label>
                <DatePicker value={end} onChange={(value) => setEnd(value)}/>
            </div>
            <div className="tool-result-grid">
                <Card size="small">
                    <Statistic title="相隔天数" value={diffDays} suffix="天"/>
                </Card>
                <Card size="small">
                    <Statistic title="工作日数" value={workDays} suffix="天"/>
                </Card>
            </div>

            <Typography.Title level={5} style={{marginTop: 20}}>
                工作日推算
            </Typography.Title>
            <div className="tool-field">
                <label>起始日期</label>
                <DatePicker value={start} onChange={(value) => setStart(value)}/>
                <label>工作日数</label>
                <InputNumber min={1} max={1000} value={days} onChange={(value) => setDays(value ?? 1)}/>
            </div>
            <div className="tool-result-box">{afterWorkdays.format('YYYY-MM-DD')}</div>
        </Card>
    )
}
