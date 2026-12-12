# React Static Admin & Blog

一个**纯静态**的 React 管理模板 + Markdown 博客。参考 soybean-admin-react 的交互形态：左侧路由菜单、顶部面包屑与工具栏、多标签页、右侧内容区，并把主题配置抽屉做成了可实时切换的示例。

无需后端、无需数据库，`npm run build` 后的 `dist/` 可以直接丢到任意静态托管服务，也内置了 GitHub Pages 的 Actions 配置。

## 技术栈

| 能力 | 选型 |
| --- | --- |
| 框架 | React 19 + TypeScript 5.9 |
| UI | Ant Design 5 + @ant-design/icons |
| 状态管理 | Redux Toolkit 2 + react-redux 9（带类型 hooks） |
| 路由 | react-router-dom 6（HashRouter） |
| Markdown | marked 15 + github-markdown-css 5 |
| 构建 | Vite 6 + @vitejs/plugin-react |
| 部署 | GitHub Actions → GitHub Pages |

## 已实现的功能

- 左侧菜单分组、折叠、点击切换路由；菜单由路由配置表生成
- 顶部面包屑、页面搜索（弹窗导航）、通知下拉、用户下拉、主题快捷切换
- 多标签页：新增 / 切换 / 关闭 / 关闭其他，固定首页标签不可关闭
- 设置抽屉：明暗主题、侧栏明暗、主题色、标签页显隐，均通过 Redux 驱动
- 示例页面：仪表盘、数据表格、表单、Markdown 演示、博客列表 / 详情、关于
- **所有示例数据在运行时随机生成**，刷新或点击「刷新数据」会变化，没有写死
- 博客文章以 `.md` 文件形式存放于 `src/posts/`，构建期静态打包，解析 frontmatter
- GitHub Actions：push 到 `main` 自动构建并部署到 Pages；另有 PR 的 CI 类型检查

## 目录结构

```text
react-static-template/
├── .github/workflows/
│   ├── deploy.yml              # 构建并部署到 GitHub Pages
│   └── ci.yml                  # PR / 非 main 分支的类型检查与构建
├── public/
│   └── .nojekyll               # 避免 Pages 忽略 _ 开头的文件
├── src/
│   ├── components/
│   │   └── MarkdownRenderer/   # marked + github-markdown-css 渲染器（含暗色变量覆盖）
│   ├── layouts/
│   │   ├── BasicLayout.tsx     # 侧栏 + 顶栏 + 标签页 + 内容区 + 设置抽屉
│   │   └── index.css
│   ├── pages/
│   │   ├── Dashboard/          # 统计卡 / 随机趋势 SVG / 项目进度 / 动态
│   │   ├── Blog/               # 博客列表与随机推荐
│   │   ├── BlogDetail/         # 文章详情 + 上下篇
│   │   ├── MarkdownDemo/       # 编辑 / 预览 / 分栏
│   │   ├── TableDemo/          # 搜索、筛选、排序、分页、多选
│   │   ├── FormDemo/           # 表单校验与随机填充
│   │   ├── About/              # 技术栈、设计思路、使用说明
│   │   └── index.css
│   ├── posts/                  # Markdown 文章源文件内容
│   │   ├── 2026-01-15-react19-ant-design.md
│   │   ├── 2026-02-20-static-blog-github-pages.md
│   │   ├── 2026-03-08-redux-toolkit-notes.md
│   │   └── 2026-04-12-markdown-cheatsheet.md
│   ├── router/
│   │   └── routes.tsx          # 菜单配置、路由元信息、页面懒加载
│   ├── store/
│   │   ├── index.ts            # configureStore
│   │   ├── hooks.ts            # useAppDispatch / useAppSelector
│   │   └── slices/appSlice.ts  # UI 状态与标签页逻辑
│   ├── types/index.ts
│   ├── utils/
│   │   ├── random.ts           # 随机用户 / 趋势 / 动态生成
│   │   └── posts.ts            # glob 导入 md + frontmatter 解析
│   ├── App.tsx                 # HashRouter 与路由表
│   ├── main.tsx                # Provider 挂载
│   └── index.css               # 全局样式
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

## 快速开始

```bash
cd react-static-template
npm install
npm run dev        # http://localhost:5173
```

其他命令：

```bash
npm run typecheck  # 仅做 TypeScript 检查
npm run build      # 类型检查 + 构建到 dist/
npm run preview    # 本地预览 dist/
```

## 部署到 GitHub Pages

1. 新建一个仓库，把本项目文件推到 `main` 分支。
2. 进入仓库 **Settings → Pages → Build and deployment**，Source 选择 **GitHub Actions**。
3. 推送任意提交（或在 Actions 页手动触发 `Deploy Static Site to GitHub Pages`）。
4. workflow 会自动完成：
   - 判断仓库类型并计算 `VITE_BASE_PATH`（项目站点为 `/仓库名/`，`xxx.github.io` 为 `/`）；
   - `npm ci` → `npm run build`；
   - 上传 `dist/` 并由 `actions/deploy-pages` 发布。
5. 部署完成后，Actions 日志会输出访问地址，格式通常是 `https://<用户名>.github.io/<仓库名>/`。

