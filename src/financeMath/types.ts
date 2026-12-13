/** 计算工具的输入字段 */
export interface CalcField {
  key: string
  label: string
  type: 'number' | 'text' | 'textarea' | 'select'
  defaultValue?: number | string
  options?: { label: string; value: string }[]
  /** 下拉选项依赖某个字段的取值：field key -> 选项表 */
  optionsBy?: string
  /** 字段标签依赖某个字段的取值：field key -> { 依赖值: 标签 } */
  labelBy?: string
  suffix?: string
  min?: number
  max?: number
  step?: number
  placeholder?: string
  span?: number
}

/** 统计卡片 */
export interface CalcStat {
  label: string
  value: string
  tone?: 'primary' | 'success' | 'warning' | 'default'
}

/** 明细表格 */
export interface CalcTable {
  title?: string
  columns: string[]
  rows: (string | number)[][]
}

/** 纯函数统一返回结果 */
export interface CalcResult {
  stats?: CalcStat[]
  table?: CalcTable
  lines?: string[]
  formula?: string
  error?: string
}

/** 工具操作按钮 */
export interface CalcAction {
  label: string
  /** 对应 functions.ts 中的计算函数 */
  fn: string
  primary?: boolean
}

/** 一个计算工具配置 */
export interface CalcTool {
  id: string
  title: string
  group: string
  description: string
  fields: CalcField[]
  actions: CalcAction[]
  /** 依赖选项：字段 key -> { 依赖字段取值: 选项[] } */
  dependentOptions?: Record<string, Record<string, { label: string; value: string }[]>>
  /** 依赖标签：字段 key -> { 依赖字段取值: 标签 } */
  dependentLabels?: Record<string, Record<string, string>>
}

/** 工具分组 */
export interface CalcGroup {
  name: string
  key: string
  description: string
}
