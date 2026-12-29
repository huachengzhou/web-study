import { lazy, type ReactNode } from 'react'
import {
  AccountBookOutlined,
  ApartmentOutlined,
  AppstoreOutlined,
  BookOutlined,
  CalculatorOutlined,
  CodeOutlined,
  CompressOutlined,
  DashboardOutlined,
  ExperimentOutlined,
  FileTextOutlined,
  FormOutlined,
  InfoCircleOutlined,
  LinkOutlined,
  ReadOutlined,
  SettingOutlined,
  SwapOutlined,
  TableOutlined,
  ToolOutlined,
  WalletOutlined,
} from '@ant-design/icons'
import type { MenuProps } from 'antd'
import type { RouteMeta } from '@/types'
import { toolGroups, tools } from '@/tools/registry'
import { calcGroups, calcTools } from '@/financeMath/registry'

export const routeMeta: RouteMeta[] = [
  { path: '/dashboard', title: '仪表盘', group: '概览' },
  { path: '/blog', title: '文章列表', group: '文章管理' },
  { path: '/blog/:slug', title: '文章详情', group: '文章管理', hideInMenu: true },
  { path: '/markdown', title: 'Markdown 演示', group: '文章管理' },
  { path: '/table', title: '数据表格', group: '组件示例' },
  { path: '/form', title: '表单示例', group: '组件示例' },
  { path: '/json/format', title: 'JSON 格式化', group: 'JSON 工具' },
  { path: '/json/compress', title: 'JSON 压缩成字符串参数', group: 'JSON 工具' },
  { path: '/json/escape', title: 'JSON 转义', group: 'JSON 工具' },
  { path: '/json/url', title: 'JSON 与 URL 参数互转', group: 'JSON 工具' },
  { path: '/json/entity', title: 'JSON 生成实体类', group: 'JSON 工具' },
  ...tools.map((tool) => ({
    path: `/tools/${tool.id}`,
    title: tool.title,
    group: tool.group,
  })),
  ...calcTools.map((tool) => ({
    path: `/finance/${tool.id}`,
    title: tool.title,
    group: tool.group,
  })),
  { path: '/about', title: '关于模板', group: '系统' },
]

const icons: Record<string, ReactNode> = {
  '/dashboard': <DashboardOutlined />,
  '/blog': <BookOutlined />,
  '/markdown': <FileTextOutlined />,
  '/table': <TableOutlined />,
  '/form': <FormOutlined />,
  '/json/format': <CodeOutlined />,
  '/json/compress': <CompressOutlined />,
  '/json/escape': <SwapOutlined />,
  '/json/url': <LinkOutlined />,
  '/json/entity': <ApartmentOutlined />,
  '/about': <InfoCircleOutlined />,
}

/** 财务商业数学工具二级分组的图标与 key 前缀 */
const financeGroupMeta: Record<string, { key: string; icon: ReactNode }> = {
  '财务计算': { key: 'fm-finance', icon: <WalletOutlined /> },
  '数学计算': { key: 'fm-math', icon: <CalculatorOutlined /> },
  '单位换算': { key: 'fm-unit', icon: <SwapOutlined /> },
  '几何与物理': { key: 'fm-geometry', icon: <ExperimentOutlined /> },
}

/** 大菜单：财务商业数学工具 → 二级分组 → 工具项（三级） */
const financeMathMenu: MenuProps['items'] = [
  {
    key: 'finance-math',
    icon: <AccountBookOutlined />,
    label: '财务商业数学工具',
    children: calcGroups.map((group) => {
      const meta = financeGroupMeta[group.name]
      return {
        key: meta.key,
        icon: meta.icon,
        label: group.name,
        children: calcTools
          .filter((tool) => tool.group === group.key)
          .map((tool) => ({
            key: `/finance/${tool.id}`,
            icon: <ReadOutlined />,
            label: tool.title,
          })),
      }
    }),
  },
]

/**
 * 一级菜单配置。每一项都是可折叠展开的 submenu（与 JSON 工具形态一致），
 * 不再是纯文字的 group。key 同时用于进入页面时自动展开对应分组。
 */
const groupConfigs: { name: string; key: string; icon: ReactNode }[] = [
  { name: '概览', key: 'overview', icon: <DashboardOutlined /> },
  { name: '文章管理', key: 'content', icon: <BookOutlined /> },
  { name: '组件示例', key: 'components', icon: <AppstoreOutlined /> },
  { name: 'JSON 工具', key: 'json-tools', icon: <ToolOutlined /> },
  ...toolGroups.map((group) => ({
    name: group.name,
    key: group.key,
    icon: group.icon,
  })),
  { name: '系统', key: 'system', icon: <SettingOutlined /> },
]

const flatMenuItems: MenuProps['items'] = groupConfigs.map((group) => ({
  key: group.key,
  icon: group.icon,
  label: group.name,
  children: routeMeta
    .filter((route) => route.group === group.name && !route.hideInMenu)
    .map((route) => ({
      key: route.path,
      icon: icons[route.path] ?? <ReadOutlined />,
      label: route.title,
    })),
}))

// 财务商业数学大菜单插在「系统」之前
const systemIndex = flatMenuItems.findIndex((item) => item?.key === 'system')
export const menuItems: MenuProps['items'] = [
  ...flatMenuItems.slice(0, systemIndex),
  ...financeMathMenu,
  ...flatMenuItems.slice(systemIndex),
]

export const submenuRootKeys = [
  ...groupConfigs.map((group) => group.key),
  'finance-math',
  ...Object.values(financeGroupMeta).map((meta) => meta.key),
]

/**
 * 根据当前路径找到需要展开的菜单 key 列表（支持三级：大菜单 + 二级分组）。
 * 文章详情归入「文章管理」。
 */
export function getGroupKeysByPath(pathname: string): string[] {
  if (pathname.startsWith('/finance/')) {
    const tool = calcTools.find((item) => `/finance/${item.id}` === pathname)
    const groupKey = tool ? financeGroupMeta[calcGroups.find((g) => g.key === tool.group)?.name ?? '']?.key : undefined
    return groupKey ? ['finance-math', groupKey] : ['finance-math']
  }
  const path = pathname.startsWith('/blog/') ? '/blog' : pathname
  const groupName = routeMeta.find((route) => route.path === path)?.group
  const group = groupConfigs.find((item) => item.name === groupName)
  return group ? [group.key] : []
}

export function getRouteTitle(pathname: string): string {
  if (pathname.startsWith('/blog/')) return '文章详情'
  return routeMeta.find((route) => route.path === pathname)?.title ?? '页面'
}

// 页面按需加载，静态站点构建时会拆成独立 chunk
export const pages = {
  dashboard: lazy(() => import('@/pages/Dashboard')),
  blog: lazy(() => import('@/pages/Blog')),
  blogDetail: lazy(() => import('@/pages/BlogDetail')),
  markdown: lazy(() => import('@/pages/MarkdownDemo')),
  table: lazy(() => import('@/pages/TableDemo')),
  form: lazy(() => import('@/pages/FormDemo')),
  jsonFormat: lazy(() => import('@/pages/JsonFormat')),
  jsonCompress: lazy(() => import('@/pages/JsonCompress')),
  jsonEscape: lazy(() => import('@/pages/JsonEscape')),
  jsonUrl: lazy(() => import('@/pages/JsonUrl')),
  jsonEntity: lazy(() => import('@/pages/JsonEntity')),
  tools: lazy(() => import('@/pages/Tools')),
  financeMath: lazy(() => import('@/pages/FinanceMath')),
  about: lazy(() => import('@/pages/About')),
}
