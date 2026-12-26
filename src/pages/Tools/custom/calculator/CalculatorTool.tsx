import { useState } from 'react'
import { Tabs } from 'antd'
import { AppstoreOutlined, CalculatorOutlined, FunctionOutlined } from '@ant-design/icons'
import type { ToolConfig } from '@/tools/registry'
import NormalCalculator from './NormalCalculator'
import AdvancedCalculator from './AdvancedCalculator'
import FunctionCalculator from './FunctionCalculator'
import './CalculatorTool.css'

export default function CalculatorTool({ tool }: { tool: ToolConfig }) {
  const [activeKey, setActiveKey] = useState('normal')

  return (
    <div className="calc-shell">
      <Tabs
        className="calc-tabs"
        activeKey={activeKey}
        onChange={setActiveKey}
        items={[
          {
            key: 'normal',
            label: <span><CalculatorOutlined /> 计算器</span>,
            children: (
              <div className="calc-tab-body calc-tab-body--normal">
                <NormalCalculator onSwitchTab={setActiveKey} />
              </div>
            ),
          },
          {
            key: 'advanced',
            label: <span><AppstoreOutlined /> Windows计算器</span>,
            children: (
              <div className="calc-tab-body calc-tab-body--advanced">
                <AdvancedCalculator />
              </div>
            ),
          },
          {
            key: 'function',
            label: <span><FunctionOutlined /> 函数计算器</span>,
            children: (
              <div className="calc-tab-body calc-tab-body--function">
                <FunctionCalculator />
              </div>
            ),
          },
        ]}
      />
      <div className="calc-shell-tip">
        {tool.description}
      </div>
    </div>
  )
}
