import type { BlogPost } from '@/types'
// @ts-ignore
import { toCamelCase } from "@utils/commonUtis";


// ** 递归匹配 posts 目录及其子目录中的 md，构建时静态打包，不依赖后端接口
const rawFiles = import.meta.glob(
    ['../posts/**/*.md', '!../posts/**/_index.md'],
    {
      query: '?raw',
      import: 'default',
      eager: true,
    },
) as Record<string, string>

const POSTS_ROOT = '../posts/'

function relativePostPath(path: string): string {
  const index = path.indexOf(POSTS_ROOT)
  return index >= 0 ? path.slice(index + POSTS_ROOT.length) : path.split('/').pop()!
}

function parsePost(raw: string, path: string): BlogPost {
  const matched = raw.match(/^---\s*\n([\s\S]*?)\n---\s*\n([\s\S]*)$/)
  const frontMatter = matched?.[1] ?? ''
  const content = matched?.[2] ?? raw
  const field = (key: string): string =>
      frontMatter.match(new RegExp(`^${key}:\\s*(.*)$`, 'm'))?.[1]?.trim() ?? ''
  const relative = relativePostPath(path).replace(/\.md$/, '')
  const segments = relative.split('/')
  // 目录名进入 slug，保证 markdown/a.md 与 a.md 不会冲突
  const slug = segments.join('-')
  const folderCategory = segments.length > 1 ?  toCamelCase( segments.slice(segments.length-2, -1).join(' / ')) : '未分类'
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

// ===== 缓存层 =====
let posts: BlogPost[] | null = null
let slugIndex: Map<string, BlogPost> | null = null
let orderIndex: Map<string, number> | null = null
let cachedCategories: string[] | null = null

/**
 * 懒初始化：首次调用时解析全部 md，并一次性构建索引。
 * 之后所有 API 复用同一份数据，不再重复解析 / find。
 */
function ensurePosts(): BlogPost[] {
  if (posts) return posts

  const parsedPosts = Object.entries(rawFiles).map(([path, raw]) => parsePost(raw, path))

  // 极端情况下不同路径可能拼出相同 slug，做一次去重保证路由可寻址
  const usedSlugs = new Set<string>()
  for (const post of parsedPosts) {
    if (usedSlugs.has(post.slug)) {
      let suffix = 2
      while (usedSlugs.has(`${post.slug}-${suffix}`)) suffix += 1
      post.slug = `${post.slug}-${suffix}`
    }
    usedSlugs.add(post.slug)
  }

  posts = parsedPosts.sort((a, b) => b.date.localeCompare(a.date))
  slugIndex = new Map(posts.map((post) => [post.slug, post]))
  orderIndex = new Map(posts.map((post, i) => [post.slug, i]))
  return posts
}

export function getAllPosts(): BlogPost[] {
  return ensurePosts()
}

export function getAllCategories(): string[] {
  ensurePosts()
  if (!cachedCategories) {
    const set = new Set(posts!.map((post) => post.category))
    cachedCategories = [...set].sort((a, b) => {
      if (a === '未分类') return 1
      if (b === '未分类') return -1
      return a.localeCompare(b, 'zh-CN')
    })
  }
  return cachedCategories
}

export function getPost(slug: string): BlogPost | undefined {
  ensurePosts()
  return slugIndex!.get(slug)
}

export function getAdjacentPosts(slug: string) {
  ensurePosts()
  const index = orderIndex!.get(slug) ?? -1
  return {
    previous: index >= 0 && index < posts!.length - 1 ? posts![index + 1] : undefined,
    next: index > 0 ? posts![index - 1] : undefined,
  }
}