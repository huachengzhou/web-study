import { createElement, type ReactNode } from 'react'
import {
  ApiOutlined,
  CalculatorOutlined,
  CodeOutlined,
  ExperimentOutlined,
  FileTextOutlined,
  SwapOutlined,
} from '@ant-design/icons'

/** 工具操作按钮：关联函数库中的一个 transformer */
export interface ToolAction {
  label: string
  fn: string
  primary?: boolean
  /** 固定选项，会与页面选项合并后传给函数 */
  with?: Record<string, string>
}

/** 工具页面的可配置选项 */
export interface ToolOption {
  key: string
  label: string
  type: 'select' | 'text' | 'checkbox'
  defaultValue?: string
  options?: { label: string; value: string }[]
  placeholder?: string
}

/** 一个工具页面的完整配置 */
export interface ToolConfig {
  id: string
  title: string
  group: ToolGroup
  description: string
  sample: string
  actions: ToolAction[]
  options?: ToolOption[]
  inputLabel?: string
  outputLabel?: string
  /** 自定义组件标识；存在时页面渲染专属组件而非通用工作台 */
  custom?: 'radix' | 'loan' | 'timestamp' | 'useragent' | 'regex' | 'hash' | 'text-diff' | 'http-request' | 'http-get' | 'http-post' | 'calculator' | 'formula-library' | 'subject-calc'
}

export type ToolGroup = '转换工具' | '代码工具' | '文本工具' | '计算工具' | '解析工具' | '接口调试'

export interface ToolGroupConfig {
  name: ToolGroup
  key: string
  icon: ReactNode
  description: string
}

export const toolGroups: ToolGroupConfig[] = [
  { name: '转换工具', key: 'convert-tools', icon: createElement(SwapOutlined), description: '命名、编码、数字与数据格式互转' },
  { name: '代码工具', key: 'code-tools', icon: createElement(CodeOutlined), description: 'JS / CSS / SQL / XML 美化与压缩' },
  { name: '文本工具', key: 'text-tools', icon: createElement(FileTextOutlined), description: '去重、清理、提取与批量处理' },
  { name: '计算工具', key: 'calc-tools', icon: createElement(CalculatorOutlined), description: '计算器、公式大全、学科计算、贷款、时间、Hash 等' },
  { name: '解析工具', key: 'parse-tools', icon: createElement(ExperimentOutlined), description: '正则与 UserAgent 解析' },
  { name: '接口调试', key: 'api-tools', icon: createElement(ApiOutlined), description: 'HTTP 请求调试与接口测试' },
]

const sampleCamel = `private String out_trade no;
private String auth code;
private double total_amount;`

const sampleHtml = `<div class="spinner">
    <div class="spinner-container container1">
        <div class="circle1"></div>
        <div class="circle2"></div>
    </div>
    <div class="spinner-container container2">
        <div class="circle1"></div>
    </div>
</div>`

const sampleYaml = `name: yaml在线工具
versions:
  - v1.0 转json功能上线
  - v2.0 支持 JSON / YAML / Properties 互转`

