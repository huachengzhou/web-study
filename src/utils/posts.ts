import type { BlogPost } from '@/types'

// ** 递归匹配 posts 目录及其子目录中的 md，构建时静态打包，不依赖后端接口
const rawFiles = import.meta.glob('../posts/**/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>

const POSTS_ROOT = '../posts/'

function relativePostPath(path: string): string {
  const index = path.indexOf(POSTS_ROOT)
  return index >= 0 ? path.slice(index + POSTS_ROOT.length) : path.split('/').pop()!
}

function parsePost(raw: string, path: string): BlogPost {
  const matched = raw.match(/^---\s*\n([\s\S]*?)\n---\s*\n([\s\S]*)$/)
  const frontmatter = matched?.[1] ?? ''
  const content = matched?.[2] ?? raw

  const field = (key: string): string =>
    frontmatter.match(new RegExp(`^${key}:\\s*(.*)$`, 'm'))?.[1]?.trim() ?? ''

  const relative = relativePostPath(path).replace(/\.md$/, '')
  const segments = relative.split('/')
  // 目录名进入 slug，保证 markdown/a.md 与 a.md 不会冲突
  const slug = segments.join('-')
  const folderCategory = segments.length > 1 ? segments.slice(0, -1).join(' / ') : '未分类'

  return {
    slug,
    category: field('category') || folderCategory,
    title: field('title') || segments[segments.length - 1],
    date: field('date') || '1970-01-01',
    tags: field('tags')
      .split(/[,，]/)
      .map((tag) => tag.trim())
      .filter(Boolean),
    summary: field('summary') || content.replace(/[#*`>\n]/g, '').slice(0, 80),
    content,
    readingMinutes: Math.max(1, Math.ceil(content.length / 350)),
  }
}

const parsedPosts = Object.entries(rawFiles).map(([path, raw]) => parsePost(raw, path))

// 极端情况下不同路径可能拼出相同 slug，做一次去重保证路由可寻址
const usedSlugs = new Set<string>()
const posts: BlogPost[] = parsedPosts.map((post) => {
  if (usedSlugs.has(post.slug)) {
    let suffix = 2
    while (usedSlugs.has(`${post.slug}-${suffix}`)) suffix += 1
    post.slug = `${post.slug}-${suffix}`
  }
  usedSlugs.add(post.slug)
  return post
})
posts.sort((a, b) => b.date.localeCompare(a.date))

export function getAllPosts(): BlogPost[] {
  return posts
}

export function getAllCategories(): string[] {
  const categories = new Set(posts.map((post) => post.category))
  return [...categories].sort((a, b) => {
    if (a === '未分类') return 1
    if (b === '未分类') return -1
    return a.localeCompare(b, 'zh-CN')
  })
}

export function getPost(slug: string): BlogPost | undefined {
  return posts.find((post) => post.slug === slug)
}

export function getAdjacentPosts(slug: string) {
  const index = posts.findIndex((post) => post.slug === slug)
  return {
    previous: index < posts.length - 1 ? posts[index + 1] : undefined,
    next: index > 0 ? posts[index - 1] : undefined,
  }
}
