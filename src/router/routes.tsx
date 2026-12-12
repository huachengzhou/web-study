import { lazy, type ReactNode } from 'react'
import {
  ApartmentOutlined,
  BookOutlined,
  CodeOutlined,
  DashboardOutlined,
  FileTextOutlined,
  FormOutlined,
  InfoCircleOutlined,
  LinkOutlined,
  ReadOutlined,
  SwapOutlined,
  TableOutlined,
  ToolOutlined,
} from '@ant-design/icons'
import type { MenuProps } from 'antd'
import type { RouteMeta } from '@/types'
import { toolGroups, tools } from '@/tools/registry'

export const routeMeta: RouteMeta[] = [
  { path: '/dashboard', title: '仪表盘', group: '概览' },
  { path: '/blog', title: '博客列表', group: '内容管理' },
  { path: '/blog/:slug', title: '文章详情', group: '内容管理', hideInMenu: true },
  { path: '/markdown', title: 'Markdown 演示', group: '内容管理' },
  { path: '/table', title: '数据表格', group: '组件示例' },
  { path: '/form', title: '表单示例', group: '组件示例' },
  { path: '/json/format', title: 'JSON 格式化', group: 'JSON 工具' },
  { path: '/json/escape', title: 'JSON 转义', group: 'JSON 工具' },
  { path: '/json/url', title: 'JSON 与 URL 参数互转', group: 'JSON 工具' },
  { path: '/json/entity', title: 'JSON 生成实体类', group: 'JSON 工具' },
  ...tools.map((tool) => ({
    path: `/tools/${tool.id}`,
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
  '/json/escape': <SwapOutlined />,
  '/json/url': <LinkOutlined />,
  '/json/entity': <ApartmentOutlined />,
  '/about': <InfoCircleOutlined />,
}

const groups = [
  '概览',
  '内容管理',
  '组件示例',
  'JSON 工具',
  ...toolGroups.map((group) => group.name),
  '系统',
]

const submenuKeys = new Set(['json-tools', ...toolGroups.map((group) => group.key)])

export const menuItems: MenuProps['items'] = groups.map((group) => {
  const children = routeMeta
    .filter((route) => route.group === group && !route.hideInMenu)
    .map((route) => ({
      key: route.path,
      icon: icons[route.path] ?? <ReadOutlined />,
      label: route.title,
    }))

  if (group === 'JSON 工具') {
    return { key: 'json-tools', icon: <ToolOutlined />, label: group, children }
  }

  const toolGroup = toolGroups.find((item) => item.name === group)
  if (toolGroup) {
    return { key: toolGroup.key, icon: toolGroup.icon, label: group, children }
  }

  return { type: 'group' as const, label: group, children }
})

export const submenuRootKeys = [...submenuKeys]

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
  jsonEscape: lazy(() => import('@/pages/JsonEscape')),
  jsonUrl: lazy(() => import('@/pages/JsonUrl')),
  jsonEntity: lazy(() => import('@/pages/JsonEntity')),
  tools: lazy(() => import('@/pages/Tools')),
  about: lazy(() => import('@/pages/About')),
}
