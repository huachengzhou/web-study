import type {BlogPost} from '@/types'
// @ts-ignore
import {toCamelCase} from "@utils/commonUtis";


// ** 递归匹配 posts 目录及其子目录中的 md，构建时静态打包，不依赖后端接口
const rawFiles = import.meta.glob(
    ['../posts/**/*.md', '!../posts/**/_index.md'],
    {
        query: '?raw',
        import: 'default',
        eager: true,
    },
) as Record<string, string>

/**
 * md 以 ?raw 载入，其中的图片路径只是普通字符串，Vite 不会自动处理。
 * 这里额外把文章目录下的图片全部作为静态资源导入，得到构建后的真实 URL，
 * 再把 md 内的相对路径重写为该 URL（同时保留仓库名 base 与文件指纹）。
 */
const assetFiles = import.meta.glob('../posts/**/*.{png,jpg,jpeg,gif,svg,webp,bmp,avif,ico}', {
    query: '?url',
    import: 'default',
    eager: true,
}) as Record<string, string>

const POSTS_ROOT = '../posts/'

function relativePostPath(path: string): string {
    const index = path.indexOf(POSTS_ROOT)
    return index >= 0 ? path.slice(index + POSTS_ROOT.length) : path.split('/').pop()!
}

/** 以 / 分隔的路径做 POSIX 风格归一化，处理 ./ 与 ../ */
function normalizeRelativePath(path: string): string {
    const segments: string[] = []
    for (const segment of path.split('/')) {
        if (!segment || segment === '.') continue
        if (segment === '..') {
            segments.pop()
            continue
        }
        segments.push(segment)
    }
    return segments.join('/')
}

/** 把图片相对路径解析为 Vite 产出的资源 URL；外链或找不到的资源保持原样 */
function resolveAssetUrl(reference: string, postDir: string): string {
    if (!reference) return reference
    if (/^(https?:)?\/\//i.test(reference) || /^(data|blob|mailto):/i.test(reference)) return reference
    if (reference.startsWith('/') || reference.startsWith('#')) return reference

    const suffixIndex = reference.search(/[?#]/)
    const pathPart = suffixIndex >= 0 ? reference.slice(0, suffixIndex) : reference
    const suffix = suffixIndex >= 0 ? reference.slice(suffixIndex) : ''

    let decoded = pathPart
    try {
        decoded = decodeURIComponent(pathPart)
    } catch {
        // 非法转义序列按原样处理
    }

    const trimmed = decoded.replace(/^<|>$/g, '')
    const normalized = normalizeRelativePath(`${postDir}${trimmed}`)
    const url = assetFiles[`${POSTS_ROOT}${normalized}`]
    if (url) return `${url}${suffix}`

    // 原文偶尔会把 assets/ 下的图片写成 .././02.png 之类失效路径，
    // 仅在同一篇文章的 assets 目录内按文件名兜底，避免误配其它文章的图片。
    const basename = normalized.split('/').pop()
    if (basename) {
        const fallbackKey = `${POSTS_ROOT}${normalizeRelativePath(`${postDir}assets/${basename}`)}`
        const fallbackUrl = assetFiles[fallbackKey]
        if (fallbackUrl) return `${fallbackUrl}${suffix}`
    }
    return reference
}

/** 重写图片语法中的地址，兼容可填写标题与尖括号包裹的链接 */
function rewriteImageSpec(spec: string, postDir: string): string {
    const titleMatch = spec.match(/^(.*?)\s+("[^"]*"|'[^']*'|\(.*\))$/)
    const rawTarget = titleMatch ? titleMatch[1] : spec
    const title = titleMatch ? ` ${titleMatch[2]}` : ''
    const wrapped = rawTarget.startsWith('<') && rawTarget.endsWith('>')
    const target = wrapped ? rawTarget.slice(1, -1) : rawTarget
    const resolved = resolveAssetUrl(target, postDir)
    return `${wrapped ? `<${resolved}>` : resolved}${title}`
}

/**
 * 解析 md 中的相对图片：行内图片 ![alt](path "title") 与引用式定义 [id]: path。
 * 逐行处理并跳过围栏代码块，避免改写代码示例里的文本。
 */
function resolveMarkdownAssets(content: string, sourcePath: string): string {
    const relative = relativePostPath(sourcePath)
    const postDir = relative.slice(0, relative.lastIndexOf('/') + 1)
    let inFence = false

    return content
        .split('\n')
        .map((line) => {
            if (/^\s*(```|~~~)/.test(line)) {
                inFence = !inFence
                return line
            }
            if (inFence) return line

            return line
                .replace(/(!\[[^\]]*\]\()([^)]+)(\))/g, (_, prefix: string, spec: string, suffix: string) =>
                    `${prefix}${rewriteImageSpec(spec, postDir)}${suffix}`,
                )
                // 不能捕获行尾的 (.*)：CRLF 文件的行末 \r 不会被 . 匹配，
                // 在超长 base64 行上会触发指数级回溯。只替换匹配到的片段即可。
                .replace(/^(\s*\[[^\]]+\]:)\s*(\S+)/, (_, prefix: string, target: string) =>
                    `${prefix} ${resolveAssetUrl(target, postDir)}`,
                )
        })
        .join('\n')
}

function parsePost(raw: string, path: string): BlogPost {
    const matched = raw.match(/^---\s*\n([\s\S]*?)\n---\s*\n([\s\S]*)$/)
    const frontMatter = matched?.[1] ?? ''
    const rawContent = matched?.[2] ?? raw
    // 摘要与阅读时长基于原文，避免把重写后的资源 URL 暴露到列表里
    const content = resolveMarkdownAssets(rawContent, path)

    const field = (key: string): string => frontMatter.match(new RegExp(`^${key}:\\s*(.*)$`, 'm'))?.[1]?.trim() ?? ''
    const relative = relativePostPath(path).replace(/\.md$/, '')
    const segments = relative.split('/')
    // 目录名进入 slug，保证 markdown/a.md 与 a.md 不会冲突
    const slug = segments.join('-')
    //去重
    const uniqueFolderCategory = Array.from(new Set(segments));
    const folderCategory = uniqueFolderCategory.length > 1 ? toCamelCase(uniqueFolderCategory.slice(uniqueFolderCategory.length - 2, -1).join(' / ')) : '未分类'
    let tags = field('tags')
        .split(/[,，]/)
        .map((tag) => tag.trim())
        .filter(Boolean);
  let category = field('category') || folderCategory;
  return {
        slug,
        category: category   ,
        title: field('title') || segments[segments.length - 1],
        date: field('date') || '1970-01-01',
        tags:  Array.from(new Set(tags)),
        summary: field('summary') || rawContent.replace(/[#*`>\n]/g, '').slice(0, 80),
        content,
        readingMinutes: Math.max(1, Math.ceil(rawContent.length / 350)),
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