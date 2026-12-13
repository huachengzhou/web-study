import { useRef, type ReactNode } from 'react'
import { Input, Tag } from 'antd'
import { CheckOutlined } from '@ant-design/icons'
import { copyText, foldText } from '@/utils/jsonTools'
import './index.css'

const { TextArea } = Input

interface JsonEditorProps {
  value: string
  onChange?: (value: string) => void
  readOnly?: boolean
  placeHolder?: string
  fullscreen?: boolean
  folded?: boolean
  label?: ReactNode
  showCopy?: boolean
  minHeight?: number
}

export function JsonEditor({
  value,
  onChange,
  readOnly = false,
  fullscreen = false,
  folded = false,
  label,
  showCopy = false,
  minHeight = 420,
  placeHolder
}: JsonEditorProps) {
  const gutterRef = useRef<HTMLDivElement>(null)
  const displayed = folded ? foldText(value) : value
  const lineCount = displayed.split('\n').length
  const lineNumbers = Array.from({ length: lineCount }, (_, index) => index + 1).join('\n')

  return (
    <div className={`json-editor ${fullscreen ? 'is-fullscreen' : ''}`}>
      {(label || showCopy) && (
        <div className="json-editor-head">
          <span>{label}</span>
          {showCopy && (
            <Tag
              className="json-copy"
              color="success"
              icon={<CheckOutlined />}
              onClick={() => void copyText(value)}
            >
              复制
            </Tag>
          )}
        </div>
      )}
      <div className="json-editor-body">
        <div className="json-gutter" ref={gutterRef}>
          {lineNumbers}
        </div>
        <TextArea
          value={displayed}
          onChange={(event) => onChange?.(event.target.value)}
          onScroll={(event) => {
            if (gutterRef.current) {
              gutterRef.current.scrollTop = event.currentTarget.scrollTop
            }
          }}
          readOnly={readOnly}
          spellCheck={false}
          rows={5}
          maxLength={18}
          placeholder={placeHolder}
          style={{ minHeight }}
        />
      </div>
      <div className="json-editor-foot">
        {value.length} 字符 · {lineCount} 行{folded ? ' · 已折叠' : ''}
      </div>
    </div>
  )
}

export default JsonEditor
