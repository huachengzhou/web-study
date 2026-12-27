import { useMemo, useState } from 'react'
import { Button, Empty, Input, InputNumber, Tag, Tooltip } from 'antd'
import {
  CopyOutlined,
  PrinterOutlined,
  SearchOutlined,
  StarFilled,
  StarOutlined,
} from '@ant-design/icons'
import katex from 'katex'
import 'katex/dist/katex.min.css'
import {
  allFormulas,
  categoryCounts,
  formulaCategories,
  formulaTotal,
  type FormulaItem,
} from './formulas'
import './FormulaLibrary.css'

const FAV_KEY = 'web-study-formula-favs'

function loadFavorites(): string[] {
  try {
    return JSON.parse(localStorage.getItem(FAV_KEY) ?? '[]')
  } catch {
    return []
  }
}

function renderLatex(latex: string): string {
  try {
    return katex.renderToString(latex, { throwOnError: false, displayMode: true })
  } catch {
    return latex
  }
}

function formatNum(n: number): string {
  if (!Number.isFinite(n)) return '—'
  if (Math.abs(n) >= 1e12 || (Math.abs(n) < 1e-9 && n !== 0)) return n.toExponential(6)
  return String(Number(n.toPrecision(12)))
}

function FormulaCard({
  item,
  category,
  favorited,
  onToggleFav,
}: {
  item: FormulaItem
  category: string
  favorited: boolean
  onToggleFav: () => void
}) {
  const [copied, setCopied] = useState(false)
  const [values, setValues] = useState<Record<string, number>>(() => {
    const init: Record<string, number> = {}
    item.inputs?.forEach((inp) => {
      init[inp.key] = inp.def ?? 0
    })
    return init
  })

  const outputs = useMemo(() => {
    if (!item.compute) return null
    return item.compute(values)
  }, [item, values])

  const copyLatex = async () => {
    try {
      await navigator.clipboard.writeText(item.latex)
      setCopied(true)
      setTimeout(() => setCopied(false), 1200)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="fl-card">
      <div className="fl-card-head">
        <div className="fl-card-title">
          <span className="fl-card-name">{item.name}</span>
          <span className="fl-card-cat">{category}</span>
        </div>
        <div className="fl-card-actions">
          <Tooltip title={favorited ? '取消收藏' : '收藏'}>
            <Button
              type="text"
              size="small"
              className="fl-icon-btn"
              icon={favorited ? <StarFilled style={{ color: '#faad14' }} /> : <StarOutlined />}
              onClick={onToggleFav}
            />
          </Tooltip>
          <Tooltip title="复制 LaTeX">
            <Button
              type="text"
              size="small"
              className="fl-icon-btn"
              icon={<CopyOutlined />}
              onClick={copyLatex}
            />
          </Tooltip>
        </div>
      </div>

      <div className="fl-formula" dangerouslySetInnerHTML={{ __html: renderLatex(item.latex) }} />

      <p className="fl-desc">{item.desc}</p>

      {item.inputs && item.compute && (
        <div className="fl-calc">
          <div className="fl-calc-label">代入计算</div>
          <div className="fl-calc-inputs">
            {item.inputs.map((inp) => (
              <label key={inp.key} className="fl-input-field">
                <span className="fl-input-label">{inp.label}</span>
                <InputNumber
                  size="small"
                  value={values[inp.key]}
                  step={inp.step ?? 1}
                  onChange={(val) => setValues((v) => ({ ...v, [inp.key]: Number(val ?? 0) }))}
                />
              </label>
            ))}
          </div>
          {outputs && (
            <div className="fl-calc-outputs">
              {item.outputs?.map((out) => (
                <div key={out.key} className="fl-output">
                  <span className="fl-output-label">{out.label}</span>
                  <strong>{formatNum(outputs[out.key])}</strong>
                  {out.unit && <span className="fl-output-unit">{out.unit}</span>}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="fl-card-tags">
        {item.tags.slice(0, 3).map((tag) => (
          <Tag key={tag} className="fl-tag">
            {tag}
          </Tag>
        ))}
        {copied && <span className="fl-copied">已复制 LaTeX</span>}
      </div>
    </div>
  )
}

export default function FormulaLibrary() {
  const [search, setSearch] = useState('')
  const [activeCat, setActiveCat] = useState('全部')
  const [favOnly, setFavOnly] = useState(false)
  const [favorites, setFavorites] = useState<string[]>(loadFavorites)

  const toggleFav = (id: string) => {
    setFavorites((list) => {
      const next = list.includes(id) ? list.filter((i) => i !== id) : [...list, id]
      try {
        localStorage.setItem(FAV_KEY, JSON.stringify(next))
      } catch {
        /* 忽略隐私模式写入失败 */
      }
      return next
    })
  }

  const filtered = useMemo(() => {
    const kw = search.trim().toLowerCase()
    return allFormulas.filter((item) => {
      if (activeCat !== '全部' && item.category !== activeCat) return false
      if (favOnly && !favorites.includes(item.id)) return false
      if (kw) {
        const hay =
          `${item.name} ${item.desc} ${item.tags.join(' ')} ${item.category}`.toLowerCase()
        if (!hay.includes(kw)) return false
      }
      return true
    })
  }, [search, activeCat, favOnly, favorites])

  const groups = useMemo(() => {
    return formulaCategories
      .map((cat) => ({
        name: cat.name,
        items: filtered.filter((item) => item.category === cat.name),
      }))
      .filter((g) => g.items.length > 0)
  }, [filtered])

  const cats = ['全部', ...categoryCounts.map((c) => c.name)]

  return (
    <div className="fl-page">
      <div className="fl-hero">
        <div>
          <h2 className="fl-title">公式大全</h2>
          <p className="fl-sub">
            一份按数学分支整理的常用公式手册，共 {formulaTotal} 条，支持实时搜索、分类筛选、收藏、复制
            LaTeX，带变量的公式还能代入数值即时计算。
          </p>
        </div>
        <Button icon={<PrinterOutlined />} onClick={() => window.print()}>
          打印速查表
        </Button>
      </div>

      <div className="fl-toolbar">
        <Input
          className="fl-search"
          prefix={<SearchOutlined />}
          placeholder="搜索公式名称、描述或标签，如 勾股、导数、二项分布"
          allowClear
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="fl-cats">
          {cats.map((cat) => {
            const count =
              cat === '全部'
                ? formulaTotal
                : categoryCounts.find((c) => c.name === cat)?.count
            return (
              <button
                type="button"
                key={cat}
                className={`fl-cat${activeCat === cat ? ' is-active' : ''}`}
                onClick={() => setActiveCat(cat)}
              >
                {cat}
                <span className="fl-cat-count">{count}</span>
              </button>
            )
          })}
          <button
            type="button"
            className={`fl-cat${favOnly ? ' is-active' : ''}`}
            onClick={() => setFavOnly((v) => !v)}
          >
            <StarFilled style={{ color: favOnly ? '#fff' : '#faad14' }} /> 只看收藏
            <span className="fl-cat-count">{favorites.length}</span>
          </button>
        </div>
      </div>

      <div className="fl-result-info">
        共 <b>{filtered.length}</b> 条公式
      </div>

      {groups.length === 0 ? (
        <Empty description="没有匹配的公式" />
      ) : (
        groups.map((g) => (
          <section key={g.name} className="fl-cat-section">
            <h3 className="fl-cat-heading">
              {g.name}
              <span className="fl-cat-heading-count">{g.items.length} 条</span>
            </h3>
            <div className="fl-grid">
              {g.items.map((item) => (
                <FormulaCard
                  key={item.id}
                  item={item}
                  category={item.category}
                  favorited={favorites.includes(item.id)}
                  onToggleFav={() => toggleFav(item.id)}
                />
              ))}
            </div>
          </section>
        ))
      )}

      <div className="fl-footer">
        提示：公式中的 <code>±</code> 表示两解，<code>Δ</code> 为判别式；含变量的公式可直接在卡片的
        「代入计算」区修改数值即时得到结果。
      </div>
    </div>
  )
}
