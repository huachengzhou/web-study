---
title: Markdown 速查表
date: 2026-04-12
tags: Markdown, 写作
summary: 标题、列表、引用、代码、表格与链接的常用写法，用于验证 markdown-body 样式渲染效果。
---

# Markdown 速查表

本页用于验证 `marked` 解析 + `github-markdown-css` 样式组合的渲染效果。

## 标题层级

### 三级标题
#### 四级标题

## 强调与列表

**粗体**、*斜体*、~~删除线~~ 和 `行内代码` 都能正常显示。

1. 有序列表第一项
2. 有序列表第二项
   - 嵌套无序列表
   - 另一个子项

- [x] 已完成的任务
- [ ] 未完成的任务

## 引用

> 引用块的左边框和浅色背景来自 github-markdown-css。
>
> 多段引用可以用空行加 `>` 继续。

## 代码块

```ts
function greet(name: string): string {
  return `Hello, ${name}!`
}
console.log(greet('World'))
```

```bash
npm install
npm run dev
```

## 表格

| 功能 | 依赖 | 是否必需 |
| --- | --- | --- |
| Markdown 解析 | marked | 是 |
| 样式还原 | github-markdown-css | 是 |
| 状态管理 | Redux Toolkit | 否 |

## 链接与图片

访问 [React 官网](https://react.dev/) 了解更多。行内图片语法：`![alt](url)`。

---

最后一行用于检查分隔线样式。