export const tools: ToolConfig[] = [
  /* ========== 转换工具 ========== */
  {
    id: 'naming',
    title: '驼峰与下划线互转',
    group: '转换工具',
    description: '驼峰转下划线、下划线转驼峰，适用于 Java / SQL 字段命名。',
    sample: sampleCamel,
    inputLabel: '源代码 / 字段名',
    outputLabel: '转换结果',
    actions: [
      { label: '驼峰转下划线', fn: 'camelToSnake', primary: true },
      { label: '下划线转驼峰', fn: 'snakeToCamel' },
    ],
  },
  {
    id: 'html-js',
    title: 'HTML 与 JS 互转',
    group: '转换工具',
    description: 'HTML 标签拼接为 JS 字符串，或从 JS 拼接语句还原 HTML。',
    sample: sampleHtml,
    actions: [
      { label: 'html 转 js', fn: 'htmlToJs', primary: true },
      { label: 'html 转 JS 数组', fn: 'htmlToJsArray' },
      { label: 'js 转 html', fn: 'jsToHtml' },
    ],
  },
  {
    id: 'unicode',
    title: 'Unicode 与中文互转',
    group: '转换工具',
    description: 'Unicode 转义与中文互转，另含英文数字转义、中文符号转英文符号。',
    sample: '\\u0025\\u0075\\u0066\\u0032\\u0063',
    actions: [
      { label: 'Unicode 转中文', fn: 'unicodeDecode', primary: true },
      { label: '中文转 Unicode', fn: 'unicodeEncode' },
      { label: '中文符号转英文', fn: 'punctToEnglish' },
      { label: '全角转半角', fn: 'fullwidthToHalfwidth' },
      { label: '半角转全角', fn: 'halfwidthToFullwidth' },
    ],
    options: [
      { key: 'escapeAscii', label: '英文数字也转义', type: 'checkbox', defaultValue: 'false' },
    ],
  },
  {
    id: 'case',
    title: '字母大小写转换',
    group: '转换工具',
    description: '转大写、转小写、首字母大写。',
    sample: 'Hello World FROM react static template',
    actions: [
      { label: '转大写', fn: 'upperCase', primary: true },
      { label: '转小写', fn: 'lowerCase' },
      { label: '首字母大写', fn: 'titleCase' },
    ],
  },
  {
    id: 'number-cn',
    title: '数字转中文金额',
    group: '转换工具',
    description: '数字转中文读法或人民币大写，并支持中文数字还原。',
    sample: '1234567.89',
    actions: [
      { label: '数字转中文', fn: 'numberToChinese', primary: true },
      { label: '数字转人民币大写', fn: 'numberToRmbUpper' },
      { label: '中文转数字', fn: 'chineseToNumber' },
    ],
  },
  {
    id: 'radix',
    title: '常用进制转换',
    group: '转换工具',
    description: '2 / 8 / 10 / 16 / 32 / 58 / 62 / 64 进制互转，一次展示全部结果。',
    sample: '1024',
    custom: 'radix',
    actions: [],
  },
  {
    id: 'data-format',
    title: 'YAML / JSON / Properties 互转',
    group: '转换工具',
    description: '三种常见配置格式互转；两张重复截图已合并为一个工具。',
    sample: sampleYaml,
    actions: [
      { label: '转 JSON', fn: 'yamlToJson', primary: true },
      { label: '转 YAML', fn: 'jsonToYaml' },
      { label: '转 Properties', fn: 'jsonToProperties' },
      { label: 'Properties 转 JSON', fn: 'propertiesToJson' },
    ],
    options: [
      {
        key: 'source',
        label: '源格式',
        type: 'select',
        defaultValue: 'yaml',
        options: [
          { label: 'YAML', value: 'yaml' },
          { label: 'JSON', value: 'json' },
          { label: 'Properties', value: 'properties' },
        ],
      },
    ],
  },

  /* ========== 代码工具 ========== */
  {
    id: 'javascript',
    title: 'JavaScript 工具',
    group: '代码工具',
    description: '美化 / 净化 / 压缩 / Base64 加解密 / 变量名混淆。',
    sample: `/* 演示代码 */
function greet(name) {
  // 输出问候
  var message = "Hello, " + name;
  return message;
}
console.log(greet("World"));`,
    actions: [
      { label: '美化(Beautify)', fn: 'jsBeautify', primary: true },
      { label: '净化(Purify)', fn: 'jsPurify' },
      { label: '压缩(Minify)', fn: 'jsMinify' },
      { label: '加密(Encrypt)', fn: 'jsEncode' },
      { label: '解密(Decrypt)', fn: 'jsDecode' },
      { label: '混淆(Uglify)', fn: 'jsUglify' },
    ],
  },
  {
    id: 'css',
    title: 'CSS 工具',
    group: '代码工具',
    description: '美化 / 净化 / 压缩 / px 与 rem、rpx 互转 / 加作用域。',
    sample: `body, div, h1 {
  margin: 0;
  padding: 0;
}
.box {
  width: 375px;
  font-size: 24px;
}`,
    actions: [
      { label: '美化(Beautify)', fn: 'cssBeautify', primary: true },
      { label: '净化(Purify)', fn: 'cssPurify' },
      { label: '压缩(Minify)', fn: 'cssMinify' },
      { label: 'px 转 rem', fn: 'pxToRem' },
      { label: 'rem 转 px', fn: 'remToPx' },
      { label: 'px 转 rpx', fn: 'pxToRpx' },
      { label: 'rpx 转 px', fn: 'rpxToPx' },
      { label: '加作用域', fn: 'cssScopify' },
    ],
    options: [
      { key: 'base', label: 'rem 基准', type: 'text', defaultValue: '16', placeholder: '16' },
      { key: 'design', label: '设计稿宽度', type: 'text', defaultValue: '750', placeholder: '750' },
      { key: 'scope', label: '作用域', type: 'text', defaultValue: '.scoped', placeholder: '.scoped' },
    ],
  },
  {
    id: 'sql',
    title: 'SQL 工具',
    group: '代码工具',
    description: 'SQL 美化、压缩与净化，关键字自动大写。',
    sample: `select id, name from user where not exists (select * from order where user.id=order.user_id) order by id;`,
    actions: [
      { label: '美化(Beautify)', fn: 'sqlBeautify', primary: true },
      { label: '压缩(Compress)', fn: 'sqlMinify' },
      { label: '净化(Purify)', fn: 'cssPurify' },
    ],
  },
  {
    id: 'xml',
    title: 'XML 工具',
    group: '代码工具',
    description: 'XML 美化与注释净化。',
    sample: `<?xml version="1.0" encoding="UTF-8"?>
<beans><context:annotation-config/><context:component-scan base-package="lu.tool"/></beans>`,
    actions: [
      { label: '美化(Beautify)', fn: 'xmlBeautify', primary: true },
      { label: '净化(Purify)', fn: 'xmlPurify' },
    ],
  },

  /* ========== 文本工具 ========== */
  {
    id: 'dedupe-sort',
    title: '文本去重与排序',
    group: '文本工具',
    description: '合并截图中的「文本去重 / 删除重复数据 / 文本排序 / 文本反转」。',
    sample: 'banana\napple\norange\napple\nbanana',
    actions: [
      { label: '去重', fn: 'dedupeLines', primary: true },
      { label: '升序排序', fn: 'sortLines' },
      { label: '反转行序', fn: 'reverseLines' },
      { label: '反转字符', fn: 'reverseText' },
    ],
    options: [
      { key: 'caseSensitive', label: '区分大小写', type: 'checkbox', defaultValue: 'false' },
    ],
  },
  {
    id: 'text-diff',
    title: '文本对比',
    group: '文本工具',
    description: '左右两段文本可分别勾选清理规则，再逐行对比差异，展示相似度与仅 A / 仅 B / 相同行。',
    sample: '',
    custom: 'text-diff',
    actions: [],
  },
  {
    id: 'line-number',
    title: '行号添加与移除',
    group: '文本工具',
    description: '为每行添加序号，或移除已有行号。',
    sample: '第一行文本\n第二行文本\n第三行文本',
    actions: [
      { label: '添加行号', fn: 'addLineNumbers', primary: true },
      { label: '移除行号', fn: 'removeLineNumbers' },
    ],
    options: [
      { key: 'separator', label: '分隔符', type: 'text', defaultValue: '. ', placeholder: '. ' },
    ],
  },
  {
    id: 'newline',
    title: '换行符处理',
    group: '文本工具',
    description: '合并「删除换行符 / 换行符转换」，统一 LF、CRLF 或清除换行。',
    sample: '第一行\n第二行\r\n第三行',
    actions: [
      { label: '转为 LF', fn: 'newlineToLf', primary: true },
      { label: '转为 CRLF', fn: 'newlineToCrLf' },
      { label: '删除换行', fn: 'removeNewlines' },
    ],
  },
  {
    id: 'whitespace',
    title: '空白与制表符转换',
    group: '文本工具',
    description: '空格与 Tab 互转，清理多余空白。',
    sample: '    indented line\n        another line',
    actions: [
      { label: '空格转 Tab', fn: 'whitespaceToTab', primary: true },
      { label: 'Tab 转空格', fn: 'tabToWhitespace' },
      { label: '清理空白', fn: 'cleanText' },
    ],
    options: [
      { key: 'size', label: '空格数', type: 'text', defaultValue: '4', placeholder: '4' },
    ],
  },
  {
    id: 'affix',
    title: '批量添加前后缀',
    group: '文本工具',
    description: '给每一行统一添加前缀与后缀。',
    sample: 'apple\nbanana\norange',
    actions: [{ label: '添加前后缀', fn: 'addPrefixSuffix', primary: true }],
    options: [
      { key: 'prefix', label: '前缀', type: 'text', defaultValue: '- ', placeholder: '- ' },
      { key: 'suffix', label: '后缀', type: 'text', defaultValue: '', placeholder: '可为空' },
    ],
  },
  {
    id: 'html-clean',
    title: 'HTML 标签清除',
    group: '文本工具',
    description: '移除 HTML 标签、script 与 style 内容。',
    sample: '<div class="box"><p>Hello <b>World</b></p><script>alert(1)</script></div>',
    actions: [{ label: '清除标签', fn: 'removeHtmlTags', primary: true }],
  },
  {
    id: 'emoji',
    title: '去除 Emoji 表情',
    group: '文本工具',
    description: '一键移除文本中的 Emoji 字符。',
    sample: '你好 😀 世界 🌍 测试 ✅',
    actions: [{ label: '去除 Emoji', fn: 'removeEmoji', primary: true }],
  },
  {
    id: 'mask',
    title: '数据脱敏',
    group: '文本工具',
    description: '手机号、身份证号与邮箱按规则打码。',
    sample: '手机：13812345678\n身份证：110101199001011234\n邮箱：hello@example.com',
    actions: [{ label: '开始脱敏', fn: 'maskText', primary: true }],
  },
  {
    id: 'extract',
    title: '文本信息提取',
    group: '文本工具',
    description: '合并截图中的手机号 / 邮箱 / IP / 链接 / 域名 / 身份证 / 数字 / 单词提取。',
    sample: '联系 13812345678 或 hello@example.com\n站点 https://example.com / 10.0.0.1\n身份证 110101199001011234',
    actions: [{ label: '提取', fn: 'extractInfo', primary: true }],
    options: [
      {
        key: 'kind',
        label: '提取类型',
        type: 'select',
        defaultValue: 'phone',
        options: [
          { label: '手机号', value: 'phone' },
          { label: '邮箱', value: 'email' },
          { label: 'IP 地址', value: 'ip' },
          { label: '链接', value: 'url' },
          { label: '域名', value: 'domain' },
          { label: '身份证号', value: 'idcard' },
          { label: '数字', value: 'number' },
          { label: '英文单词', value: 'word' },
        ],
      },
    ],
  },
  {
    id: 'replace',
    title: '文本替换',
    group: '文本工具',
    description: '普通字符串或正则全局替换。',
    sample: 'foo bar foo baz',
    actions: [{ label: '替换', fn: 'replaceText', primary: true }],
    options: [
      { key: 'from', label: '查找', type: 'text', defaultValue: 'foo', placeholder: '要替换的内容' },
      { key: 'to', label: '替换为', type: 'text', defaultValue: 'qux', placeholder: '新内容' },
      { key: 'regex', label: '正则模式', type: 'checkbox', defaultValue: 'false' },
    ],
  },
  {
    id: 'truncate-repeat',
    title: '文本截断与重复生成',
    group: '文本工具',
    description: '合并「固定长度截断 / 文本重复生成 / 文本统计」。',
    sample: '这是一段用于演示截断效果的较长文本内容',
    actions: [
      { label: '固定长度截断', fn: 'truncateText', primary: true },
      { label: '重复生成', fn: 'repeatText' },
      { label: '文本统计', fn: 'textStats' },
    ],
    options: [
      { key: 'length', label: '截断长度', type: 'text', defaultValue: '10', placeholder: '10' },
      { key: 'count', label: '重复次数', type: 'text', defaultValue: '3', placeholder: '3' },
    ],
  },
  {
    id: 'random',
    title: '随机生成器',
    group: '文本工具',
    description: '批量生成 UUID 或随机邮箱，替代截图中的两个生成器。',
    sample: '点击生成即可，输入内容不影响结果',
    actions: [{ label: '生成', fn: 'randomGenerator', primary: true }],
    options: [
      {
        key: 'kind',
        label: '类型',
        type: 'select',
        defaultValue: 'uuid',
        options: [
          { label: 'UUID', value: 'uuid' },
          { label: '随机邮箱', value: 'email' },
        ],
      },
      { key: 'count', label: '数量', type: 'text', defaultValue: '10', placeholder: '10' },
    ],
  },

  /* ========== 计算工具 ========== */
  {
    id: 'calculator',
    title: '计算器',
    group: '计算工具',
    description: 'okcalc 风格计算器、Windows 计算器与函数计算器',
    sample: '',
    custom: 'calculator',
    actions: [],
  },
  {
    id: 'loan',
    title: '房贷与利息计算器',
    group: '计算工具',
    description: '合并房贷 / 商业贷款 / 公积金贷款 / 租金 / 借款利息计算器。',
    sample: '',
    custom: 'loan',
    actions: [],
  },
  {
    id: 'timestamp',
    title: '时间戳转换',
    group: '计算工具',
    description: '时间戳与日期时间互转，支持时区和单个 / 批量模式；含时间计算与工作日计算。',
    sample: '',
    custom: 'timestamp',
    actions: [],
  },
  {
    id: 'hash',
    title: '文件 Hash 计算',
    group: '计算工具',
    description: '基于浏览器 Web Crypto 计算文本的 SHA-256 / SHA-1 摘要。',
    sample: 'hello world',
    custom: 'hash',
    actions: [],
  },
  {
    id: 'formula-library',
    title: '公式大全',
    group: '计算工具',
    description: '按数学分支整理的常用公式速查手册，支持搜索、分类、收藏、复制 LaTeX 与代入数值即时计算。',
    sample: '',
    custom: 'formula-library',
    actions: [],
  },
  {
    id: 'subject-calc',
    title: '学科计算',
    group: '计算工具',
    description: '模拟 osgeo.cn 计算分类目录：换算、工程、IT、物理化学、数学与生活六大类常用在线计算器。',
    sample: '',
    custom: 'subject-calc',
    actions: [],
  },

  /* ========== 解析工具 ========== */
  {
    id: 'regex',
    title: '正则表达式测试',
    group: '解析工具',
    description: '正则匹配测试，列出匹配结果；截图中的广告与评论区未实现。',
    sample: '',
    custom: 'regex',
    actions: [],
  },
  {
    id: 'useragent',
    title: 'UserAgent 分析',
    group: '解析工具',
    description: '解析浏览器、版本、系统平台与内核。',
    sample: '',
    custom: 'useragent',
    actions: [],
  },

  /* ========== 接口调试 ========== */
  {
    id: 'http-request',
    title: 'HTTP 请求工具',
    group: '接口调试',
    description: 'Postman 风格的接口调试：Method / URL / Params / Headers / Body / Auth，含响应查看、历史记录、环境变量与 cURL / fetch 代码生成。',
    sample: '',
    custom: 'http-request',
    actions: [],
  },
  {
    id: 'http-get',
    title: 'GET 请求调试',
    group: '接口调试',
    description: '固定 GET 方法，参数默认以 URL 查询串（?key=value）传递；支持 Headers、Auth、响应查看与历史记录。',
    sample: '',
    custom: 'http-get',
    actions: [],
  },
  {
    id: 'http-post',
    title: 'POST 请求调试',
    group: '接口调试',
    description: '固定 POST 方法，参数默认放在请求 Body（form-data）中传递，可切换 JSON / x-www-form-urlencoded / binary。',
    sample: '',
    custom: 'http-post',
    actions: [],
  },
]

export const toolById = new Map(tools.map((tool) => [`/tools/${tool.id}`, tool]))

export function getToolByPath(pathname: string): ToolConfig | undefined {
  return toolById.get(pathname)
}

export function getToolGroupByPath(pathname: string): ToolGroupConfig | undefined {
  const tool = toolById.get(pathname)
  return toolGroups.find((group) => group.name === tool?.group)
}
