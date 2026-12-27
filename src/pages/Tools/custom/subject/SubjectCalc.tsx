import { useMemo, useState } from 'react'
import { Breadcrumb, Button, Empty, InputNumber } from 'antd'
import {
  ArrowLeftOutlined,
  CalculatorOutlined,
  SearchOutlined,
} from '@ant-design/icons'
import {
  subjectCategories,
  type SubjectCategory,
  type SubjectSubCategory,
  type SubjectTool,
} from './subjectDefs'
import './SubjectCalc.css'

function formatNum(n: unknown): string {
  if (typeof n === 'string') return n
  if (typeof n !== 'number' || !Number.isFinite(n)) return '—'
  if (Math.abs(n) >= 1e12 || (Math.abs(n) < 1e-9 && n !== 0)) return n.toExponential(6)
  return String(Number(n.toPrecision(10)))
}

function ToolView({ tool, onBack }: { tool: SubjectTool; onBack: () => void }) {
  const [values, setValues] = useState<Record<string, number>>(() => {
    const init: Record<string, number> = {}
    tool.inputs.forEach((inp) => {
      init[inp.key] = inp.def ?? 0
    })
    return init
  })

  const result = useMemo(() => tool.compute(values), [tool, values])

  return (
    <div className="sc-toolview">
      <Button type="text" icon={<ArrowLeftOutlined />} onClick={onBack} className="sc-back">
        返回工具列表
      </Button>

      <div className="sc-tool-card">
        <div className="sc-tool-head">
          <span className="sc-tool-icon"><CalculatorOutlined /></span>
          <div>
            <h3 className="sc-tool-name">{tool.name}</h3>
            <p className="sc-tool-desc">{tool.desc}</p>
          </div>
        </div>

        <div className="sc-tool-inputs">
          {tool.inputs.map((inp) => (
            <label key={inp.key} className="sc-field">
              <span className="sc-field-label">
                {inp.label}
                {inp.unit && <em className="sc-field-unit">{inp.unit}</em>}
              </span>
              <InputNumber
                value={values[inp.key]}
                step={inp.step ?? 1}
                onChange={(val) => setValues((v) => ({ ...v, [inp.key]: Number(val ?? 0) }))}
              />
            </label>
          ))}
        </div>

        <div className="sc-tool-outputs">
          {tool.outputs.map((out) => (
            <div key={out.key} className="sc-output">
              <span className="sc-output-label">{out.label}</span>
              <strong className="sc-output-value">{formatNum(result[out.key])}</strong>
              {out.unit && <span className="sc-output-unit">{out.unit}</span>}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function SubListView({
  category,
  sub,
  onOpenTool,
  onBack,
}: {
  category: SubjectCategory
  sub: SubjectSubCategory
  onOpenTool: (tool: SubjectTool) => void
  onBack: () => void
}) {
  const [search, setSearch] = useState('')
  const filtered = sub.tools.filter((t) => t.name.includes(search.trim()) || t.desc.includes(search.trim()))

  return (
    <div className="sc-sublist">
      <Button type="text" icon={<ArrowLeftOutlined />} onClick={onBack} className="sc-back">
        返回分类目录
      </Button>
      <div className="sc-sublist-head">
        <h3 className="sc-sublist-title">{sub.name}</h3>
        <span className="sc-badge">{sub.tools.length}</span>
      </div>
      <p className="sc-sublist-cat">所属分类：{category.name}</p>

      <div className="sc-subsearch">
        <SearchOutlined />
        <input
          placeholder="搜索本类工具"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {filtered.length === 0 ? (
        <Empty description="没有匹配的工具" />
      ) : (
        <div className="sc-tool-grid">
          {filtered.map((tool) => (
            <button
              type="button"
              key={tool.id}
              className="sc-tool-cell"
              onClick={() => onOpenTool(tool)}
            >
              <CalculatorOutlined />
              <span>{tool.name}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function CategoryHome({ onOpenSub }: { onOpenSub: (cat: SubjectCategory, sub: SubjectSubCategory) => void }) {
  return (
    <div className="sc-home">
      <div className="sc-hero">
        <h2 className="sc-title">学科计算</h2>
        <p className="sc-sub">
          模拟 osgeo.cn 计算分类目录，按学科整理常用在线计算器：换算、工程、IT、物理化学、数学与生活六大类。
        </p>
      </div>
      <div className="sc-cat-grid">
        {subjectCategories.map((cat) => (
          <section key={cat.name} className="sc-cat-card">
            <div className="sc-cat-head">
              <span className="sc-cat-icon">{cat.icon}</span>
              <span className="sc-cat-name">{cat.name}</span>
              <span className="sc-badge">{cat.sub.reduce((n, s) => n + s.tools.length, 0)}</span>
            </div>
            <div className="sc-cat-sub">
              {cat.sub.map((sub) => (
                <button
                  type="button"
                  key={sub.name}
                  className="sc-sub-cell"
                  onClick={() => onOpenSub(cat, sub)}
                >
                  <span>{sub.name}</span>
                  <span className="sc-sub-count">{sub.tools.length}</span>
                </button>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}

export default function SubjectCalc() {
  const [view, setView] = useState<'home' | 'sub' | 'tool'>('home')
  const [activeCat, setActiveCat] = useState<SubjectCategory | null>(null)
  const [activeSub, setActiveSub] = useState<SubjectSubCategory | null>(null)
  const [activeTool, setActiveTool] = useState<SubjectTool | null>(null)

  const openSub = (cat: SubjectCategory, sub: SubjectSubCategory) => {
    setActiveCat(cat)
    setActiveSub(sub)
    setView('sub')
  }

  const openTool = (tool: SubjectTool) => {
    setActiveTool(tool)
    setView('tool')
  }

  const crumbs = useMemo(() => {
    const items: { title: string }[] = [{ title: '学科计算' }]
    if (view !== 'home' && activeCat) items.push({ title: activeCat.name })
    if (view === 'tool' && activeSub) items.push({ title: activeSub.name })
    if (view === 'tool' && activeTool) items.push({ title: activeTool.name })
    return items
  }, [view, activeCat, activeSub, activeTool])

  return (
    <div className="sc-page">
      <Breadcrumb items={crumbs} className="sc-crumbs" />
      {view === 'home' && <CategoryHome onOpenSub={openSub} />}
      {view === 'sub' && activeCat && activeSub && (
        <SubListView
          category={activeCat}
          sub={activeSub}
          onOpenTool={openTool}
          onBack={() => setView('home')}
        />
      )}
      {view === 'tool' && activeTool && activeSub && (
        <ToolView
          tool={activeTool}
          onBack={() => setView('sub')}
        />
      )}
    </div>
  )
}