> 本地想模拟项目站点路径：`VITE_BASE_PATH=/my-repo/ npm run build && npm run preview`。

## 如何扩展

### 新增一个菜单页面

1. 在 `src/pages/` 下新建页面组件。
2. 在 `src/router/routes.tsx` 里：给 `routeMeta` 追加一项，在 `icons` 里加图标，在 `pages` 里加懒加载组件。
3. 在 `src/App.tsx` 的 `<Routes>` 中增加对应的 `<Route>`。

菜单、面包屑、搜索、多标签页会自动识别新路由，无需改布局代码。

### 新增一篇博客文章

在 `src/posts/` 下新建 `.md` 文件，文件名即 slug：

```markdown
---
title: 文章标题
date: 2026-05-01
tags: 标签A, 标签B
summary: 列表页展示的一句话简介
---

# 正文

正文使用标准 Markdown 语法。
```

保存后列表页会自动出现，详情页路径为 `/#/blog/<文件名不含扩展名>`。

### 修改随机数据

`src/utils/random.ts` 集中了所有随机生成器（用户、趋势、动态、ID、日期）。页面通过 `useState(() => generateUsers(60))` 的方式初始化，点击刷新按钮重新调用即可。

## 设计说明

- **路由用 HashRouter**：静态托管不需要任何服务端 404 回退规则，刷新详情页也不会 404；代价是 URL 中带 `#`。
- **配置表驱动 UI**：`routes.tsx` 是菜单、面包屑、搜索的唯一数据源，避免多处维护。
- **UI 状态进 Redux**：折叠、主题、主题色、标签页都是跨组件共享状态；页面业务数据仍留在组件本地，避免把 Redux 当缓存滥用。
- **Markdown 静态化**：`import.meta.glob(..., { query: '?raw' })` 在构建期把 md 变成字符串，运行时只做解析与渲染，没有额外请求。
- **暗色 Markdown**：github-markdown-css 的变量绑定在系统媒体查询里，因此组件额外用 `html[data-app-theme='dark']` 覆盖关键变量，让应用主题切换能真正生效。

## 注意事项

- `MarkdownRenderer` 使用 `dangerouslySetInnerHTML`。本模板的 Markdown 全部来自项目内可信文件；如果要改成用户投稿内容，请先接入 DOMPurify 等清洗库。
- `npm ci` 要求 `package-lock.json` 存在；首次本地开发用 `npm install` 即可。
- Ant Design 5 与 React 19 已兼容；升级 antd 大版本时建议先跑 `npm run typecheck`。


## example 是学习文件夹

## [blog链接地址](https://huachengzhou.github.io/blog/)