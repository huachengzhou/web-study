import type { BlogPost } from '@/types'

// Vite 在构建时把 posts 目录下的 md 作为原始文本打包，不依赖后端接口
const rawFiles = import.meta.glob('../posts/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>

function parsePost(raw: string, path: string): BlogPost {
  const matched = raw.match(/^---\s*\n([\s\S]*?)\n---\s*\n([\s\S]*)$/)
  const frontmatter = matched?.[1] ?? ''
  const content = matched?.[2] ?? raw

  const field = (key: string): string =>
    frontmatter.match(new RegExp(`^${key}:\\s*(.*)$`, 'm'))?.[1]?.trim() ?? ''

  const slug = path.split('/').pop()!.replace(/\.md$/, '')

  return {
    slug,
    title: field('title') || slug,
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

const posts: BlogPost[] = Object.entries(rawFiles)
  .map(([path, raw]) => parsePost(raw, path))
  .sort((a, b) => b.date.localeCompare(a.date))

export function getAllPosts(): BlogPost[] {
  return posts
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
