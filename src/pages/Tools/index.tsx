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

  switch (tool.custom) {
    case 'radix':
      return <RadixTool tool={tool} />
    case 'loan':
      return <LoanTool tool={tool} />
    case 'timestamp':
      return <TimestampTool tool={tool} />
    case 'regex':
      return <RegexTool tool={tool} />
    case 'useragent':
      return <UserAgentTool tool={tool} />
    case 'hash':
      return <HashTool tool={tool} />
    case 'text-diff':
      return <TextDiffTool tool={tool} />
    default:
      return <ToolWorkbench key={tool.id} tool={tool} />
  }
}
