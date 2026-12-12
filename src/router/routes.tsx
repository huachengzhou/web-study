import { lazy, type ReactNode } from 'react'
import {
  DashboardOutlined,
  BookOutlined,
  FileTextOutlined,
  TableOutlined,
  FormOutlined,
  InfoCircleOutlined,
  ReadOutlined,
} from '@ant-design/icons'
import type { MenuProps } from 'antd'
import type { RouteMeta } from '@/types'

export const routeMeta: RouteMeta[] = [
  { path: '/dashboard', title: '仪表盘', group: '概览' },
  { path: '/blog', title: '博客列表', group: '内容管理' },
  { path: '/blog/:slug', title: '文章详情', group: '内容管理', hideInMenu: true },
  { path: '/markdown', title: 'Markdown 演示', group: '内容管理' },
  { path: '/table', title: '数据表格', group: '组件示例' },
  { path: '/form', title: '表单示例', group: '组件示例' },
  { path: '/about', title: '关于模板', group: '系统' },
]

const icons: Record<string, ReactNode> = {
  '/dashboard': <DashboardOutlined />,
  '/blog': <BookOutlined />,
  '/markdown': <FileTextOutlined />,
  '/table': <TableOutlined />,
  '/form': <FormOutlined />,
  '/about': <InfoCircleOutlined />,
}

const groups = ['概览', '内容管理', '组件示例', '系统']

export const menuItems: MenuProps['items'] = groups.map((group) => ({
  type: 'group',
  label: group,
  children: routeMeta
    .filter((route) => route.group === group && !route.hideInMenu)
    .map((route) => ({
      key: route.path,
      icon: icons[route.path] ?? <ReadOutlined />,
      label: route.title,
    })),
}))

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
  about: lazy(() => import('@/pages/About')),
}
