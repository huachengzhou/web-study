import {useCallback, useEffect, useMemo, useRef, useState} from 'react'
import {Button, Card, Col, Empty, Input, Row, Select, Space, Spin, Tag, Typography} from 'antd'
import {
    AppstoreOutlined,
    ArrowRightOutlined,
    FireOutlined,
    FolderOutlined,
} from '@ant-design/icons'
import {useNavigate} from 'react-router-dom'
import {getAllCategories, getAllPosts} from '@/utils/posts'
import {randomPick} from '@/utils/random'
import './index.css'

const {Title, Text, Paragraph} = Typography

// 首屏只渲染这一批，其余在滚动到底部时逐批加载
const PAGE_SIZE = 4
// 每批之间的间隔，制造“慢慢加载”的过渡感；设为 0 可关闭
const BATCH_DELAY = 400

// 分类配色（按顺序循环使用）
const CATEGORY_COLORS = ['geekblue', 'green', 'purple', 'orange', 'cyan', 'magenta', 'volcano']

export default function Blog() {
    const navigate = useNavigate()
    const posts = useMemo(() => getAllPosts(), [])
    const categories = useMemo(() => ['全部', ...getAllCategories()], [])
    const [featured] = useState(() => randomPick(posts))
    const [keyword, setKeyword] = useState('')
    const [category, setCategory] = useState('全部')

    const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)
    const [loadingMore, setLoadingMore] = useState(false)
    const sentinelRef = useRef<HTMLDivElement>(null)
    const timerRef = useRef<number | undefined>(undefined)

    // 每个分类下的文章数
    const categoryCount = useMemo(() => {
        const map = new Map<string, number>()
        posts.forEach((p) => map.set(p.category, (map.get(p.category) ?? 0) + 1))
        return map
    }, [posts])

    // 取颜色：'全部' 用默认灰，其余按索引轮询
    const categoryColor = useCallback(
        (name: string) => {
            if (name === '全部') return 'default'
            const idx = categories.indexOf(name) - 1 // 减去开头的 '全部'
            return CATEGORY_COLORS[idx % CATEGORY_COLORS.length]
        },
        [categories],
    )

    const categoryIcon = useCallback(
        (name: string) => (name === '全部' ? <AppstoreOutlined/> : <FolderOutlined/>),
        [],
    )

    // 下拉面板里每一项：Tag + 数量
    const renderCategoryOption = useCallback(
        (name: string) => (
            <Space size={8}>
                <Tag icon={categoryIcon(name)} color={categoryColor(name)} style={{marginInlineEnd: 0}}>
                    {name}
                </Tag>
                <Text type="secondary" style={{fontSize: 12}}>
                    {name === '全部' ? posts.length : categoryCount.get(name) ?? 0}
                </Text>
            </Space>
        ),
        [categoryColor, categoryIcon, categoryCount, posts.length],
    )

    // 输入框里选中项：只显示 Tag
    const renderCategoryLabel = useCallback(
        (name: string) => (
            <Tag icon={categoryIcon(name)} color={categoryColor(name)} style={{marginInlineEnd: 0}}>
                {name}
            </Tag>
        ),
        [categoryColor, categoryIcon],
    )

    const filtered = useMemo(
        () =>
            posts.filter((post) => {
                const matchCategory = category === '全部' || post.category === category
                const matchKeyword =
                    !keyword ||
                    post.title.toLowerCase().includes(keyword.toLowerCase()) ||
                    post.summary.toLowerCase().includes(keyword.toLowerCase()) ||
                    post.category.toLowerCase().includes(keyword.toLowerCase()) ||
                    post.tags.some((tag) => tag.toLowerCase().includes(keyword.toLowerCase()))
                return matchCategory && matchKeyword
            }),
        [posts, keyword, category],
    )

    const visiblePosts = filtered.slice(0, visibleCount)
    const hasMore = visibleCount < filtered.length

    // 筛选条件变化后回到第一批，避免停留在很靠后的位置
    useEffect(() => {
        setVisibleCount(PAGE_SIZE)
        setLoadingMore(false)
        if (timerRef.current) window.clearTimeout(timerRef.current)
    }, [keyword, category])

    const loadMore = useCallback(() => {
        if (loadingMore || !hasMore) return
        setLoadingMore(true)
        timerRef.current = window.setTimeout(() => {
            setVisibleCount((count) => Math.min(count + PAGE_SIZE, filtered.length))
            setLoadingMore(false)
        }, BATCH_DELAY)
    }, [loadingMore, hasMore, filtered.length])

    // 滚动到底部哨兵时自动加载下一批
    useEffect(() => {
        const node = sentinelRef.current
        if (!node || !hasMore || loadingMore) return
        const observer = new IntersectionObserver(
            (entries) => {
                if (entries[0]?.isIntersecting) loadMore()
            },
            {rootMargin: '200px'},
        )
        observer.observe(node)
        return () => observer.disconnect()
    }, [hasMore, loadingMore, loadMore])

    // 卸载时清理未完成的定时器
    useEffect(
        () => () => {
            if (timerRef.current) window.clearTimeout(timerRef.current)
        },
        [],
    )

    return (
        <div>
            <div className="page-header">
                <div>
                    <Title level={3} className="page-title">
                        博客列表&nbsp; <Tag color="success">{posts.length}</Tag>
                    </Title>
                    <Text className="page-desc">
                        文章来自 src/posts 及其子目录的 Markdown 文件，文件夹会自动成为文章分类。
                    </Text>
                </div>
                <Space wrap>
                    <Select
                        className="blog-category-select"
                        popupClassName="blog-category-dropdown"
                        style={{width: 270}}
                        value={category}
                        onChange={setCategory}
                        popupMatchSelectWidth={false}
                        optionRender={(option) => renderCategoryOption(option.value as string)}
                        labelRender={(option) => renderCategoryLabel(option.value as string)}
                        options={categories.map((item) => ({label: item, value: item}))}
                    />
                    <Input.Search
                        allowClear
                        style={{width: 240}}
                        placeholder="搜索标题、分类或标签"
                        value={keyword}
                        onChange={(event) => setKeyword(event.target.value)}
                    />
                </Space>
            </div>

            {featured && !keyword && category === '全部' && (
                <Card className="featured-card" onClick={() => navigate(`/blog/${featured.slug}`)}>
                    <div className="featured-inner">
                        <div>
                            <Tag icon={<FireOutlined/>} color="volcano">
                                随机推荐
                            </Tag>
                            <Title level={3} style={{margin: '12px 0 8px'}}>
                                {featured.title}
                            </Title>
                            <Paragraph type="secondary" style={{maxWidth: 620, marginBottom: 12}}>
                                {featured.summary}
                            </Paragraph>
                            <Space wrap>
                                <Tag icon={<FolderOutlined/>}>{featured.category}</Tag>
                                <Text type="secondary">{featured.date}</Text>
                                <Text type="secondary">约 {featured.readingMinutes} 分钟</Text>
                            </Space>
                        </div>
                        <Button type="primary" icon={<ArrowRightOutlined/>}>
                            阅读全文
                        </Button>
                    </div>
                </Card>
            )}

            <Row gutter={[16, 16]} style={{marginTop: 16}}>
                {visiblePosts.map((post) => (
                    <Col xs={24} sm={12} lg={8} key={post.slug}>
                        <Card
                            className="post-card"
                            hoverable
                            title={post.title}
                            onClick={() => navigate(`/blog/${post.slug}`)}
                            extra={<Text type="secondary">{post.date}</Text>}
                        >
                            <Paragraph type="secondary" ellipsis={{rows: 3}}>
                                {post.summary}
                            </Paragraph>
                            <div className="post-tags">
                                <Tag icon={<FolderOutlined/>} color="geekblue">
                                    {post.category}
                                </Tag>
                                {post.tags.map((tag) => (
                                    <Tag key={tag} color="blue">
                                        {tag}
                                    </Tag>
                                ))}
                            </div>
                            <div className="post-meta">约 {post.readingMinutes} 分钟阅读 · {post.slug}</div>
                        </Card>
                    </Col>
                ))}
            </Row>

            {filtered.length === 0 && (
                <Card style={{marginTop: 16}}>
                    <Empty description="没有匹配的文章"/>
                </Card>
            )}

            <div ref={sentinelRef} className="blog-load-more">
                {loadingMore && (
                    <Space>
                        <Spin size="small"/>
                        <Text type="secondary">正在加载更多文章…</Text>
                    </Space>
                )}
                {!loadingMore && hasMore && (
                    <Button onClick={loadMore}>加载更多（还有 {filtered.length - visibleCount} 篇）</Button>
                )}
                {!hasMore && filtered.length > 0 && (
                    <Text type="secondary">已加载全部 {filtered.length} 篇文章</Text>
                )}
            </div>
        </div>
    )
}