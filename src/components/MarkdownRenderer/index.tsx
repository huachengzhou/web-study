import { useMemo } from 'react'
import { marked } from 'marked'
import 'github-markdown-css/github-markdown.css'
import './index.css'

marked.setOptions({ gfm: true, breaks: false })

interface MarkdownRendererProps {
  content: string
  className?: string
}

export function MarkdownRenderer({ content, className = '' }: MarkdownRendererProps) {
  const html = useMemo(
    () => marked.parse(content, { async: false }) as string,
    [content],
  )

  return (
    <article
      className={`markdown-body ${className}`.trim()}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}

export default MarkdownRenderer
