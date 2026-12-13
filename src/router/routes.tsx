import { lazy, type ReactNode } from 'react'
import {
  ApartmentOutlined,
  AppstoreOutlined,
  BookOutlined,
  CodeOutlined,
  DashboardOutlined,
  FileTextOutlined,
  FormOutlined,
  InfoCircleOutlined,
  LinkOutlined,
  ReadOutlined,
  SettingOutlined,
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

/**
 * 一级菜单配置。每一项都是可折叠展开的 submenu（与 JSON 工具形态一致），
 * 不再是纯文字的 group。key 同时用于进入页面时自动展开对应分组。
 */
const groupConfigs: { name: string; key: string; icon: ReactNode }[] = [
  { name: '概览', key: 'overview', icon: <DashboardOutlined /> },
  { name: '内容管理', key: 'content', icon: <BookOutlined /> },
  { name: '组件示例', key: 'components', icon: <AppstoreOutlined /> },
  { name: 'JSON 工具', key: 'json-tools', icon: <ToolOutlined /> },
  ...toolGroups.map((group) => ({
    name: group.name,
    key: group.key,
    icon: group.icon,
  })),
  { name: '系统', key: 'system', icon: <SettingOutlined /> },
]

export const menuItems: MenuProps['items'] = groupConfigs.map((group) => ({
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

export const submenuRootKeys = groupConfigs.map((group) => group.key)

/** 根据当前路径找到所属一级分组 key；文章详情归入「内容管理」 */
export function getGroupKeyByPath(pathname: string): string | undefined {
  const path = pathname.startsWith('/blog/') ? '/blog' : pathname
  const groupName = routeMeta.find((route) => route.path === path)?.group
  return groupConfigs.find((group) => group.name === groupName)?.key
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
  jsonEscape: lazy(() => import('@/pages/JsonEscape')),
  jsonUrl: lazy(() => import('@/pages/JsonUrl')),
  jsonEntity: lazy(() => import('@/pages/JsonEntity')),
  tools: lazy(() => import('@/pages/Tools')),
  about: lazy(() => import('@/pages/About')),
}
