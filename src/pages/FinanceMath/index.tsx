import { Empty } from 'antd'
import { useParams } from 'react-router-dom'
import CalcWorkbench from '@/components/CalcWorkbench'
import { getCalcTool } from '@/financeMath/registry'

export default function FinanceMath() {
  const { toolId } = useParams()
  const tool = getCalcTool(toolId)

  if (!tool) {
    return (
      <div className="page-header">
        <Empty description="工具不存在，请从左侧菜单选择" />
      </div>
    )
  }

  return <CalcWorkbench key={tool.id} tool={tool} />
}
