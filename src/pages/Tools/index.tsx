import { Button, Result } from 'antd'
import { useNavigate, useParams } from 'react-router-dom'
import ToolWorkbench from '@/components/ToolWorkbench'
import { getToolByPath } from '@/tools/registry'
import RadixTool from './custom/RadixTool'
import LoanTool from './custom/LoanTool'
import TimestampTool from './custom/TimestampTool'
import RegexTool from './custom/RegexTool'
import UserAgentTool from './custom/UserAgentTool'
import HashTool from './custom/HashTool'
import TextDiffTool from './custom/TextDiffTool'
import HttpRequestTool from './custom/HttpRequestTool'
import CalculatorTool from './custom/calculator/CalculatorTool'
import FormulaLibrary from './custom/formula/FormulaLibrary'
import SubjectCalc from './custom/subject/SubjectCalc'

export default function Tools() {
  const { toolId } = useParams()
  const navigate = useNavigate()
  const tool = getToolByPath(`/tools/${toolId ?? ''}`)

  if (!tool) {
    return (
      <Result
        status="404"
        title="工具不存在"
        subTitle="这个工具可能已被合并到同类工具中。"
        extra={
          <Button type="primary" onClick={() => navigate('/dashboard')}>
            返回仪表盘
          </Button>
        }
      />
    )
  }

  // key 保证在不同工具间切换时，自定义组件重新初始化，避免草稿状态串用
  switch (tool.custom) {
    case 'radix':
      return <RadixTool key={tool.id} tool={tool} />
    case 'loan':
      return <LoanTool key={tool.id} tool={tool} />
    case 'timestamp':
      return <TimestampTool key={tool.id} tool={tool} />
    case 'regex':
      return <RegexTool key={tool.id} tool={tool} />
    case 'useragent':
      return <UserAgentTool key={tool.id} tool={tool} />
    case 'hash':
      return <HashTool key={tool.id} tool={tool} />
    case 'text-diff':
      return <TextDiffTool key={tool.id} tool={tool} />
    case 'http-request':
      return <HttpRequestTool key={tool.id} tool={tool} />
    case 'http-get':
      return <HttpRequestTool key={tool.id} tool={tool} variant="get" />
    case 'http-post':
      return <HttpRequestTool key={tool.id} tool={tool} variant="post" />
    case 'calculator':
      return <CalculatorTool key={tool.id} tool={tool} />
    case 'formula-library':
      return <FormulaLibrary key={tool.id} />
    case 'subject-calc':
      return <SubjectCalc key={tool.id} />
    default:
      return <ToolWorkbench key={tool.id} tool={tool} />
  }
}
