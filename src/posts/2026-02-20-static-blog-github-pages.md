---
title: 用 GitHub Actions 部署静态博客
date: 2026-02-20
tags: GitHub, 部署, 静态站点
summary: 从零配置 workflow：构建、注入 base 路径、上传产物并发布到 GitHub Pages。
---

# 用 GitHub Actions 部署静态博客

静态博客最省心的托管方式之一就是 GitHub Pages，配合 Actions 可以在 push 后自动完成构建与发布。

## 三步完成部署

1. 仓库 Settings → Pages → Source 选择 **GitHub Actions**。
2. 在 `.github/workflows/deploy.yml` 中声明 `pages: write` 与 `id-token: write` 权限。
3. push 到 `main`，等待 workflow 变绿。

```yaml
permissions:
  contents: read
  pages: write
  id-token: write
```

## base 路径问题

项目站点的访问地址是 `https://用户名.github.io/仓库名/`，因此 Vite 的 `base` 必须带上仓库名，否则资源 404：

```ts
export default defineConfig({
  base: process.env.VITE_BASE_PATH || '/',
})
```

在 workflow 里动态计算：

```bash
if [[ "$REPO" == *".github.io" ]]; then
  echo "path=/" >> "$GITHUB_OUTPUT"
else
  echo "path=/${REPO_NAME}/" >> "$GITHUB_OUTPUT"
fi
```

> 使用 HashRouter 可以让路由完全跑在 `#` 后面， Pages 不需要额外配置 404 回退。

## 缓存

`actions/setup-node` 打开 `cache: npm` 后，第二次构建通常会快很多：

```yaml
- uses: actions/setup-node@v4
  with:
    node-version: 22
    cache: npm
```

## 检查清单

- [x] Pages Source 选为 GitHub Actions
- [x] workflow 权限完整
- [x] Vite base 与仓库名一致
- [x] 构建产物目录为 `dist`
