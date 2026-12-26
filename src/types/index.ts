export interface TabItem {
  key: string
  title: string
  closable: boolean
  /** 最近访问序号，用于只保留最近打开的标签 */
  lastUsed?: number
}

export interface UserRecord {
  id: string
  name: string
  email: string
  department: string
  role: '管理员' | '编辑' | '访客'
  status: '启用' | '停用'
  age: number
  createdAt: string
  avatarColor: string
}

export interface BlogPost {
  slug: string
  /** 文章所在子目录，根目录文章为「未分类」 */
  category: string
  title: string
  date: string
  tags: string[]
  summary: string
  content: string
  readingMinutes: number
}

export interface RouteMeta {
  path: string
  title: string
  group: string
  hideInMenu?: boolean
}
